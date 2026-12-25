import Link from 'next/link';
import { ChevronRight, Sparkles } from 'lucide-react';
import { AnimatedDistance } from './AnimatedDistance';
import { DynamicRunningTrackCanvas } from './DynamicRunningTrackCanvas';

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-slate-800/80 pt-16 pb-24 sm:pt-24 sm:pb-32">
      <DynamicRunningTrackCanvas />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/60 via-slate-950/75 to-slate-950" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/90 px-3.5 py-1.5 text-xs font-medium text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-orange-400" />
            <span>दौड़ो Smarter • Built for Indian Roads, Tracks & Grass Grounds</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Structured running plans for{' '}
            <AnimatedDistance />
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            <strong>daudo India</strong> builds adaptive, science-backed running blocks tailored to
            your target distance, preferred training surface, and daily recovery—with Hindi &
            English voice tweaks powered by Sarvam AI.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/generate"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/20 transition hover:bg-orange-400"
            >
              Generate Workout Plan
              <ChevronRight className="h-4 w-4" />
            </Link>
            <a
              href="#distances"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              Explore 6 Race Distances
            </a>
          </div>

          {/* Quick Capability Pills */}
          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-6 sm:max-w-lg">
            <div>
              <div className="text-xl font-bold text-white">6 Distances</div>
              <div className="text-xs text-slate-400">1600m sprint to Full Marathon</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">Surface-Aware</div>
              <div className="text-xs text-slate-400">Road, Grass & Synthetic Track</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">Voice-First</div>
              <div className="text-xs text-slate-400">Sarvam Dictate + Bulbul Audio</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
