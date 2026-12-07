// Full-screen block runner. One step on screen at a time, no scrolling.
// Flow: tap Start once and every timed step chains into the next. Each timed step gets a short
// transition countdown first (0, 5 or 10 sec), ticks at 3-2-1, a held tone as it starts, and a
// double beep when it ends. Rests run and advance by themselves. Steps counted in reps wait for Done.
import { h, chime, sounds, tone, unlockAudio, fill, toast, homeButton } from './dom.js';
import * as db from '../db.js';
import { burst } from './fx.js';
import { state, addEvent, addSet, setField, logGripBreak } from '../state.js';
import { now, fmtSec, weekday, WEEKDAYS } from '../clock.js';
import { transitionSec } from '../flow.js';
import { hourlyHistory, nextPalms } from '../hourly.js';
import { lastSessionOf, sameSetLast, versusLast, stepApplies } from '../log.js';
import { studyPlayer } from './study-player.js';
import { DAILY_VIDEO } from '../config.js';
import { runVideoBlock } from './video-block.js';
import { watchButton, sourceButton, exitLandscape } from './media.js';
import { nextWeight, weightLabel } from '../gear.js';

let wakeLock = null;
const lockScreen = async () => { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* optional */ } };
const unlockScreen = () => { wakeLock?.release?.(); wakeLock = null; };

