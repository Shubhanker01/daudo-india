'use client';

import dynamic from 'next/dynamic';

const AuthRoadCanvas = dynamic(
  () => import('./AuthRoadCanvas').then((mod) => mod.AuthRoadCanvas),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 -z-10 h-full w-full bg-slate-950" />,
  }
);

export function DynamicAuthRoadCanvas() {
  return <AuthRoadCanvas />;
}
