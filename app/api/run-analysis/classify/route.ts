import { NextResponse, type NextRequest } from 'next/server';
import { getAuthenticatedContext, signInRequiredResponse } from '../../../lib/supabase/auth';

const ALLOWED_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
]);

const CLASSIFY_REQUEST = {
    config: {
        categories: [
            {
                type: 'running_activity_screenshot',
                description:
                    'App screenshot from Strava, Garmin, Coros, Apple Watch, or Nike Run Club showing a run with distance, pace, splits, or map.',
            },
            {
                type: 'race_timing_certificate',
                description:
                    'Official race result sheet, bib timing summary, or finish certificate showing event distance and net/gun time.',
            },
            {
                type: 'non_running_workout',
                description:
                    'Fitness or GPS export for cycling, swimming, gym lifting, or unrelated sports rather than running.',
            },
            {
                type: 'unrelated_document',
                description:
                    'Receipts, invoices, IDs, memes, chats, or photos with no running or workout timing data.',
            },
        ],
        unmatched_behavior: 'other',
    },
};

export async function POST(request: NextRequest) {
    if (!(await getAuthenticatedContext())) return signInRequiredResponse();

    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
        return NextResponse.json({ error: 'Please upload an image or PDF.' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
            { error: 'Unsupported file type. Use PNG, JPEG, WebP, or PDF.' },
            { status: 400 }
        );
    }

    const upstreamForm = new FormData();
    upstreamForm.append('file', file, file.name);
    upstreamForm.append('request', JSON.stringify(CLASSIFY_REQUEST));

    const res = await fetch('https://api.sarvam.ai/doc-ai/v1/job/classify', {
        method: 'POST',
        headers: {
            'api-subscription-key': process.env.SARVAM_API_KEY!,
        },
        body: upstreamForm,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        return NextResponse.json(
            { error: data?.message ?? 'Failed to start Document AI classification.' },
            { status: res.status }
        );
    }
    console.log(data);
    return NextResponse.json(data, { status: 200 });
}