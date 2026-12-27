'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, User } from 'lucide-react';
import { createClient } from '../lib/supabase/client';

export function NavbarAuthButton() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setEmail(user?.email ?? null);
      setIsLoaded(true);
    };

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
      setIsLoaded(true);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setEmail(null);
    router.refresh();
  };

  if (isLoaded && email) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/profile"
          title={email}
          aria-label={`Signed in as ${email}`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-orange-500/40 bg-slate-900 text-sm font-medium text-slate-100 transition hover:border-orange-400 hover:bg-slate-800"
        >
          <User className="h-4 w-4 text-orange-400" />
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          title="Sign out"
          aria-label="Sign out"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/profile"
        title="Profile"
        aria-label="Profile"
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-100 transition hover:border-orange-500/60 hover:bg-slate-800"
      >
        <User className="h-4 w-4 text-orange-400" />
      </Link>
      <Link
        href="/auth"
        title="Sign in with Google"
        className="hidden items-center rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-orange-500/60 hover:bg-slate-800 sm:inline-flex"
      >
        Sign in with Google
      </Link>
    </div>
  );
}
