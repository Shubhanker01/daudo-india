'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { DistanceId } from '../data/programs';

const DistancesSection = dynamic(
  () => import('./DistancesSection').then((mod) => mod.DistancesSection),
  {
    loading: () => (
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40" />
      </section>
    ),
  }
);

const PlanGeneratorSection = dynamic(
  () => import('./PlanGeneratorSection').then((mod) => mod.PlanGeneratorSection),
  {
    loading: () => (
      <section className="border-y border-slate-800/80 bg-slate-900/40 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-950/60" />
        </div>
      </section>
    ),
  }
);

export function PlanBuilder() {
  const [selectedDistance, setSelectedDistance] = useState<DistanceId>('10K');

  const handleSelectDistanceAndScroll = (id: DistanceId) => {
    setSelectedDistance(id);
    const generatorEl = document.getElementById('plan-generator');
    generatorEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <DistancesSection
        selectedDistance={selectedDistance}
        onSelectDistance={handleSelectDistanceAndScroll}
      />
      <PlanGeneratorSection
        selectedDistance={selectedDistance}
        onSelectDistance={setSelectedDistance}
      />
    </>
  );
}
