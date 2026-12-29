import { Calendar } from 'lucide-react';
import { io } from 'next/cache';
import { Suspense } from 'react';
import { ScrollReveal } from './ScrollReveal';

async function CurrentYear() {
  await io();
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <ScrollReveal delayMs={80}>
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            ©{' '}
            <Suspense fallback={<span aria-hidden="true">2026</span>}>
              <CurrentYear />
            </Suspense>{' '}
            daudo India — Built for Sarvam Year-End Hackathon
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Calendar className="h-3.5 w-3.5 text-orange-400" />
            1600m • 3km • 5K • 10K • 21.1K • 42.2K
          </span>
        </div>
      </footer>
    </ScrollReveal>
  );
}
