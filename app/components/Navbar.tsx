import Link from 'next/link';
import { NavbarAuthButton } from './NavbarAuthButton';

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 font-bold text-slate-950 shadow-lg shadow-orange-500/25">
            d
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">
              daudo <span className="text-orange-400">India</span>
            </span>
            <span className="ml-2 hidden rounded-full border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-[11px] font-medium text-orange-300 sm:inline-block">
              Powered by Sarvam AI
            </span>
          </div>
        </Link>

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
          <Link href="/#sarvam-stack" className="transition hover:text-orange-400">
            Voice Coach
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/consistency"
            className="text-sm text-slate-300 transition hover:text-orange-400 md:hidden"
          >
            Tracker
          </Link>
          <NavbarAuthButton />
        </div>
      </div>
    </header>
  );
}
