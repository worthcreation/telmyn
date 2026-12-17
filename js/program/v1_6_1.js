// Program v1.6.1, effective 2026-12-17 (Ross, 2026-12-17): grips by name, a grip per dead hang, 10 sec grip holds.
// - Every step that needs a grip names it three ways (Ross: "list all three names"): overhand (pull-up, pronated),
//   underhand (chin-up, supinated), neutral (hammer, parallel). Chin-ups are underhand, neutral-grip pull-ups neutral.
// - Dead hangs: one of each grip, overhand first while the grip is fresh, then underhand, then neutral.
// - Grip breaks: a 10 sec hold at the end of each hand (Ross has done 10 for a few weeks, 2026-12-16).
// Everything else as v1.6. Content only, no logic. Never edit this file after a newer version exists.
import * as v16 from './v1_6.js';

export * from './v1_6.js';

export const GRIPS = {
  over: 'Overhand grip (pull-up grip, pronated): palms facing away.',
  under: 'Underhand grip (chin-up grip, supinated): palms facing you.',
  neutral: 'Neutral grip (hammer grip, parallel grip): palms facing each other.',
};
const WORD = { over: 'overhand', under: 'underhand', neutral: 'neutral' };
const PULL_GRIP = { chin_up: 'under', neutral_pullup: 'neutral' };
const HANG_ORDER = ['over', 'under', 'neutral'];
const HOLD_SEC = 10;
const HOLD = 'Arms extended. 10 sec hold at the end of each hand; recite the verse.';

const withGrip = (st, g) => ({ ...st, grip_style: g, cue: `${GRIPS[g]} ${st.cue || v16.EXERCISES[st.exercise]?.cue || ''}`.trim() });
// One step as v1.6.1 reads it: pulls name their grip, a grip break holds 10 sec.
function fix(st) {
  if (st.kind === 'set' && PULL_GRIP[st.exercise]) return withGrip(st, PULL_GRIP[st.exercise]);
  if (st.grip) return { ...st, cue: HOLD };
  return st;
}
const fixBlock = b => b && {
  ...b,
  steps: b.steps.map(fix),
  ...(b.breaks ? { breaks: b.breaks.map(x => ({ ...x, steps: x.steps.map(fix) })) } : {}),
};

// The dead hangs: set n takes the nth grip, in the step text and the cue.
const hangs = {
  ...v16.BLOCKS.hangs,
  summary: 'Warm-up, 3 active hangs of 10-20 sec (overhand, underhand, neutral), forearm stretch',
  steps: v16.BLOCKS.hangs.steps.map(st => {
    if (st.kind !== 'set' || st.exercise !== 'dead_hang') return st;
    const g = HANG_ORDER[(st.set_no || 1) - 1] || 'over';
    return withGrip({ ...st, text: `Active hang, set ${st.set_no}, ${WORD[g]} grip, 10-20 sec` }, g);
  }),
};

// The grip break block: 10 sec holds.
const hourly = {
  ...v16.BLOCKS.hourly,
  note: 'CoC Trainer. Arms extended. Recite the verse during each 10 sec hold.',
  steps: v16.BLOCKS.hourly.steps.map(st => (st.kind === 'timed' && /squeeze and hold/.test(st.text) ? { ...st, sec: HOLD_SEC } : st)),
};

export const BLOCKS = { ...Object.fromEntries(Object.entries(v16.BLOCKS).map(([k, b]) => [k, fixBlock(b)])), hangs, hourly };
export function blockFor(id, wd, iso) { const b = v16.blockFor(id, wd, iso); return b ? fixBlock(b) : null; }
