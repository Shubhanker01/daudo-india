import { NextResponse, type NextRequest } from 'next/server';
import { getAuthenticatedContext, signInRequiredResponse } from '../../../lib/supabase/auth';

const RUNNING_RELATED_TYPES = new Set([
  'running_activity_screenshot',
  'race_timing_certificate',
]);
const PROCESSING_STATUSES = new Set(['accepted', 'pending', 'running']);
const COMPLETED_STATUSES = new Set(['completed', 'partially_completed']);
const FAILED_STATUSES = new Set(['failed', 'cancelled', 'rejected']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  if (!(await getAuthenticatedContext())) return signInRequiredResponse();

  const jobId = request.nextUrl.searchParams.get('job_id')?.trim();
  if (!jobId) {
    return errorResponse('A job ID is required.', 400);
  }

  if (jobId.length > 200 || !/^[a-zA-Z0-9_-]+$/.test(jobId)) {
    return errorResponse('A valid job ID is required.', 400);
  }

  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return errorResponse('Run analysis is temporarily unavailable.', 503);
  }

  const headers = { 'api-subscription-key': apiKey };
  const jobUrl = `https://api.sarvam.ai/doc-ai/v1/job/${encodeURIComponent(jobId)}`;

  try {
    const statusResponse = await fetch(`${jobUrl}/status`, {
      headers,
      cache: 'no-store',
    });
    if (!statusResponse.ok) {
      return errorResponse('We could not analyze this file.', 502);
    }

    const statusPayload: unknown = await statusResponse.json().catch(() => null);
    if (!isRecord(statusPayload) || typeof statusPayload.status !== 'string') {
      return errorResponse('We could not analyze this file.', 502);
    }

    if (statusPayload.type !== 'classify') {
      return errorResponse('We could not analyze this file.', 422);
    }

    if (PROCESSING_STATUSES.has(statusPayload.status)) {
      return NextResponse.json({ status: 'processing' }, { status: 202 });
    }

    if (FAILED_STATUSES.has(statusPayload.status)) {
      return errorResponse('We could not analyze this file.', 422);
    }

    if (!COMPLETED_STATUSES.has(statusPayload.status)) {
      return errorResponse('We could not analyze this file.', 502);
    }

    const resultResponse = await fetch(`${jobUrl}/results`, {
      headers,
      cache: 'no-store',
    });
    if (resultResponse.status === 409) {
      return NextResponse.json({ status: 'processing' }, { status: 202 });
    }
    if (!resultResponse.ok) {
      return errorResponse('We could not analyze this file.', 502);
    }

    const resultPayload: unknown = await resultResponse.json().catch(() => null);
    if (!isRecord(resultPayload) || !isRecord(resultPayload.result)) {
      return errorResponse('We could not analyze this file.', 502);
    }

    const category = resultPayload.result.type;
    if (typeof category !== 'string') {
      return errorResponse('We could not analyze this file.', 502);
    }

    return NextResponse.json({
      status: 'completed',
      classification: {
        category,
        isRunningRelated: RUNNING_RELATED_TYPES.has(category),
      },
    });
  } catch {
    return errorResponse('We could not analyze this file.', 502);
  }
}
