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
export const BLOCKS = Object.fromEntries(Object.entries(v14.BLOCKS).map(([k, b]) => [k, tagBreaks(trim(b))]));
BLOCKS.stretch.summary = 'Toe touches, cat-cow, lunges, calf stretch, arm circles';
BLOCKS.hangs.summary = 'Warm-up, 3 active hangs of 10-20 sec';
// What each block warms, for the rule above: the Fab Five and the row work everything, the hangs the upper body.
BLOCKS.gates.warms = ['upper', 'legs'];
BLOCKS.row.warms = ['upper', 'legs'];
BLOCKS.hangs.warms = ['upper'];
export function blockFor(id, wd) { return tagBreaks(trim(v14.blockFor(id, wd))); }

// Dead hangs always last before legs up (Ross, 2026-12-01): after the sets and after the row.
export function dayOrder(routine, type = {}) {
  const middle = [...(type.sets || routine === 'sets' ? ['sets'] : []), ...(routine && routine !== 'sets' ? [routine] : [])];
  return ['stretch', 'gates', ...middle, 'hangs', 'evening_legs'];
}
