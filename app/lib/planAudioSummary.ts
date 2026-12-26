import type { GeneratedPlanResponse } from '../api/plan/generate/route';

function shorten(text: unknown, maxLength: number) {
  const normalized = typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function summarizeField(label: string, value: unknown, maxLength: number) {
  const text = shorten(value, maxLength);
  return text ? `${label}: ${text}` : '';
}

export function createPlanAudioSummary(plan: GeneratedPlanResponse) {
  const title = shorten(plan.title, 100);
  const introduction = [
    shorten(plan.encouragement, 180),
    title ? `Your plan is called ${title}.` : '',
    shorten(plan.summary, 300),
    'Here are your planned sessions.',
  ]
    .filter(Boolean)
    .join(' ');
  const sessionCount = Math.max(plan.sessions.length, 1);
  const characterBudget = Math.max(
    0,
    Math.floor(
      (3400 - introduction.length - sessionCount * 180) / sessionCount
    )
  );
  const sessionSummaries = plan.sessions.map((session) => {
    if (!session) return '';

    if (session.type === 'Rest') {
      return [
        `${shorten(session.day, 20)}: Rest and recovery.`,
        summarizeField('Recovery focus', session.mainSet, 180),
        summarizeField('Coach note', session.coachNote, 100),
      ]
        .filter(Boolean)
        .join(' ');
    }

    const warmupLength = Math.floor(characterBudget * 0.15);
    const mainSetLength = Math.floor(characterBudget * 0.4);
    const cooldownLength = Math.floor(characterBudget * 0.15);
    const coachNoteLength = Math.floor(characterBudget * 0.18);
    const header = [shorten(session.day, 20), shorten(session.type, 50), shorten(session.surface, 30)]
      .filter(Boolean)
      .join(', ');
    const fields = [
      summarizeField('Warm-up', session.warmup, warmupLength),
      summarizeField('Main set', session.mainSet, mainSetLength),
      summarizeField('Cooldown', session.cooldown, cooldownLength),
      summarizeField('Coach note', session.coachNote, coachNoteLength),
    ].filter(Boolean);

    return [header, ...fields].filter(Boolean).join('. ');
  });

  const summary = [introduction, ...sessionSummaries].filter(Boolean).join(' ');
  return summary.length <= 3400 ? summary : `${summary.slice(0, 3399).trimEnd()}…`;
}
