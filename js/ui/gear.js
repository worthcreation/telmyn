// Gear tab: what Ross trains with, what is in use now, and the rule for moving up. Facts from the program only.
import { h, fill, sheet, toast } from './dom.js';
import { state, load } from '../state.js';
import { pullReps } from '../log.js';
import { GEAR_KINDS, KG_TO_LB, gearList, addGear, removeGear, ownedOn } from '../gear.js';
import { syncDates } from '../sync.js';

const SHORT = { 'Bulgarian split squats': 'split squats', 'Single-arm rows': 'rows', 'Single-leg RDL': 'RDLs', 'Windmills (forearm rotation)': 'windmills' };
function dumbbellUse() {
  const EX = state.plan.program.data.EXERCISES, by = {};
  // Superset moves (v1.3) are left out here: the line would not fit, and each set logs its own weight.
  for (const e of Object.values(EX)) { if (e.superset) continue; if (e.weight_lb) (by[e.weight_lb] ||= []).push(SHORT[e.name] || (e.name === 'Fab Five' ? e.name : e.name.toLowerCase())); }
  return Object.keys(by).sort((a, b) => a - b).map(lb => `${lb}s: ${by[lb].join(', ')}.`).join(' ');
}

const GEAR = [
  { name: 'Grippers', kind: 'Captains of Crush', ladder: ['Trainer', 'No. 1', 'No. 1.5'], current: 'Trainer', use: 'Grip breaks, 15 squeezes each hand.', rule: 'Owned: Trainer, No. 1, No. 1.5.' },
  // use is built from the program's starting weights (EXERCISES.weight_lb), so it is never out of step with the runner.
  { name: 'Dumbbells', kind: 'Fixed, 3-25 lb', ladder: ['20 lb', '25 lb'], current: null, use: dumbbellUse, rule: '30 clean, slow reps of a movement means the weight is too light for it.' },
  { name: 'Pull-up bar', kind: 'Doorway', ladder: ['Negatives', 'Full reps'], current: null, use: 'Negatives Mon, Wed, Fri; neutral grip Tue, Thu, Fri. Hangs too. Bend knees back to hang straight.', rule: 'Add a rep to one set when all 3 sets match two sessions in a row.' },
  { name: 'Rower', kind: 'Damper 3-5', ladder: ['15 min', '20 min'], current: '15 min', use: 'Tue, Fri, Sat: 2 easy, 15 conversational, 1-2 easy.', rule: 'After 3 weeks of comfortable 15 min sessions: 20 min or one interval day.' },
];

export function renderGear(root) {
  const best = Math.max(0, ...pullReps(state.sets));
  fill(root,
    h('header', { class: 'top' }, h('p', { class: 'date' }, 'What you train with'), h('h1', { class: 'daytype' }, 'Gear')),
    h('section', { class: 'gear' }, GEAR.map(g => h('article', { class: 'gear-card' },
      h('div', { class: 'gear-head' }, h('span', { class: 'gear-name' }, g.name), h('span', { class: 'gear-kind' }, g.kind)),
      h('div', { class: 'ladder' }, g.ladder.map(x => h('span', { class: x === g.current ? 'on' : '' }, x))),
      h('p', { class: 'gear-use' }, typeof g.use === 'function' ? g.use() : g.use, g.name === 'Pull-up bar' && best ? ` Best set today: ${best}.` : ''),
      h('p', { class: 'gear-rule' }, g.rule))), moreCard(root)));
}

// Gear added on the phone (gear.js): one card, so the screen still fits. Each item can be removed; + Add opens the form.
const kindLabel = k => GEAR_KINDS.find(x => x.key === k)?.label || k;
const itemLabel = g => [g.name || kindLabel(g.kind), g.lb ? `${g.lb} lb` : ''].filter(Boolean).join(', ');
const BELL_UNLOCKS = 'S10 Kettlebell on Wednesdays at 16:00: thruster, clock swing, high pull, belt chop swing, 3 rounds at the bell\'s weight.';
const BELL_SHORT = 'Adding one turns on S10 Kettlebell, Wednesdays 16:00.';
function moreCard(root) {
  const items = gearList(), bell = ownedOn('kettlebell', state.date);
  const redraw = async () => { await load(state.date); renderGear(root); };
  return h('article', { class: 'gear-card gear-more' },
    h('div', { class: 'gear-head' }, h('span', { class: 'gear-name' }, items.length ? 'Added' : 'Kettlebell'),
      h('button', { class: 'chip pill', onclick: () => addSheet(redraw) }, '+ Add gear')),
    items.length ? h('div', { class: 'ladder' }, items.map(g => h('button', { class: 'gear-item', 'aria-label': `Remove ${itemLabel(g)}`,
      onclick: async () => { await removeGear(g.id); await redraw(); toast(`${itemLabel(g)} removed`, { label: 'Undo', fn: async () => { await addGear(g); await redraw(); } }); } }, `${itemLabel(g)} ✕`))) : null,
    h('p', { class: 'gear-use' }, bell ? 'S10 Kettlebell is on, Wednesdays 16:00.' : BELL_SHORT));
}

// Add gear: what it is, its weight (lb or kg), a name, and from when. A kettlebell turns on S10 from that date.
function addSheet(after) {
  const g = { kind: 'kettlebell', lb: '', unit: 'lb', name: '', from: state.date };
  const body = h('div', { class: 'stack pause-form' });
  let s;
  const save = async () => {
    const kind = GEAR_KINDS.find(k => k.key === g.kind);
    const n = Number(g.lb);
    if (kind.weight && !(n > 0)) return toast('Enter the weight.');
    const lb = kind.weight ? Math.round(g.unit === 'kg' ? n * KG_TO_LB : n) : null;
    const rec = await addGear({ kind: g.kind, lb, name: g.name.trim(), from: g.from });
    s.close();
    await after();
    syncDates([state.date]).catch(() => {});
    toast(`${itemLabel(rec)} added`, null, g.kind === 'kettlebell' ? 'S10 Kettlebell is on from that day.' : 'It shows on the Gear tab.');
  };
  const draw = () => {
    const kind = GEAR_KINDS.find(k => k.key === g.kind);
    fill(body,
      h('p', { class: 'lbl' }, 'What is it'),
      h('div', { class: 'seg grid3', role: 'group', 'aria-label': 'Kind of gear' }, GEAR_KINDS.map(k =>
        h('button', { class: g.kind === k.key ? 'on' : '', onclick: () => { g.kind = k.key; draw(); } }, k.label))),
      kind.weight ? h('div', { class: 'pause-dates' },
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Weight'),
          h('input', { type: 'number', inputmode: 'decimal', min: '1', value: g.lb, placeholder: '35', oninput: e => { g.lb = e.target.value; } })),
        h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Unit'),
          h('div', { class: 'seg' }, ['lb', 'kg'].map(u => h('button', { class: g.unit === u ? 'on' : '', onclick: () => { g.unit = u; draw(); } }, u))))) : null,
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Name'),
        h('input', { type: 'text', value: g.name, placeholder: 'Optional', onchange: e => { g.name = e.target.value; } })),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Have it from'),
        h('input', { type: 'date', value: g.from, onchange: e => { g.from = e.target.value || state.date; } })),
      h('p', { class: 'gear-use' }, g.kind === 'kettlebell' ? `This turns on ${BELL_UNLOCKS}` : 'Shows on the Gear tab. Tell Claude how you want to use it.'),
      h('div', { class: 'pause-acts' }, h('button', { class: 'btn', onclick: save }, 'Save gear')));
  };
  draw();
  s = sheet('Add gear', body, { full: true });
}
