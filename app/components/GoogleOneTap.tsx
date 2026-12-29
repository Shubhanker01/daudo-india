'use client';

import { useCallback, useEffect, useRef } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { createClient } from '../lib/supabase/client';

async function generateNonce(): Promise<[string, string]> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const nonce = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce));
  const hashedNonce = Array.from(new Uint8Array(hashBuffer), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
  return [nonce, hashedNonce];
}

export function GoogleOneTap() {
  const router = useRouter();
  const initializingRef = useRef(false);
  const initializedRef = useRef(false);

  const initializeOneTap = useCallback(async () => {
    if (initializingRef.current || initializedRef.current) return;
    const gsi = (window as unknown as { google?: { accounts?: { id?: any } } }).google?.accounts?.id;
    if (!gsi) return;

    initializingRef.current = true;
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        initializedRef.current = true;
        return;
      }

      const [nonce, hashedNonce] = await generateNonce();

      gsi.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: async (response: { credential: string }) => {
          const { error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: response.credential,
            nonce,
          });
          if (!error) {
            router.push('/generate');
            router.refresh();
          }
        },
        nonce: hashedNonce,
        use_fedcm_for_prompt: true,
      });

      initializedRef.current = true;
      gsi.prompt();
    } finally {
      initializingRef.current = false;
    }
  }, [router]);

  useEffect(() => {
    void initializeOneTap();
    return () => {
      const gsi = (window as unknown as { google?: { accounts?: { id?: any } } }).google?.accounts?.id;
      gsi?.cancel?.();
    };
  }, [initializeOneTap]);

  return (
    <Script
      src="https://accounts.google.com/gsi/client"
      strategy="afterInteractive"
      onLoad={() => {
        void initializeOneTap();
      }}
    />
  );
}