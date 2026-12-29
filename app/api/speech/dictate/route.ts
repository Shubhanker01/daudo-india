import { NextResponse } from 'next/server';
import { getAuthenticatedContext, signInRequiredResponse } from '../../../lib/supabase/auth';

const MAX_AUDIO_SIZE = 15 * 1024 * 1024;
const SUPPORTED_AUDIO_TYPES = new Set([
  'audio/webm',
  'video/webm',
  'audio/mp4',
  'audio/x-m4a',
]);
const GENERIC_ERROR = 'Something went wrong. Please try again.';

export async function POST(request: Request) {
  if (!(await getAuthenticatedContext())) return signInRequiredResponse();

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid audio upload.' }, { status: 400 });
  }

  const audio = formData.get('file');
  if (!(audio instanceof File) || audio.size === 0) {
    return NextResponse.json(
      { error: 'Please record your voice and try again.' },
      { status: 400 }
    );
  }
  if (audio.size > MAX_AUDIO_SIZE) {
    return NextResponse.json(
      { error: 'Recording is too large. Please try a shorter one.' },
      { status: 413 }
    );
  }

  const mediaType = audio.type.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!SUPPORTED_AUDIO_TYPES.has(mediaType)) {
    return NextResponse.json(
      { error: 'Unsupported recording format. Please record again and retry.' },
      { status: 415 }
    );
  }

  const sarvamFormData = new FormData();
  const normalizedAudio = new File([audio], audio.name || 'recording.webm', { type: mediaType });
  sarvamFormData.append('file', normalizedAudio);
  sarvamFormData.append('model', 'saaras:v4');
  sarvamFormData.append('mode', 'transcribe');
  sarvamFormData.append('language_code', 'unknown');

  try {
    const response = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: { 'api-subscription-key': apiKey },
      body: sarvamFormData,
    });

    if (!response.ok) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
    }

    const result = (await response.json()) as { transcript?: string };
    if (!result.transcript?.trim()) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
    }

    return NextResponse.json({ transcript: result.transcript });
  } catch {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }
}
