// Program v1.3, effective 2026-11-26 (Ross, 2026-11-25): the hourly sets become breaks you pick in any order, and
// five dumbbell supersets (about 5 minutes each) join the single sets. Every weekly working set of v1.1 is kept or
// covered: goblet squats move into S1, champagne curls into S2's squat curls, two single-arm row sets into S2.
// Pulls stay alone. Each break says which muscles it uses; js/readiness.js rests them (3 min, 5 for a pull) and the
// Hourly sets screen shows what is ready. Every break ends with the grip break. Pullovers and halos are in (Ross);
// drop one with Pinch: skip if the right shoulder blade pinches. Content only, no logic. Never edit this file
// after a newer version exists.
import * as v12 from './v1_2.js';
import { step, phase } from './steps.js';

const BASE = v12.EXERCISES;
// Superset moves. Starting weights are a guide (Claude's picks, 2026-11-25); each set logs what was used and the
// next session starts from it.
export const EXERCISES = {
  ...BASE,
  squat_front_raise: { name: 'Squat with front raise', weight_lb: 10, cue: 'Squat, and raise both bells to shoulder height as you stand.', superset: true },
  lunge_lateral_raise: { name: 'Alternating lunge with lateral raise', weight_lb: 10, cue: 'Step back into a lunge; raise the bells out to the sides as you come up.', superset: true },
  rdl_to_squat: { name: 'RDL to squat', weight_lb: 20, cue: 'Hinge down, stand, then squat, stand. That is one rep.', superset: true },
  wide_close_squat: { name: 'Wide to close squat', weight_lb: 25, cue: 'One wide squat, one narrow squat: one rep. One bell held at the chest.', superset: true },
  ss_row: { name: 'Single-arm row', video: BASE.sa_row.video, weight_lb: 25, cue: 'Flat back, pull the elbow to the hip, 2 sec down.', superset: true },
  squat_curl_pullover: { name: 'Squat curl to pullover', weight_lb: 20, cue: 'Squat and curl at the bottom, stand, then lie back for a pullover. Ribs down.', superset: true },
  sl_rdl_row: { name: 'Single-leg RDL row', weight_lb: 25, cue: 'Hinge on one leg, row at the bottom, stand tall.', superset: true },
  halo: { name: 'Halos', weight_lb: 15, cue: 'One bell by the horns, circle it close around the head. 5 each way.', superset: true },
  uppercut: { name: 'Side-to-side uppercuts', weight_lb: 10, cue: 'Pivot on the back foot and drive the bell up across the body. Alternate sides.', superset: true },
  vsit_halo: { name: 'V-sit halos', weight_lb: 10, cue: 'Sit back to a V, feet light, circle the bell around the head.', superset: true },
  crossbody_lunge: { name: 'Cross-body lunges', weight_lb: 20, cue: 'Curtsy lunge back and across. Alternate legs.', superset: true },
  table_taps: { name: 'Table taps', cue: 'Tabletop, hips up, tap a hand to the opposite toes. Keep moving.', superset: true },
  back_taps_plank: { name: 'Back taps into plank', cue: 'Face down, tap hands behind the back, then forward to an elbow plank. Big slow circles.', superset: true },
  diagonal_reach: { name: 'Kneeling diagonal reach', cue: 'Kneel, reach one hand back to the opposite heel, hips forward.', superset: true },
  ss_pushup: { name: 'Push-ups', cue: 'Body straight, chest to the floor.', superset: true },
  floor_press: { name: 'Floor press', weight_lb: 25, cue: 'Lie on the floor, elbows touch down softly, press up.', superset: true },
  pullover: { name: 'Pullover', weight_lb: 20, cue: 'Lie down, one bell in both hands, lower it behind the head with arms soft. Ribs down.', superset: true },
};
export const HABITS = v12.HABITS;
export const TARGETS = v12.TARGETS;

