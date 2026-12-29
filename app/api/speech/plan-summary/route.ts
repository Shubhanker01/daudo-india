import { NextResponse } from 'next/server';
import { getAuthenticatedContext, signInRequiredResponse } from '../../../lib/supabase/auth';
import {
  isSarvamTtsLanguage,
  type SarvamTtsLanguage,
} from '../../../lib/sarvamLanguages';

const MAX_TEXT_LENGTH = 3500;
const GENERIC_ERROR = 'Something went wrong. Please try again.';

interface SpeechRequest {
  text?: string;
  languageCode?: string;
}

export async function POST(request: Request) {
  if (!(await getAuthenticatedContext())) return signInRequiredResponse();

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  let body: SpeechRequest;
  try {
    body = (await request.json()) as SpeechRequest;
  } catch {
    return NextResponse.json({ error: 'Invalid request. Please try again.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || typeof body.text !== 'string') {
    return NextResponse.json({ error: 'Invalid request. Please try again.' }, { status: 400 });
  }

  const text = body.text.trim();
  if (!text || text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: 'The audio summary is empty or too long. Please try again.' },
      { status: 400 }
    );
  }

  const languageCode: SarvamTtsLanguage =
    typeof body.languageCode === 'string' && isSarvamTtsLanguage(body.languageCode)
      ? body.languageCode
      : 'en-IN';

  try {
    const response = await fetch('https://api.sarvam.ai/text-to-speech/stream', {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        language_code: languageCode,
        model: 'bulbul:v3',
        speaker: 'shubh',
        output_audio_codec: 'mp3',
      }),
    });

    if (!response.ok || !response.body) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
    }

    return new Response(response.body, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
  }
}
