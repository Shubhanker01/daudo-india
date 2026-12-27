import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { ArrowLeft, Mail, UserRound } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { createClient } from '../lib/supabase/server';

export const metadata: Metadata = {
  title: 'Profile | Daudo India',
};

function metadataString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function profileImageUrl(value: unknown): string | null {
  const imageUrl = metadataString(value);
  if (!imageUrl) return null;

  try {
    const url = new URL(imageUrl);
    return url.protocol === 'https:' ? imageUrl : null;
  } catch {
    return null;
  }
}

async function ProfileContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <section className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950/90 p-7 text-center shadow-2xl shadow-black/30 sm:p-9">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400">
          <UserRound className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-white">Your Daudo profile</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          Sign in or create an account with Google to view your profile details and save your
          activity.
        </p>
        <Link
          href="/auth"
          className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400"
        >
          Sign in or sign up with Google
        </Link>
      </section>
    );
  }

  const metadata = user.user_metadata ?? {};
  const firstName = metadataString(metadata.full_name) ?? metadataString(metadata.name);
  const givenName = metadataString(metadata.given_name);
  const familyName = metadataString(metadata.family_name);
  const nameFromParts = [givenName, familyName]
    .filter((name): name is string => Boolean(name))
    .join(' ');
  const displayName =
    firstName ?? (nameFromParts || user.email?.split('@')[0] || 'Daudo runner');
  const avatarUrl =
    profileImageUrl(metadata.avatar_url) ?? profileImageUrl(metadata.picture);

  return (
    <section className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-950/90 p-6 shadow-2xl shadow-black/30 sm:p-8">
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={`${displayName}'s profile`}
            width={96}
            height={96}
            unoptimized
            className="h-24 w-24 rounded-full border border-slate-700 object-cover"
          />
        ) : (
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-orange-400">
            <UserRound className="h-10 w-10" />
          </div>
        )}
        <div>
          <p className="text-sm font-medium text-orange-400">Daudo India account</p>
          <h1 className="mt-1 text-2xl font-bold text-white">{displayName}</h1>
        </div>
      </div>

      <div className="mt-7 border-t border-slate-800 pt-6">
        <h2 className="text-sm font-semibold text-slate-300">Account details</h2>
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</p>
          <p className="mt-2 flex items-center gap-2 break-all text-sm text-slate-100">
            <Mail className="h-4 w-4 shrink-0 text-orange-400" />
            {user.email ?? 'Email unavailable'}
          </p>
        </div>
      </div>
    </section>
  );
}

function ProfileLoading() {
  return (
    <div
      role="status"
      aria-label="Loading profile"
      className="h-72 w-full max-w-2xl animate-pulse rounded-2xl border border-slate-800 bg-slate-900/70"
    />
  );
}

export default function ProfilePage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100 selection:bg-orange-500 selection:text-white">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 py-12 sm:px-6 sm:py-16">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 self-start text-sm font-medium text-slate-300 transition hover:text-orange-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
        <Suspense fallback={<ProfileLoading />}>
          <ProfileContent />
        </Suspense>
      </main>
    </div>
  );
}
