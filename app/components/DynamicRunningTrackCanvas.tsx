'use client';

import dynamic from 'next/dynamic';

const RunningTrackCanvas = dynamic(
  () => import('./RunningTrackCanvas').then((mod) => mod.RunningTrackCanvas),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 -z-10 h-full w-full bg-slate-950" />,
  }
);

export function DynamicRunningTrackCanvas() {
  return <RunningTrackCanvas />;
}