// What each move works, for the rest clock (js/readiness.js). pull: rests 5 min (back and grip, the pinch).
export const MUSCLES = {
  chin_up: ['back', 'biceps', 'grip'], neutral_pullup: ['back', 'biceps', 'grip'], sa_row: ['back', 'biceps', 'grip'],
  pushup: ['chest', 'triceps'], paused_pushup: ['chest', 'triceps'], bss: ['quads', 'glutes'], goblet: ['quads', 'glutes'],
  sl_rdl: ['hamstrings', 'glutes', 'grip'], magnet_curl: ['biceps', 'grip'], champagne_curl: ['biceps', 'grip'], windmills: ['grip'],
  squat_front_raise: ['quads', 'glutes', 'shoulders'], lunge_lateral_raise: ['quads', 'glutes', 'shoulders'], rdl_to_squat: ['hamstrings', 'glutes', 'quads'],
  wide_close_squat: ['quads', 'glutes'], ss_row: ['back', 'biceps', 'grip'], squat_curl_pullover: ['quads', 'biceps', 'back'],
  sl_rdl_row: ['hamstrings', 'glutes', 'back', 'grip'], halo: ['shoulders', 'core'], uppercut: ['shoulders', 'core'],
  vsit_halo: ['core', 'shoulders'], crossbody_lunge: ['quads', 'glutes'], table_taps: ['core', 'shoulders'],
  back_taps_plank: ['core', 'shoulders'], diagonal_reach: ['core'], ss_pushup: ['chest', 'triceps'], floor_press: ['chest', 'triceps'],
  pullover: ['back', 'chest'],
};
export const PULLS = new Set(['chin_up', 'neutral_pullup', 'sa_row', 'ss_row', 'sl_rdl_row']);
// Moves that load the area around the right shoulder blade: a set step offers Pinch: skip (Ross, 2026-11-25).
const PINCH = new Set(['squat_curl_pullover', 'halo', 'vsit_halo', 'pullover']);

// The five supersets. [exercise, reps (or sec for a timed move), each side]. No rest between moves; 30 sec
// between rounds.
export const SUPERSETS = {
  s1: { label: 'S1 Legs and shoulders', from: 'elikabang', rounds: 2, moves: [['squat_front_raise', 10], ['lunge_lateral_raise', 5, true], ['rdl_to_squat', 10], ['wide_close_squat', 8]] },
  s2: { label: 'S2 Back and arms', from: 'apapakle, train.with.adrian', rounds: 2, moves: [['ss_row', 8, true], ['squat_curl_pullover', 10], ['sl_rdl_row', 6, true]] },
  s3: { label: 'S3 Shoulders and core', from: 'train.with.adrian', rounds: 2, moves: [['halo', 10], ['uppercut', 20], ['vsit_halo', 10], ['crossbody_lunge', 10]] },
  s4: { label: 'S4 Control', from: 'LeoMoves', rounds: 2, moves: [['table_taps', { sec: 45 }], ['back_taps_plank', 10], ['diagonal_reach', 10, true]] },
  s5: { label: 'S5 Chest', from: 'apapakle', rounds: 2, moves: [['ss_pushup', 10], ['floor_press', 10], ['pullover', 10]] },
};

// The week (Ross, 2026-11-25). [hour, exercise or superset, sets]. The hour is a suggestion; any break can be
// done any time once its muscles have rested.
export const WEEK = {
  1: [[8, 'chin_up', 1], [9, 'pushup', 1], [10, 'bss', 1], [11, 's2'], [13, 'bss', 1], [14, 'windmills', 2], [15, 's4']],
  2: [[8, 'neutral_pullup', 1], [9, 'pushup', 1], [10, 's3'], [13, 'pushup', 1]],
  3: [[8, 'chin_up', 1], [9, 's1'], [10, 'paused_pushup', 1], [11, 'magnet_curl', 3], [13, 'sl_rdl', 1], [15, 's4']],
  4: [[8, 'neutral_pullup', 1], [9, 'paused_pushup', 1], [10, 'sa_row', 1], [11, 's5'], [12, 'magnet_curl', 2], [13, 'sa_row', 1], [14, 'paused_pushup', 1], [15, 's3'], [16, 'windmills', 2]],
  5: [[8, 'chin_up', 1], [9, 'bss', 1], [10, 'sl_rdl', 1], [11, 's2'], [13, 'neutral_pullup', 1], [14, 'sl_rdl', 1]],
};

