'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { RUNNING_ACTIVITY_LEVELS, type RunningActivityId } from './RunningHeatmap';

interface ActivityLog {
  date: string;
  activity: RunningActivityId;
}

interface RecentActivityLogsProps {
  entries: ActivityLog[];
}

const PAGE_SIZE = 10;

export function RecentActivityLogs({ entries }: RecentActivityLogsProps) {
  const [page, setPage] = useState(1);
  const recentEntries = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const totalPages = Math.max(1, Math.ceil(recentEntries.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstEntryIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleEntries = recentEntries.slice(firstEntryIndex, firstEntryIndex + PAGE_SIZE);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
      <div className="border-b border-slate-800 px-5 py-4 sm:px-6">
        <h2 className="text-lg font-bold text-white">Recent activity logs</h2>
        <p className="mt-1 text-sm text-slate-400">Your latest activity, newest first.</p>
      </div>

      {recentEntries.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-400 sm:px-6">
          No activity logs yet.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[24rem] text-left text-sm">
              <thead className="bg-slate-900/70 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold sm:px-6">
                    Date
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold sm:px-6">
                    Activity
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {visibleEntries.map((entry) => {
                  const activity = RUNNING_ACTIVITY_LEVELS.find(
                    (item) => item.id === entry.activity
                  );

                  return (
                    <tr key={entry.date} className="text-slate-200">
                      <td className="whitespace-nowrap px-5 py-3.5 text-slate-300 sm:px-6">
                        {new Date(`${entry.date}T12:00:00`).toLocaleDateString('en-IN', {
                          timeZone: 'UTC',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="px-5 py-3.5 sm:px-6">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-sm"
                            style={{ backgroundColor: activity?.color }}
                            aria-hidden="true"
                          />
                          {activity?.label ?? entry.activity}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-3 sm:px-6">
            <p className="text-xs text-slate-400">
              Showing {firstEntryIndex + 1}–
              {Math.min(firstEntryIndex + PAGE_SIZE, recentEntries.length)} of{' '}
              {recentEntries.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="min-w-14 text-center text-xs text-slate-400">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
