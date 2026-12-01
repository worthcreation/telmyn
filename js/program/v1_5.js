// Program v1.5, effective 2026-12-02 (Ross, 2026-12-01): the stretching keeps what helps flexibility and strength,
// and the row and dead hangs move to the end of the day.
// - Doorway chest stretch out everywhere: it was uncomfortable after the Fab Five, and Ross's chest needs no range.
// - Forearm stretch out everywhere (Fab Five, dead hangs, row, grip break): stretching after exercise does little for
//   soreness and the forearms need no range. If the elbows hurt, the fix is fewer grip sets.
// - Kept: dynamic warm-ups before every block, the morning stretch (short holds, under 60 sec), and the row cooldown
//   (calf, hamstring, hip flexor, figure-4), where regular static holds keep range for a desk sitter.
// - Order: stretch, Fab Five, sets, row, dead hangs, legs up. The row works the back and grip, so it no longer tires
//   them before the pull-ups and grip breaks; hangs come last, after every pull.
// Content only, no logic. Never edit this file after a newer version exists.
import * as v14 from './v1_4.js';
import * as v13 from './v1_3.js';
import { ownedOn } from '../gear.js';

// - Superset moves say what L and R mean (Ross, 2026-12-01): sides names each side in the step, the cue says it once.
//   Cross-body lunges log each leg (5 each, the same total). V-sit halos: round 1 left knee bent, round 2 right.
const E4 = v14.EXERCISES;
const yt = id => `https://www.youtube.com/watch?v=${id}`;
const ig = (who, code) => ({ who, url: `https://www.instagram.com/reel/${code}/` });
const fb = (who, id) => ({ who, url: `https://www.facebook.com/reel/${id}` });
const cue = (key, text, extra = {}) => ({ ...E4[key], cue: text, ...extra });
const LEG_BACK = ['left leg back', 'right leg back'];
export const EXERCISES = {
  ...E4,
  lunge_lateral_raise: cue('lunge_lateral_raise', 'Step back into a lunge, raise the bells out to the sides as you stand. L/R: the leg that steps back.', { name: 'Lunge with lateral raise', sides: LEG_BACK }),
  ss_row: cue('ss_row', 'Flat back, elbow to the hip, 2 sec down. L/R: the arm that rows.', { sides: ['left arm', 'right arm'] }),
  sl_rdl_row: cue('sl_rdl_row', 'Stand on one leg, bell in the opposite hand. Hinge, row at the bottom, stand tall. L/R: the leg you stand on.', { sides: ['standing on left', 'standing on right'] }),
  halo: cue('halo', 'Circle the bell close around the head: 5 one way, 5 the other.'),
  uppercut: cue('uppercut', 'Pivot on the back foot, drive the bell up across the body. Alternate: 20 is 10 each arm.'),
  vsit_halo: cue('vsit_halo', 'Sit back to a V, both feet off the floor, one knee bent. Circle the bell 5 each way.', { round_note: ['left knee bent', 'right knee bent'] }),
  crossbody_lunge: cue('crossbody_lunge', 'Step one leg back and across into a curtsy lunge, stand. L/R: the leg that steps back.', { sides: LEG_BACK }),
  diagonal_reach: cue('diagonal_reach', 'Kneel, reach one hand back to the opposite heel, hips forward. L/R: the hand that reaches.', { sides: ['left hand', 'right hand'] }),
  // S8 Power and S9 Carry and press (Ross, 2026-12-01): dumbbell versions of the kettlebell moves, 20 lb to start.
  db_thruster: { name: 'Thruster', weight_lb: 20, superset: true, video: yt('0RJXwEZmcCg'), cue: 'Bells at the shoulders. Squat, then drive up and press overhead in one move.' },
  db_swing: { name: 'Swing', weight_lb: 20, superset: true, video: yt('v1LoYk4qdLc'), cue: 'One bell held by the end, both hands. Hinge, snap the hips, let it float to chest height.' },
  db_high_pull: { name: 'High pull', weight_lb: 20, superset: true, video: yt('k2UiBve1g9s'), sides: ['left arm', 'right arm'], cue: 'Hinge, then pull the bell up the body to the chest, elbow high. L/R: the arm that pulls.' },
  db_clean_lunge: { name: 'Clean and reverse lunge', weight_lb: 20, superset: true, video: yt('tjald-ONZEI'), sides: LEG_BACK, cue: 'Clean the bell to the shoulder, step back into a lunge, stand. L/R: the leg that steps back.' },
  db_clean: { name: 'Clean', weight_lb: 20, superset: true, video: yt('rC56fB6jPQM'), sides: ['left arm', 'right arm'], cue: 'Hinge, pull, and catch the bell at the shoulder, elbow in. L/R: the arm with the bell.' },
  db_press: { name: 'Overhead press', weight_lb: 20, superset: true, video: yt('PWQ9xEVNwkQ'), sides: ['left arm', 'right arm'], cue: 'From the shoulder, press straight up, ribs down, no lean. L/R: the arm that presses.' },
  suitcase_carry: { name: 'Suitcase carry', weight_lb: 20, superset: true, video: yt('3RKKnZhhelE'), sides: ['bell in left hand', 'bell in right hand'], cue: 'One bell at your side, walk tall, do not lean. L/R: the hand holding the bell.' },
  db_goblet: { name: 'Goblet squat', weight_lb: 20, superset: true, video: yt('IaInMN_WZDM'), cue: 'Bell at the chest, sit down between the heels, stand tall.' },
  // S10 Kettlebell (Frameofdavid): only once a kettlebell is added in Gear; sets start at the bell's weight.
  kb_thruster: { name: 'Kettlebell thruster', weight_lb: 35, superset: true, kettlebell: true, video: yt('MsOjtMojmQs'), cue: 'Bell by the horns at the chest. Squat, then drive up and press overhead.' },
  kb_clock_swing: { name: 'Clock swing', weight_lb: 35, superset: true, kettlebell: true, video: yt('ulAnhmWxL6o'), cue: 'Swing the bell in a big circle in front of the body, both hands. Alternate direction each rep.' },
  kb_high_pull: { name: 'Kettlebell high pull', weight_lb: 35, superset: true, kettlebell: true, video: yt('ISjPTgJ9nfE'), sides: ['left arm', 'right arm'], cue: 'Swing, then pull the bell to the chest, elbow high. L/R: the arm that pulls.' },
  kb_chop_swing: { name: 'Belt chop swing', weight_lb: 35, superset: true, kettlebell: true, video: yt('Yf2iMmuAi9M'), sides: ['to the left hip', 'to the right hip'], cue: 'Swing up across the body, chop down past one hip. L/R: the hip the bell passes.' },
};

