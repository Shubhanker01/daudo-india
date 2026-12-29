import type { ReactNode } from 'react';
import { io } from 'next/cache';
import { getAuthenticatedContext, SIGN_IN_REQUIRED_MESSAGE } from '../lib/supabase/auth';

export async function FeatureAuthGuard({ children }: { children: ReactNode }) {
  await io();
  const auth = await getAuthenticatedContext();
  if (!auth) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-slate-200 sm:px-6" role="alert">
        {SIGN_IN_REQUIRED_MESSAGE}
      </div>
    );
  }

  return children;
}

export function FeatureAuthFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 text-center text-slate-400 sm:px-6" role="status">
      Checking your sign-in...
    </div>
  );
}
