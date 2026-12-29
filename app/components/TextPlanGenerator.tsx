'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Heart, Loader2, Mic, MicOff, Sparkles } from 'lucide-react';
import type { GeneratedPlanResponse } from '../api/plan/generate/route';
import { exportPlanPdf } from '../lib/exportPlanPdf';
import { PlanAudioPlayer } from './PlanAudioPlayer';
import { SIGN_IN_REQUIRED_MESSAGE } from '../lib/supabase/auth-message';

export function TextPlanGenerator() {
  const [prompt, setPrompt] = useState('');
  const [plan, setPlan] = useState<GeneratedPlanResponse | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (recordingTimeoutRef.current) clearTimeout(recordingTimeoutRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    []
  );

  const transcribeAudio = async (audio: Blob) => {
    setIsTranscribing(true);
    setErrorMessage(null);

    try {
      const mediaType = audio.type.split(';')[0]?.trim().toLowerCase() ?? '';
      const extension = mediaType === 'audio/mp4' ? 'm4a' : 'webm';
      const normalizedAudio = new Blob([audio], { type: mediaType });
      const formData = new FormData();
      formData.append('file', normalizedAudio, `recording.${extension}`);

      const response = await fetch('/api/speech/dictate', {
        method: 'POST',
        body: formData,
      });
      const data = (await response.json()) as { transcript?: string; error?: string };

      if (response.status === 401) {
        setErrorMessage(SIGN_IN_REQUIRED_MESSAGE);
        return;
      }

      if (!response.ok || !data.transcript) {
        throw new Error(data.error || 'Could not transcribe the recording.');
      }

      setPrompt(data.transcript);
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const startRecording = async () => {
    setErrorMessage(null);
    setPlan(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMessage('Audio recording is not supported by this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const supportedTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const mimeType = supportedTypes.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        if (recordingTimeoutRef.current) clearTimeout(recordingTimeoutRef.current);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setIsRecording(false);

        const audio = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audio.size > 0) {
          void transcribeAudio(audio);
        } else {
          setErrorMessage('No audio was captured. Please try recording again.');
        }
      };

      recorder.start();
      setIsRecording(true);
      recordingTimeoutRef.current = setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 30_000);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not access your microphone.'
      );
    }
  };

  const stopRecording = () => {
    if (recordingTimeoutRef.current) clearTimeout(recordingTimeoutRef.current);
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  };

  const generatePlan = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsGenerating(true);
    setPlan(null);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/plan/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = (await response.json()) as {
        plan?: GeneratedPlanResponse;
        error?: string;
      };

      if (!response.ok || !data.plan) {
        throw new Error(data.error || 'Failed to generate your plan.');
      }
      setPlan(data.plan);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="border-y border-slate-800/80 bg-slate-900/40 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-8">
          <Link
            href="/generate"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-orange-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to plan generator
          </Link>
          <span className="block text-xs font-semibold tracking-wider text-orange-400 uppercase">
            Text or voice
          </span>
          <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
            Describe your running plan
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Type what you need, or dictate it in any supported language. You can edit the
            transcription before generating your plan.
          </p>
        </div>

        <form
          onSubmit={generatePlan}
          className="space-y-5 rounded-2xl border border-slate-800 bg-slate-950 p-5 sm:p-7"
        >
          <label
            htmlFor="plan-prompt"
            className="block text-xs font-semibold tracking-wide text-slate-300 uppercase"
          >
            What are your goals, schedule, and constraints?
          </label>
          <textarea
            id="plan-prompt"
            rows={6}
            maxLength={4000}
            required
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="For example: Make me a 10K plan for four days a week. I want to finish under 55 minutes, prefer running on roads, and need easy sessions on weekdays."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-100 placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isTranscribing || isGenerating}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isRecording
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-orange-500/50'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="h-4 w-4" />
                  Stop recording
                </>
              ) : isTranscribing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Transcribing...
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  Dictate (up to 30 seconds)
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={!prompt.trim() || isGenerating || isRecording || isTranscribing}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate my plan
                </>
              )}
            </button>
          </div>

          {isRecording ? (
            <p className="text-xs text-rose-300">
              Recording... it will stop automatically after 30 seconds.
            </p>
          ) : null}
          {errorMessage ? (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {errorMessage}
            </p>
          ) : null}
        </form>

        {isGenerating ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-orange-500/30 bg-orange-500/10 px-5 py-4 text-sm text-orange-200">
            <Loader2 className="h-5 w-5 animate-spin text-orange-400" />
            Building your plan from your request...
          </div>
        ) : null}

        {plan ? (
          <div className="mt-8 space-y-4">
            <p className="rounded-2xl border border-orange-500/20 bg-orange-500/5 px-5 py-4 text-sm leading-relaxed text-orange-100 lg:px-6 lg:py-5 lg:text-base">
              {plan.encouragement}
            </p>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 px-5 py-4">
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                <Sparkles className="h-3 w-3" />
                Generated by Sarvam AI
              </span>
              <h2 className="mt-2 text-xl font-bold text-white">{plan.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 lg:text-base">
                {plan.summary}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {plan.sessions.map((session, index) => (
                <article
                  key={`${session.day}-${index}`}
                  className="rounded-2xl border border-slate-800 bg-slate-950 p-5 lg:p-6"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-white">
                      {session.day}
                    </span>
                    <h3
                      className={`text-sm font-bold ${
                        session.type === 'Rest' ? 'text-emerald-300' : 'text-orange-400'
                      }`}
                    >
                      {session.type}
                    </h3>
                    {session.type === 'Rest' ? (
                      <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        <Heart className="h-3 w-3" />
                        Recovery day
                      </span>
                    ) : (
                      <span className="ml-auto text-xs text-slate-400">{session.surface}</span>
                    )}
                  </div>
                  {session.type === 'Rest' ? (
                    <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm leading-relaxed text-slate-200 lg:text-base">
                      <p className="font-semibold text-emerald-300">Recovery focus</p>
                      <p className="mt-2">{session.mainSet}</p>
                    </div>
                  ) : (
                    <dl className="mt-4 space-y-3 text-sm leading-relaxed lg:text-base">
                      <div className="rounded-lg bg-slate-900/80 p-3">
                        <dt className="inline font-semibold text-slate-400">Warm-up: </dt>
                        <dd className="inline text-slate-200">{session.warmup}</dd>
                      </div>
                      <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-3">
                        <dt className="inline font-semibold text-orange-300">Main set: </dt>
                        <dd className="inline font-medium text-white">{session.mainSet}</dd>
                      </div>
                      <div className="rounded-lg bg-slate-900/80 p-3">
                        <dt className="inline font-semibold text-slate-400">Cooldown: </dt>
                        <dd className="inline text-slate-200">{session.cooldown}</dd>
                      </div>
                    </dl>
                  )}
                  <p className="mt-4 border-t border-slate-800 pt-3 text-sm leading-relaxed text-slate-300 lg:text-base">
                    <span className="font-semibold text-slate-300">Coach note: </span>
                    {session.coachNote}
                  </p>
                </article>
              ))}
            </div>
            <PlanAudioPlayer plan={plan} />
            <button
              type="button"
              onClick={() => exportPlanPdf(plan)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 px-5 py-3 text-sm font-semibold text-orange-200 transition hover:border-orange-400 hover:bg-orange-500/20 sm:w-auto"
            >
              <Download className="h-4 w-4" />
              Download plan as PDF
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