export const SUPERSETS = {
  ...v14.SUPERSETS,
  s3: { ...v14.SUPERSETS.s3, moves: v14.SUPERSETS.s3.moves.map(m => (m[0] === 'crossbody_lunge' ? ['crossbody_lunge', 5, true] : m)) },
  s8: { label: 'S8 Power', from: 'Frameofdavid, benjamindmueller, fit___dad', rounds: 2,
    moves: [['db_thruster', 10], ['db_swing', 15], ['db_high_pull', 8, true], ['db_clean_lunge', 6, true]],
    source: [fb('Frameofdavid', '1097888239837207'), ig('benjamindmueller', 'DfEAtJlTZIh'), ig('fit___dad', 'Ddp9IU9B9-h')] },
  s9: { label: 'S9 Carry and press', from: 'CarlItó', rounds: 2,
    moves: [['db_clean', 5, true], ['db_press', 5, true], ['suitcase_carry', { sec: 30 }, true], ['db_goblet', 10]],
    source: [fb('CarlItó', '1653582516156488')] },
  s10: { label: 'S10 Kettlebell', from: 'Frameofdavid', rounds: 3, rest: 60, needs: 'kettlebell',
    moves: [['kb_thruster', 10], ['kb_clock_swing', 8], ['kb_high_pull', 8, true], ['kb_chop_swing', 8, true]],
    source: [fb('Frameofdavid', '1097888239837207')] },
};
const add = (day, extra) => [...day, ...extra].sort((a, b) => a[0] - b[0]);
// S8 Tue 11:00, S9 Fri 12:00 (open hours); S10 Wed 16:00 once a kettlebell is added.
export const WEEK = { ...v14.WEEK, 2: add(v14.WEEK[2], [[11, 's8']]), 3: add(v14.WEEK[3], [[16, 's10']]), 5: add(v14.WEEK[5], [[12, 's9']]) };
export const MUSCLES = {
  ...v14.MUSCLES,
  db_thruster: ['quads', 'glutes', 'shoulders', 'triceps'], db_swing: ['hamstrings', 'glutes', 'core'],
  db_high_pull: ['shoulders', 'upper back'], db_clean_lunge: ['quads', 'glutes', 'shoulders'],
  db_clean: ['hamstrings', 'glutes', 'shoulders'], db_press: ['shoulders', 'triceps'], suitcase_carry: ['core', 'grip'], db_goblet: ['quads', 'glutes'],
  kb_thruster: ['quads', 'glutes', 'shoulders', 'triceps'], kb_clock_swing: ['hamstrings', 'glutes', 'core', 'shoulders'],
  kb_high_pull: ['shoulders', 'upper back'], kb_chop_swing: ['hamstrings', 'glutes', 'core'],
};
// The tables the builder takes; PINCH and WARM as v1.4 set them.
// Overhead moves get Pinch: skip (the right shoulder blade).
const T = {
  EXERCISES, SUPERSETS, WEEK, MUSCLES, PULLS: v14.PULLS,
  PINCH: new Set([...v13.PINCH, 'prone_y', 'prone_t', 'prone_w', 'superman_w', 'db_thruster', 'db_high_pull', 'db_press', 'kb_thruster', 'kb_high_pull']),
  WARM: { ...v13.WARM, s6: v13.WARM.s5, s7: v13.WARM.s1.slice(0, 1), s8: v13.WARM.s1, s9: v13.WARM.s1, s10: v13.WARM.s1 },
};
// The tables for a date: a superset that needs gear stays out until the gear is added (gear.js ownedOn), and the
// kettlebell moves start at the bell's weight.
function tablesOn(iso) {
  const bell = iso ? ownedOn('kettlebell', iso) : null;
  const has = key => !SUPERSETS[key]?.needs || (SUPERSETS[key].needs === 'kettlebell' && bell);
  const week = Object.fromEntries(Object.entries(WEEK).map(([wd, day]) => [wd, day.filter(([, key]) => has(key))]));
  return { ...T, WEEK: week };
}
// Kettlebell steps carry the bell's weight (the runner starts a set there when it has no history).
function bellWeight(block, iso) {
  const bell = iso && ownedOn('kettlebell', iso);
  if (!bell || !block?.breaks) return block;
  const w = st => (EXERCISES[st.exercise]?.kettlebell ? { ...st, weight_lb: bell.lb } : st);
  return { ...block, steps: block.steps.map(w), breaks: block.breaks.map(x => ({ ...x, steps: x.steps.map(w) })) };
}

