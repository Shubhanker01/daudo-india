'use client';

import { useCallback, useEffect } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { createClient } from '../lib/supabase/client';

async function generateNonce(): Promise<[string, string]> {
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
    const encoder = new TextEncoder();
    const encodedNonce = encoder.encode(nonce);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encodedNonce);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashedNonce = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    return [nonce, hashedNonce];
}

export function GoogleOneTap() {
    const router = useRouter();

    const initializeOneTap = useCallback(async () => {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (session) return; // Already signed in

        const [nonce, hashedNonce] = await generateNonce();

        // @ts-expect-error Google GIS global
        window.google?.accounts.id.initialize({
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

        // @ts-expect-error Google GIS global
        window.google?.accounts.id.prompt();
    }, [router]);

    useEffect(() => {
        // @ts-expect-error Google GIS global
        if (window.google?.accounts?.id) {
            void initializeOneTap();
        }
    }, [initializeOneTap]);

    return (
        <Script
            src="https://accounts.google.com/gsi/client"
            strategy="afterInteractive"
            onLoad={initializeOneTap}
        />
    );
}