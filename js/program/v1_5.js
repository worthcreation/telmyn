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

const CUT = new Set(['doorway_chest', 'forearm']);
const trim = b => b && { ...b, steps: b.steps.filter(s => !CUT.has(s.exercise)) };

export * from './v1_4.js';
export const BLOCKS = Object.fromEntries(Object.entries(v14.BLOCKS).map(([k, b]) => [k, trim(b)]));
BLOCKS.stretch.summary = 'Toe touches, cat-cow, lunges, calf stretch, arm circles';
BLOCKS.hangs.summary = 'Warm-up, 3 active hangs of 10-20 sec';
export function blockFor(id, wd) { return trim(v14.blockFor(id, wd)); }

// Dead hangs always last before legs up (Ross, 2026-12-01): after the sets and after the row.
export function dayOrder(routine, type = {}) {
  const middle = [...(type.sets || routine === 'sets' ? ['sets'] : []), ...(routine && routine !== 'sets' ? [routine] : [])];
  return ['stretch', 'gates', ...middle, 'hangs', 'evening_legs'];
}
