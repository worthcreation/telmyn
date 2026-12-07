// Program v1.6, effective 2026-12-04 (Ross, 2026-12-03): the forearm stretch comes back after the Fab Five and after
// the dead hangs. Ross saw his range of motion improve with it, and wants it in the Fab Five, which the whole family
// does each morning.
// - After, not before: the forearms are warm then, and a stretch before grip work can take a little grip strength.
// - The same stretch as v1.4: palm up, fingers gently pulled back, 30 sec each arm.
// - The grip breaks stay without it. Everything else as v1.5.
// Content only, no logic. Never edit this file after a newer version exists.
import * as v15 from './v1_5.js';
import { eachSide, phase } from './steps.js';

export * from './v1_5.js';

// Bells (0.42.0, Ross 2026-12-07): the moves Ross does with a dumbbell in each hand. Their sets save bells: 2 and
// read "2 x 25 lb"; every other dumbbell move takes one bell. A fixed count per move, no switch on the set screen.
// Pullovers: one bell in each hand, palms facing (safer than two pressed together over the face). Goblet and wide to
// close squats: both bells held together at the chest. V-sit halos stay one bell (two together can part by the head).
const TWO_BELLS = ['bss', 'squat_front_raise', 'lunge_lateral_raise', 'rdl_to_squat', 'wide_close_squat', 'goblet', 'db_goblet',
  'db_thruster', 'floor_press', 'prone_y', 'prone_t', 'prone_w', 'magnet_curl', 'champagne_curl', 'windmills', 'jc_combo',
  'uppercut', 'squat_curl_pullover', 'crossbody_lunge', 'pullover'];
const CUES = {
  pullover: 'Lie down, a bell in each hand, palms facing. Lower them behind the head with arms soft. Ribs down.',
  wide_close_squat: 'One wide squat, one narrow squat: one rep. Both bells held together at the chest.',
  db_goblet: 'Both bells held together at the chest. Sit down between the heels, stand tall.',
};
export const EXERCISES = Object.fromEntries(Object.entries(v15.EXERCISES).map(([k, e]) =>
  [k, { ...e, ...(TWO_BELLS.includes(k) ? { bells: 2 } : {}), ...(CUES[k] ? { cue: CUES[k] } : {}) }]));

const FOREARM =phase('Cooldown', eachSide('Forearm stretch', 30, { exercise: 'forearm', cue: 'Arm straight, palm up. Gently pull the fingers back.' }, 'arm'));
const withForearm = (b, summary) => ({ ...b, summary, steps: [...b.steps, ...FOREARM] });

export const BLOCKS = {
  ...v15.BLOCKS,
  gates: withForearm(v15.BLOCKS.gates, v15.BLOCKS.gates.summary + ', forearm stretch'),
  hangs: withForearm(v15.BLOCKS.hangs, 'Warm-up, 3 active hangs of 10-20 sec, forearm stretch'),
};
