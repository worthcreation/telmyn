// Picks the program version in effect for a date and builds that day's plan.
import * as v1_1 from './v1_1.js';
import * as v1_2 from './v1_2.js';
import * as v1_3 from './v1_3.js';
import * as v1_4 from './v1_4.js';
import * as v1_5 from './v1_5.js';
import * as v1_6 from './v1_6.js';
import * as v1_6_1 from './v1_6_1.js';
import { weekday, daysBetween, weekStart } from '../clock.js';
import { RULES, onDay } from '../reminder-rules.js';
import { pauseFor } from '../pause.js';

export const PROGRAMS = [
  { version: 'v1.1', effective: '2026-10-27', data: v1_1 },
  // Strength A and B spread through the workday, hourly (Ross, 2026-11-23).
  { version: 'v1.2', effective: '2026-11-24', data: v1_2 },
  // Breaks in any order, supersets, a rest clock per muscle (Ross, 2026-11-25).
  { version: 'v1.3', effective: '2026-11-26', data: v1_3 },
  // S6 Shoulder control, S7 Back and hips, a video for every move, the source posts (Ross, 2026-11-27).
  { version: 'v1.4', effective: '2026-11-30', data: v1_4 },
  // No doorway chest or forearm stretch; row and dead hangs at the end of the day (Ross, 2026-12-01).
  { version: 'v1.5', effective: '2026-12-02', data: v1_5 },
  // The forearm stretch back after the Fab Five and after the dead hangs (Ross, 2026-12-03).
  { version: 'v1.6', effective: '2026-12-04', data: v1_6 },
  // Grips named three ways, a grip per dead hang, 10 sec grip holds (Ross, 2026-12-17).
  { version: 'v1.6.1', effective: '2026-12-17', data: v1_6_1 },
];

export function programFor(iso) {
  const p = [...PROGRAMS].reverse().find(p => iso >= p.effective) || PROGRAMS[0];
  return p;
}

// Week 1 is the Sunday-to-Saturday week the program started in (clock.js weekStart); Day 1 is the start date. The
// count runs from the first version and carries on through later ones (v1.2 starts on Week 5, Day 29).
export function weekAndDay(iso) {
  const p = programFor(iso), start = PROGRAMS[0].effective;
  return {
    version: p.version,
    week: Math.floor(daysBetween(weekStart(start), iso) / 7) + 1,
    day: daysBetween(start, iso) + 1,
  };
}

export function planFor(iso) {
  const p = programFor(iso);
  const { BLOCKS, DAY_TYPES, SCHEDULE, DEFAULT_TIMING } = p.data;
  const wd = weekday(iso);
  const workday = wd >= 1 && wd <= 5;
  const typeKey = SCHEDULE[wd];
  const type = DAY_TYPES[typeKey];
  const timing = workday ? DEFAULT_TIMING.workday : DEFAULT_TIMING.weekend;

  const order = p.data.dayOrder
    ? p.data.dayOrder(type.routine, type)
    : ['stretch', 'gates', ...(type.routine ? [type.routine] : []), 'hangs', 'evening_legs'];

  // Sunday is off with an optional walk (program spec). Offered before legs up; "Not today" closes it.
  if (wd === 0 && BLOCKS.walk && !order.includes('walk')) order.splice(Math.max(0, order.indexOf('evening_legs')), 0, 'walk');

  // A pause (js/pause.js) takes its blocks out of the day: 'routine' is the day's strength, row or walk.
  const pause = pauseFor(iso), off = new Set(pause?.off || []);
  const paused = id => off.has(id) || (off.has('routine') && (id === type.routine || id === 'walk' || id === 'sets'));

  const blocks = order.filter(id => !paused(id)).map(id => ({
    id,
    ...(p.data.blockFor?.(id, wd, iso) || BLOCKS[id]),
    mode: timing[id]?.mode || 'open',
    time: timing[id]?.time || null,
  }));

  return {
    date: iso,
    ...weekAndDay(iso),
    typeKey,
    typeLabel: type.label,
    workday,
    blocks,
    hourly: workday && !off.has('grip') ? { id: 'hourly', ...BLOCKS.hourly } : null,
    pause,
    program: p,
  };
}