export function runBlock(block, opts = {}) {
  // One block at a time: a second tap while one is opening or open does nothing (two stacked runners, 2026-12-01).
  if (document.querySelector('.runner:not(.closing), .vblock:not(.closing)')) return;
  // A block with a daily video is the video itself; the steps are only the fallback.
  if (DAILY_VIDEO[block.id] && !opts.steps) return runVideoBlock(block, DAILY_VIDEO[block.id], { onExit: opts.onExit, fallback: () => runBlock(block, { ...opts, steps: true }), cooldown: block.steps.some(s => s.phase === 'Cooldown') ? () => runBlock(block, { ...opts, steps: true, cooldownOnly: true }) : null });   // v1.5: the Fab Five has none
  const { onExit } = opts;
  const { EXERCISES } = state.plan.program.data;
  unlockAudio();
  lockScreen();
  // The steps that apply right now (the rest after the Fab Five only when it was just done). keep maps each to its
  // place in the block, so a resumed block lands on the same step whichever steps applied when it was left.
  const nowMs = now().getTime();
  const keep = block.steps.map((s, k) => (stepApplies(s, state.events, nowMs, state.plan) ? k : -1)).filter(k => k >= 0);
  const steps = keep.map(k => block.steps[k]);
  let i = 0;
  let timer = null;            // { end, total, int, kind: 'hold' | 'rest' | 'transition' }
  let stopwatch = null;        // { int }
  let paused = false;          // when paused, nothing starts by itself
  let entry = {};              // current set input
  const startedAt = now().toISOString();
  // Your last session of each exercise in this block (an earlier day): what you did and at what weight.
  let lastTime = {};
  const blockEx = new Set(steps.filter(s => s.kind === 'set').map(s => s.exercise));
  db.all('sets').then(all => {
    for (const ex of blockEx) { const t = lastSessionOf(all, ex, state.date); if (t) lastTime[ex] = t; }
    if (root.isConnected) render();
  });
  // The ghost: the same set (and side) from last time, or that session's last set when it had fewer. Warm-up sets
  // show last time but are not raced (they are there to warm up, not to beat).
  const races = s => s.phase !== 'Warm-up';
  // A set with modes starts in the program's default mode (pull-ups: negatives), so a set is never logged as full
  // range just because the switch was not touched (11-16, set 3).
  const modeOf = s => entry.mode || (s.modes ? (s.mode_default || s.modes[0]) : null);
  const lastFor = s => {
    const t = lastTime[s.exercise], pick = t && sameSetLast(t.rows, s);
    return pick ? { ...pick, day: WEEKDAYS[weekday(t.date)] } : null;
  };
  const resumeKey = `resume:${block.id}${block.break ? `:${block.break}` : ''}:${state.date}`;
  const root = h('div', { class: 'runner', role: 'dialog', 'aria-label': block.name });
  const headEl = h('header', { class: 'runner-head' }), lanesEl = h('div', { class: 'lanes', 'aria-hidden': 'true' });
  const studyEl = h('section', { class: 'study' }), mainEl = h('main', { class: 'runner-main' }), footEl = h('footer', { class: 'runner-foot' });
  // In video mode the timer has its own slot at the top (under the step tracker in portrait, centered beside the title
  // in landscape); otherwise it stays in the step. render() puts it in exactly one of the two.
  const clockEl = h('div', { class: 'runner-clock' });
  root.append(headEl, lanesEl, clockEl, studyEl, mainEl, footEl);
  let wasVideo = false;
  new MutationObserver(() => { const v = root.classList.contains('video-mode'); if (v !== wasVideo) { wasVideo = v; render(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
  // In video mode the step card stays slim; tap it to show the cue and links.
  mainEl.addEventListener('click', e => { if (!e.target.closest('button, input, a, label')) root.classList.toggle('show-detail'); });
  // Re-lay out when the study video opens or closes (video mode moves the timer into its own corner chip).
  new MutationObserver(() => render()).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.body.append(root);
  // Long blocks (row, legs up) turn the study video sideways so it can be watched properly.
  const study = studyPlayer(studyEl);
  const cue = name => { study.duck(); sounds[name](); };
  // cooldownOnly: the work was done elsewhere (Fab Five's video); run just the cooldown, already counted.
  if (!opts.cooldownOnly) addEvent('block_start', { block: block.id });

  // The block counts as done once the work is finished: reaching the cooldown logs it, so leaving during
  // the cooldown (or the phone closing the app) never loses the block.
  const cooldownAt = steps.findIndex((s, k) => k > 0 && s.phase === 'Cooldown');
  let counted = !!opts.cooldownOnly;
  const logDone = () => addEvent('block_done', { block: block.id, started_at: startedAt, done_at: now().toISOString(), palms: entry.palms || entry.palmsSaved || null });

  // Android back gesture: ask before leaving instead of dropping the block silently.
  history.pushState({ ...(history.state || {}), telmynRunner: true }, '');
  // A video opened over the block pops back to the block's own entry; that is not leaving the block.
  const onPop = e => { if (!root.isConnected || e.state?.telmynRunner) return; leave(); };
  addEventListener('popstate', onPop);

  const lastSet = ex => [...state.sets].reverse().find(s => s.exercise === ex);
  const weighted = s => s.kind === 'set' && EXERCISES[s.exercise]?.weight_lb != null;
  // Dumbbells in hand for a weighted set: 2 for the program's two-bell moves (v1.6 bells), else 1 (0.42.0).
  const bellsOf = s => (weighted(s) ? EXERCISES[s.exercise].bells || 1 : undefined);
  const suggestPalms = () => nextPalms(hourlyHistory(state.day, state.events));

  function clearTimers() { clearInterval(timer?.int); timer = null; clearInterval(stopwatch?.int); stopwatch = null; }

  function startTimer(sec, kind, onEnd) {
    clearTimers();
    timer = { end: now().getTime() + sec * 1000, total: sec, kind, lastWhole: Math.ceil(sec) };
    timer.int = setInterval(() => {
      const left = Math.max(0, (timer.end - now().getTime()) / 1000);
      const whole = Math.ceil(left);
      const el = root.querySelector('.clock');
      if (el) el.textContent = fmtSec(whole);
      const bar = root.querySelector('.clock-fill');
      if (bar) bar.style.transform = `scaleX(${1 - left / timer.total})`;
      if (whole !== timer.lastWhole) {
        timer.lastWhole = whole;
        if (kind !== 'hold' && whole >= 1 && whole <= 3) cue('tick');
      }
      if (left <= 0) { clearTimers(); onEnd?.(); }
    }, 100);
  }

  function runHold(s) {
    cue('go');
    startTimer(s.sec, 'hold', () => { cue('end'); advance(true); });
    render();
  }

  // Timed sets (hangs): count up on a big clock. One beep = minimum reached (keep going or drop).
  // Double beep = top of the range: it stops and saves by itself. Stop saves whatever you held.
  const isTimedSet = s => s.kind === 'set' && s.log === 'sec';
  const rangeOf = s => s.range || (s.sec ? [s.sec, s.sec] : [null, null]);
  function runCountUp(s) {
    clearTimers();
    cue('go');
    const [lo, hi] = rangeOf(s);
    const start = now().getTime();
    timer = { kind: 'countup', total: hi || 60, beeped: false, topped: false };
    entry.value = 0;
    timer.int = setInterval(() => {
      const sec = Math.floor((now().getTime() - start) / 1000);
      entry.value = sec;
      const el = root.querySelector('.clock');
      if (el) el.textContent = fmtSec(sec);
      const bar = root.querySelector('.clock-fill');
      if (bar) bar.style.transform = `scaleX(${Math.min(1, sec / timer.total)})`;
      const hint = root.querySelector('.countup-hint');
      if (lo && lo !== hi && sec >= lo && !timer.beeped) { timer.beeped = true; cue('tick'); cue('tick'); if (hint) hint.textContent = `Minimum reached. Hold to ${hi} or drop and tap Stop.`; }
      // Target met: double beep, then keep counting. The real time is what gets saved when you drop and tap Stop.
      if (hi && sec >= hi && !timer.topped) { timer.topped = true; cue('end'); if (hint) hint.textContent = `${hi} reached. Keep going as long as you can, then tap Stop.`; }
    }, 100);
    render();
  }
  function stopCountUp() { clearTimers(); cue('end'); advance(true); }

  // Timed negatives: Start runs jump, hold, down on beeps, back to back, counting each finished rep, until Stop.
  // Stop puts the finished reps in the box (adjust if needed) and Save logs them. Typing a number instead skips the timer.
  const PARTS = [['jump', 'Jump'], ['hold', 'Hold'], ['down', 'Down']];
  const canCycle = s => s.kind === 'set' && s.cycle && modeOf(s) === 'negative';
  const needsStart = s => canCycle(s) && !entry.cycled && !entry.manual;
  function runCycle(s) {
    clearTimers();
    paused = false;
    timer = { kind: 'cycle', part: -1, reps: 0 };
    const nextPart = () => {
      if (timer.part === 2) timer.reps++;
      timer.part = (timer.part + 1) % 3;
      const [key] = PARTS[timer.part];
      timer.total = s.cycle[key];
      timer.end = now().getTime() + timer.total * 1000;
      cue(key);
      render();
    };
    nextPart();
    timer.int = setInterval(() => {
      const left = Math.max(0, (timer.end - now().getTime()) / 1000);
      const el = root.querySelector('.clock');
      if (el) el.textContent = fmtSec(Math.ceil(left));
      const bar = root.querySelector('.clock-fill');
      if (bar) bar.style.transform = `scaleX(${1 - left / timer.total})`;
      if (left <= 0) nextPart();
    }, 100);
  }
  function stopCycle() {
    const reps = timer?.reps || 0;
    clearTimers();
    cue('end');
    entry.value = String(reps);
    entry.cycled = true;
    render();
  }
  const startStep = s => (isTimedSet(s) ? runCountUp(s) : runHold(s));

  function runRest(s) {
    startTimer(s.sec, 'rest', () => { cue('end'); advance(true); });
    render();
  }

  // Show step k. auto = arrived by flow (may start by itself); false = arrived by Back.
  function enter(k, auto) {
    clearTimers();
    i = k;
    const s = steps[i];
    if (i === cooldownAt && !counted) { counted = true; logDone(); }
    if (s.kind === 'stop') return stopHere(k);
    if (s.kind === 'rest' && !paused) return runRest(s);
    if ((s.kind === 'timed' || isTimedSet(s)) && auto && !paused) {
      const t = transitionSec(steps[i - 1], s);
      if (t === 0) return startStep(s);
      startTimer(t, 'transition', () => startStep(s));
    }
    render();
  }

  // A stop ends one hourly break of the sets block: the block closes, and opening it again starts the next break.
  async function stopHere(k) {
    clearTimers();
    await db.setMeta(resumeKey, { i: k + 1, full: keep[k + 1], at: now().toISOString() });
    const s = steps[k];
    toast('Break done', null, `Next: ${s.next}, about ${s.at}`);
    finish(null);
  }

  function pause() { clearTimers(); paused = true; render(); }
  function resume() {
    paused = false;
    const s = steps[i];
    if (s.kind === 'rest') runRest(s); else if (s.kind === 'timed' || isTimedSet(s)) startStep(s);
  }

  // What a set step logs: the record's field, its unit on screen, its unit in words, and the +/- step size.
  const LOG = { reps: ['reps', 'reps', 'reps', 1], sec: ['sec', 'sec', 'seconds', 1], min: ['min', 'min', 'minutes', 1], m: ['m', 'm', 'meters', 10] };

  async function saveCurrent() {
    const s = steps[i];
    if (s.kind === 'set') {
      const field = LOG[s.log][0];
      const val = entry.value;
      if (val !== undefined && val !== null && val !== '') {
        const saved = { block: block.id, exercise: s.exercise, set_no: s.set_no || 1, side: s.side || null, [field]: Number(val), mode: modeOf(s), lb: weighted(s) ? entry.lb : undefined, bells: bellsOf(s) };
        await addSet(saved);
        if (s.logField) await setField(s.logField, Number(val));
        if (races(s)) cheer(versusLast(saved, lastFor(s), field), LOG[s.log][1]);
      }
    }
    if (s.choice === 'palms') entry.palmsSaved = entry.mode;
  }

  // Every stretch, hold and move you finish is logged with its time (and, for a hold, the seconds held), so a day's
  // breakdown can show what was done and when. Sets are logged as sets; rests are not logged.
  function logStep() {
    const s = steps[i];
    if (s.kind !== 'timed' && s.kind !== 'do') return;
    const held = s.kind === 'timed' ? (timer?.kind === 'hold' ? Math.round(timer.total - Math.max(0, (timer.end - now().getTime()) / 1000)) : s.sec) : null;
    addEvent('step', { block: block.id, i, text: s.text, exercise: s.exercise || null, phase: s.phase || null, sec: held });
  }

  async function advance(auto = true) {
    logStep();
    // A grip break done inside a block (the hourly sets) counts like one logged from the Grip pill, palms alternating.
    if (steps[i].grip) await logGripBreak();
    await saveCurrent();
    const keepPalms = entry.palmsSaved ?? entry.palms;
    clearTimers();
    entry = { palms: keepPalms };
    if (i < steps.length - 1) enter(i + 1, auto); else finish('block_done');
  }
  const next = () => { paused = false; return advance(true); };

  async function finish(type) {
    clearTimers();
    unlockScreen();
    study.destroy();
    removeEventListener('popstate', onPop);
    if (history.state?.telmynRunner) history.back();
    exitLandscape();
    // Already counted at the cooldown: finishing or leaving the cooldown adds nothing more.
    if (type || counted) await db.setMeta(resumeKey, null);
    if (!counted && type && block.break && type === 'block_done') {
      // One break of the hourly sets (v1.3): it is done; the sets block is done once every break of the day is.
      await addEvent('break_done', { block: block.id, break: block.break, started_at: startedAt, done_at: now().toISOString() });
      const all = state.plan.blocks.find(b => b.id === block.id)?.breaks || [];
      const done = new Set(state.events.filter(e => e.type === 'break_done').map(e => e.break));
      if (all.length && all.every(b => done.has(b.id))) await addEvent('block_done', { block: block.id, started_at: startedAt, done_at: now().toISOString() });
    } else if (!counted && type) await addEvent(type, { block: block.id, started_at: startedAt, done_at: now().toISOString(), palms: entry.palms || null });
    if (type === 'block_done') burst(innerWidth / 2, innerHeight * 0.45);
    root.classList.add('closing');
    setTimeout(() => { root.remove(); onExit?.(); }, 200);
  }

  function back() { entry = { palms: entry.palms }; if (i > 0) enter(i - 1, false); }

  // ✕ and the back gesture mean the same thing everywhere in the app: close this, record nothing.
  // Leaving mid-block remembers the step, so the block resumes there; a block already counted at its cooldown
  // simply closes (it is done). Skip lives on Today; Done comes from finishing.
  async function leave() {
    if (counted) return finish('block_done');
    if (i > 0) await db.setMeta(resumeKey, { i, full: keep[i], at: now().toISOString() });
    finish(null);
  }
  function videoLinks(s) {
    const exKey = EXERCISES[s.exercise] ? s.exercise : (i === 0 && block.video ? block.video : null);
    const ex = exKey ? EXERCISES[exKey] : null;
    const src = s.source || [];
    if (!ex?.video && !src.length) return null;
    // Watching a demo pauses any running timer; it stays paused until you resume.
    const hooks = { onOpen: () => { if (timer && timer.kind !== 'countup' && timer.kind !== 'cycle') pause(); study.hold(); } };
    // alt: one extra video or a list (v1.4's S7 has one per part of the rep). The first keeps its old pick key.
    const alts = [].concat(ex?.alt || []);
    return h('div', { class: 'links' },
      ex?.video ? watchButton('Watch', ex.video, hooks, ex.name, { key: exKey, query: `${ex.name} exercise form tutorial` }) : null,
      ...alts.map((a, k) => watchButton(a.label, a.video, hooks, `${ex.name}: ${a.label}`, { key: `${exKey}:alt${k ? k + 1 : ''}`, query: `${ex.name} ${a.label} tutorial` })),
      ...src.map(x => sourceButton(x, hooks)));
  }

  function stepper(s) {
    const prev = lastSet(s.exercise);
    const [field, unit, , stepBy] = LOG[s.log];
    // The box starts at the last set's number as a real value, so what shows is exactly what Save keeps. (It used to be
    // a grey placeholder: tapping Save on it saved nothing, and those sets were lost.) An empty box cannot be saved;
    // a set not done is entered as 0.
    const last = lastFor(s);
    if ((entry.value === undefined || entry.value === '') && (prev?.[field] ?? last?.[field]) != null) entry.value = String(prev?.[field] ?? last[field]);
    // A superset move with no history starts at its target reps.
    if ((entry.value === undefined || entry.value === '') && s.target != null) entry.value = String(s.target);
    const ghostEl = h('p', { class: 'ghost-vs' });
    const race = () => ghost(ghostEl, s, field, unit);
    const input = h('input', { class: 'num', type: 'number', inputmode: 'decimal', min: 0, 'aria-label': unit,
      value: entry.value ?? '', oninput: e => { entry.value = e.target.value; entry.manual = true; syncSave(s); race(); } });
    const bump = d => () => { const cur = Number(input.value || 0); input.value = Math.max(0, cur + d); entry.value = input.value; entry.manual = true; syncSave(s); race(); };
    const kids = [h('div', { class: 'stepper' },
      h('button', { class: 'round', 'aria-label': 'Less', onclick: bump(-stepBy) }, '−'),
      h('label', {}, input, h('span', {}, unit)),
      h('button', { class: 'round', 'aria-label': 'More', onclick: bump(stepBy) }, '+'))];
    if (s.modes) {
      entry.mode = modeOf(s);
      kids.push(h('div', { class: 'seg' }, s.modes.map(m => h('button', { class: entry.mode === m ? 'on' : '', onclick: () => { entry.mode = m; render(); } }, m === 'full' ? 'Full range' : 'Negatives'))));
    }
    // Moves near the right shoulder blade (pullovers, halos): skip this one if it pinches; logged, nothing saved.
    if (s.pinch) kids.push(h('button', { class: 'chip behind', onclick: async () => { await addEvent('pinch_skip', { block: block.id, break: block.break || null, exercise: s.exercise, set_no: s.set_no || 1, side: s.side || null }); toast('Skipped for the pinch', null, 'Logged so we can watch it.'); advance(false); } }, 'Pinch: skip this move'));
    // Dumbbell exercises: the weight, starting where you last left it (today's last set, then your last session,
    // then the program's starting weight). The buttons step through the dumbbell sizes (gear.js nextWeight: 3, 5,
    // then every 5), so 3 to 5 is one tap (2026-12-01: S6's 5 lb could not be picked from 3).
    if (weighted(s)) {
      entry.lb ??= prev?.lb ?? last?.lb ?? s.weight_lb ?? EXERCISES[s.exercise].weight_lb;   // s.weight_lb: a kettlebell step, at the bell's weight (v1.5)
      const bells = bellsOf(s), wt = h('b', {}, weightLabel(entry.lb, bells));
      const lighter = h('button', { class: 'chip', 'aria-label': 'Lighter' }), heavier = h('button', { class: 'chip', 'aria-label': 'Heavier' });
      const show = () => {
        wt.textContent = weightLabel(entry.lb, bells);
        const dn = nextWeight(entry.lb, -1), up = nextWeight(entry.lb, 1);
        lighter.textContent = weightLabel(dn, bells); lighter.style.visibility = dn === entry.lb ? "hidden" : ""; heavier.textContent = weightLabel(up, bells);   // hidden, not removed: nothing shifts
      };
      lighter.onclick = () => { entry.lb = nextWeight(entry.lb, -1); show(); race(); };
      heavier.onclick = () => { entry.lb = nextWeight(entry.lb, 1); show(); race(); };
      show();
      kids.push(h('div', { class: 'weight-row' }, lighter, wt, heavier));
    }
    // What you did: the set before this one today, and this set last time (the ghost you are racing), with how the
    // number in the box compares, updated as it changes.
    const did = (r, label) => r?.[field] != null ? h('p', { class: 'muted small' }, `${label}: ${r[field]} ${unit}${r.lb != null ? ` at ${weightLabel(r.lb, r.bells)}` : ''}${r.mode === 'negative' ? ', negatives' : ''}`) : null;
    kids.push(h('div', { class: 'did' }, did(prev, 'Last set'), did(last, `Last time, ${last?.day || ''}`), last?.[field] != null && races(s) ? ghostEl : null));
    race();
    return h('div', { class: 'log' }, kids);
  }

  // The race line under the ghost. One line, always there while there is a ghost, so nothing jumps as it changes.
  function ghost(el, s, field, unit) {
    const g = lastFor(s);
    const v = versusLast({ [field]: entry.value, lb: weighted(s) ? entry.lb : undefined, bells: bellsOf(s), mode: modeOf(s) }, g, field);
    el.className = `ghost-vs${v?.result === 'up' ? ' up' : ''}`;
    el.textContent = !v ? '\u00a0' : v.result === 'up' ? (v.mode ? 'Beats it: full reps' : v.heavier ? `Beats it: ${v.heavier} lb heavier` : `Beats it by ${v.by}`)
      : v.result === 'tie' ? 'Ties it. One more beats it'
      : v.heavier < 0 ? 'Lighter than last time' : v.mode ? 'Negatives this time' : `${-v.by} ${unit} to beat it`;
  }

  // Saved a set that beat last time: a quick rising chime, a buzz and a burst, and a notice of by how much.
  function cheer(v, unit) {
    if (v?.result !== 'up') return;
    study.duck(); tone(988, 0.12); tone(1319, 0.28, 0.12); navigator.vibrate?.([40, 40, 90]);
    burst(innerWidth / 2, innerHeight * 0.4);
    toast('Beat last time', null, v.mode ? 'Full reps where it was negatives' : v.heavier ? `${v.heavier} lb heavier` : `${v.by} more ${unit === 'reps' && v.by === 1 ? 'rep' : unit}`);
  }

  // A set step's Save stays off until there is a number, and says what it needs. Updated in place while typing so
  // the keyboard stays up.
  function syncSave(s) {
    const btn = footEl.querySelector('.next-btn');
    if (!btn || s.kind !== 'set') return;
    const empty = entry.value === undefined || entry.value === null || entry.value === '';
    const unit = LOG[s.log][2];
    if (needsStart(s)) { btn.disabled = false; btn.textContent = 'Start'; return; }
    btn.disabled = empty;
    btn.textContent = empty ? `Enter ${unit}` : (i === steps.length - 1 ? (block.break ? 'Finish break' : 'Finish block') : 'Save and next');
  }

  function render() {
    const s = steps[i];
    fill(lanesEl, steps.map((_, k) => h('span', { class: k < i ? 'done' : k === i ? 'now' : '' })));
    let body = [];

    const inTransition = timer?.kind === 'transition';
    const counting = timer?.kind === 'countup';
    const cycling = timer?.kind === 'cycle';
    if (cycling) {
      const reps = timer.reps;
      body.push(h('div', { class: 'clock-wrap' },
        h('p', { class: 'getready-label' }, PARTS[timer.part][1]),
        h('div', { class: 'clock' }, fmtSec(Math.ceil(Math.max(0, (timer.end - now().getTime()) / 1000)))),
        h('div', { class: 'clock-bar' }, h('div', { class: 'clock-fill' })),
        h('p', { class: 'countup-hint' }, `${reps} ${reps === 1 ? 'rep' : 'reps'} done. Tap Stop when you are finished.`)));
    }
    if (isTimedSet(s) && !inTransition) {
      const [lo, hi] = rangeOf(s);
      body.push(h('div', { class: 'clock-wrap' },
        h('p', { class: 'countup-hint' }, counting
          ? (lo && lo !== hi ? `One beep at ${lo} sec, double beep at ${hi}. It keeps counting; tap Stop when you drop.` : `Double beep at ${hi} sec. It keeps counting; tap Stop when you drop.`)
          : (entry.value ? 'Saved time below. Adjust if needed, or start again.' : 'Get on the bar, then tap Start. It counts up.')),
        h('div', { class: 'clock' }, fmtSec(Number(entry.value) || 0)), h('div', { class: 'clock-bar' }, h('div', { class: 'clock-fill' }))));
    }
    if (s.kind === 'rest' || s.kind === 'timed' || (isTimedSet(s) && inTransition)) {
      const shown = timer ? Math.ceil(Math.max(0, (timer.end - now().getTime()) / 1000)) : s.sec;
      body.push(h('div', { class: `clock-wrap${inTransition ? ' getready' : ''}` },
        inTransition ? h('p', { class: 'getready-label' }, 'Starts in') : null,
        h('div', { class: 'clock' }, fmtSec(shown)), h('div', { class: 'clock-bar' }, h('div', { class: 'clock-fill' }))));
    }
    if (s.kind === 'set' && !counting && !cycling && !(isTimedSet(s) && inTransition)) body.push(stepper(s));
    if (s.choice === 'palms') {
      const sug = suggestPalms();
      entry.mode ||= entry.palms || sug || null;
      body.push(h('div', { class: 'seg big' }, s.options.map(o => h('button', { class: entry.mode === o ? 'on' : '', onclick: () => { entry.mode = o; entry.palms = o; render(); } }, `Palms ${o}`))));
      if (sug) body.push(h('p', { class: 'muted small' }, `Alternating: palms ${sug} this time.`));
    }

    const running = timer && (timer.kind === 'hold' || timer.kind === 'rest' || inTransition || counting || cycling);
    const isLast = i === steps.length - 1;
    let primary;
    if (inTransition) primary = h('button', { class: 'btn', onclick: () => startStep(s) }, 'Start now');
    else if (counting) primary = h('button', { class: 'btn', onclick: stopCountUp }, 'Stop and save');
    else if (cycling) primary = h('button', { class: 'btn', onclick: stopCycle }, 'Stop');
    else if (isTimedSet(s) && !entry.value) primary = h('button', { class: 'btn', onclick: () => { paused = false; runCountUp(s); } }, 'Start');
    else if (s.kind === 'rest') primary = running ? h('button', { class: 'btn', onclick: next }, 'Skip rest') : h('button', { class: 'btn', onclick: resume }, 'Resume rest');
    else if (s.kind === 'timed' && !running) primary = h('button', { class: 'btn', onclick: () => { paused = false; runHold(s); } }, paused ? 'Resume' : 'Start');
    else if (s.kind === 'timed') primary = h('button', { class: 'btn next-btn', onclick: next }, isLast ? 'Finish block' : 'Done early');
    else primary = h('button', { class: 'btn next-btn', onclick: () => (needsStart(s) ? runCycle(s) : next()) }, isLast ? (block.break ? 'Finish break' : 'Finish block') : (s.kind === 'set' ? 'Save and next' : 'Done'));
    const secondary = cycling
      ? h('button', { class: 'btn ghost', disabled: true }, 'Back')
      : running
      ? h('button', { class: 'btn ghost', onclick: pause }, 'Pause')
      : h('button', { class: 'btn ghost', onclick: back, disabled: i === 0 || steps[i - 1]?.kind === 'stop' }, 'Back');

    fill(headEl,
      h('button', { class: 'icon-btn', 'aria-label': 'Leave block', onclick: leave }, '✕'),
      h('span', { class: 'runner-title' }, block.name),
      h('span', { class: 'runner-count' }, `${i + 1} of ${steps.length}`),
      homeButton(leave));
    fill(mainEl,
      h('p', { class: `step-kind ${inTransition ? 'upnext' : s.kind}` }, inTransition ? 'Next' : (s.phase || { rest: 'Rest', set: 'Set', timed: 'Hold', do: 'Do' }[s.kind])),
      h('h1', { class: `step-text${s.text.length > 26 ? ' long' : ''}` }, s.text),
      s.note || (i === 0 && block.note) ? h('p', { class: 'step-note' }, s.note || block.note) : null,
      (s.cue || EXERCISES[s.exercise]?.cue) ? h('p', { class: 'step-cue' }, s.grip ? `Palms ${suggestPalms() || 'down'}. ${s.cue}` : s.cue || EXERCISES[s.exercise].cue) : null,
      videoLinks(s),
      ...body);
    fill(footEl, secondary, primary);
    if (s.kind === 'set' && !counting && !cycling && !inTransition) syncSave(s);
    const cw = mainEl.querySelector('.clock-wrap');
    if (root.classList.contains('video-mode') && cw) fill(clockEl, cw); else fill(clockEl);
    // Study video starts with the first timer and then keeps playing; only you pause it (tap the video).
    if (running) study.play();
  }

  // Pick up where this block was left earlier today.
  if (opts.cooldownOnly && cooldownAt > 0) enter(cooldownAt, true);
  else db.getMeta(resumeKey).then(r => {
    // Saved as the step's place in the block (older saves: i counted every step); the first step that applies from there.
    const at = r ? keep.findIndex(k => k >= (r.full ?? r.i)) : -1;
    if (at > 0) { enter(at, false); toast(steps[at - 1]?.kind === 'stop' ? 'Next break' : `Resumed at step ${at + 1} of ${steps.length}`); }
    else enter(0, true);
  });
}
