import { NextResponse } from 'next/server';
import {
  RUNNING_ACTIVITY_LEVELS,
  type RunningActivityLevel,
  type RunningActivityLabel,
} from '../../../data/runningActivities';
import { getAuthenticatedContext, signInRequiredResponse } from '../../../lib/supabase/auth';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

interface ActivityLog {
  date: string;
  activity: RunningActivityLabel;
  level: RunningActivityLevel;
}

interface ActivityBasedPlanDay {
  day: (typeof DAYS)[number];
  activity: RunningActivityLabel;
  durationOrDistance: string;
  purpose: string;
}

export interface ActivityBasedPlan {
  readinessNote: string;
  focusTheme: string;
  days: ActivityBasedPlanDay[];
  spokenSummary: string;
}

function getDaysSinceLastLog(date: string | undefined, today: string) {
  if (!date) return null;
  const dateMilliseconds = Date.parse(`${date}T00:00:00.000Z`);
  const todayMilliseconds = Date.parse(`${today}T00:00:00.000Z`);
  return Math.max(0, Math.floor((todayMilliseconds - dateMilliseconds) / 86_400_000));
}

function planDay(
  day: (typeof DAYS)[number],
  activity: RunningActivityLabel,
  durationOrDistance: string,
  purpose: string
): ActivityBasedPlanDay {
  return { day, activity, durationOrDistance, purpose };
}

