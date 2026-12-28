'use client';

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { NavbarAuthButton } from './NavbarAuthButton';

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-200 transition hover:bg-slate-800 hover:text-white md:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <Link href="/" className="-ml-2 flex items-center">
              <Image
                src="/daudo_india_logo.svg"
                alt="Daudo India"
                width={220}
                height={67}
                priority
                className="h-9 w-auto sm:h-10"
              />
            </Link>
          </div>

          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <Link href="/#distances" className="transition hover:text-orange-400">
              Race Plans
            </Link>
            <Link href="/generate" className="transition hover:text-orange-400">
              Plan Generator
            </Link>
            <Link href="/consistency" className="transition hover:text-orange-400">
              Consistency Tracker
            </Link>
            <Link href="/run-analysis" className="transition hover:text-orange-400">
              Run analysis
            </Link>
            <Link href="/#sarvam-stack" className="transition hover:text-orange-400">
              Voice Coach
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <NavbarAuthButton />
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
          />
          <aside
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-slate-800 bg-slate-950 shadow-2xl"
          >
            <div className="flex h-[4.25rem] items-center justify-between border-b border-slate-800 px-4">
              <Link href="/" onClick={() => setIsMenuOpen(false)} aria-label="Daudo India home">
                <Image
                  src="/daudo_india_logo.svg"
                  alt="Daudo India"
                  width={220}
                  height={67}
                  className="h-9 w-auto"
                />
              </Link>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 p-4 text-sm text-slate-200">
              <Link
                href="/#distances"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-3 transition hover:bg-slate-800 hover:text-orange-400"
              >
                Race Plans
              </Link>
              <Link
                href="/generate"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-3 transition hover:bg-slate-800 hover:text-orange-400"
              >
                Plan Generator
              </Link>
              <Link
                href="/consistency"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-3 transition hover:bg-slate-800 hover:text-orange-400"
              >
                Consistency Tracker
              </Link>
              <Link
                href="/run-analysis"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-3 transition hover:bg-slate-800 hover:text-orange-400"
              >
                Run analysis
              </Link>
              <Link
                href="/#sarvam-stack"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-3 transition hover:bg-slate-800 hover:text-orange-400"
              >
                Voice Coach
              </Link>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
