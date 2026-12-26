import { NextResponse } from 'next/server';
import type { GeneratedPlanResponse } from '../generate/route';
import { parseGeneratedPlan } from '../../../lib/parseGeneratedPlan';
import {
  isSarvamTtsLanguage,
  SARVAM_TTS_LANGUAGES,
} from '../../../lib/sarvamLanguages';

interface GenerateTextPlanRequest {
  prompt?: string;
}

export async function POST(request: Request) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'SARVAM_API_KEY is not configured on the server.' },
      { status: 500 }
    );
  }

  let body: GenerateTextPlanRequest;
  try {
    body = (await request.json()) as GenerateTextPlanRequest;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const prompt = body.prompt?.trim();
  if (!prompt) {
    return NextResponse.json({ error: 'Tell us about the running plan you need.' }, { status: 400 });
  }
  if (prompt.length > 4000) {
    return NextResponse.json(
      { error: 'Your request must be 4,000 characters or fewer.' },
      { status: 400 }
    );
  }

  const systemPrompt = `You are an expert Indian running coach for daudo India.
Create a practical weekly running plan based on the athlete's request. Infer the target distance, schedule, goal, and constraints from their text. When a detail is missing, choose a conservative, sensible default.
Respond ONLY with a valid JSON object matching this exact schema:
{
  "encouragement": "A warm, personal 1-2 sentence message addressed directly to the athlete. Reference their stated goal or constraint and encourage steady, realistic progress without promising a result.",
  "languageCode": "${SARVAM_TTS_LANGUAGES.join(' | ')}",
  "title": "Short plan title",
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
Return 3 to 6 sessions spaced logically across the week.
Keep every JSON key and enum value exactly as written in English; do not translate them.
Set languageCode to the supported language that matches the athlete's request.
Write encouragement, title, summary, warmup, mainSet, cooldown, and coachNote in the same language as the athlete's request.
Address the athlete directly in the encouragement and make it specific to their request, not a generic slogan.
Make each workout detailed enough to follow without guessing, while keeping the overall week realistic and including recovery.
Escape quotes correctly and return valid JSON only, without markdown or extra text.`;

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
          { role: 'user', content: prompt },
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
        'You have a clear starting point for your training. Build consistency one session at a time, and adjust the effort to how you feel.',
      languageCode:
        parsed.languageCode && isSarvamTtsLanguage(parsed.languageCode)
          ? parsed.languageCode
          : 'en-IN',
      title: parsed.title || 'Your Custom Running Plan',
      summary: parsed.summary || 'A weekly plan tailored to your request.',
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
