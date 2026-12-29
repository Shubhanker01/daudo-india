export const RUNNING_ACTIVITY_LEVELS = [
  { id: 'rest', level: 0, label: 'Rest Day', color: '#0f172a' },
  { id: 'recovery', level: 1, label: 'Recovery Day', color: '#14532d' },
  { id: 'easy', level: 2, label: 'Slow easy run', color: '#65a30d' },
  { id: 'tempo-long', level: 3, label: 'Tempo / Long Run', color: '#c2410c' },
  { id: 'threshold', level: 4, label: 'Threshold Run', color: '#ea580c' },
  { id: 'intervals', level: 5, label: 'Interval Run', color: '#f97316' },
] as const;

export type RunningActivityLevel = (typeof RUNNING_ACTIVITY_LEVELS)[number]['level'];
export type RunningActivityId = (typeof RUNNING_ACTIVITY_LEVELS)[number]['id'];
export type RunningActivityLabel = (typeof RUNNING_ACTIVITY_LEVELS)[number]['label'];
