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

// - Superset moves say what L and R mean (Ross, 2026-12-01): sides names each side in the step, the cue says it once.
//   Cross-body lunges log each leg (5 each, the same total). V-sit halos: round 1 left knee bent, round 2 right.
const E4 = v14.EXERCISES;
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
};
export const SUPERSETS = {
  ...v14.SUPERSETS,
  s3: { ...v14.SUPERSETS.s3, moves: v14.SUPERSETS.s3.moves.map(m => (m[0] === 'crossbody_lunge' ? ['crossbody_lunge', 5, true] : m)) },
};
// The tables the builder takes; PINCH and WARM as v1.4 set them.
const T = {
  EXERCISES, SUPERSETS, WEEK: v14.WEEK, MUSCLES: v14.MUSCLES, PULLS: v14.PULLS,
  PINCH: new Set([...v13.PINCH, 'prone_y', 'prone_t', 'prone_w', 'superman_w']),
  WARM: { ...v13.WARM, s6: v13.WARM.s5, s7: v13.WARM.s1.slice(0, 1) },
};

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
const SETS = wd => v13.build(wd, T);
export const BLOCKS = Object.fromEntries(Object.entries({ ...v14.BLOCKS, sets: { ...SETS(1), steps: [1, 2, 3, 4, 5].flatMap(wd => SETS(wd).steps) } }).map(([k, b]) => [k, tagBreaks(trim(b))]));
BLOCKS.stretch.summary = 'Toe touches, cat-cow, lunges, calf stretch, arm circles';
BLOCKS.hangs.summary = 'Warm-up, 3 active hangs of 10-20 sec';
// What each block warms, for the rule above: the Fab Five and the row work everything, the hangs the upper body.
BLOCKS.gates.warms = ['upper', 'legs'];
BLOCKS.row.warms = ['upper', 'legs'];
BLOCKS.hangs.warms = ['upper'];
export function blockFor(id, wd) { return id === 'sets' ? tagBreaks(trim(SETS(wd))) : null; }

// Dead hangs always last before legs up (Ross, 2026-12-01): after the sets and after the row.
export function dayOrder(routine, type = {}) {
  const middle = [...(type.sets || routine === 'sets' ? ['sets'] : []), ...(routine && routine !== 'sets' ? [routine] : [])];
  return ['stretch', 'gates', ...middle, 'hangs', 'evening_legs'];
}
