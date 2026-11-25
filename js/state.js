// Holds the day on screen. UI reads state.*, writes through these functions, then calls render().
import * as db from './db.js';
import { blankDay } from './schema.js';
import { planFor, legHabit } from './program/index.js';
import { verseFor } from './verses.js';
import { now, hhmm } from './clock.js';
import { foodLine, addLine, removeLine } from './foods.js';
import { gripBreaks } from './log.js';

export const state = { date: null, plan: null, verse: null, day: null, events: [], sets: [], fluids: [] };

const listeners = new Set();
// Returns a function that stops listening.
export const onChange = fn => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach(fn => fn(state));

export async function load(date) {
  state.date = date;
  state.plan = planFor(date);
  state.verse = verseFor(date);
  state.day = { ...blankDay(date), ...(await db.get('days', date)) };
  state.events = (await db.byDate('events', date)).sort((a, b) => a.at.localeCompare(b.at));
  state.sets = await db.byDate('sets', date);
  state.fluids = await db.byDate('fluids', date);
  emit();
}

const stamp = () => now().toISOString();

export async function setField(key, value) {
  state.day[key] = value;
  await db.put('days', state.day);
  emit();
}

export async function addEvent(type, data = {}) {
  const e = { date: state.date, type, at: stamp(), ...data };
  e.id = await db.put('events', e);
  state.events.push(e);
  emit();
  return e;
}

// One grip break: the next palms in the alternation. Returns the event (for Undo).
export async function logGripBreak() {
  const { hourlyHistory, nextPalms } = await import('./hourly.js');
  const hist = hourlyHistory(state.day, state.events);
  const palms = nextPalms(hist) || 'down';
  const e = await addEvent('block_done', { block: 'hourly', palms, quick: true });
  return { e, n: hist.length + 1, palms };
}

// Put back an event removed from a list (Undo), with its original time.
export async function restoreEvent(e) {
  await db.put('events', e);
  state.events.push(e); state.events.sort((a, b) => (a.at || '').localeCompare(b.at || ''));
  emit();
}

export async function removeEvent(e) {
  await db.del('events', e.id);
  state.events = state.events.filter(x => x.id !== e.id);
  emit();
}

export async function addSet(row) {
  const s = { date: state.date, at: stamp(), source: 'app', ...row };
  s.id = await db.put('sets', s);
  state.sets.push(s);
  emit();
  return s;
}

export async function addFluid(kind, oz, ml = null) {
  const f = { date: state.date, at: stamp(), kind, oz, ml };
  f.id = await db.put('fluids', f);
  state.fluids.push(f);
  emit();
}

// Remove one drink (from the Fluids list). Returns it so the caller can offer Undo with restoreFluid.
export async function removeFluid(f) {
  await db.del('fluids', f.id);
  state.fluids = state.fluids.filter(x => x.id !== f.id);
  emit();
  return f;
}
export async function restoreFluid(f) {
  await db.put('fluids', f);
  state.fluids.push(f); state.fluids.sort((a, b) => (a.at || '').localeCompare(b.at || ''));
  emit();
}

// Protein added by hand is a timed entry (event 'protein') and moves the day's total with it, so the list and the
// total agree. A total set by hand in the Day log stays as set; the Protein list shows any difference as its own line.
export async function addProtein(g) {
  state.day.protein_g = (state.day.protein_g || 0) + g;
  await db.put('days', state.day);
  return addEvent('protein', { protein_g: g });
}
export async function removeProtein(e) {
  const p = (state.day.protein_g || 0) - (e.protein_g || 0);
  state.day.protein_g = p > 0 ? p : null;
  await db.put('days', state.day);
  await removeEvent(e);
}

// One tap logs a whole food: protein, the fluid it is mixed with, and a timed eating note.
// Returns the event so the caller can offer Undo.
export async function addFood(food) {
  const line = foodLine(food, hhmm());
  let fluidId = null;
  if (food.fluid) {
    const f = { date: state.date, at: stamp(), kind: food.fluid.kind, oz: food.fluid.oz, ml: food.fluid.ml ?? null };
    fluidId = f.id = await db.put('fluids', f);
    state.fluids.push(f);
  }
  if (food.protein_g) state.day.protein_g = (state.day.protein_g || 0) + food.protein_g;
  // The food's line lives on its timed entry only (the handoff's EATING line is built from the entries), so it is
  // never shown twice. Eating notes are for what you write yourself.
  await db.put('days', state.day);
  return addEvent('food', { food: food.key, protein_g: food.protein_g || 0, fluid_id: fluidId, line });
}

export async function undoFood(e) {
  if (e.fluid_id) { await db.del('fluids', e.fluid_id); state.fluids = state.fluids.filter(f => f.id !== e.fluid_id); }
  if (e.protein_g) { const p = (state.day.protein_g || 0) - e.protein_g; state.day.protein_g = p > 0 ? p : null; }
  state.day.eating_notes = removeLine(state.day.eating_notes, e.line);
  await db.put('days', state.day);
  await db.del('events', e.id);
  state.events = state.events.filter(x => x.id !== e.id);
  emit();
}

// Import a parsed handoff. A newer handoff updates the day: every value it carries replaces the stored one,
// and blank lines in the handoff leave stored values alone. Blocks, sets and drinks logged in the app are kept.
export async function importDay({ day, sets }) {
  const existing = (await db.get('days', day.date)) || {};
  const merged = { ...existing };
  for (const [k, val] of Object.entries(day)) if (val !== null && val !== undefined && val !== '') merged[k] = val;
  merged.date = day.date;
  // Keep every handoff text ever pasted for the day, newest last, so a short fix never erases the original.
  if (existing.handoff_raw && day.handoff_raw && !existing.handoff_raw.includes(day.handoff_raw)) merged.handoff_raw = `${existing.handoff_raw}\n\n${day.handoff_raw}`;
  // Don't double count: if the app already logged fluids or hourly blocks that day, keep only the app's numbers.
  if ((await db.byDate('fluids', day.date)).length) { merged.water_oz = existing.water_oz ?? null; merged.other_drinks_oz = existing.other_drinks_oz ?? null; }
  if (gripBreaks(await db.byDate('events', day.date)).length) { merged.hourly_blocks_count = existing.hourly_blocks_count ?? null; merged.hourly_palm_notes = existing.hourly_palm_notes ?? null; }
  await db.put('days', merged);
  // A handoff line is the whole record of that exercise for the day, so it replaces every set of that exercise
  // (imported or logged in the app); exercises the handoff leaves blank keep what the app logged. Warm-up sets
  // (kept inside the strength blocks) and the separate hangs block are matched apart.
  const warm = r => /^(scap_pullup|dead_hang)$/.test(r.exercise) && /^strength_/.test(r.block || '');
  const part = r => `${r.exercise}|${warm(r) ? 'warmup' : 'main'}`;
  const replaced = new Set(sets.map(part));
  await db.deleteWhere('sets', day.date, r => replaced.has(part(r)));
  for (const s of sets) await db.put('sets', s);
  if (day.date === state.date) await load(day.date);
}

// Today's leg habit (ankle pumps on weekdays, calf raises on weekends): name, short label, amount, reminder kind.
export const legToday = () => legHabit(state.date);
