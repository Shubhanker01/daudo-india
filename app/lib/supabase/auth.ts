import { NextResponse } from 'next/server';
import { createClient } from './server';

export const SIGN_IN_REQUIRED_MESSAGE = 'You must first sign in to access this feature.';

export async function getAuthenticatedContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? { supabase, user } : null;
}

export function signInRequiredResponse() {
  return NextResponse.json({ error: SIGN_IN_REQUIRED_MESSAGE }, { status: 401 });
}
