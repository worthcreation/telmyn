// Progress tab: one week from real logs only (this week unless the day strip was swiped). Bars appear only where the
// program sets a target. Spirit is shown as history, never as a score.
import { h, fill, bar, tile, plural } from './dom.js';
import * as db from '../db.js';
import { journalSheet } from './journal.js';
import { daySheet } from './day.js';
import { areaSheet } from './detail.js';
import { weightList } from './history.js';
import { fluidOz, rowTotals, pullReps, hangSecs, gripCount } from '../log.js';
import { state } from '../state.js';
import { planFor, blockStatus, PROGRAMS } from '../program/index.js';
import { addDays, weekday, weekStart, WEEKDAYS } from '../clock.js';

// Which week shows: 0 is this week, -1 last week. Swiping the day strip moves it (only the strip takes the swipe);
// coming back to the tab starts at this week again. This listener is added before the shell's, so it runs first.
let offset = 0, slide = '';
addEventListener('hashchange', () => { if (location.hash === '#progress') offset = 0; });
const TITLE = n => n === 0 ? 'This Week' : n === -1 ? 'Last Week' : `${-n} Weeks Ago`;

// A sideways swipe on the strip: past weeks to the right, back toward this week to the left. A swipe never also
// opens the day under the finger.
function swipeable(strip, go) {
  let x0 = null, y0 = 0, swiped = false;
  strip.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; swiped = false; });
  strip.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; go(dx > 0 ? -1 : 1); }
  });
  strip.addEventListener('pointercancel', () => { x0 = null; });
  strip.addEventListener('click', e => { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);
  return strip;
}

