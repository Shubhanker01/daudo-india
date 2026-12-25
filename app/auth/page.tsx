import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { DynamicAuthRoadCanvas } from '../components/DynamicAuthRoadCanvas';
import { GoogleOneTap } from '../components/GoogleOneTap';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { Navbar } from '../components/Navbar';

export default function AuthPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 selection:bg-orange-500 selection:text-white">
      <Navbar />

      <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-20 sm:px-6">
        <DynamicAuthRoadCanvas />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/70 via-slate-950/50 to-slate-950/90" />

        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-orange-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-8 shadow-2xl shadow-black/50 backdrop-blur-md">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-300">
              <Sparkles className="h-3.5 w-3.5" />
              daudo India Account
            </div>

            <h1 className="text-2xl font-bold text-white">Sign in or create an account</h1>
            <p className="mt-2 text-sm text-slate-300">
              Continue with Google to save your adaptive running plans and voice coach tweaks.
            </p>

            <GoogleSignInButton />
            <GoogleOneTap />

            <p className="mt-4 text-center text-xs text-slate-400">
              By continuing, you agree to start building your custom training block on daudo India.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
