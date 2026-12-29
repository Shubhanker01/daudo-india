import { NextResponse, type NextRequest } from 'next/server';
import { getAuthenticatedContext, signInRequiredResponse } from '../../../lib/supabase/auth';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const PROCESSING_STATUSES = new Set(['accepted', 'pending', 'running']);
const COMPLETED_STATUSES = new Set(['completed', 'partially_completed']);
const FAILED_STATUSES = new Set(['failed', 'cancelled', 'rejected']);

const EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    activity_date: {
      type: 'string',
      description: 'Run date in YYYY-MM-DD format, only if visible.',
    },
    distance: {
      type: 'number',
      description: 'Total run distance as a number, only if visible.',
    },
    distance_unit: {
      type: 'string',
      description: 'Unit shown for the total distance, such as km or mi.',
    },
    duration: {
      type: 'string',
      description: 'Total run duration in the format shown, only if visible.',
    },
    average_pace: {
      type: 'string',
      description: 'Average pace in the format shown, only if visible.',
    },
    splits: {
      type: 'array',
      description: 'Visible lap or split details, if present.',
      items: {
        type: 'object',
        properties: {
          split: {
            type: 'string',
            description: 'Split or lap label, such as 1 km or mile 2.',
          },
          distance: {
            type: 'number',
            description: 'Split distance as a number, if shown.',
          },
          duration: {
            type: 'string',
            description: 'Split duration in the format shown, if shown.',
          },
          pace: {
            type: 'string',
            description: 'Split pace in the format shown, if shown.',
          },
        },
      },
    },
    average_heart_rate_bpm: {
      type: 'number',
      description: 'Average heart rate in beats per minute, only if visible.',
    },
    max_heart_rate_bpm: {
      type: 'number',
      description: 'Maximum heart rate in beats per minute, only if visible.',
    },
    calories: {
      type: 'number',
      description: 'Calories burned as a number, only if visible.',
    },
    elevation_gain: {
      type: 'number',
      description: 'Elevation gain as a number, only if visible.',
    },
    elevation_unit: {
      type: 'string',
      description: 'Unit shown for elevation gain, such as m or ft.',
    },
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function isValidJobId(jobId: string) {
  return jobId.length <= 200 && /^[a-zA-Z0-9_-]+$/.test(jobId);
}

export async function POST(request: NextRequest) {
  if (!(await getAuthenticatedContext())) return signInRequiredResponse();

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse('Choose an image or PDF file to analyze.', 400);
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return errorResponse('Choose an image or PDF file to analyze.', 400);
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return errorResponse('Choose a supported image or PDF file.', 400);
  }

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return errorResponse('Metric extraction is temporarily unavailable.', 503);
  }

  const extractionForm = new FormData();
  extractionForm.append('file', file, file.name);
  extractionForm.append('schema', JSON.stringify(EXTRACTION_SCHEMA));
  extractionForm.append('language', 'en-IN');
  extractionForm.append(
    'instructions',
    'Extract only values explicitly visible in the file. Do not infer or calculate metrics. Preserve the units shown and return null for values that are not visible.'
  );

  try {
    const response = await fetch('https://api.sarvam.ai/doc-ai/v1/job/extract', {
      method: 'POST',
      headers: { 'api-subscription-key': apiKey },
      body: extractionForm,
      cache: 'no-store',
    });
    if (!response.ok) {
      return errorResponse('We could not extract metrics from this file.', 502);
    }

    const payload: unknown = await response.json().catch(() => null);
    if (!isRecord(payload) || typeof payload.job_id !== 'string' || !payload.job_id.trim()) {
      return errorResponse('We could not extract metrics from this file.', 502);
    }

    return NextResponse.json({ job_id: payload.job_id });
  } catch {
    return errorResponse('We could not extract metrics from this file.', 502);
  }
}

export async function GET(request: NextRequest) {
  if (!(await getAuthenticatedContext())) return signInRequiredResponse();

  const jobId = request.nextUrl.searchParams.get('job_id')?.trim();
  if (!jobId) {
    return errorResponse('A job ID is required.', 400);
  }
  if (!isValidJobId(jobId)) {
    return errorResponse('A valid job ID is required.', 400);
  }

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return errorResponse('Metric extraction is temporarily unavailable.', 503);
  }

  const headers = { 'api-subscription-key': apiKey };
  const jobUrl = `https://api.sarvam.ai/doc-ai/v1/job/${encodeURIComponent(jobId)}`;

  try {
    const statusResponse = await fetch(`${jobUrl}/status`, {
      headers,
      cache: 'no-store',
    });
    if (!statusResponse.ok) {
      return errorResponse('We could not extract metrics from this file.', 502);
    }

    const statusPayload: unknown = await statusResponse.json().catch(() => null);
    if (!isRecord(statusPayload) || typeof statusPayload.status !== 'string') {
      return errorResponse('We could not extract metrics from this file.', 502);
    }
    if (statusPayload.pipeline !== 'extract') {
      return errorResponse('We could not extract metrics from this file.', 422);
    }

    if (PROCESSING_STATUSES.has(statusPayload.status)) {
      return NextResponse.json({ status: 'processing' }, { status: 202 });
    }
    if (FAILED_STATUSES.has(statusPayload.status)) {
      return errorResponse('We could not extract metrics from this file.', 422);
    }
    if (!COMPLETED_STATUSES.has(statusPayload.status)) {
      return errorResponse('We could not extract metrics from this file.', 502);
    }

    const resultResponse = await fetch(`${jobUrl}/results`, {
      headers,
      cache: 'no-store',
    });
    if (resultResponse.status === 409) {
      return NextResponse.json({ status: 'processing' }, { status: 202 });
    }
    if (!resultResponse.ok) {
      return errorResponse('We could not extract metrics from this file.', 502);
    }

    const resultPayload: unknown = await resultResponse.json().catch(() => null);
    if (
      !isRecord(resultPayload) ||
      resultPayload.type !== 'extract' ||
      !isRecord(resultPayload.result)
    ) {
      return errorResponse('We could not extract metrics from this file.', 502);
    }
    return NextResponse.json({
      status: 'completed',
      metrics: resultPayload.result,
    });
  } catch {
    return errorResponse('We could not extract metrics from this file.', 502);
  }
}
