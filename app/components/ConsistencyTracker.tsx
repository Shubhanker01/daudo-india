'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, CalendarDays, Save, Trash2 } from 'lucide-react';
import {
  RUNNING_ACTIVITY_LEVELS,
  RunningHeatmap,
  type HeatmapEntry,
  type RunningActivityId,
} from './RunningHeatmap';
import { RecentActivityLogs } from './RecentActivityLogs';
import { ActivityBasedPlanGenerator } from './ActivityBasedPlanGenerator';
import { SIGN_IN_REQUIRED_MESSAGE } from '../lib/supabase/auth-message';

interface ActivityLog {
  date: string;
  activity: RunningActivityId;
}

const STORAGE_KEY = 'daudo-running-consistency-v1';

function toLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isActivityLog(value: unknown): value is ActivityLog {
  if (!value || typeof value !== 'object') return false;
  const log = value as Partial<ActivityLog>;
  return (
    typeof log.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(log.date) &&
    RUNNING_ACTIVITY_LEVELS.some((activity) => activity.id === log.activity)
  );
}

export function ConsistencyTracker() {
  const [entries, setEntries] = useState<ActivityLog[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedActivity, setSelectedActivity] = useState<RunningActivityId>('easy');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [today, setToday] = useState('');

  useEffect(() => {
    try {
      const savedEntries = window.localStorage.getItem(STORAGE_KEY);
      let loadedEntries: ActivityLog[] = [];
      if (savedEntries) {
        const parsed: unknown = JSON.parse(savedEntries);
        if (!Array.isArray(parsed)) {
          throw new Error('Saved tracker data has an invalid format.');
        }
        loadedEntries = parsed.filter(isActivityLog);
        if (loadedEntries.length !== parsed.length) {
          throw new Error('Saved tracker data has an invalid format.');
        }
      }

      const currentDate = toLocalDateString(new Date());
      const currentLog = loadedEntries.find((entry) => entry.date === currentDate);
      setEntries(loadedEntries);
      setToday(currentDate);
      setSelectedDate(currentDate);
      if (currentLog) setSelectedActivity(currentLog.activity);
    } catch {
      setMessage('Could not load saved tracker data. Your new entries can still be recorded.');
      const currentDate = toLocalDateString(new Date());
      setToday(currentDate);
      setSelectedDate(currentDate);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const minDate = useMemo(() => {
    if (!today) return '';
    const firstDay = new Date(`${today}T12:00:00`);
    firstDay.setDate(firstDay.getDate() - 364);
    return toLocalDateString(firstDay);
  }, [today]);

  const heatmapData = useMemo(() => {
    if (!today) return [];
    const logsByDate = new Map(entries.map((entry) => [entry.date, entry.activity]));
    const date = new Date(`${today}T12:00:00`);
    date.setDate(date.getDate() - 364);

    const data: HeatmapEntry[] = [];
    for (let day = 0; day < 365; day += 1) {
      const dateString = toLocalDateString(date);
      const activityId = logsByDate.get(dateString);
      const activityLevel = RUNNING_ACTIVITY_LEVELS.find(
        (activity) => activity.id === activityId
      );

      data.push({
        date: dateString,
        count: activityId ? 1 : 0,
        level: activityLevel?.level ?? 0,
      });
      date.setDate(date.getDate() + 1);
    }
    return data;
  }, [entries, today]);

  const activityLabels = Object.fromEntries(
    RUNNING_ACTIVITY_LEVELS.map((activity) => [String(activity.level), activity.label])
  );

  const selectedEntry = entries.find((entry) => entry.date === selectedDate);
  const trackedDays = entries.filter((entry) => entry.date >= minDate && entry.date <= today).length;

  const saveEntry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDate || isSaving) return;

    setIsSaving(true);
    const requestBody = JSON.stringify({
      log_date: selectedDate,
      activity: selectedActivity,
    });

    try {
      const requestOptions = {
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      };
      let response = await fetch('/api/consistency', {
        ...requestOptions,
        method: 'POST',
      });

      if (response.status === 409) {
        response = await fetch('/api/consistency', {
          ...requestOptions,
          method: 'PUT',
        });
      }

      if (!response.ok) {
        setMessage(
          response.status === 401
            ? SIGN_IN_REQUIRED_MESSAGE
            : `Could not save your activity (request failed with status ${response.status}).`
        );
        return;
      }

      const updatedEntries = [
        ...entries.filter((entry) => entry.date !== selectedDate),
        { date: selectedDate, activity: selectedActivity },
      ].sort((a, b) => a.date.localeCompare(b.date));

      setEntries(updatedEntries);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEntries));
      } catch {
        setMessage('Your activity was saved, but could not be cached in this browser.');
        return;
      }

      setMessage('Your activity was saved.');
    } catch {
      setMessage('Could not save your activity. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteEntry = () => {
    const updatedEntries = entries.filter((entry) => entry.date !== selectedDate);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEntries));
      setEntries(updatedEntries);
      setSelectedActivity('easy');
      setMessage('The activity entry was removed.');
    } catch {
      setMessage('Could not update your tracker. Please try again.');
    }
  };

  return (
    <section className="border-y border-slate-800/80 bg-slate-900/40 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-orange-400 uppercase">
            <Activity className="h-4 w-4" />
            Running consistency
          </span>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Consistency Tracker</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Record a run, recovery session, or rest day and see your training consistency over the
            last year. Entries are saved in this browser.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
              <CalendarDays className="h-4 w-4 text-orange-400" />
              Last 365 days
            </div>
            {isLoaded ? (
              <RunningHeatmap data={heatmapData} activityLabels={activityLabels} />
            ) : (
              <div className="h-40 animate-pulse rounded-2xl border border-slate-800 bg-slate-950" />
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {RUNNING_ACTIVITY_LEVELS.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3"
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-sm"
                  style={{ backgroundColor: activity.color }}
                  aria-hidden="true"
                />
                <span className="text-sm text-slate-200">
                  <span className="font-semibold">{activity.label}</span>
                  <span className="ml-2 text-slate-500">Level {activity.level}</span>
                </span>
              </div>
            ))}
          </div>

          <RecentActivityLogs entries={entries} />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <form
              onSubmit={saveEntry}
              className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-5 sm:p-6"
            >
              <div>
                <h2 className="text-lg font-bold text-white">Log a day</h2>
                <p className="mt-1 text-sm text-slate-400">
                  One entry per date. Saving again replaces that day’s activity.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium text-slate-300">
                  <span>Date</span>
                  <input
                    type="date"
                    required
                    min={minDate}
                    max={today}
                    value={selectedDate}
                    onChange={(event) => {
                      const date = event.target.value;
                      setSelectedDate(date);
                      const existingEntry = entries.find((entry) => entry.date === date);
                      setSelectedActivity(existingEntry?.activity ?? 'easy');
                      setMessage(null);
                    }}
                    disabled={!isLoaded}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-slate-100 focus:border-orange-500 focus:outline-none"
                  />
                </label>

                <label className="space-y-2 text-sm font-medium text-slate-300">
                  <span>Activity</span>
                  <select
                    value={selectedActivity}
                    onChange={(event) => {
                      const activity = RUNNING_ACTIVITY_LEVELS.find(
                        (candidate) => candidate.id === event.target.value
                      );
                      if (activity) setSelectedActivity(activity.id);
                      setMessage(null);
                    }}
                    disabled={!isLoaded}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-slate-100 focus:border-orange-500 focus:outline-none"
                  >
                    {RUNNING_ACTIVITY_LEVELS.map((activity) => (
                      <option key={activity.id} value={activity.id}>
                        {activity.label} · Level {activity.level}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={!isLoaded || isSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? 'Saving...' : 'Save activity'}
                </button>
                {selectedEntry ? (
                  <button
                    type="button"
                    onClick={deleteEntry}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove entry
                  </button>
                ) : null}
                <span aria-live="polite" className="text-sm text-slate-400">
                  {message}
                </span>
              </div>
            </form>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 sm:p-6">
              <p className="text-sm font-medium text-slate-400">Tracked days</p>
              <p className="mt-2 text-4xl font-bold text-white">{trackedDays}</p>
              <p className="mt-1 text-sm text-slate-500">including planned rest days</p>
            </div>
          </div>

          <ActivityBasedPlanGenerator />
        </div>
      </div>
    </section>
  );
}
