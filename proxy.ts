import { NextResponse, type NextRequest } from 'next/server';
import { SIGN_IN_REQUIRED_MESSAGE } from './app/lib/supabase/auth-message';

export function proxy(request: NextRequest) {
  const hasSupabaseAuthCookie = request.cookies
    .getAll()
    .some(({ name }) => /^sb-[^-]+-auth-token(?:\.\d+)?$/.test(name));

  if (!hasSupabaseAuthCookie) {
    return NextResponse.json(
      { error: SIGN_IN_REQUIRED_MESSAGE },
      { status: 401 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