function createPlan(
  recentLogs: ActivityLog[],
  hardSessionsCount: number,
  daysSinceLastLog: number | null
): ActivityBasedPlan {
  const needsConservativeStart =
    recentLogs.length < 3 || (daysSinceLastLog !== null && daysSinceLastLog >= 5);
  const latestHardSession = recentLogs.find((log) => log.level >= 3);
  const qualityActivity: RunningActivityLabel =
    latestHardSession?.activity === 'Interval Run' ? 'Threshold Run' : 'Tempo / Long Run';

  let readinessNote: string;
  let focusTheme: string;
  let days: ActivityBasedPlanDay[];

  if (needsConservativeStart) {
    readinessNote =
      recentLogs.length === 0
        ? 'No recent activity is logged, so this plan starts gently. Log a few sessions to get more tailored progression.'
        : daysSinceLastLog !== null && daysSinceLastLog >= 5
          ? `Your last logged activity was ${daysSinceLastLog} days ago. Ease back in before adding intensity.`
          : `Only ${recentLogs.length} recent activities are logged. This week prioritizes consistency over intensity.`;
    focusTheme = 'Gentle return and aerobic consistency';
    days = [
      planDay('Mon', 'Recovery Day', '15–25 min gentle walking or mobility', 'Ease into the week without adding training stress.'),
      planDay('Tue', 'Rest Day', 'Rest; optional easy 10–15 min walk', 'Give your legs time to recover.'),
      planDay('Wed', 'Slow easy run', '20–25 min at conversational effort', 'Rebuild easy running rhythm; stop if anything feels painful.'),
      planDay('Thu', 'Rest Day', 'Rest or light mobility', 'Allow recovery after returning to running.'),
      planDay('Fri', 'Recovery Day', '15–25 min gentle walk', 'Keep movement comfortable and relaxed.'),
      planDay('Sat', 'Slow easy run', '20–30 min at conversational effort', 'Repeat an easy effort only if Wednesday felt comfortable.'),
      planDay('Sun', 'Rest Day', 'Rest; optional gentle walk', 'Finish the week recovered and ready to build gradually.'),
    ];
  } else if (hardSessionsCount >= 3) {
    readinessNote = `Your recent logs include ${hardSessionsCount} hard sessions among the latest ${recentLogs.length}. This week reduces intensity and emphasizes recovery.`;
    focusTheme = 'Aerobic base and recovery (80/20)';
    days = [
      planDay('Mon', 'Recovery Day', '20–30 min gentle walking or mobility', 'Start with low-stress movement after the recent hard sessions.'),
      planDay('Tue', 'Slow easy run', '25–35 min at conversational effort', 'Keep effort relaxed to support aerobic recovery.'),
      planDay('Wed', 'Rest Day', 'Rest or light mobility', 'Absorb the easy running without adding intensity.'),
      planDay('Thu', 'Tempo / Long Run', '30–40 min relaxed, conversational long run', 'Keep this controlled and aerobic; no fast finish.'),
      planDay('Fri', 'Recovery Day', '15–25 min gentle walk', 'Promote recovery after the longer run.'),
      planDay('Sat', 'Slow easy run', '25–35 min at conversational effort', 'Build easy aerobic time without chasing pace.'),
      planDay('Sun', 'Rest Day', 'Rest; optional easy walk', 'Protect recovery before the next training week.'),
    ];
  } else {
    readinessNote = `Your latest ${recentLogs.length} activity logs show ${hardSessionsCount} hard sessions. The plan spaces quality work between easier days.`;
    focusTheme =
      hardSessionsCount === 0
        ? 'Build consistent aerobic running with one controlled quality session'
        : 'Steady aerobic running with separated quality sessions';
    days = [
      planDay('Mon', 'Slow easy run', '25–35 min at conversational effort', 'Begin with comfortable aerobic running.'),
      planDay('Tue', 'Rest Day', 'Rest or light mobility', 'Recover before the next workout.'),
      planDay(
        'Wed',
        hardSessionsCount === 0 ? 'Recovery Day' : qualityActivity,
        hardSessionsCount === 0
          ? '20–30 min gentle walking or mobility'
          : qualityActivity === 'Threshold Run'
            ? '25–35 min total, including 3 × 4 min controlled threshold effort'
            : '30–40 min relaxed, conversational long run',
        hardSessionsCount === 0
          ? 'Keep the week gentle because no recent hard session is logged.'
          : 'Complete this controlled session only if you feel recovered; keep the effort steady.'
      ),
      planDay('Thu', 'Recovery Day', '15–25 min gentle walking or mobility', 'Recover after Wednesday without adding intensity.'),
      planDay('Fri', 'Slow easy run', '25–35 min at conversational effort', 'Keep this genuinely easy and conversational.'),
      planDay('Sat', 'Rest Day', 'Rest; optional easy walk', 'Arrive at the final run rested.'),
      planDay(
        'Sun',
        'Tempo / Long Run',
        '30–40 min relaxed, conversational long run',
        'Build aerobic endurance at a controlled effort; finish feeling comfortable.'
      ),
    ];
  }

  const spokenSummary =
    needsConservativeStart || hardSessionsCount >= 3
      ? `This week focuses on recovery and easy consistency, with no back-to-back hard days. Keep every run comfortable and adjust or rest if you feel pain or unusual fatigue.`
      : `This week balances easy aerobic running with separated quality work. Keep the easy days easy, recover between harder efforts, and adjust the duration to how you feel.`;

  return { readinessNote, focusTheme, days, spokenSummary };
}

export async function POST() {
  const auth = await getAuthenticatedContext();
  if (!auth) return signInRequiredResponse();

  const { data, error } = await auth.supabase
    .from('consistency_logs')
    .select('log_date, activity')
    .eq('user_id', auth.user.id)
    .order('log_date', { ascending: false })
    .limit(10);

  if (error) {
    console.error('Failed to fetch recent activity logs for plan generation:', error);
    return NextResponse.json({ error: 'Could not load your recent activity logs.' }, { status: 500 });
  }

  const recentLogs: ActivityLog[] = (data ?? []).flatMap((log) => {
    const activity = RUNNING_ACTIVITY_LEVELS.find((item) => item.id === log.activity);
    return activity
      ? [{ date: log.log_date, activity: activity.label, level: activity.level }]
      : [];
  });
  const hardSessionsCount = recentLogs.filter((log) => log.level >= 3).length;
  const today = new Date().toISOString().slice(0, 10);
  const daysSinceLastLog = getDaysSinceLastLog(recentLogs[0]?.date, today);
  const plan = createPlan(recentLogs, hardSessionsCount, daysSinceLastLog);

  return NextResponse.json({ plan, activitiesUsed: recentLogs.length });
}
