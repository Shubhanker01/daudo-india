'use client';

import { useEffect, useState } from 'react';
import { DISTANCE_PROGRAMS } from '../data/programs';

const DISTANCES = DISTANCE_PROGRAMS.map((program) => program.id);
const INTERVAL_MS = 2000;

export function AnimatedDistance() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % DISTANCES.length);
    }, INTERVAL_MS);

    return () => clearInterval(timer);
  }, []);

  const currentDistance = DISTANCES[index];

  return (
    <span className="inline-block min-w-[5.2ch] overflow-hidden align-bottom">
      <span
        key={currentDistance}
        className="animate-distance-enter inline-block bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent"
      >
        {currentDistance}.
      </span>
    </span>
  );
}
