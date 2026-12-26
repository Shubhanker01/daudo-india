import type { GeneratedPlanResponse } from '../api/plan/generate/route';
import type { WorkoutSession } from '../data/programs';

type ParsedGeneratedPlan = Partial<GeneratedPlanResponse> & Pick<GeneratedPlanResponse, 'sessions'>;
type JsonRecord = Record<string, unknown>;

const VALID_DAYS = new Set(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
const VALID_TYPES = new Set(['Intervals', 'Easy', 'Tempo', 'Long Run', 'Rest']);
const VALID_SURFACES = new Set(['Road', 'Grass', 'Track']);
const TEMPLATE_VALUES = new Set([
  'short block title',
  'short plan title',
  'a clear overview of the week\'s training focus and how the sessions work together',
  '1-2 sentence physiological summary of this week',
  '1-2 sentence summary',
  'a specific, personal message for the athlete',
  'a warm, personal 1-2 sentence message addressed directly to the athlete. reference their stated goal or constraint and encourage steady, realistic progress without promising a result.',
  'detailed duration or distance, effort, and relevant dynamic drills',
  'detailed workout with distance or duration, repetitions, recovery, and effort/pace guidance',
  'detailed easy cooldown duration or distance and relevant mobility',
  'one specific, actionable cue or recovery reminder for this session',
  'specific warm-up distance/time and drills',
  'specific workout intervals, pace effort, or aerobic distance',
  'specific cooldown and mobility',
  'concise actionable coaching cue',
]);

function isRecord(value: unknown): value is JsonRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isUsableText(value: unknown): value is string {
  const normalized = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return (
    normalized.length > 0 &&
    !TEMPLATE_VALUES.has(normalized) &&
    !normalized.startsWith('a clear overview of') &&
    !normalized.startsWith('detailed ') &&
    !normalized.startsWith('specific ') &&
    !normalized.startsWith('a warm, personal ')
  );
}

function isWorkoutSession(value: unknown): value is WorkoutSession {
  if (!isRecord(value)) return false;

  return (
    typeof value.day === 'string' &&
    VALID_DAYS.has(value.day) &&
    typeof value.type === 'string' &&
    VALID_TYPES.has(value.type) &&
    typeof value.surface === 'string' &&
    VALID_SURFACES.has(value.surface) &&
    isUsableText(value.warmup) &&
    isUsableText(value.mainSet) &&
    isUsableText(value.cooldown) &&
    isUsableText(value.coachNote)
  );
}

export function parseGeneratedPlan(content: string): ParsedGeneratedPlan | null {
  const fencedContent = content.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = (fencedContent ?? content).trim();
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace <= firstBrace) return null;

  try {
    const parsed: unknown = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    if (!isRecord(parsed) || !isUsableText(parsed.title) || !isUsableText(parsed.summary)) {
      return null;
    }

    if (!Array.isArray(parsed.sessions) || parsed.sessions.length === 0) return null;

    const sessions = parsed.sessions.filter(isWorkoutSession);
    if (sessions.length !== parsed.sessions.length) return null;

    return {
      ...parsed,
      encouragement: isUsableText(parsed.encouragement) ? parsed.encouragement : undefined,
      sessions,
    } as ParsedGeneratedPlan;
  } catch {
    return null;
  }
}
