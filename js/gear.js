// Gear Ross owns beyond the starting set (Ross, 2026-12-01): added on the Gear tab (+ Add), stored on the phone in
// meta 'gear'. A program move that needs gear (SUPERSETS needs: 'kettlebell') joins the week from the day the gear
// was added (program/v1_5.js), at the gear's weight. One source for what is owned: ownedOn.
import * as db from './db.js';

// The kinds that can be added; weight: whether it has one.
export const GEAR_KINDS = [
  { key: 'kettlebell', label: 'Kettlebell', weight: true },
  { key: 'dumbbell', label: 'Dumbbell', weight: true },
  { key: 'gripper', label: 'Gripper', weight: false },
  { key: 'band', label: 'Band', weight: false },
  { key: 'mat', label: 'Mat', weight: false },
  { key: 'other', label: 'Other', weight: false },
];
export const KG_TO_LB = 2.20462;

let list = [];
export async function loadGear() { list = (await db.getMeta('gear', [])) || []; }
export const setGear = l => { list = l; };   // tests and the test app
export const gearList = () => list;

// The heaviest item of a kind owned on a date (added that day or before), or null.
export const ownedOn = (kind, iso) => list.filter(g => g.kind === kind && g.from <= iso).sort((a, b) => (b.lb || 0) - (a.lb || 0))[0] || null;

export async function addGear(g) {
  const rec = { ...g, id: g.id || `g${Date.now()}` };
  list = [...list.filter(x => x.id !== rec.id), rec];
  await db.setMeta('gear', list);
  return rec;
}
export async function removeGear(id) {
  list = list.filter(x => x.id !== id);
  await db.setMeta('gear', list);
}
// The cloud copy's GEAR line for a date: what was owned that day, "kettlebell 35 lb (from 2026-12-09)". Blank: none.
export const gearLine = iso => list.filter(g => g.from <= iso).map(g => `${g.name || g.kind}${g.lb ? ` ${g.lb} lb` : ''} (from ${g.from})`).join('; ');
