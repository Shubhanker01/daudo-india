'use client';

import Link from 'next/link';
import { Activity, Footprints, Timer } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import { ScrollReveal } from './ScrollReveal';

const squiggleVariants: Variants = {
  rest: { pathLength: 0, opacity: 0 },
  hover: {
    pathLength: 1,
    opacity: 0.75,
    transition: {
      pathLength: { duration: 0.8, ease: 'easeInOut' },
      opacity: { duration: 0.2 },
    },
  },
};

export function SarvamStack() {
  const features = [
    {
      href: '/generate',
      title: 'Plan Generator',
      description:
        'Build a personalized weekly running plan around your target distance, schedule, and training surface.',
      icon: Timer,
      iconClassName: 'text-orange-400',
    },
    {
      href: '/consistency',
      title: 'Consistency Tracker',
      description:
        'Log your training days, track your running streak, and generate a plan informed by recent activity.',
      icon: Activity,
      iconClassName: 'text-amber-400',
    },
    {
      href: '/run-analysis',
      title: 'Run Analysis',
      description:
        'Review your run and get coaching insights to help guide your next training decisions.',
      icon: Footprints,
      iconClassName: 'text-emerald-400',
    },
  ];

  return (
    <section id="sarvam-stack" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="grid gap-6 md:grid-cols-3">
        {features.map(({ href, title, description, icon: Icon, iconClassName }, index) => (
          <ScrollReveal key={href} delayMs={index * 100}>
            <motion.div initial="rest" whileHover="hover" className="h-full">
              <Link
                href={href}
                className="group relative block h-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40 p-6 transition hover:-translate-y-1 hover:border-orange-500/50 hover:bg-slate-900/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
              >
                <motion.svg
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 h-14 w-28"
                  viewBox="0 0 120 60"
                  fill="none"
                >
                  <motion.path
                    d="M4 42C16 4 26 57 40 30S62 7 73 33 94 52 116 16"
                    variants={squiggleVariants}
                    stroke="rgb(251 146 60)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </motion.svg>
                <Icon className={`h-6 w-6 ${iconClassName}`} />
                <h3 className="mt-3 text-base font-bold text-white transition group-hover:text-orange-200">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">{description}</p>
              </Link>
            </motion.div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
