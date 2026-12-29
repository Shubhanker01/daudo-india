import { NextResponse } from 'next/server';
import { createClient } from './server';
import { SIGN_IN_REQUIRED_MESSAGE } from './auth-message';

export { SIGN_IN_REQUIRED_MESSAGE } from './auth-message';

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
