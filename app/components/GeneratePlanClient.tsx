'use client';

import { useState } from 'react';
import type { DistanceId } from '../data/programs';
import { PlanGeneratorSection } from './PlanGeneratorSection';

export function GeneratePlanClient() {
  const [selectedDistance, setSelectedDistance] = useState<DistanceId>('10K');

  return (
    <PlanGeneratorSection
      selectedDistance={selectedDistance}
      onSelectDistance={setSelectedDistance}
      mode="full"
    />
  );
}
