'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AudioLines, Flame, LogIn, MapPin, Mic } from 'lucide-react';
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

  const activeProgram =
    DISTANCE_PROGRAMS.find((p) => p.id === selectedDistance) ?? DISTANCE_PROGRAMS[3];

  const handleGeneratePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    // Hook your POST /api/plan/generate (Sarvam 105B) call here
    setTimeout(() => {
      setIsGenerating(false);
    }, 500);
  };

  return (
    <section
      id="plan-generator"
      className="border-y border-slate-800/80 bg-slate-900/40 py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10">
          <span className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
            Interactive Generator Format
          </span>
          <h2 className="mt-1 text-3xl font-bold text-white">
            Configure your block & preview the session blueprint
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Every generated plan outputs strict, actionable blocks—Warm-up, Main Set, Cooldown,
            Surface tag, and Coach Note—ready for spoken pre-run briefings.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Generator Controls */}
          <form
            onSubmit={handleGeneratePreview}
            className="space-y-5 rounded-2xl border border-slate-800 bg-slate-950 p-6 lg:col-span-5"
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
                    onClick={() => onSelectDistance(d.id)}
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400 disabled:opacity-60"
              >
                <Flame className="h-4 w-4" />
                {isGenerating
                  ? 'Structuring with Sarvam 105B...'
                  : `Generate ${selectedDistance} Plan (${daysPerWeek}d • ${surface})`}
              </button>
            )}
          </form>

          {/* Right: Structured Plan Format Output */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950 px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-xs font-bold text-orange-400">
                    {activeProgram.id} Blueprint
                  </span>
                  <span className="text-xs text-slate-400">
                    • {daysPerWeek} Sessions/Wk • Primary: {surface}
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-white">{activeProgram.label}</h3>
              </div>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:border-amber-400/50"
              >
                <AudioLines className="h-4 w-4" />
                Listen via Bulbul TTS
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {activeProgram.sampleSchedule.map((session) => (
                <div
                  key={session.day}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-white">
                          {session.day}
                        </span>
                        <span className="text-sm font-bold text-orange-400">{session.type}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                        <MapPin className="h-3 w-3 text-emerald-400" />
                        {session.surface}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-xs">
                      <div className="rounded-lg bg-slate-900/80 p-2">
                        <span className="font-semibold text-slate-400">Warm-up: </span>
                        <span className="text-slate-200">{session.warmup}</span>
                      </div>
                      <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-2">
                        <span className="font-semibold text-orange-300">Main Set: </span>
                        <span className="font-medium text-white">{session.mainSet}</span>
                      </div>
                      <div className="rounded-lg bg-slate-900/80 p-2">
                        <span className="font-semibold text-slate-400">Cooldown: </span>
                        <span className="text-slate-200">{session.cooldown}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-300">Coach Note: </span>
                    {session.coachNote}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
