'use client';

import { useState } from 'react';
import { Activity, CalendarDays, Loader2, Sparkles } from 'lucide-react';
import type { ActivityBasedPlan } from '../api/plan/generate-activity/route';

export function ActivityBasedPlanGenerator() {
  const [plan, setPlan] = useState<ActivityBasedPlan | null>(null);
  const [activitiesUsed, setActivitiesUsed] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const generatePlan = async () => {
    setIsGenerating(true);
    setPlan(null);
    setActivitiesUsed(null);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/plan/generate-activity', {
        method: 'POST',
      });
      const result = (await response.json()) as {
        plan?: ActivityBasedPlan;
        activitiesUsed?: number;
        error?: string;
      };

      if (!response.ok || !result.plan) {
        throw new Error(result.error || 'Could not generate an activity-based plan.');
      }

      setPlan(result.plan);
      setActivitiesUsed(result.activitiesUsed ?? 0);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not generate an activity-based plan.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="border-y border-slate-800/80 bg-slate-950/60 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-orange-400 uppercase">
            <Activity className="h-4 w-4" />
            Consistency-based coaching
          </span>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Plan from your recent activity
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Build a safe, adaptive week using up to your 10 most recent activity logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void generatePlan()}
          disabled={isGenerating}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Building your week...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Plan Based on Activity Data
            </>
          )}
        </button>

        {errorMessage ? (
          <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300" role="alert">
            {errorMessage}
          </p>
        ) : null}

        {plan ? (
          <div className="mt-8 space-y-5" aria-live="polite">
            <div className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <p className="text-xs font-semibold tracking-wide text-orange-400 uppercase">
                  Readiness
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{plan.readinessNote}</p>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide text-orange-400 uppercase">
                  Weekly focus
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{plan.focusTheme}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Based on {activitiesUsed} recent {activitiesUsed === 1 ? 'activity' : 'activities'}.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {plan.days.map((day) => (
                <article
                  key={day.day}
                  className="rounded-2xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-orange-400" />
                    <h3 className="font-bold text-white">{day.day}</h3>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-orange-300">{day.activity}</p>
                  <p className="mt-1 text-sm text-slate-200">{day.durationOrDistance}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{day.purpose}</p>
                </article>
              ))}
            </div>

            <p className="rounded-2xl border border-orange-500/20 bg-orange-500/5 px-5 py-4 text-sm leading-relaxed text-orange-100">
              <span className="font-semibold">Coach summary: </span>
              {plan.spokenSummary}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
