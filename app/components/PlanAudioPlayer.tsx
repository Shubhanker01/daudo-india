'use client';

import { useEffect, useState } from 'react';
import { AudioLines, Loader2, Volume2 } from 'lucide-react';
import type { GeneratedPlanResponse } from '../api/plan/generate/route';
import { createPlanAudioSummary } from '../lib/planAudioSummary';

interface PlanAudioPlayerProps {
  plan: GeneratedPlanResponse;
}

export function PlanAudioPlayer({ plan }: PlanAudioPlayerProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    },
    [audioUrl]
  );

  const generateAudio = async () => {
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/speech/plan-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: createPlanAudioSummary(plan),
          languageCode: plan.languageCode,
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error || 'Could not create the audio summary.');
      }

      if (!response.headers.get('content-type')?.includes('audio/mpeg')) {
        throw new Error('The audio summary was returned in an unsupported format.');
      }

      const audioBlob = await response.blob();
      if (audioBlob.size === 0) {
        throw new Error('The audio summary was empty. Please try again.');
      }

      setAudioUrl(URL.createObjectURL(audioBlob));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={generateAudio}
        disabled={isGenerating}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 px-5 py-3 text-sm font-semibold text-orange-200 transition hover:border-orange-400 hover:bg-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isGenerating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <AudioLines className="h-4 w-4" />
        )}
        {isGenerating
          ? 'Creating audio summary...'
          : audioUrl
            ? 'Regenerate audio summary'
            : 'Create audio summary'}
      </button>

      {audioUrl ? (
        <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 sm:flex-row sm:items-center">
          <Volume2 className="hidden h-4 w-4 text-orange-400 sm:block" />
          <audio controls src={audioUrl} className="h-10 w-full" aria-label="Plan audio summary">
            Your browser does not support audio playback.
          </audio>
        </div>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="text-sm text-rose-300">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
