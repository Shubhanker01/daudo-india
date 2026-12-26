'use client';

import dynamic from 'next/dynamic';

const ContourMeshBackground = dynamic(
  () => import('./ContourMeshBackground').then((mod) => mod.ContourMeshBackground),
  {
    ssr: false,
    loading: () => <div className="pointer-events-none fixed inset-0 z-0 bg-slate-950" />,
  }
);

export function DynamicContourMeshBackground() {
  return <ContourMeshBackground />;
}
