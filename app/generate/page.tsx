import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowLeft, AudioLines } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { FeatureAuthFallback, FeatureAuthGuard } from '../components/FeatureAuthGuard';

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
    <div className="min-h-screen bg-transparent text-slate-100 selection:bg-orange-500 selection:text-white">
      <Navbar />

      <Suspense fallback={<FeatureAuthFallback />}>
        <FeatureAuthGuard>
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
            <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
              <Link
                href="/generate/text"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-orange-500/50 hover:text-orange-300"
              >
                <AudioLines className="h-4 w-4" />
                Prefer a text or voice prompt? Try this generator
              </Link>
            </div>
          </main>
        </FeatureAuthGuard>
      </Suspense>

      <Footer />
    </div>
  );
}
