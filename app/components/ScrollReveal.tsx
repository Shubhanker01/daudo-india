'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

export function ScrollReveal({ children, delayMs = 0, className = '' }: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const startY = prefersReducedMotion ? 0 : -24;

  return (
    <motion.div
      className={className}
      initial={{ opacity: prefersReducedMotion ? 1 : 0, y: startY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.55,
        delay: prefersReducedMotion ? 0 : delayMs / 1000,
        ease: 'easeOut',
      }}
    >
      {children}
    </motion.div>
  );
}
