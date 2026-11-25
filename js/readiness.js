// The rest clock for the hourly breaks (program v1.3, Ross 2026-11-25): each break names the muscles it uses; once
// a break or a grip break is done, those muscles rest. A break is ready when every muscle it uses has rested 3 min
// (5 min for a break that pulls: back and grip, where the right shoulder-blade pinch comes from). Pure: the plan,
// the day's events and the time in, the board out. The Hourly sets screen, Today and the Nudge read it.
import { gripBreaks } from './log.js';

export const REST_MIN = 3, PULL_REST_MIN = 5;

// When each muscle was last worked today (ms), from finished breaks and grip breaks.
export function lastWorked(plan, events) {
  const b = plan.blocks.find(x => x.id === 'sets');
  const byId = Object.fromEntries((b?.breaks || []).map(x => [x.id, x]));
  const last = {};
  const mark = (m, t) => { if (!last[m] || t > last[m]) last[m] = t; };
  for (const e of events) if (e.type === 'break_done' && byId[e.break]) byId[e.break].muscles.forEach(m => mark(m, new Date(e.at).getTime()));
  for (const g of gripBreaks(events)) mark('grip', new Date(g.at).getTime());
  return last;
}

// The board: ready (in the day's order), resting (soonest first, with when and which muscles hold it), done
// (with when). null when the day has no breaks.
export function board(plan, events, nowMs) {
  const b = plan.blocks.find(x => x.id === 'sets');
  if (!b?.breaks) return null;
  const doneAt = {};
  for (const e of events) if (e.type === 'break_done') doneAt[e.break] = e.at;
  const last = lastWorked(plan, events);
  const ready = [], resting = [], done = [];
  for (const x of b.breaks) {
    if (doneAt[x.id]) { done.push({ ...x, at: doneAt[x.id] }); continue; }
    const rest = (x.pull ? PULL_REST_MIN : REST_MIN) * 60000;
    const holds = x.muscles.filter(m => last[m] && nowMs < last[m] + rest);
    if (!holds.length) ready.push(x);
    else resting.push({ ...x, readyAt: Math.max(...holds.map(m => last[m] + rest)), holds });
  }
  resting.sort((a, c) => a.readyAt - c.readyAt);
  done.sort((a, c) => (a.at < c.at ? -1 : 1));
  return { ready, resting, done, total: b.breaks.length };
}
