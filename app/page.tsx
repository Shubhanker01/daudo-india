import dynamic from 'next/dynamic';
import { Hero } from './components/Hero';
import { GoogleOneTap } from './components/GoogleOneTap';
import { Navbar } from './components/Navbar';

const PlanBuilder = dynamic(
  () => import('./components/PlanBuilder').then((mod) => mod.PlanBuilder),
  {
    loading: () => (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40" />
      </div>
    ),
  }
);

const SarvamStack = dynamic(
  () => import('./components/SarvamStack').then((mod) => mod.SarvamStack),
  {
    loading: () => (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="h-36 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40" />
      </div>
    ),
  }
);

const Footer = dynamic(
  () => import('./components/Footer').then((mod) => mod.Footer),
  {
    loading: () => (
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500" />
    ),
  }
);

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-100 selection:bg-orange-500 selection:text-white">
      <GoogleOneTap />
      <Navbar />
      <Hero />
      <PlanBuilder />
      <SarvamStack />
      <Footer />
    </div>
  );
}