const v11 = v12.BLOCKS;   // v1.2's blocks are v1.1's plus its sets
const FROM = {};
for (const id of ['strength_a', 'strength_b']) for (const s of v11[id].steps) if (s.kind === 'set' && s.phase !== 'Warm-up' && !FROM[s.exercise]) FROM[s.exercise] = s;
const keep = s => Object.fromEntries(['note', 'cue', 'modes', 'mode_default', 'cycle'].filter(k => s?.[k] !== undefined).map(k => [k, s[k]]));
const SAYS = {
  chin_up: '', neutral_pullup: '', bss: ', 3 sec down', sl_rdl: ', weight in opposite hand', pushup: ', 3 sec down, near failure',
  paused_pushup: ', 2 sec at bottom, near failure', sa_row: ', 3 sec down', magnet_curl: ', 3-4 sec down', windmills: ', 15 slow',
};
const SIDES = { bss: ['leg', 30], sl_rdl: ['leg', 30], sa_row: ['arm', 0] };
const SHORT = { chin_up: 'Chin-up negatives', neutral_pullup: 'Neutral-grip pull-ups', bss: 'Split squats', sl_rdl: 'Single-leg RDL',
  pushup: 'Push-ups', paused_pushup: 'Paused push-ups', sa_row: 'Single-arm rows', magnet_curl: 'Magnet curls', windmills: 'Windmills' };

const circles = step.do('Arm circles, 15 each way', { exercise: 'arm_circles', cue: 'Start small and grow. Shoulders down, away from the ears.' });
const wrists = step.do('Wrist circles, 10 each way', { exercise: 'wrist_circles', cue: 'Slow full circles. Loosens the wrists before grip work.' });
const swings = step.do('Leg swings, 10 each leg, front to back and side to side', { exercise: 'leg_swings', cue: 'Hold the door frame. Easy swings that grow. Stay tall, no twisting.' });
const WARM = {
  chin_up: [circles, step.do('Scapular pull-ups, 5 easy', { exercise: 'scap_pullup', cue: 'Arms straight. Pull the shoulder blades down, then let them rise.' })],
  pushup: [circles, step.do('5 easy push-ups from the knees', { cue: 'Smooth and easy, just to wake the chest and shoulders.' })],
  bss: [swings, step.do('Ramp set: 8 bodyweight split squats each leg', { exercise: 'bss', cue: 'No weight. Easy, smooth reps to wake up the legs.' })],
  sl_rdl: [swings, step.do('Ramp set: 8 bodyweight single-leg RDLs each leg', { exercise: 'sl_rdl', cue: 'No weight. Slow hinge, hips square, find your balance.' })],
  sa_row: [circles], magnet_curl: [wrists], windmills: [wrists],
  s1: [swings, circles], s2: [swings, circles], s3: [swings, circles], s4: [], s5: [circles],
};
WARM.neutral_pullup = WARM.chin_up;
WARM.paused_pushup = WARM.pushup;
const GRIP = { kind: 'do', text: 'Grip break: 15 squeezes each hand, calf raise with each', grip: true, cue: 'Arms extended. 5 sec hold at the end of each hand; recite the verse.' };

