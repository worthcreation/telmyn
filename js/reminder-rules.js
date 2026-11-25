// Reminder rules, in one place: the Worker's push reminders (worker/src/push.js bundles this file), the in-app
// checks (remind.js), the pulsing pills (status.js) and which leg habit a day has (program/index.js) all read it.
// No imports, so the Worker and the app can both load it.
// Rules (Ross, 2026-11-25: focused and limited, less is more). Two pushes, neither repeats:
// The Nudge: 60 min after the last action (a break, a grip break, a block, a set of calf raises), 08:00-17:00 every
// day; the first comes at 08:00 when nothing is logged yet. It lists the breaks not yet done (weekdays), calf raises
// (weekends) and anything not logged (weight, creatine). Ankle pumps: 30 min after the last set, weekdays 08:00-17:00.
// Pumps do not reset the Nudge (pumping every 30 min would keep it from ever firing). The separate grip, weight and
// creatine reminders and every 15 min repeat are gone. grip and calf stay below for the pulsing pills.

export const RULES = {
  nudge: { title: 'Nudge', days: 'all', from: '08:00', to: '17:00', every: 60 },
  pumps: { title: 'Ankle pumps', days: 'weekdays', from: '08:00', to: '17:00', every: 30 },
  grip: { title: 'Grip break', days: 'weekdays', from: '08:00', to: '17:00', every: 60 },
  calf: { title: 'Calf raises', days: 'weekends', from: '08:00', to: '17:00', every: 60 },
};
export const TIMED = ['nudge', 'pumps'];

// day: 0 Sunday to 6 Saturday.
export const onDay = (days, day) => days === 'all' || (days === 'weekdays' ? day >= 1 && day <= 5 : day === 0 || day === 6);

// Local clock for a time zone, from its offset (minutes, as Date.getTimezoneOffset gives them).
export function local(now, offsetMin) {
  const d = new Date(now - offsetMin * 60000), date = d.toISOString().slice(0, 10);
  return { day: d.getUTCDay(), hm: d.toISOString().slice(11, 16), date, at: hm => Date.parse(`${date}T${hm}:00Z`) + offsetMin * 60000 };
}

const ago = min => (min >= 60 && min % 60 === 0 ? (min === 60 ? 'an hour' : `${min / 60} hours`) : `${min} minutes`);

// What is due right now. rec: { offset, state: { nudge (ms of the last action), pumps (ms of the last pump set),
// say: { pumps, calf (the amounts), left (breaks not yet done), missing (what is not logged) } }, sent: { kind: ms } }.
// pause: [{ from, to, kinds }] quiets those kinds on those dates. Each push goes once for each last action.
export function due(rec, now = Date.now()) {
  const out = [];
  const L = local(now, rec.offset || 0);
  const s = rec.state || {}, sent = rec.sent || {}, say = s.say || {};
  const quiet = new Set((s.pause || []).filter(p => L.date >= p.from && L.date <= p.to).flatMap(p => p.kinds || []));
  const weekend = L.day === 0 || L.day === 6;
  for (const kind of TIMED) {
    const r = RULES[kind];
    if (!onDay(r.days, L.day) || L.hm < r.from || L.hm >= r.to) continue;
    if (kind === 'pumps' ? quiet.has('pumps') : quiet.has(weekend ? 'calf' : 'grip')) continue;
    const opened = L.at(r.from), lastAt = s[kind] || 0;
    // Nothing done since the window opened: the Nudge comes at the opening, pumps one interval after it.
    const base = lastAt >= opened ? lastAt : kind === 'nudge' ? opened - r.every * 60000 : opened;
    if (now - base < r.every * 60000) continue;
    if (typeof sent[kind] === 'number' && sent[kind] > base) continue;   // already sent for this one
    if (kind === 'pumps') { out.push({ kind, title: r.title, body: `${say.pumps || 'Time for a set'}.` }); continue; }
    const first = lastAt < opened;
    const parts = [weekend ? `${say.calf || 'Calf raises'}.` : say.left?.length ? `Ready: ${say.left.slice(0, 4).join(', ')}${say.left.length > 4 ? `, and ${say.left.length - 4} more` : ''}.` : 'Grip break.'];
    if (say.missing?.length) parts.push(`Not logged: ${say.missing.join(', ')}.`);
    out.push({ kind, title: first ? 'Start of the day' : 'An hour since your last set', body: parts.join(' ') });
  }
  return out;
}

// Minutes past due for a timed kind at a local time (null when not due or outside its days and hours). For the
// pulsing pills: lastAt is the last one logged (ms or null).
export function minutesOver(kind, lastAt, now) {
  const r = RULES[kind], L = local(now, new Date(now).getTimezoneOffset());
  if (!onDay(r.days, L.day) || L.hm < r.from || L.hm >= r.to) return null;
  const over = (now - Math.max(lastAt || 0, L.at(r.from))) / 60000 - r.every;
  return over > 0 ? over : null;
}