// - A break's warm-up moves are skipped for the body regions already worked by something finished in the last 15 min
//   (Ross, 2026-12-01): two breaks back to back warm up once. Regions: upper and legs. log.js stepApplies decides.
const CUT = new Set(['doorway_chest', 'forearm']);
const trim = b => b && { ...b, steps: b.steps.filter(s => !CUT.has(s.exercise)) };

const FRESH_MIN = 15;
const LEGS = new Set(['quads', 'glutes', 'hamstrings', 'calves']);
const UPPER = new Set(['shoulders', 'chest', 'triceps', 'biceps', 'back', 'upper back', 'forearms', 'grip']);
const regionsOf = muscles => [...(muscles.some(m => UPPER.has(m)) ? ['upper'] : []), ...(muscles.some(m => LEGS.has(m)) ? ['legs'] : [])];
const LEG_WARM = new Set(['leg_swings', 'bss', 'sl_rdl']);   // leg swings and the leg ramp sets; every other warm-up move is upper
const tagWarm = st => (st.phase === 'Warm-up' ? { ...st, warms: [LEG_WARM.has(st.exercise) ? 'legs' : 'upper'], fresh: FRESH_MIN } : st);
const tagBreaks = b => b && b.breaks ? { ...b, breaks: b.breaks.map(x => ({ ...x, warms: regionsOf(x.muscles), steps: x.steps.map(tagWarm) })), steps: b.steps.map(tagWarm) } : b;

export * from './v1_4.js';
const SETS = (wd, iso) => v13.build(wd, iso ? tablesOn(iso) : T);
export const BLOCKS = Object.fromEntries(Object.entries({ ...v14.BLOCKS, sets: { ...SETS(1), steps: [1, 2, 3, 4, 5].flatMap(wd => SETS(wd).steps) } }).map(([k, b]) => [k, tagBreaks(trim(b))]));
BLOCKS.stretch.summary = 'Toe touches, cat-cow, lunges, calf stretch, arm circles';
BLOCKS.hangs.summary = 'Warm-up, 3 active hangs of 10-20 sec';
// What each block warms, for the rule above: the Fab Five and the row work everything, the hangs the upper body.
BLOCKS.gates.warms = ['upper', 'legs'];
BLOCKS.row.warms = ['upper', 'legs'];
BLOCKS.hangs.warms = ['upper'];
export function blockFor(id, wd, iso) { return id === 'sets' ? bellWeight(tagBreaks(trim(SETS(wd, iso))), iso) : null; }

// Dead hangs always last before legs up (Ross, 2026-12-01): after the sets and after the row.
export function dayOrder(routine, type = {}) {
  const middle = [...(type.sets || routine === 'sets' ? ['sets'] : []), ...(routine && routine !== 'sets' ? [routine] : [])];
  return ['stretch', 'gates', ...middle, 'hangs', 'evening_legs'];
}
