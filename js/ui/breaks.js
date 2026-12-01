// The Hourly sets screen (program v1.3, Ross 2026-11-25): the day's breaks in three groups. Ready now (tap any to
// do it), Resting (a live countdown and which muscles hold it), Done (with the time). Above them, anything the day
// still needs logged (weight, creatine). Which break is ready comes from js/readiness.js; the screen only shows it.
// While Telmyn is open, a chime and a short notice say when something turns ready (watchReady, started once).
import { h, fill, layer, chime, toast, plural } from './dom.js';
import { state, onChange } from '../state.js';
import { board } from '../readiness.js';
import { dailyHabits } from '../program/index.js';
import { habitMet } from '../log.js';
import { now, hhmm } from '../clock.js';
import { runBlock } from './runner.js';

const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const at = iso => new Date(iso).toTimeString().slice(0, 5);

// What today still needs logged, for this screen and the Nudge: weight, and creatine until the day's doses are in.
export function missingToday() {
  const out = [];
  if (state.day?.weight_lb === null || state.day?.weight_lb === undefined) out.push('weight');
  const c = dailyHabits(state.date).find(x => x.key === 'creatine');
  if (c && !habitMet(state.day, state.events, c)) out.push('creatine');
  return out;
}

// Run one break: its steps as a block of the sets, so its sets log under the sets block.
export const runBreak = (x, onExit) => runBlock({ id: 'sets', break: x.id, name: x.label, summary: x.detail, steps: x.steps, minutes: 3 }, { onExit });

// Tapping a break (Ross, 2026-12-01): this screen closes, the break runs, and finishing it goes back to Today
// (onExit). The runner sits below layers, so this screen must close first, or it stays on top and a second tap
// starts the break again underneath. The break starts once the screen's back step has landed, so that step never
// reads as leaving the break.
export function openBreaks(onExit) {
  const body = h('div', { class: 'breaks' });
  let tick = null, offChange = null, going = false;
  const L = layer('Hourly sets', body, { onClose: () => { clearInterval(tick); offChange?.(); } });
  const row = (x, kind) => {
    const go = () => {
      if (going) return;
      going = true;
      let started = false;
      const start = () => { if (started) return; started = true; runBreak(x, onExit); };
      // The screen's back step fires a popstate; start after it (600 ms at most, should the browser skip it).
      if (history.state?.telmynLayer) addEventListener('popstate', () => setTimeout(start), { once: true });
      setTimeout(start, history.state?.telmynLayer ? 600 : 200);
      L.close();
    };
    const side = kind === 'ready' ? h('span', { class: 'br-go' }, 'go')
      : kind === 'resting' ? h('b', { class: 'br-wait', 'data-ready': x.readyAt }, clock(x.readyAt - now().getTime()))
      : h('span', { class: 'br-at' }, at(x.at));
    const sub = kind === 'resting' ? `${x.holds.join(', ')} resting` : kind === 'done' ? (x.superset ? 'superset' : plural(x.sets, 'set')) : x.detail;
    return h('button', { class: `br-row ${kind}`, onclick: go },
      h('span', { class: 'br-what' }, h('b', {}, x.label), h('small', {}, sub)), side);
  };
  function draw() {
    const b = board(state.plan, state.events, now().getTime());
    if (!b) return fill(body, h('p', { class: 'muted' }, 'No hourly sets today.'));
    const missing = missingToday();
    fill(body,
      h('p', { class: 'br-head muted small' }, `${b.done.length} of ${b.total} breaks done · ${hhmm()}`),
      missing.length ? h('p', { class: 'br-missing' }, `Not logged yet: ${missing.join(', ')}`) : null,
      b.ready.length ? h('h3', { class: 'br-title ready' }, 'Ready now') : null,
      ...b.ready.map(x => row(x, 'ready')),
      b.resting.length ? h('h3', { class: 'br-title resting' }, 'Resting') : null,
      ...b.resting.map(x => row(x, 'resting')),
      b.done.length ? h('h3', { class: 'br-title done' }, 'Done') : null,
      ...b.done.map(x => row(x, 'done')),
      h('p', { class: 'muted small br-rule' }, 'Ready 3 min after the same muscles worked, 5 for anything that pulls. Each break ends with the grip break.'));
  }
  // Countdowns tick in place; when one reaches zero the screen redraws with it under Ready.
  tick = setInterval(() => {
    const t = now().getTime();
    let flip = false;
    for (const el of body.querySelectorAll('.br-wait')) { const left = Number(el.dataset.ready) - t; if (left <= 0) flip = true; else el.textContent = clock(left); }
    if (flip) draw();
  }, 1000);
  offChange = onChange(draw);
  draw();
  return L;
}

// While the app is open: a chime and a notice when a break turns ready. Checked every 15 sec; quiet on days
// without breaks, before 8:00 and from 17:00.
let seen = null;
export function watchReady() {
  setInterval(() => {
    const b = state.plan && board(state.plan, state.events, now().getTime());
    if (!b) { seen = null; return; }
    const ids = new Set(b.ready.map(x => x.id));
    const fresh = seen ? b.ready.filter(x => !seen.has(x.id)) : [];
    seen = ids;
    const hm = hhmm();
    if (fresh.length && hm >= '08:00' && hm < '17:00' && document.visibilityState === 'visible') {
      chime(2);
      toast(`Ready: ${fresh.map(x => x.label).join(', ')}`);
    }
  }, 15000);
}
