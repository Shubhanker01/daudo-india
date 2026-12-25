'use client';

import { ChevronRight } from 'lucide-react';
import { DISTANCE_PROGRAMS, type DistanceId } from '../data/programs';

interface DistancesSectionProps {
  selectedDistance: DistanceId;
  onSelectDistance: (id: DistanceId) => void;
}

const ORBIT_RADIUS = 290;

export function DistancesSection({
  selectedDistance,
  onSelectDistance,
}: DistancesSectionProps) {
  const activeProgram =
    DISTANCE_PROGRAMS.find((p) => p.id === selectedDistance) ?? DISTANCE_PROGRAMS[0];

  return (
    <section id="distances" className="mx-auto max-w-6xl overflow-hidden px-4 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-wider text-orange-400 uppercase">
            Training Programs
          </span>
          <h2 className="mt-1 text-3xl font-bold text-white">
            Every distance, structured down to the split.
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-400">
          Hover to pause the loop and select any race category to load its physiological focus
          and sample weekly workout structure.
        </p>
      </div>

      {/* Desktop: Floating circular orbit loop */}
      <div className="orbit-container relative mx-auto mt-14 hidden h-[760px] w-full max-w-[820px] items-center justify-center md:flex">
        {/* Soft center glow & circular track rings */}
        <div className="pointer-events-none absolute h-[580px] w-[580px] rounded-full border border-dashed border-orange-500/25" />
        <div className="pointer-events-none absolute h-[430px] w-[430px] rounded-full border border-slate-800/80" />
        <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />

        {/* Center hub showing selected program */}
        <div className="pointer-events-none z-10 flex h-40 w-40 flex-col items-center justify-center rounded-full border border-orange-500/30 bg-slate-950/90 p-4 text-center shadow-lg shadow-orange-500/10 backdrop-blur-md">
          <span className="text-[10px] font-semibold tracking-widest text-orange-400 uppercase">
            Selected
          </span>
          <span className="mt-1 text-2xl font-extrabold text-white">{activeProgram.id}</span>
          <span className="mt-0.5 text-[11px] text-slate-400">{activeProgram.duration}</span>
        </div>

        {/* Rotating orbit ring carrying all 6 cards */}
        <div className="animate-orbit absolute inset-0">
          {DISTANCE_PROGRAMS.map((program, idx) => {
            const angleDeg = (idx / DISTANCE_PROGRAMS.length) * 360 - 90;
            const angleRad = (angleDeg * Math.PI) / 180;
            const x = Math.cos(angleRad) * ORBIT_RADIUS;
            const y = Math.sin(angleRad) * ORBIT_RADIUS;
            const isSelected = program.id === selectedDistance;

            return (
              <div
                key={program.id}
                className="absolute top-1/2 left-1/2"
                style={{
                  transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                }}
              >
                {/* Counter-rotate so cards always remain upright */}
                <div className="animate-orbit-reverse">
                  <div
                    className="animate-card-float"
                    style={{ animationDelay: `${idx * -0.75}s` }}
                  >
                    <div
                      onClick={() => onSelectDistance(program.id)}
                      className={`group w-56 cursor-pointer rounded-2xl border p-4 backdrop-blur-md transition duration-300 hover:scale-105 ${
                        isSelected
                          ? 'border-orange-500 bg-slate-900/95 shadow-xl shadow-orange-500/20'
                          : 'border-slate-800 bg-slate-900/80 hover:border-orange-400/60 hover:bg-slate-900/95'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xl font-extrabold text-white">{program.id}</span>
                        <span className="rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-orange-300">
                          {program.duration}
                        </span>
                      </div>

                      <div className="mt-1.5 text-[11px] font-medium text-slate-400">
                        {program.tag}
                      </div>
                      <h3 className="mt-0.5 text-sm font-semibold text-slate-100">
                        {program.label}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {program.focus}
                      </p>

                      <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-orange-400 transition group-hover:translate-x-0.5">
                        Load template
                        <ChevronRight className="h-3 w-3" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile: Responsive floating grid fallback */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 md:hidden">
        {DISTANCE_PROGRAMS.map((program, idx) => {
          const isSelected = program.id === selectedDistance;
          return (
            <div
              key={program.id}
              onClick={() => onSelectDistance(program.id)}
              style={{ animationDelay: `${idx * -0.7}s` }}
              className={`animate-card-float group cursor-pointer rounded-2xl border p-6 transition ${
                isSelected
                  ? 'border-orange-500 bg-slate-900 shadow-lg shadow-orange-500/10'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl font-extrabold text-white">{program.id}</span>
                <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-orange-300">
                  {program.duration}
                </span>
              </div>

              <div className="mt-2 text-xs font-medium text-slate-400">{program.tag}</div>
              <h3 className="mt-1 text-lg font-semibold text-slate-100">{program.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{program.focus}</p>

              <div className="mt-4 border-t border-slate-800 pt-3 text-xs text-slate-300">
                <span className="font-semibold text-orange-400">Key Sessions: </span>
                {program.keyWorkouts}
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-orange-400 transition group-hover:translate-x-0.5">
                Load {program.id} generator template
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