// Status lines from an imported handoff count as closed blocks (the app had no events for them).
function importedStatus(blockId, day, plan) {
  if (!day) return null;
  const routine = plan?.blocks.find(b => !['stretch', 'gates', 'hangs', 'evening_legs'].includes(b.id))?.id;
  const raw = { stretch: day.stretch_status, gates: day.fab_five_status, [routine]: day.routine_status }[blockId];
  return { done: 'done', skipped: 'skip', partial: 'partial' }[(raw || '').toLowerCase()] || null;
}

export function blockStatus(blockId, events, day = null, plan = null) {
  const e = [...events].reverse().find(e => e.block === blockId && ['block_done', 'block_skip', 'block_partial'].includes(e.type));
  return e ? e.type.replace('block_', '') : importedStatus(blockId, day, plan);
}

// The next block is the first one not yet done, skipped or marked partial.
export function nextBlock(plan, events, day = null) {
  return plan.blocks.find(b => !blockStatus(b.id, events, day, plan)) || null;
}

// The day's leg habit while sitting: the program habit whose reminder rule runs that weekday (ankle pumps on
// weekdays, calf raises on weekends from v1.1). Returns { key, name, short, amount, remind } or null.
export function legHabit(iso) {
  const H = programFor(iso).data.HABITS || {}, wd = weekday(iso);
  const key = Object.keys(H).find(k => H[k].remind && !H[k].daily && onDay(RULES[H[k].remind].days, wd));
  return key ? { key, ...H[key] } : null;
}
// Every leg habit in any program version (for views that read past days of either kind).
export const LEG_HABITS = [...new Set(PROGRAMS.flatMap(p => Object.entries(p.data.HABITS || {}).filter(([, v]) => v.remind && !v.daily).map(([k]) => k)))];
// Daily habits in effect on a date (creatine from its start date), with that date's dose: [{ key, name, grams,
// times, amount, note }]. A phase (loading) replaces grams, times and note between its from and to dates; amount
// is the one text every screen shows ("10 g", or "5 g").
export function dailyHabits(iso) {
  const H = programFor(iso).data.HABITS || {};
  return Object.entries(H).filter(([, v]) => v.daily && iso >= (v.since || '')).map(([key, v]) => {
    const { phases, ...base } = v;
    const phase = (phases || []).find(p => iso >= p.from && iso <= p.to) || {};
    const x = { key, ...base, ...phase, times: phase.times || base.times || 1 };
    return { ...x, amount: `${x.grams} g` };
  });
}

// The hourly sets on a day: how many sets are done, how many the day holds, and the next break. v1.3 breaks
// (any order) count from their break_done events, the next being the first in the day's order not yet done;
// v1.2 chunks (in order) count from the sets logged in the sets block (a side is one record).
export function setsProgress(plan, sets, events = []) {
  const b = plan.blocks.find(x => x.id === 'sets');
  if (b?.breaks) {
    const done = new Set(events.filter(e => e.type === 'break_done').map(e => e.break));
    return { done: b.breaks.filter(x => done.has(x.id)).reduce((a, x) => a + x.sets, 0), total: b.sets,
      breaksDone: b.breaks.filter(x => done.has(x.id)).length, breaks: b.breaks.length, next: b.breaks.find(x => !done.has(x.id)) || null };
  }
  if (!b?.chunks) return null;
  let left = sets.filter(s => s.block === 'sets').length, done = 0, next = null;
  for (const c of b.chunks) {
    if (!next && left >= c.count) { done += c.sets; left -= c.count; continue; }
    if (!next) { done += Math.floor(left / (c.count / c.sets)); left = 0; next = c; }
  }
  return { done, total: b.chunks.reduce((a, c) => a + c.sets, 0), next };
}
