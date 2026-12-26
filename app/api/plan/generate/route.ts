import { NextResponse } from 'next/server';
import type { DistanceId, SurfaceType, WorkoutSession } from '../../../data/programs';
import { parseGeneratedPlan } from '../../../lib/parseGeneratedPlan';
import {
  isSarvamTtsLanguage,
  SARVAM_TTS_LANGUAGES,
  type SarvamTtsLanguage,
} from '../../../lib/sarvamLanguages';

interface GeneratePlanRequest {
  distance?: DistanceId;
  surface?: SurfaceType;
  daysPerWeek?: number;
  goalNote?: string;
}

export interface GeneratedPlanResponse {
  encouragement: string;
  languageCode: SarvamTtsLanguage;
  title: string;
  summary: string;
  sessions: WorkoutSession[];
}

const VALID_DISTANCES = new Set<DistanceId>(['1600m', '3km', '5K', '10K', '21.1K', '42.2K']);
const VALID_SURFACES = new Set<SurfaceType>(['Road', 'Grass', 'Track']);

export async function POST(request: Request) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'SARVAM_API_KEY is not configured on the server.' },
      { status: 500 }
    );
  }

  let body: GeneratePlanRequest;
  try {
    body = (await request.json()) as GeneratePlanRequest;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const distance: DistanceId =
    body.distance && VALID_DISTANCES.has(body.distance) ? body.distance : '10K';
  const surface: SurfaceType =
    body.surface && VALID_SURFACES.has(body.surface) ? body.surface : 'Road';
  const daysPerWeek = Math.min(6, Math.max(3, Number(body.daysPerWeek) || 4));
  const goalNote = (body.goalNote ?? '').trim() || `Structured ${distance} training block`;

  const systemPrompt = `You are an elite Indian running coach for daudo India.
Generate a structured ${daysPerWeek}-session weekly training block in strict JSON format.
Every session must be practical for Indian roads, synthetic tracks, and grass grounds.
Respond ONLY with a valid JSON object matching this exact schema:
{
  "encouragement": "A warm, personal 1-2 sentence message addressed directly to the athlete. Reference their stated goal or constraint and encourage steady, realistic progress without promising a result.",
  "languageCode": "${SARVAM_TTS_LANGUAGES.join(' | ')}",
  "title": "Short block title",
  "summary": "A clear overview of the week's training focus and how the sessions work together",
  "sessions": [
    {
      "day": "Mon | Tue | Wed | Thu | Fri | Sat | Sun",
      "type": "Intervals | Easy | Tempo | Long Run | Rest",
      "surface": "Road | Grass | Track",
      "warmup": "Detailed duration or distance, effort, and relevant dynamic drills",
      "mainSet": "Detailed workout with distance or duration, repetitions, recovery, and effort/pace guidance",
      "cooldown": "Detailed easy cooldown duration or distance and relevant mobility",
      "coachNote": "One specific, actionable cue or recovery reminder for this session"
    }
  ]
}
Return exactly ${daysPerWeek} items in "sessions", spaced logically across the week.
Keep every JSON key and enum value exactly as written in English; do not translate them.
Set languageCode to the supported language that matches the athlete's goal and constraints.
Write encouragement, title, summary, warmup, mainSet, cooldown, and coachNote in the same language as the athlete's goal and constraints.
Address the athlete directly in the encouragement and make it specific to their goal or constraint, not a generic slogan.
Make each workout detailed enough to follow without guessing, while keeping the overall week realistic and including recovery.
Escape quotes correctly and return valid JSON only, without markdown or extra text.`;

  const userPrompt = `Create a ${daysPerWeek}-day weekly running plan for:
- Target Distance: ${distance}
- Primary Surface: ${surface} (mix in Grass for recovery days when helpful)
- Athlete Goal & Constraints: ${goalNote}`;

  try {
    const sarvamResponse = await fetch('https://api.sarvam.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sarvam-105b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.4,
      }),
    });

    if (!sarvamResponse.ok) {
      const errorText = await sarvamResponse.text();
      return NextResponse.json(
        { error: `Sarvam API error (${sarvamResponse.status}): ${errorText || 'Request failed'}` },
        { status: 502 }
      );
    }

    const data = (await sarvamResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json(
        { error: 'Sarvam API returned an empty response.' },
        { status: 502 }
      );
    }

    const parsed = parseGeneratedPlan(rawContent);
    if (!parsed) {
      return NextResponse.json(
        { error: 'Could not create a valid plan. Please try again.' },
        { status: 502 }
      );
    }

    const plan: GeneratedPlanResponse = {
      encouragement:
        parsed.encouragement ||
        `You're taking a great first step toward your ${distance} goal. Build consistency one session at a time, and adjust the effort to how you feel.`,
      languageCode:
        parsed.languageCode && isSarvamTtsLanguage(parsed.languageCode)
          ? parsed.languageCode
          : 'en-IN',
      title: parsed.title || `${distance} Custom Block`,
      summary: parsed.summary || `Tailored ${daysPerWeek}-day ${surface} plan for ${distance}.`,
      sessions: parsed.sessions,
    };
    return NextResponse.json({ plan });
  } catch {
    return NextResponse.json(
      { error: 'Could not create a valid plan. Please try again.' },
      { status: 502 }
    );
  }
}
