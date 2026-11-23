// Program v1.2, effective 2026-11-24 (Ross, 2026-11-23): Strength A and B are spread through the workday instead
// of done as two sessions. Every weekly working set of v1.1 stays (35 sets): pulls, push-ups, legs and rows one set
// per hourly break, done fresh; curls and windmills all their sets in one break. Each break ends with the grip
// break. Monday to Friday; the row stays one block on Tue, Fri and Sat. Content only, no logic. Never edit this
// file after a newer version exists.
import * as v11 from './v1_1.js';
import { step, phase } from './steps.js';

export const EXERCISES = v11.EXERCISES;
export const HABITS = v11.HABITS;
export const TARGETS = v11.TARGETS;

// Each exercise's set step as v1.1 wrote it (note, cue, modes, timed negatives), so the cues stay in one place.
const FROM = {};
for (const id of ['strength_a', 'strength_b']) {
  for (const s of v11.BLOCKS[id].steps) if (s.kind === 'set' && s.phase !== 'Warm-up' && !FROM[s.exercise]) FROM[s.exercise] = s;
}
const keep = s => Object.fromEntries(['note', 'cue', 'modes', 'mode_default', 'cycle'].filter(k => s?.[k] !== undefined).map(k => [k, s[k]]));

// What each set's step says after the exercise name, and which take a side at a time.
const SAYS = {
  chin_up: '', neutral_pullup: '', bss: ', 3 sec down', sl_rdl: ', weight in opposite hand', goblet: ', 2 sec pause at bottom',
  pushup: ', 3 sec down, near failure', paused_pushup: ', 2 sec at bottom, near failure', sa_row: ', 3 sec down',
  magnet_curl: ', 3-4 sec down', champagne_curl: '', windmills: ', 15 slow',
};
const SIDES = { bss: ['leg', 30], sl_rdl: ['leg', 30], sa_row: ['arm', 0] };
const SHORT = { chin_up: 'Chin-up negatives', neutral_pullup: 'Neutral-grip pull-ups', bss: 'Split squats', sl_rdl: 'Single-leg RDL',
  goblet: 'Goblet squats', pushup: 'Push-ups', paused_pushup: 'Paused push-ups', sa_row: 'Single-arm rows',
  magnet_curl: 'Magnet curls', champagne_curl: 'Champagne curls', windmills: 'Windmills' };

const C = {
  armCircles: 'Start small and grow. Shoulders down, away from the ears.',
  wrist: 'Slow full circles. Loosens the wrists before grip work.',
  legSwings: 'Hold the door frame. Easy swings that grow. Stay tall, no twisting.',
  scap: 'Arms straight. Pull the shoulder blades down, then let them rise.',
};
// A short warm-up before each set, by kind of move (moving, never held; Ross is already very flexible).
const legSwings = [
  step.do('Leg swings front to back, 10 each leg', { exercise: 'leg_swings', cue: C.legSwings }),
  step.do('Leg swings side to side, 10 each leg', { exercise: 'leg_swings', cue: C.legSwings }),
];
const WARM = {
  pull: [step.do('Arm circles, 15 each way', { exercise: 'arm_circles', cue: C.armCircles }), step.do('Scapular pull-ups, 5 easy', { exercise: 'scap_pullup', cue: C.scap })],
  push: [step.do('Arm circles, 15 each way', { exercise: 'arm_circles', cue: C.armCircles }), step.do('5 easy push-ups from the knees', { cue: 'Smooth and easy, just to wake the chest and shoulders.' })],
  bss: [...legSwings, step.do('Ramp set: 8 bodyweight split squats each leg', { exercise: 'bss', cue: 'No weight. Easy, smooth reps to wake up the legs.' })],
  sl_rdl: [...legSwings, step.do('Ramp set: 8 bodyweight single-leg RDLs each leg', { exercise: 'sl_rdl', cue: 'No weight. Slow hinge, hips square, find your balance.' })],
  goblet: [...legSwings, step.do('Ramp set: 8 bodyweight squats', { exercise: 'goblet', cue: 'No weight. Sit between the heels, chest up.' })],
  row: [step.do('Arm circles, 15 each way', { exercise: 'arm_circles', cue: C.armCircles })],
  arms: [step.do('Wrist circles, 10 each way', { exercise: 'wrist_circles', cue: C.wrist })],
};
const warmFor = ex => ({ chin_up: WARM.pull, neutral_pullup: WARM.pull, pushup: WARM.push, paused_pushup: WARM.push, bss: WARM.bss,
  sl_rdl: WARM.sl_rdl, goblet: WARM.goblet, sa_row: WARM.row }[ex] || WARM.arms);