export async function renderProgress(root) {
  const today = state.date;
  const { TARGETS } = state.plan.program.data;
  const start = PROGRAMS[0].effective;
  const first = weekStart(start), thisStart = weekStart(today);
  const oldest = -Math.round((Date.parse(thisStart) - Date.parse(first)) / 6048e5);
  offset = Math.min(0, Math.max(oldest, offset));
  const sunday = addDays(thisStart, offset * 7);
  const dates = Array.from({ length: 7 }, (_, k) => addDays(sunday, k));
  const inWeek = r => r.date >= sunday && r.date <= dates[6];
  const [days, events, sets, fluids] = await Promise.all([db.all('days'), db.all('events'), db.all('sets'), db.all('fluids')]);
  const dayRec = Object.fromEntries(days.filter(inWeek).map(d => [d.date, d]));
  const ev = events.filter(inWeek), st = sets.filter(inWeek);
  const evOn = d => ev.filter(e => e.date === d);
  const done = (d, id) => { const p = planFor(d); return blockStatus(id, evOn(d), dayRec[d] || null, p) === 'done'; };

  // Week strip: blocks done per day.
  const strip = h('div', { class: `week${slide}`, 'aria-label': 'Days of the week. Swipe for other weeks.' }, dates.map(d => {
    const p = planFor(d);
    const n = p.blocks.filter(b => blockStatus(b.id, evOn(d), dayRec[d] || null, p)).length;
    const frac = p.blocks.length ? n / p.blocks.length : 0;
    const before = d < start;
    const open = d <= today && !before;
    // A paused day (js/pause.js) counts only the blocks that stayed on, and its circle shows it was paused.
    return h(open ? 'button' : 'div', { class: `wk${d === today ? ' today' : ''}${d > today ? ' future' : ''}${before ? ' before' : ''}${p.pause ? ' paused' : ''}`, onclick: open ? () => daySheet(d) : null, 'aria-label': open ? `Open the log for ${d}${p.pause ? ', paused' : ''}` : null },
      h('span', { class: 'wk-d' }, WEEKDAYS[weekday(d)][0]),
      h('span', { class: 'wk-dot', style: `--p:${before ? 0 : frac}` }),
      h('span', { class: 'wk-n' }, d > today || before ? '' : `${n}/${p.blocks.length}`));
  }));

  slide = '';
  swipeable(strip, step => {
    const next = Math.min(0, Math.max(oldest, offset + step));
    if (next === offset) return;
    offset = next; slide = step < 0 ? ' from-l' : ' from-r';
    renderProgress(root);
  });

  const past = dates.filter(d => d <= today && d >= start);   // days the program was running
  const week = area => () => areaSheet(area, sunday, dates[6]);
  const elapsed = Math.max(1, past.length);
  // A block paused that day was not planned, so it never counts as missed.
  const planned = (d, id) => planFor(d).blocks.some(b => b.id === id);
  // A strength day is one with Strength A or B (v1.1) or the hourly sets (v1.2) planned.
  const strengthOn = d => ['strength_a', 'strength_b', 'sets'].find(id => planned(d, id)) || null;
  const strengthPlanned = past.filter(strengthOn).length;
  const strengthDone = past.filter(d => strengthOn(d) && done(d, strengthOn(d))).length;
  const rowPlanned = past.filter(d => planned(d, 'row')).length;
  const rowDone = past.filter(d => planned(d, 'row') && done(d, 'row')).length;
  // Minutes and meters rowed this week, each day from its row block or its imported numbers (one rule: rowTotals).
  const rowed = past.map(d => rowTotals(dayRec[d] || {}, st.filter(s => s.date === d)));
  const rowMin = rowed.reduce((a, r) => a + (r.min || 0), 0), rowM = rowed.reduce((a, r) => a + (r.m || 0), 0);
  const pulls = pullReps(st), hangs = hangSecs(st);
  const hourly = past.reduce((a, d) => a + gripCount(dayRec[d], ev.filter(e => e.date === d)), 0);
  const stretchDays = past.filter(d => done(d, 'stretch')).length, stretchPlanned = Math.max(1, past.filter(d => planned(d, 'stretch') || done(d, 'stretch')).length);
  const legsDays = past.filter(d => done(d, 'evening_legs')).length, legsPlanned = Math.max(1, past.filter(d => planned(d, 'evening_legs') || done(d, 'evening_legs')).length);
  const proteinDays = past.filter(d => (dayRec[d]?.protein_g || 0) >= TARGETS.protein_g[0]).length;
  const versesApplied = past.filter(d => dayRec[d]?.verse_applied_notes).length;
  // Fluids per day: imported total plus app entries. Blank days stay out of averages.
  const fluidOn = d => fluidOz(dayRec[d], fluids.filter(f => f.date === d));
  const fluidDays = past.filter(d => (fluidOn(d) || 0) >= TARGETS.fluids_oz[0]).length;
  const avg = vals => { const v = vals.filter(x => x !== null && x !== undefined); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null; };
  const avgTile = (label, v, unit, n, onclick) => tile(label, v === null ? null : Math.round(v), v === null ? 'not logged' : `${unit} avg, ${plural(n, 'day')}`, onclick);
  const proteinVals = past.map(d => dayRec[d]?.protein_g ?? null), fluidVals = past.map(fluidOn), weightVals = past.map(d => dayRec[d]?.weight_lb ?? null);
  const nOf = v => v.filter(x => x !== null && x !== undefined).length;

  fill(root,
    h('header', { class: 'top' }, h('p', { class: 'date' }, `Week of ${sunday}`), h('h1', { class: 'daytype' }, TITLE(offset))),
    strip,
    h('section', { class: 'stats' },
      bar('Strength', strengthDone, strengthPlanned || null, `${strengthDone}/${strengthPlanned} sessions${pulls.length ? `, best pull set ${Math.max(...pulls)}` : ''}`, week('strength')),
      bar('Endurance', rowDone, rowPlanned || null, `${rowDone}/${rowPlanned} rows, ${Math.round(rowMin)} min${rowM ? `, ${rowM.toLocaleString('en-US')} m` : ''}`, week('endurance')),
      bar('Grip', hangs.length ? Math.max(...hangs) : 0, 20, `${hourly} grip breaks${hangs.length ? `, best hang ${Math.max(...hangs)} sec` : ''}`, week('grip')),
      bar('Mobility', stretchDays, stretchPlanned, `${stretchDays}/${stretchPlanned} morning stretches`, week('mobility')),
      bar('Fuel', proteinDays, elapsed, `${proteinDays}/${elapsed} days at ${TARGETS.protein_g[0]} g protein`, week('fuel')),
      bar('Hydration', fluidDays, elapsed, `${fluidDays}/${elapsed} days at ${TARGETS.fluids_oz[0]} oz`, week('hydration')),
      bar('Recovery', legsDays, legsPlanned, `${legsDays}/${legsPlanned} evenings legs up`, week('recovery')),
      h('button', { class: 'stat spirit', onclick: journalSheet }, h('div', { class: 'stat-top' }, h('span', { class: 'stat-l' }, 'Spirit'),
        h('span', { class: 'stat-d' }, `Verse applied on ${versesApplied} of ${elapsed} days. Tap for your journal.`)))),
    h('section', { class: 'avg', 'aria-label': 'Weekly averages' },
      avgTile('Protein', avg(proteinVals), 'g', nOf(proteinVals), week('fuel')),
      avgTile('Fluids', avg(fluidVals), 'oz', nOf(fluidVals), week('hydration')),
      avgTile('Weight', avg(weightVals), 'lb', nOf(weightVals), weightList)),
    h('p', { class: 'muted small progress-hint' }, 'Tap a day for its log, anything else for its breakdown. Swipe the days for other weeks.'));
}
