export type DistanceId = '1600m' | '3km' | '5K' | '10K' | '21.1K' | '42.2K';
export type SurfaceType = 'Road' | 'Grass' | 'Track';

export interface WorkoutSession {
  day: string;
  type: 'Intervals' | 'Easy' | 'Tempo' | 'Long Run' | 'Rest';
  surface: SurfaceType;
  warmup: string;
  mainSet: string;
  cooldown: string;
  coachNote: string;
}

export interface DistanceProgram {
  id: DistanceId;
  label: string;
  tag: string;
  duration: string;
  focus: string;
  keyWorkouts: string;
  sampleSchedule: WorkoutSession[];
}

export const DISTANCE_PROGRAMS: DistanceProgram[] = [
  {
    id: '1600m',
    label: '1600m Speed & Recruitment',
    tag: 'Track / Recruitment',
    duration: '4–6 Weeks',
    focus: 'VO2max velocity, anaerobic tolerance, and fast finishing kick.',
    keyWorkouts: '400m repeats at goal pace, 200m strides, aerobic grass flushes',
    sampleSchedule: [
      {
        day: 'Mon',
        type: 'Intervals',
        surface: 'Track',
        warmup: '1.5 km easy jog + dynamic drills + 4x80m strides',
        mainSet: '6 x 400m @ 1600m goal pace (90s standing/walk rest)',
        cooldown: '1 km barefoot/easy grass jog',
        coachNote: 'Stay relaxed through the shoulders on reps 4–6; do not sprint rep 1.',
      },
      {
        day: 'Wed',
        type: 'Easy',
        surface: 'Grass',
        warmup: '5 min brisk walk + ankle mobility',
        mainSet: '30 min conversational aerobic run (Zone 2)',
        cooldown: '5 min calf & hip flexor stretch',
        coachNote: 'Grass surface lowers impact stress after Monday track work.',
      },
      {
        day: 'Fri',
        type: 'Tempo',
        surface: 'Road',
        warmup: '1.5 km progressive warm-up',
        mainSet: '3 x 800m @ 3K–5K effort (2 min jog recovery)',
        cooldown: '1 km easy jog',
        coachNote: 'Builds lactate clearance so the third lap of 1600m feels controlled.',
      },
      {
        day: 'Sun',
        type: 'Long Run',
        surface: 'Grass',
        warmup: '10 min easy',
        mainSet: '45 min steady aerobic run + 4x100m relaxed strides',
        cooldown: '5 min walk',
        coachNote: 'Keep breathing rhythmic—3 steps inhale, 3 steps exhale.',
      },
    ],
  },
  {
    id: '3km',
    label: '3km Aerobic Power',
    tag: 'Middle Distance',
    duration: '6 Weeks',
    focus: 'High aerobic ceiling, rhythm locking, and surge resilience.',
    keyWorkouts: '600m–1000m intervals, 15-min threshold cruise, hill strides',
    sampleSchedule: [
      {
        day: 'Tue',
        type: 'Intervals',
        surface: 'Track',
        warmup: '2 km easy + leg swings + 4x100m strides',
        mainSet: '5 x 800m @ 3km race pace (2 min jog recovery)',
        cooldown: '1.5 km easy cooldown',
        coachNote: 'Hit even splits within ±2 seconds across all five reps.',
      },
      {
        day: 'Thu',
        type: 'Easy',
        surface: 'Grass',
        warmup: '5 min mobility',
        mainSet: '35 min easy recovery run',
        cooldown: '5 min light stretching',
        coachNote: 'Pure recovery; keep heart rate low.',
      },
      {
        day: 'Sat',
        type: 'Tempo',
        surface: 'Road',
        warmup: '1.5 km easy',
        mainSet: '20 min continuous threshold tempo (comfortably hard)',
        cooldown: '1.5 km easy',
        coachNote: 'Should feel like an effort you could hold for 45–50 mins in a race.',
      },
      {
        day: 'Sun',
        type: 'Long Run',
        surface: 'Road',
        warmup: '10 min easy',
        mainSet: '8 km steady aerobic run',
        cooldown: '5 min walk',
        coachNote: 'Cap off the week with smooth cadence (175+ spm).',
      },
    ],
  },
  {
    id: '5K',
    label: '5K Speed-Endurance',
    tag: 'Most Popular',
    duration: '8 Weeks',
    focus: 'Lactate threshold durability paired with 5K race-pace economy.',
    keyWorkouts: '1000m repeats, 20-min tempo runs, 9–11 km Sunday long runs',
    sampleSchedule: [
      {
        day: 'Tue',
        type: 'Intervals',
        surface: 'Track',
        warmup: '2 km easy + drills + 4x80m strides',
        mainSet: '5 x 1000m @ 5K goal pace (2 min jog rest)',
        cooldown: '1.5 km easy grass jog',
        coachNote: 'Focus on tall posture during the final 300m of each kilometer.',
      },
      {
        day: 'Thu',
        type: 'Tempo',
        surface: 'Road',
        warmup: '1.5 km easy',
        mainSet: '4 km steady tempo @ 10K effort',
        cooldown: '1.5 km easy',
        coachNote: 'Smooth negative split on the second half of the tempo.',
      },
      {
        day: 'Fri',
        type: 'Easy',
        surface: 'Grass',
        warmup: '5 min mobility',
        mainSet: '40 min easy aerobic flush',
        cooldown: '5 min stretch',
        coachNote: 'Absorb the week’s quality work without adding fatigue.',
      },
      {
        day: 'Sun',
        type: 'Long Run',
        surface: 'Road',
        warmup: '1 km easy',
        mainSet: '10 km conversational aerobic run',
        cooldown: '5 min walk + hydration',
        coachNote: 'Start early before morning heat rises.',
      },
    ],
  },
  {
    id: '10K',
    label: '10K Threshold Engine',
    tag: 'Road Race Classic',
    duration: '8–10 Weeks',
    focus: 'Sustained lactate threshold, cruise intervals, and late-race strength.',
    keyWorkouts: '2km cruise repeats, 35-min tempo blocks, 12–15 km long runs',
    sampleSchedule: [
      {
        day: 'Tue',
        type: 'Intervals',
        surface: 'Road',
        warmup: '2 km easy + dynamic drills',
        mainSet: '4 x 2000m @ 10K goal pace (2 min jog recovery)',
        cooldown: '1.5 km easy',
        coachNote: 'Dial into metronomic pacing—avoid surging on flat stretches.',
      },
      {
        day: 'Thu',
        type: 'Easy',
        surface: 'Grass',
        warmup: '5 min mobility',
        mainSet: '45 min easy aerobic run + 4x100m strides',
        cooldown: '5 min stretch',
        coachNote: 'Keep the grass miles gentle on calves and Achilles.',
      },
      {
        day: 'Sat',
        type: 'Tempo',
        surface: 'Road',
        warmup: '2 km easy',
        mainSet: '6 km continuous tempo @ half-marathon to 10K effort',
        cooldown: '1.5 km easy',
        coachNote: 'Builds mental lock-in for kilometers 6–9 of a 10K race.',
      },
      {
        day: 'Sun',
        type: 'Long Run',
        surface: 'Road',
        warmup: '1 km easy',
        mainSet: '14 km steady aerobic run (last 2 km slightly brisk)',
        cooldown: '1 km walk/jog',
        coachNote: 'Carry electrolytes if humidity is high.',
      },
    ],
  },
  {
    id: '21.1K',
    label: '21.1K Half Marathon',
    tag: 'Endurance & Fueling',
    duration: '12 Weeks',
    focus: 'Aerobic mitochondrial density, HM pace lock, and intra-run fueling.',
    keyWorkouts: 'Long progression runs (16–19 km), 3x3km HM pace, mid-week medium-long',
    sampleSchedule: [
      {
        day: 'Tue',
        type: 'Tempo',
        surface: 'Road',
        warmup: '2 km easy + drills',
        mainSet: '3 x 3 km @ Half Marathon goal pace (90s jog rest)',
        cooldown: '1.5 km easy',
        coachNote: 'Practice taking a sip of water at the end of rep 2.',
      },
      {
        day: 'Thu',
        type: 'Easy',
        surface: 'Grass',
        warmup: '10 min easy',
        mainSet: '9 km relaxed aerobic medium run',
        cooldown: '5 min mobility',
        coachNote: 'Time on feet without neuromuscular strain.',
      },
      {
        day: 'Sat',
        type: 'Easy',
        surface: 'Grass',
        warmup: '5 min mobility',
        mainSet: '35 min shakeout + 4x80m strides',
        cooldown: '5 min stretch',
        coachNote: 'Prime legs for Sunday’s long effort.',
      },
      {
        day: 'Sun',
        type: 'Long Run',
        surface: 'Road',
        warmup: '2 km easy',
        mainSet: '18 km long run (first 14 km easy, final 4 km @ HM pace)',
        cooldown: '1 km walk',
        coachNote: 'Simulates closing strong from 17 km to 21.1 km.',
      },
    ],
  },
  {
    id: '42.2K',
    label: '42.2K Full Marathon',
    tag: 'Peak Durability',
    duration: '16 Weeks',
    focus: 'Fat oxidation, glycogen management, and musculoskeletal resilience.',
    keyWorkouts: '24–32 km long runs, marathon-pace blocks, high-volume aerobic weeks',
    sampleSchedule: [
      {
        day: 'Tue',
        type: 'Tempo',
        surface: 'Road',
        warmup: '2 km easy',
        mainSet: '10 km @ Marathon goal pace with rhythmic fueling',
        cooldown: '2 km easy',
        coachNote: 'Marathon pace should feel restrained in the first 5 km.',
      },
      {
        day: 'Thu',
        type: 'Easy',
        surface: 'Grass',
        warmup: '10 min easy',
        mainSet: '12 km medium-long aerobic run',
        cooldown: '5 min stretch',
        coachNote: 'Builds mid-week aerobic volume safely on softer ground.',
      },
      {
        day: 'Sat',
        type: 'Easy',
        surface: 'Grass',
        warmup: '5 min mobility',
        mainSet: '6 km recovery jog',
        cooldown: '5 min foam roll / stretch',
        coachNote: 'Keep heart rate strictly under 70% max.',
      },
      {
        day: 'Sun',
        type: 'Long Run',
        surface: 'Road',
        warmup: '2 km easy',
        mainSet: '28 km long run (practice race-day carb & fluid intake every 35 mins)',
        cooldown: '1 km walk',
        coachNote: 'Never test new shoes or nutrition on race day—test them here.',
      },
    ],
  },
];