// The week (Ross, 2026-11-23: the mix). [hour, exercise, sets in that break]. Hours are a guide for the day's list;
// the breaks run in order whenever the grip break comes.
export const WEEK = {
  1: [[8, 'chin_up', 1], [9, 'pushup', 1], [10, 'bss', 1], [11, 'magnet_curl', 3], [13, 'bss', 1], [14, 'windmills', 2]],
  2: [[8, 'neutral_pullup', 1], [9, 'pushup', 1], [10, 'sa_row', 1], [13, 'pushup', 1]],
  3: [[8, 'chin_up', 1], [9, 'goblet', 1], [10, 'paused_pushup', 1], [11, 'champagne_curl', 2], [12, 'goblet', 1], [13, 'sl_rdl', 1]],
  4: [[8, 'neutral_pullup', 1], [9, 'paused_pushup', 1], [10, 'sa_row', 1], [11, 'goblet', 1], [12, 'magnet_curl', 2], [13, 'sa_row', 1], [14, 'paused_pushup', 1], [15, 'windmills', 2]],
  5: [[8, 'chin_up', 1], [9, 'bss', 1], [10, 'sl_rdl', 1], [13, 'neutral_pullup', 1], [14, 'sl_rdl', 1]],
};

const hh = n => `${String(n).padStart(2, '0')}:00`;
const GRIP = step.do('Grip break: 15 squeezes each hand, calf raise with each', { grip: true, cue: 'Arms extended. 5 sec hold at the end of each hand; recite the verse.' });

// One break: warm-up, its set or sets, the grip break, then a stop (the block closes and picks up here next time).
// chunks: what each break holds, for Today, the reminders and the cloud copy. count: set records it logs (a side is one).
function build(wd) {
  const plan = WEEK[wd] || [];
  const seen = {}, steps = [], chunks = [];
  plan.forEach(([hour, ex, n], k) => {
    const name = EXERCISES[ex].name + SAYS[ex], base = keep(FROM[ex]), side = SIDES[ex];
    steps.push(...phase('Warm-up', warmFor(ex)));
    for (let j = 0; j < n; j++) {
      const no = (seen[ex] = (seen[ex] || 0) + 1);
      const label = n > 1 ? `${name}, set ${j + 1} of ${n}` : name;
      if (side) {
        steps.push(step.set(ex, `${label}, left ${side[0]}`, { ...base, side: 'L', set_no: no }));
        if (side[1]) steps.push(step.rest(side[1]));
        steps.push(step.set(ex, `${label}, right ${side[0]}`, { ...base, side: 'R', set_no: no }));
      } else steps.push(step.set(ex, label, { ...base, set_no: no }));
      if (j < n - 1) steps.push(step.rest(60));
    }
    steps.push({ ...GRIP });
    const label = `${SHORT[ex]}${n > 1 ? ` x${n}` : ''}`;
    chunks.push({ hour: hh(hour), ex, sets: n, count: n * (side ? 2 : 1), label });
    if (k < plan.length - 1) steps.push({ kind: 'stop', text: 'Done for this hour', next: `${SHORT[plan[k + 1][1]]}${plan[k + 1][2] > 1 ? ` x${plan[k + 1][2]}` : ''}`, at: hh(plan[k + 1][0]) });
  });
  const sets = chunks.reduce((a, c) => a + c.sets, 0);
  return { name: 'Hourly sets', summary: `${sets} sets in ${chunks.length} breaks`, minutes: 3, xpSkills: ['strength', 'grip'], steps, chunks };
}

// The day's block for an id: the hourly sets change with the weekday; every other block is v1.1's.
export function blockFor(id, wd) { return id === 'sets' ? build(wd) : null; }

// Every block by id. sets holds the whole week's steps in order (the breakdowns read an exercise order from it).
export const BLOCKS = { ...v11.BLOCKS, sets: { ...build(1), steps: [1, 2, 3, 4, 5].flatMap(wd => build(wd).steps) } };

export const DAY_TYPES = {
  ...v11.DAY_TYPES,
  sets: { label: 'Sets', routine: 'sets' },
  row_sets: { label: 'Row', routine: 'row', sets: true },
};

// 0 Sun .. 6 Sat. Wednesday was off in v1.1; it now carries sets like every workday.
export const SCHEDULE = ['off_walk', 'sets', 'row_sets', 'sets', 'sets', 'row_sets', 'row'];

export const DEFAULT_TIMING = {
  workday: { ...v11.DEFAULT_TIMING.workday, sets: { mode: 'open', time: '08:00' } },
  weekend: {},
};

// Morning blocks, then the sets through the day, hangs after the pulls, legs up last. Row days: hangs and the row
// first, as in v1.1, then the sets.
export function dayOrder(routine, type = {}) {
  if (routine === 'sets') return ['stretch', 'gates', 'sets', 'hangs', 'evening_legs'];
  const base = v11.dayOrder(routine);
  return type.sets ? [...base.slice(0, -1), 'sets', 'evening_legs'] : base;
}
