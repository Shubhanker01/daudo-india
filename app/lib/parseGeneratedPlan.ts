import type { GeneratedPlanResponse } from '../api/plan/generate/route';

type ParsedGeneratedPlan = Partial<GeneratedPlanResponse> & Pick<GeneratedPlanResponse, 'sessions'>;

export function parseGeneratedPlan(content: string): ParsedGeneratedPlan | null {
  const fencedContent = content.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = (fencedContent ?? content).trim();
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace <= firstBrace) return null;

  try {
    const parsed: unknown = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      !Array.isArray((parsed as { sessions?: unknown }).sessions) ||
      (parsed as { sessions: unknown[] }).sessions.length === 0
    ) {
      return null;
    }

    return parsed as ParsedGeneratedPlan;
  } catch {
    return null;
  }
}