// The builders take the version's tables, so a later version reuses them with its own (v1.4). Defaults: v1.3's.
const V13 = () => ({ EXERCISES, SUPERSETS, WEEK, MUSCLES, PULLS, PINCH, WARM });
function singleSteps(ex, n) {
  const name = BASE[ex].name + SAYS[ex], base = keep(FROM[ex]), side = SIDES[ex], out = [];
  for (let j = 1; j <= n; j++) {
    const label = n > 1 ? `${name}, set ${j} of ${n}` : name;
    if (side) {
      out.push(step.set(ex, `${label}, left ${side[0]}`, { ...base, side: 'L', set_no: j }));
      if (side[1]) out.push(step.rest(side[1]));
      out.push(step.set(ex, `${label}, right ${side[0]}`, { ...base, side: 'R', set_no: j }));
    } else out.push(step.set(ex, label, { ...base, set_no: j }));
    if (j < n) out.push(step.rest(60));
  }
  return out;
}
function supersetSteps(ss, T) {
  const out = [];
  for (let r = 1; r <= ss.rounds; r++) {
    for (const [ex, amt, sided] of ss.moves) {
      const name = T.EXERCISES[ex].name, tag = `round ${r} of ${ss.rounds}`, pinch = T.PINCH.has(ex) || undefined;
      // Where the superset came from (v1.4): the original post, shown under the move's own video.
      const source = ss.source;
      // v1.5: sides says what left and right mean for the move (the leg that steps back...); round_note adds a
      // per-round detail (V-sit halos: which knee is bent).
      const [L, R] = T.EXERCISES[ex].sides || ['left', 'right'];
      const note = T.EXERCISES[ex].round_note?.[r - 1];
      const label = `${name} x${amt}${note ? `, ${note}` : ''}`;
      if (amt?.sec && sided) {   // v1.5: a timed move done each side (suitcase carry)
        out.push(step.timed(`${name}, ${amt.sec} sec, ${L}, ${tag}`, amt.sec, { exercise: ex, side: 'L', set_no: r, superset: true, source }));
        out.push(step.timed(`${name}, ${amt.sec} sec, ${R}, ${tag}`, amt.sec, { exercise: ex, side: 'R', set_no: r, superset: true, source }));
      } else if (amt?.sec) out.push(step.timed(`${name}, ${amt.sec} sec, ${tag}`, amt.sec, { exercise: ex, set_no: r, superset: true, source }));
      else if (sided) {
        out.push(step.set(ex, `${label}, ${L}, ${tag}`, { side: 'L', set_no: r, target: amt, superset: true, pinch, source }));
        out.push(step.set(ex, `${label}, ${R}, ${tag}`, { side: 'R', set_no: r, target: amt, superset: true, pinch, source }));
      } else out.push(step.set(ex, `${label}, ${tag}`, { set_no: r, target: amt, superset: true, pinch, source }));
    }
    if (r < ss.rounds) out.push(step.rest(ss.rest || 30, `Rest ${ss.rest || 30} sec, then round ${r + 1}`));
  }
  return out;
}

// The day's breaks. Each: id, hour (a suggestion), label, what it holds, the muscles it uses, pull, how many sets
// it counts (a superset counts its rounds), and its steps (warm-up, the work, the grip break).
function breaks(wd, T) {
  return (T.WEEK[wd] || []).map(([hour, key, n], k) => {
    const ss = T.SUPERSETS[key];
    const exs = ss ? ss.moves.map(m => m[0]) : [key];
    return {
      id: `${key}-${k}`, hour: `${String(hour).padStart(2, '0')}:00`, key,
      label: ss ? ss.label : `${SHORT[key]}${n > 1 ? ` x${n}` : ''}`,
      detail: ss ? `${ss.moves.map(m => T.EXERCISES[m[0]].name).join(', ')} · ${ss.rounds} rounds` : `${BASE[key].weight_lb ? `${BASE[key].weight_lb} lb` : 'bodyweight'}`,
      muscles: [...new Set(exs.flatMap(e => T.MUSCLES[e] || []))],
      pull: exs.some(e => T.PULLS.has(e)),
      superset: !!ss,
      sets: ss ? ss.rounds : n,
      steps: [...phase('Warm-up', T.WARM[key] || []), ...(ss ? supersetSteps(ss, T) : singleSteps(key, n)), { ...GRIP }],
    };
  });
}

export function build(wd, T = V13()) {
  const list = breaks(wd, T);
  const sets = list.reduce((a, b) => a + b.sets, 0);
  return { name: 'Hourly sets', summary: `${list.length} breaks, any order`, minutes: 3, xpSkills: ['strength', 'grip'], breaks: list, steps: list.flatMap(b => b.steps), sets };
}
export function blockFor(id, wd) { return id === 'sets' ? build(wd) : null; }

export const BLOCKS = { ...v12.BLOCKS, sets: { ...build(1), steps: [1, 2, 3, 4, 5].flatMap(wd => build(wd).steps) } };
export { PINCH, WARM };
export const DAY_TYPES = v12.DAY_TYPES;
export const SCHEDULE = v12.SCHEDULE;
export const DEFAULT_TIMING = v12.DEFAULT_TIMING;
export const dayOrder = v12.dayOrder;
