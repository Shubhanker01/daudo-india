'use client';

import { useEffect, useRef } from 'react';

export function CursorSpotlight() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    let pointerX = 0;
    let pointerY = 0;
    let animationFrame = 0;

    const renderPosition = () => {
      spotlight.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      spotlight.style.opacity = '1';
      animationFrame = 0;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;

      pointerX = event.clientX;
      pointerY = event.clientY;

      if (!animationFrame) animationFrame = requestAnimationFrame(renderPosition);
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        spotlight.style.opacity = '0';
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerout', handlePointerOut);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerout', handlePointerOut);
    };
  }, []);

  return <div ref={spotlightRef} className="cursor-spotlight" aria-hidden="true" />;
}
