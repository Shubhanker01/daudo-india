'use client';

import { cloneElement } from 'react';
import { ActivityCalendar, type Activity } from 'react-activity-calendar';
import {
  RUNNING_ACTIVITY_LEVELS,
  type RunningActivityLevel,
} from '../data/runningActivities';

export { RUNNING_ACTIVITY_LEVELS } from '../data/runningActivities';
export type { RunningActivityId, RunningActivityLevel } from '../data/runningActivities';

export interface HeatmapEntry extends Activity {
  level: RunningActivityLevel;
}

interface RunningHeatmapProps {
  data: HeatmapEntry[];
  activityLabels: Record<string, string>;
}

export function RunningHeatmap({ data, activityLabels }: RunningHeatmapProps) {
  const entriesByDate = new Map(data.map((entry) => [entry.date, entry]));

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 sm:p-5">
      <ActivityCalendar
        data={data}
        minLevel={0}
        maxLevel={5}
        colorScheme="dark"
        theme={{
          dark: RUNNING_ACTIVITY_LEVELS.map((activity) => activity.color),
        }}
        labels={{
          totalCount: '{{count}} days tracked in the last year',
          legend: { less: 'Rest', more: 'Hard session' },
        }}
        tooltips={{
          activity: {
            text: (activity) => {
              const entry = entriesByDate.get(activity.date);
              const label = entry ? activityLabels[String(entry.level)] : null;
              return `${activity.date}: ${activity.count > 0 && label ? label : 'No activity logged'}`;
            },
          },
        }}
        renderBlock={(block, activity) =>
          activity.level === 0 && activity.count > 0
            ? cloneElement(block, { stroke: '#94a3b8', strokeWidth: 1.5 })
            : block
        }
        blockSize={13}
        blockMargin={4}
        fontSize={12}
        showColorLegend={false}
      />
    </div>
  );
}
