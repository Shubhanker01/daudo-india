import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { Navbar } from '../../components/Navbar';
import { FeatureAuthFallback, FeatureAuthGuard } from '../../components/FeatureAuthGuard';

const TextPlanGenerator = dynamic(
  () => import('../../components/TextPlanGenerator').then((mod) => mod.TextPlanGenerator),
  {
    loading: () => (
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40" />
      </div>
    ),
  }
);

const Footer = dynamic(
  () => import('../../components/Footer').then((mod) => mod.Footer),
  {
    loading: () => (
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500" />
    ),
  }
);

export default function TextGeneratePage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-100 selection:bg-orange-500 selection:text-white">
      <Navbar />
      <Suspense fallback={<FeatureAuthFallback />}>
        <FeatureAuthGuard>
          <main>
            <TextPlanGenerator />
          </main>
        </FeatureAuthGuard>
      </Suspense>
      <Footer />
    </div>
  );
}
