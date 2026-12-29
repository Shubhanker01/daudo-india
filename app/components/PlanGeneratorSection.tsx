'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Flame,
  Heart,
  Loader2,
  LogIn,
  MapPin,
  Mic,
  Sparkles,
} from 'lucide-react';
import type { GeneratedPlanResponse } from '../api/plan/generate/route';
import { exportPlanPdf } from '../lib/exportPlanPdf';
import { PlanAudioPlayer } from './PlanAudioPlayer';
import { ScrollReveal } from './ScrollReveal';
import {
  DISTANCE_PROGRAMS,
  type DistanceId,
  type SurfaceType,
} from '../data/programs';

interface PlanGeneratorSectionProps {
  selectedDistance: DistanceId;
  onSelectDistance: (id: DistanceId) => void;
  mode?: 'preview' | 'full';
}

export function PlanGeneratorSection({
  selectedDistance,
  onSelectDistance,
  mode = 'preview',
}: PlanGeneratorSectionProps) {
  const [surface, setSurface] = useState<SurfaceType>('Road');
  const [daysPerWeek, setDaysPerWeek] = useState<number>(4);
  const [goalNote, setGoalNote] = useState<string>(
    'Sub-52 min 10K, morning sessions before work'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlanResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeProgram =
    DISTANCE_PROGRAMS.find((p) => p.id === selectedDistance) ?? DISTANCE_PROGRAMS[3];

  const handleDistanceSelect = (id: DistanceId) => {
    setGeneratedPlan(null);
    setErrorMessage(null);
    onSelectDistance(id);
  };

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedPlan(null);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/plan/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          distance: selectedDistance,
          surface,
          daysPerWeek,
          goalNote,
        }),
      });

      const data = (await response.json()) as {
        plan?: GeneratedPlanResponse;
        error?: string;
      };

      if (!response.ok || !data.plan) {
        throw new Error(data.error || 'Failed to generate plan.');
      }

      setGeneratedPlan(data.plan);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsGenerating(false);
    }
  };

  const displayedSessions = generatedPlan?.sessions ?? activeProgram.sampleSchedule;
  const displayedTitle = generatedPlan?.title ?? activeProgram.label;

  return (
    <section
      id="plan-generator"
      className="border-y border-slate-800/80 bg-slate-900/40 py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal className="mb-10">
          <span className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
            Interactive Generator Format
          </span>
          <h2 className="mt-1 text-3xl font-bold text-white">
            {mode === 'full'
              ? 'Configure your block & generate a custom plan'
              : 'Configure your block & preview the session blueprint'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            {mode === 'full'
              ? 'Set your race distance, training surface, weekly schedule, and goal to generate your personalized plan.'
              : 'Every generated plan outputs strict, actionable blocks—Warm-up, Main Set, Cooldown, Surface tag, and Coach Note—ready for spoken pre-run briefings.'}
          </p>
        </ScrollReveal>

        <ScrollReveal delayMs={70} className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Generator Controls */}
          <form
            onSubmit={handleGeneratePlan}
            className={`space-y-5 rounded-2xl border border-slate-800 bg-slate-950 p-6 ${
              mode === 'full' ? 'lg:col-span-12' : 'lg:col-span-5'
            }`}
          >
            <div>
              <label className="block text-xs font-semibold tracking-wide text-slate-300 uppercase">
                1. Target Race Distance
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {DISTANCE_PROGRAMS.map((d) => (
                  <button
                    type="button"
                    key={d.id}
                    onClick={() => handleDistanceSelect(d.id)}
                    className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                      selectedDistance === d.id
                        ? 'border-orange-500 bg-orange-500 text-slate-950'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {d.id}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide text-slate-300 uppercase">
                2. Primary Training Surface
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['Road', 'Grass', 'Track'] as const).map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setSurface(s)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      surface === s
                        ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-semibold tracking-wide text-slate-300 uppercase">
                <span>3. Weekly Running Days</span>
                <span className="text-orange-400">{daysPerWeek} days / week</span>
              </label>
              <input
                type="range"
                min={3}
                max={6}
                value={daysPerWeek}
                onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                className="mt-2 w-full accent-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide text-slate-300 uppercase">
                4. Goal Time / Constraint (Text or Sarvam Dictate)
              </label>
              <div className="relative mt-2">
                <textarea
                  rows={2}
                  value={goalNote}
                  onChange={(e) => setGoalNote(e.target.value)}
                  placeholder="e.g., 10K in 50 mins, knees prefer grass on easy days..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 p-3 pr-10 text-sm text-slate-100 placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="button"
                  title="Voice input via Sarvam Dictate"
                  className="absolute right-2.5 bottom-2.5 rounded-lg bg-slate-800 p-1.5 text-orange-400 transition hover:bg-slate-700"
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>
            </div>

            {mode === 'preview' ? (
              <Link
                href="/generate"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400"
              >
                <LogIn className="h-4 w-4" />
                Sign in &amp; generate your custom plan
              </Link>
            ) : (
              <button
                type="submit"
                disabled={isGenerating}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Structuring with Sarvam 105B...
                  </>
                ) : (
                  <>
                    <Flame className="h-4 w-4" />
                    {`Generate ${selectedDistance} Plan (${daysPerWeek}d • ${surface})`}
                  </>
                )}
              </button>
            )}

            {errorMessage ? (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {errorMessage}
              </p>
            ) : null}
          </form>

          {/* Right: Structured Plan Format Output */}
          {(mode === 'preview' || isGenerating || generatedPlan) && (
            <ScrollReveal
              delayMs={140}
              className={`space-y-4 ${mode === 'full' ? 'lg:col-span-12' : 'lg:col-span-7'}`}
            >
              {(mode === 'preview' || generatedPlan) && (
                <>
                  {generatedPlan ? (
                    <p className="rounded-2xl border border-orange-500/20 bg-orange-500/5 px-5 py-4 text-sm leading-relaxed text-orange-100 lg:px-6 lg:py-5 lg:text-base">
                      {generatedPlan.encouragement}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950 px-5 py-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-xs font-bold text-orange-400">
                          {activeProgram.id} {generatedPlan ? 'Custom Plan' : 'Blueprint'}
                        </span>
                        {generatedPlan ? (
                          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                            <Sparkles className="h-3 w-3" />
                            Generated by Sarvam 105B
                          </span>
                        ) : null}
                        <span className="text-xs text-slate-400">
                          • {daysPerWeek} Sessions/Wk • Primary: {surface}
                        </span>
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-white">{displayedTitle}</h3>
                      {generatedPlan?.summary ? (
                        <p className="mt-2 text-sm leading-relaxed text-slate-300 lg:text-base">
                          {generatedPlan.summary}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </>
              )}

              {isGenerating ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-orange-500/30 bg-orange-500/10 px-5 py-4 text-sm text-orange-200">
                    <Loader2 className="h-5 w-5 animate-spin text-orange-400" />
                    <span>
                      Sarvam 105B is building your {daysPerWeek}-day {selectedDistance} block for{' '}
                      {surface.toLowerCase()} training...
                    </span>
                  </div>
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {Array.from({ length: daysPerWeek }).map((_, idx) => (
                      <ScrollReveal key={idx} delayMs={idx * 90}>
                        <div className="h-56 animate-pulse rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                          <div className="h-5 w-28 rounded bg-slate-800" />
                          <div className="mt-4 space-y-2.5">
                            <div className="h-9 rounded-lg bg-slate-900" />
                            <div className="h-12 rounded-lg bg-slate-900" />
                            <div className="h-9 rounded-lg bg-slate-900" />
                          </div>
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {displayedSessions.map((session, idx) => (
                    <ScrollReveal key={`${session.day}-${idx}`} delayMs={idx * 90}>
                      <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950 p-5 lg:p-6">
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-white">
                              {session.day}
                            </span>
                            <span
                              className={`text-sm font-bold ${
                                session.type === 'Rest' ? 'text-emerald-300' : 'text-orange-400'
                              }`}
                            >
                              {session.type}
                            </span>
                          </div>
                          {session.type === 'Rest' ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                              <Heart className="h-3 w-3" />
                              Recovery day
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                              <MapPin className="h-3 w-3 text-emerald-400" />
                              {session.surface}
                            </span>
                          )}
                        </div>

                        {session.type === 'Rest' ? (
                          <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm leading-relaxed text-slate-200 lg:text-base">
                            <p className="font-semibold text-emerald-300">Recovery focus</p>
                            <p className="mt-2">{session.mainSet}</p>
                          </div>
                        ) : (
                          <div className="mt-4 space-y-3 text-sm leading-relaxed lg:text-base">
                            <div className="rounded-lg bg-slate-900/80 p-3">
                              <span className="font-semibold text-slate-400">Warm-up: </span>
                              <span className="text-slate-200">{session.warmup}</span>
                            </div>
                            <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-3">
                              <span className="font-semibold text-orange-300">Main Set: </span>
                              <span className="font-medium text-white">{session.mainSet}</span>
                            </div>
                            <div className="rounded-lg bg-slate-900/80 p-3">
                              <span className="font-semibold text-slate-400">Cooldown: </span>
                              <span className="text-slate-200">{session.cooldown}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 border-t border-slate-800/80 pt-3 text-sm leading-relaxed text-slate-300 lg:text-base">
                        <span className="font-semibold text-slate-300">Coach Note: </span>
                        {session.coachNote}
                      </div>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              )}
              {generatedPlan ? <PlanAudioPlayer plan={generatedPlan} /> : null}
              {generatedPlan ? (
                <button
                  type="button"
                  onClick={() => exportPlanPdf(generatedPlan)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 px-5 py-3 text-sm font-semibold text-orange-200 transition hover:border-orange-400 hover:bg-orange-500/20 sm:w-auto"
                >
                  <Download className="h-4 w-4" />
                  Download plan as PDF
                </button>
              ) : null}
            </ScrollReveal>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
