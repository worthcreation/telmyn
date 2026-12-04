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

const FOREARM = phase('Cooldown', eachSide('Forearm stretch', 30, { exercise: 'forearm', cue: 'Arm straight, palm up. Gently pull the fingers back.' }, 'arm'));
const withForearm = (b, summary) => ({ ...b, summary, steps: [...b.steps, ...FOREARM] });

export const BLOCKS = {
  ...v15.BLOCKS,
  gates: withForearm(v15.BLOCKS.gates, v15.BLOCKS.gates.summary + ', forearm stretch'),
  hangs: withForearm(v15.BLOCKS.hangs, 'Warm-up, 3 active hangs of 10-20 sec, forearm stretch'),
};
