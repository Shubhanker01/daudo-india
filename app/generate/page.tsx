import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/Navbar';

const GeneratePlanClient = dynamic(
  () => import('../components/GeneratePlanClient').then((mod) => mod.GeneratePlanClient),
  {
    loading: () => (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40" />
      </div>
    ),
  }
);

const Footer = dynamic(
  () => import('../components/Footer').then((mod) => mod.Footer),
  {
    loading: () => (
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500" />
    ),
  }
);

export default function GeneratePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-orange-500 selection:text-white">
      <Navbar />

      <main>
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-orange-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>

        <GeneratePlanClient />
      </main>

      <Footer />
    </div>
  );
}
