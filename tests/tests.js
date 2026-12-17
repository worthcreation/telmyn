// Runs in the browser (tests/index.html) and in Node (node tests/tests.js).
import { parseHandoff, buildHandoff } from '../js/handoff.js';
import { verseFor } from '../js/verses.js';
import { weekStart } from '../js/clock.js';
import { planFor, weekAndDay, nextBlock, dailyHabits, LEG_HABITS, setsProgress } from '../js/program/index.js';
import * as V12 from '../js/program/v1_2.js';
import { board } from '../js/readiness.js';
import { cleanNumber, blankDay } from '../js/schema.js';
import { fluidTotals, rowTotals, versusLast, sameSetLast, lastSessionOf, stepApplies } from '../js/log.js';
import { transitionSec } from '../js/flow.js';
import { hourlyHistory, nextPalms } from '../js/hourly.js';
import { weightLabel } from '../js/gear.js';
import { FOODS, foodByKey, foodLine, addLine, removeLine } from '../js/foods.js';
import { sameKey, readText } from '../worker/src/sync.js';
import { encryptPayload } from '../worker/src/push.js';
import { fmtDuration, pickDaily } from '../js/scripture.js';
import { plainGrammar, readableRef, inPassage } from '../js/grammar.js';

const results = [];
// Every result is filed under the group named last, so the run prints one line per group (failures by name).
let GROUP = 'App rules';
const group = g => { GROUP = g; };
results.push = function (...rows) { for (const r of rows) r[3] ??= GROUP; return Array.prototype.push.apply(this, rows); };
const waits = [];   // async tests finish before the results are counted
const test = (name, fn) => {
  try { const r = fn(); if (r?.then) { const slot = [name, false, 'did not finish']; results.push(slot); waits.push(r.then(() => { slot[1] = true; slot[2] = undefined; }, e => { slot[2] = e.message; })); } else results.push([name, true]); }
  catch (e) { results.push([name, false, e.message]); }
};
const eq = (a, b, msg = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); };

group('Reminders');
test('sync keys must match exactly', () => {
  eq(sameKey('ab12', 'ab12'), true); eq(sameKey('ab12', 'ab13'), false); eq(sameKey('ab1', 'ab12'), false);
  eq(sameKey('', ''), false); eq(sameKey(undefined, 'ab12'), false);
});
test('sync read text lists days newest first with the sync time', () => {
  const t = readText([{ date: '2026-10-29', handoff: 'DATE: 2026-10-29', updated_at: 'T2' }, { date: '2026-10-28', handoff: 'DATE: 2026-10-28', updated_at: 'T1' }], 'NOW');
  eq(t.startsWith('TELMYN SYNC (read NOW, 2 days, newest first)'), true);
  eq(t.indexOf('2026-10-29') < t.indexOf('2026-10-28'), true);
  eq(t.includes('SYNCED_AT: T2'), true);
  eq(readText([], 'NOW').includes('No days synced yet.'), true);
});

// Push payloads are encrypted for the phone (RFC 8291). Decrypt here as a phone would and check the text survives.
test('push payload decrypts to the reminders', async () => {
  const S = globalThis.crypto.subtle, b64u = b => Buffer.from(b).toString('base64url');
  const ua = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const uaPub = new Uint8Array(await S.exportKey('raw', ua.publicKey)), auth = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const text = JSON.stringify([{ kind: 'grip', title: 'Grip break', body: 'It has been an hour since the last one.' }]);
  const msg = await encryptPayload({ keys: { p256dh: b64u(uaPub), auth: b64u(auth) } }, text);
  const salt = msg.slice(0, 16), idlen = msg[20], asPub = msg.slice(21, 21 + idlen), sealed = msg.slice(21 + idlen);
  const hk = async (salt, ikm, info, n) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await S.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
  const asKey = await S.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: asKey }, ua.privateKey, 256));
  const te = new TextEncoder(), cat = (...p) => Uint8Array.from(p.flatMap(x => [...x]));
  const ikm = await hk(auth, shared, cat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
  const cek = await hk(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hk(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const plain = new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: nonce }, await S.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), sealed));
  eq(plain[plain.length - 1], 2);
  eq(new TextDecoder().decode(plain.slice(0, -1)), text);
});

group('Verses');
test('every Greek key word carries its Hebrew behind it (a list, empty when the Septuagint has none)', async () => {
  const { readFileSync } = await import('node:fs');
  const d = JSON.parse(readFileSync(new URL('../data/original.json', import.meta.url), 'utf8'));
  const greekKeys = Object.values(d.verses).filter(v => v.lang === 'greek').flatMap(v => v.words.filter(w => w.key));
  eq([greekKeys.every(w => Array.isArray(w.heb)), greekKeys.filter(w => w.heb.length).length > greekKeys.length * 0.7, greekKeys.every(w => w.heb.every(x => x.w && x.t && x.g))], [true, true, true]);
});
test('every key word, and every Hebrew word behind one, has a word page with its senses and verses', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const d = JSON.parse(readFileSync(new URL('../data/original.json', import.meta.url), 'utf8'));
  const ids = new Set(Object.values(d.verses).flatMap(v => v.words.filter(w => w.key).flatMap(w => [w.s, ...(w.heb || []).map(x => x.s)])).map(s => s.replace(/[A-Z]$/, '')));
  const missing = [...ids].filter(id => !existsSync(new URL(`../data/words/${id}.json`, import.meta.url)));
  eq(missing, [], 'no page for');
  const m = JSON.parse(readFileSync(new URL('../data/words/G3107.json', import.meta.url), 'utf8'));
  eq([m.w.normalize('NFC'), m.senses.length > 0, m.strongs.id, m.refs.includes('Jas.1.12')], ['μακάριος'.normalize('NFC'), true, 'G3107', true]);
});
test('the Hebrew behind a Greek word is matched by its vowels: makarios stands for osher (happiness), not ashar', async () => {
  const { readFileSync } = await import('node:fs');
  const d = JSON.parse(readFileSync(new URL('../data/original.json', import.meta.url), 'utf8'));
  const first = (ref, i) => d.verses[ref].words[i].heb.map(x => x.s);
  eq(first('James 1:12', 0), ['H0837']);
  eq(d.verses['Philippians 2:5-8'].words.find(w => w.s === 'G2288').heb[0].s, 'H4194');   // thanatos: mavet, death
});
test('grammar in plain words', () => {
  const v = plainGrammar('verb, present, middle, indicative, 3rd person, singular');
  eq([v.kind, v.lines.map(l => l[0])], ['verb', ['Present', 'Middle', 'Statement', 'Who']]);
  eq(v.lines[3][1], 'he, she or it');
  const n = plainGrammar('adjective, nominative, singular, masculine');
  eq(n.lines, [['Subject', 'the one doing or being (or describing it)'], ['Form', 'singular, masculine']]);
  eq(plainGrammar('verb, Qal, imperative, 2nd person, masculine, singular').lines.map(l => l[0]), ['Qal', 'Command', 'Who']);
  eq([readableRef('Psa.1.1'), readableRef('1Co.13.4'), inPassage('Php.2.7', 'Philippians 2:5-8'), inPassage('Php.2.9', 'Philippians 2:5-8'), inPassage('Psa.1.1', 'James 1:12')],
    ['Psalm 1:1', '1 Corinthians 13:4', true, false, false]);
});
test('video lengths read as m:ss or h:mm:ss', () => { eq(fmtDuration(526), '8:46'); eq(fmtDuration(59), '0:59'); eq(fmtDuration(3725), '1:02:05'); eq(fmtDuration(null), ''); });

test('daily video: newest not shown in the last 13 days, never two days running', () => {
  const v = [{ id: 'new' }, { id: 'mid' }, { id: 'old' }];
  eq(pickDaily(v, {}, '2026-10-30').id, 'new');
  eq(pickDaily(v, { new: '2026-10-29' }, '2026-10-30').id, 'mid');
  eq(pickDaily(v, { new: '2026-10-17' }, '2026-10-30').id, 'mid');
  eq(pickDaily(v, { new: '2026-10-16' }, '2026-10-30').id, 'new');
  eq(pickDaily(v, { new: '2026-10-30' }, '2026-10-30').id, 'new');
  eq(pickDaily(v, { new: '2026-10-29', mid: '2026-10-25', old: '2026-10-20' }, '2026-10-30').id, 'old');
});

const SAMPLE = `DATE: 2026-10-27
STATUS: day in progress
PROGRAM: v1 | Week 1, Day 1 | Row
SLEEP: bed  | wake 
WEIGHT_LB:
STRETCH: done | toe touch reach: nearly palms flat, legs nearly straight
FAB_FIVE: done
ROUTINE: Row | pending
  PULLUPS:
  LEGS:
  MAGNET_CURLS:
  ROW_MIN:
HANGS_SEC:
HOURLY_BLOCKS: 3 | CoC Trainer | block 1 palm not noted, block 2 palms down, block 3 palms up
PROTEIN_G: 40
EATING: Huel Black Edition, 1 serving
WATER_OZ: 22.9
OTHER_DRINKS_OZ: 24
DRINKS_NOTES: water = 16.9 oz (500 ml) in Huel + about 6 oz plain
PINCH:
ANKLES_FEET: inner ankle spider veins
VERSE: Galatians 6:9 |
ENERGY_NOTES:
FLAGS_FOR_TOMORROW: Book doctor visit
TOMORROW: Wed Off
INSTRUCTION UPDATES: applied in full on 2026-10-27.`;

group('Program');
test('week 1 day 1 on start date', () => eq(weekAndDay('2026-10-27'), { version: 'v1.1', week: 1, day: 1 }));
test('weeks start on Sunday: Sat 10-31 is week 1, Sun 11-01 is week 2', () => eq([weekAndDay('2026-10-31').week, weekAndDay('2026-11-01').week, weekAndDay('2026-11-02').week], [1, 2, 2]));
test('Sun 11-08 opens week 3 (day 13), Mon 11-09 is week 3 day 14', () => eq([weekAndDay('2026-11-08'), weekAndDay('2026-11-09').week], [{ version: 'v1.1', week: 3, day: 13 }, 3]));
test('weekStart is the Sunday of the week', () => eq(['2026-11-08', '2026-11-09', '2026-11-14'].map(weekStart), ['2026-11-08', '2026-11-08', '2026-11-08']));
group('Verses');
test('Tue week 1 verse is Galatians 6:9', () => eq(verseFor('2026-10-27').ref, 'Galatians 6:9'));
test('Wed week 1 verse is James 1:5 (Wisdom)', () => { const v = verseFor('2026-10-28'); eq([v.ref, v.theme], ['James 1:5', 'Wisdom']); });
test('Tue week 2 rotates to James 1:12', () => eq(verseFor('2026-11-03').ref, 'James 1:12'));
test('a Sunday takes the verse of the week it opens: Sun 11-15 (week 4) is Hebrews 12:2', () => eq(verseFor('2026-11-15').ref, 'Hebrews 12:2'));
test('52 verses per theme from 2026-12-09, none twice; past days keep their verse; no new verse skipped', async () => {
  const { BANK } = await import('../js/verses.js');
  eq(BANK.map(x => x.length), [52, 52, 52, 52, 52, 52, 52]);
  const all = BANK.flat();
  eq(all.filter((r, k) => all.indexOf(r) !== k), []);
  eq(['2026-11-29', '2026-12-08', '2026-12-09', '2026-12-12', '2026-12-13', '2026-12-15'].map(d => verseFor(d).ref),
    ['John 13:15', 'James 1:12', 'Proverbs 2:6', 'John 3:16', '1 John 2:6', 'Romans 12:12']);
  // Each weekday runs through all 52 once before any repeats: 52 weeks from its first new date.
  for (let wd = 0; wd < 7; wd++) {
    const first = new Date(Date.UTC(2026, 11, 9 + ((wd - 3 + 7) % 7)));
    const refs = Array.from({ length: 52 }, (_, k) => verseFor(new Date(first.getTime() + k * 7 * 864e5).toISOString().slice(0, 10)).ref);
    eq(new Set(refs).size, 52);
  }
});
group('Program');
test('Tue plan is v1.1 Row, hangs before row, stretch at 06:30', () => { const p = planFor('2026-10-27'); eq([p.version, p.typeLabel, p.blocks.map(b => b.id), p.blocks[0].time], ['v1.1', 'Row', ['stretch', 'gates', 'hangs', 'row', 'evening_legs'], '06:30']); });
test('pull-up sets default to negatives, timed jump 2, hold 3, down 5', () => {
  const pulls = ['2026-11-16', '2026-11-19'].flatMap(d => planFor(d).blocks.flatMap(b => b.steps || []).filter(s => s.exercise === 'chin_up' || s.exercise === 'neutral_pullup'));
  eq(pulls.length, 6);
  for (const s of pulls) eq([s.mode_default, s.modes.includes(s.mode_default), s.cycle], ['negative', true, { jump: 2, hold: 3, down: 5 }]);
});
test('v1.2 keeps every weekly working set of Strength A and B (35), one week of hourly sets', () => {
  const count = steps => { const n = {}; for (const st of steps) if (st.kind === 'set' && st.phase !== 'Warm-up') (n[st.exercise] ||= new Set()).add(`${st._d || ''}:${st.set_no}`); return Object.fromEntries(Object.entries(n).sort().map(([k, v]) => [k, v.size])); };
  const v11 = planFor('2026-11-16').program.data.BLOCKS;
  const old = count([...v11.strength_a.steps.map(x => ({ ...x, _d: 'a' })), ...v11.strength_b.steps.map(x => ({ ...x, _d: 'b' }))]);
  const week = [1, 2, 3, 4, 5].flatMap(wd => V12.blockFor('sets', wd).steps.map(x => ({ ...x, _d: wd })));
  eq(count(week), old);
  eq(Object.values(old).reduce((a, b) => a + b, 0), 35);
});
test('v1.2 from 2026-11-24: day count carries on, set days and row days in order', () => {
  eq([weekAndDay('2026-11-24'), weekAndDay('2026-11-23').version], [{ version: 'v1.2', week: 5, day: 29 }, 'v1.1']);
  eq(planFor('2026-11-30').blocks.map(b => b.id), ['stretch', 'gates', 'sets', 'hangs', 'evening_legs']);
  eq(planFor('2026-11-24').blocks.map(b => b.id), ['stretch', 'gates', 'hangs', 'row', 'sets', 'evening_legs']);
  eq(planFor('2026-11-28').blocks.map(b => b.id), ['stretch', 'gates', 'hangs', 'row', 'evening_legs']);
  eq([planFor('2026-11-30').typeLabel, planFor('2026-11-24').typeLabel, planFor('2026-11-25').typeLabel], ['Sets', 'Row', 'Sets']);
});
test('v1.2 hourly sets: a stop between breaks, a grip step in each, pulls stay timed negatives', () => {
  const b = V12.blockFor('sets', 1);
  eq([b.chunks.length, b.steps.filter(x => x.kind === 'stop').length, b.steps.filter(x => x.grip).length], [6, 5, 6]);
  eq(b.steps.find(x => x.exercise === 'chin_up' && x.kind === 'set').mode_default, 'negative');
  eq(b.chunks.map(c => c.label), ['Chin-up negatives', 'Push-ups', 'Split squats', 'Magnet curls x3', 'Split squats', 'Windmills x2']);
});
test('v1.2 sets progress follows the sets logged (a side is one record)', () => {
  const p = { blocks: [{ id: 'sets', ...V12.blockFor('sets', 1) }] }, S = (exercise, side) => ({ exercise, block: 'sets', side });
  eq(setsProgress(p, []).next.label, 'Chin-up negatives');
  const three = [S('chin_up'), S('pushup'), S('bss', 'L')];
  eq([setsProgress(p, three).done, setsProgress(p, three).next.label], [2, 'Split squats']);
  const four = [...three, S('bss', 'R'), S('magnet_curl')];
  eq([setsProgress(p, four).done, setsProgress(p, four).total, setsProgress(p, four).next.label], [4, 9, 'Magnet curls x3']);
  eq(setsProgress(planFor('2026-11-28'), []), null);
});
test('v1.2 cloud copy: two pulls and two leg exercises on one day print and read back', () => {
  const d = '2026-12-04', S = (exercise, set_no, reps, o = {}) => ({ date: d, exercise, set_no, reps, block: 'sets', ...o });
  const sets = [S('chin_up', 1, 5, { mode: 'negative' }), S('neutral_pullup', 1, 4, { mode: 'negative' }),
    S('bss', 1, 10, { side: 'L', lb: 25 }), S('bss', 1, 10, { side: 'R', lb: 25 }), S('sl_rdl', 1, 9, { side: 'L', lb: 25 }), S('sl_rdl', 1, 8, { side: 'R', lb: 25 })];
  const out = buildHandoff({ day: blankDay(d), sets, events: [], fluids: [] });
  for (const line of ['  PULLUPS: 5 | chin-up | negatives', '  MORE_PULLUPS: 4 | neutral | negatives', '  LEGS: Bulgarian split squats | 10 (per leg) | 25 lb', '  MORE_LEGS: Single-leg RDL | L9 R8 (per leg) | 25 lb', '  SETS: 0 of 11 | 0 of 8 breaks'])
    if (!out.includes(line)) throw new Error(`missing "${line}"`);
  const back = parseHandoff(out).sets;
  eq(['chin_up', 'neutral_pullup', 'bss', 'sl_rdl'].map(ex => back.filter(x => x.exercise === ex).length), [1, 1, 1, 2]);   // equal sides print as one number and read back as one
});
test('v1.3 from 2026-11-26 (v1.4 from 11-30): breaks in any order, every v1.1 single set kept or moved into a superset', () => {
  eq([weekAndDay('2026-11-26'), weekAndDay('2026-11-25').version, weekAndDay('2026-11-30')], [{ version: 'v1.3', week: 5, day: 31 }, 'v1.2', { version: 'v1.4', week: 6, day: 35 }]);
  const n = {};
  for (const d of ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'])
    for (const b of planFor(d).blocks.find(x => x.id === 'sets').breaks) for (const st of b.steps) if (st.kind === 'set' && st.phase !== 'Warm-up') (n[st.exercise] ||= new Set()).add(`${d}:${b.id}:${st.set_no}`);
  const c = k => n[k]?.size || 0;
  // Kept as single sets (as many as v1.1); moved: goblet 3 into S1's squats, champagne 2 into S2's squat curls, 2 rows into S2.
  eq([c('chin_up'), c('neutral_pullup'), c('pushup'), c('paused_pushup'), c('bss'), c('sl_rdl'), c('magnet_curl'), c('windmills'), c('sa_row')], [3, 3, 3, 3, 3, 3, 5, 4, 2]);
  eq([c('wide_close_squat') + c('squat_front_raise') >= 3, c('squat_curl_pullover') >= 2, c('sa_row') + c('ss_row') >= 3], [true, true, true]);
  const mon = planFor('2026-11-30').blocks.find(x => x.id === 'sets');
  eq(mon.breaks.map(b => b.label), ['Chin-up negatives', 'Push-ups', 'Split squats', 'S2 Back and arms', 'S7 Back and hips', 'Split squats', 'Windmills x2', 'S4 Control']);
  eq([mon.breaks[0].pull, mon.breaks[3].pull, mon.breaks[1].pull, mon.breaks.every(b => b.steps.at(-1).grip)], [true, true, false, true]);
  eq(mon.breaks[3].steps.filter(x => x.pinch).length, 2);   // squat curl to pullover, both rounds
});
test('v1.3 rest clock: same muscles 3 min, pulls 5; done breaks leave the board', () => {
  const p = planFor('2026-11-30'), T = s => Date.parse(`2026-11-30T${s}:00`);
  const ev = (at, x) => ({ type: 'break_done', block: 'sets', break: x, at: new Date(T(at)).toISOString() });
  const fresh = board(p, [], T('08:00'));
  eq([fresh.ready.length, fresh.resting.length, fresh.done.length], [8, 0, 0]);
  const b = board(p, [ev('10:00', 'bss-2')], T('10:01'));
  eq([b.done.map(x => x.id), b.resting.map(x => x.id), b.ready.map(x => x.id).includes('pushup-1')], [['bss-2'], ['bss-5', 's2-3'], true]);
  eq(b.resting[0].holds, ['quads', 'glutes']);
  const grip = { type: 'block_done', block: 'hourly', at: new Date(T('10:00')).toISOString() };
  const g = board(p, [grip], T('10:04'));   // grip 4 min ago: pulls wait 5, windmills (3) are ready
  eq([g.resting.map(x => x.id).includes('chin_up-0'), g.ready.map(x => x.id).includes('windmills-6')], [true, true]);
  eq(board(p, [grip], T('10:05')).resting.length, 0);
});
test('v1.3 sets progress and the supersets line in the cloud copy', () => {
  const d = '2026-11-30', p = planFor(d);
  const events = [{ type: 'break_done', block: 'sets', break: 's2-3', at: `${d}T11:00:00` }, { type: 'pinch_skip', block: 'sets', break: 's2-3', exercise: 'squat_curl_pullover', set_no: 2 }];
  eq(setsProgress(p, [], events), { done: 2, total: 13, breaksDone: 1, breaks: 8, next: p.blocks.find(b => b.id === 'sets').breaks[0] });
  const S = (exercise, set_no, reps, o = {}) => ({ date: d, exercise, set_no, reps, block: 'sets', ...o });
  const sets = [S('ss_row', 1, 8, { side: 'L', lb: 25 }), S('ss_row', 1, 8, { side: 'R', lb: 25 }), S('squat_curl_pullover', 1, 10, { lb: 20 })];
  const out = buildHandoff({ day: blankDay(d), sets, events, fluids: [] });
  for (const line of ['  SETS: 2 of 13 | 1 of 8 breaks', '  SUPERSETS: S2 Back and arms: Single-arm row L8 R8 @ 25 lb, Squat curl to pullover 10 @ 20 lb (pinch skip), Single-leg RDL row - '])
    if (!out.includes(line.trimEnd())) throw new Error(`missing "${line}"`);
});
test('v1.4 from 2026-11-30: S6 Tue and Fri 15:00, S7 Mon 12:00 and Wed 14:00, sources on every superset move', () => {
  const br = d => planFor(d).blocks.find(x => x.id === 'sets').breaks;
  eq(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-04'].map(d => br(d).filter(b => /^s[67]-/.test(b.id)).map(b => `${b.hour} ${b.label}`)),
    [['12:00 S7 Back and hips'], ['15:00 S6 Shoulder control'], ['14:00 S7 Back and hips'], ['15:00 S6 Shoulder control']]);
  eq(planFor('2026-11-27').blocks.find(x => x.id === 'sets').breaks.some(b => /^s6/.test(b.id)), false);   // v1.3 days unchanged
  const s6 = br('2026-12-01').find(b => b.key === 's6'), s7 = br('2026-11-30').find(b => b.key === 's7');
  const work = b => b.steps.filter(x => x.kind === 'set' && x.phase !== 'Warm-up');
  eq([work(s6).length, work(s6).every(x => x.pinch), s6.sets, work(s7).length, s7.steps.filter(x => x.kind === 'rest').map(x => x.text)],
    [8, true, 2, 3, ['Rest 60 sec, then round 2', 'Rest 60 sec, then round 3']]);
  for (const d of ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'])
    for (const b of br(d).filter(x => x.superset)) for (const st of work(b)) if (!st.source?.length) throw new Error(`no source: ${b.label} ${st.text}`);
});
test('v1.5 from 2026-12-02: no doorway chest or forearm stretch, row then hangs after the sets', () => {
  const ids = d => planFor(d).blocks.map(b => b.id);
  eq([ids('2026-12-01'), ids('2026-12-04'), ids('2026-12-05')], [
    ['stretch', 'gates', 'hangs', 'row', 'sets', 'evening_legs'],          // v1.4, unchanged
    ['stretch', 'gates', 'sets', 'row', 'hangs', 'evening_legs'],
    ['stretch', 'gates', 'row', 'hangs', 'evening_legs']]);
  const all = d => planFor(d).blocks.flatMap(b => b.steps || []).map(x => x.exercise);
  eq([all('2026-12-01').includes('doorway_chest'), ['2026-12-02', '2026-12-03'].some(d => all(d).some(e => e === 'doorway_chest' || e === 'forearm'))], [true, false]);
  const row = planFor('2026-12-04').blocks.find(b => b.id === 'row');
  eq(row.steps.filter(x => x.phase === 'Cooldown').map(x => x.exercise), ['calf_wall', 'calf_wall', 'hamstring', 'hip_lunge', 'hip_lunge', 'figure_four', 'figure_four']);
  eq(planFor('2026-12-03').blocks.find(b => b.id === 'gates').steps.some(x => x.phase === 'Cooldown'), false);
});
test('v1.6 from 2026-12-04: forearm stretch after the Fab Five and the dead hangs, nowhere else', () => {
  const cool = (d, id) => planFor(d).blocks.find(b => b.id === id).steps.filter(x => x.phase === 'Cooldown').map(x => x.exercise);
  eq([planFor('2026-12-03').version, planFor('2026-12-04').version], ['v1.5', 'v1.6']);
  eq([cool('2026-12-03', 'gates'), cool('2026-12-04', 'gates'), cool('2026-12-04', 'hangs'), cool('2026-12-05', 'hangs')],
    [[], ['forearm', 'forearm'], ['forearm', 'forearm'], ['forearm', 'forearm']]);
  const all = d => [...planFor(d).blocks, planFor(d).hourly].filter(Boolean).flatMap(b => b.steps || []);
  eq(['2026-12-04', '2026-12-05'].map(d => all(d).filter(x => x.exercise === 'forearm').length), [4, 4]);
  eq(all('2026-12-04').some(x => x.exercise === 'doorway_chest'), false);
  eq(planFor('2026-12-04').blocks.map(b => b.id), ['stretch', 'gates', 'sets', 'row', 'hangs', 'evening_legs']);
});
test('v1.6.1 from 2026-12-17: grips named three ways, one grip per hang, 10 sec grip holds', () => {
  eq([planFor('2026-12-16').version, planFor('2026-12-17').version], ['v1.6', 'v1.6.1']);
  const hangs = d => planFor(d).blocks.find(b => b.id === 'hangs').steps.filter(x => x.exercise === 'dead_hang');
  eq(hangs('2026-12-17').map(x => x.text), ['Active hang, set 1, overhand grip, 10-20 sec', 'Active hang, set 2, underhand grip, 10-20 sec', 'Active hang, set 3, neutral grip, 10-20 sec']);
  eq(hangs('2026-12-17').map(x => /pronated|supinated|hammer/.exec(x.cue)?.[0]), ['pronated', 'supinated', 'hammer']);
  eq(hangs('2026-12-16').some(x => /grip/.test(x.text)), false);
  const pulls = d => planFor(d).blocks.find(b => b.id === 'sets').breaks.flatMap(x => x.steps).filter(x => x.kind === 'set' && /^(chin_up|neutral_pullup)$/.test(x.exercise));
  eq(pulls('2026-12-17').map(x => `${x.exercise}:${/chin-up grip/.test(x.cue)}:${/hammer grip/.test(x.cue)}`), ['neutral_pullup:false:true']);
  eq(pulls('2026-12-18').map(x => /chin-up grip, supinated/.test(x.cue)), [true, false]);
  eq(pulls('2026-12-18')[1].exercise, 'neutral_pullup');
  const holds = d => planFor(d).hourly.steps.filter(x => x.kind === 'timed' && /hold/.test(x.text)).map(x => x.sec);
  eq([holds('2026-12-16'), holds('2026-12-17')], [[5, 5], [10, 10]]);
  const gripCue = planFor('2026-12-17').blocks.find(b => b.id === 'sets').breaks.flatMap(x => x.steps).find(x => x.grip).cue;
  eq(/10 sec hold/.test(gripCue), true);
});
test('v1.5: superset sides say what L and R mean; cross-body lunges log each leg; V-sit knee by round', () => {
  const s3 = planFor('2026-12-08').blocks.find(b => b.id === 'sets').breaks.find(x => x.key === 's3');
  const t = s3.steps.filter(x => x.kind === 'set' && /V-sit|Cross-body/.test(x.text)).map(x => `${x.text}|${x.side || ''}`);
  eq(t.slice(0, 3), ['V-sit halos x10, left knee bent, round 1 of 2|', 'Cross-body lunges x5, left leg back, round 1 of 2|L', 'Cross-body lunges x5, right leg back, round 1 of 2|R']);
  eq(t[3], 'V-sit halos x10, right knee bent, round 2 of 2|');
});
test('v1.5: S8 Tue 11:00, S9 Fri 12:00, 20 lb; S10 only from the day a kettlebell is added, at its weight', async () => {
  const { setGear } = await import('../js/gear.js');
  const br = d => planFor(d).blocks.find(b => b.id === 'sets').breaks;
  const at = (d, key) => br(d).find(x => x.key === key);
  try {
    eq([at('2026-12-08', 's8')?.hour, at('2026-12-04', 's9')?.hour, at('2026-12-09', 's10')], ['11:00', '12:00', undefined]);
    const carry = at('2026-12-04', 's9').steps.filter(x => x.exercise === 'suitcase_carry').map(x => `${x.kind} ${x.sec} ${x.side}`);
    eq(carry, ['timed 30 L', 'timed 30 R', 'timed 30 L', 'timed 30 R']);
    setGear([{ id: 'g1', kind: 'kettlebell', lb: 35, from: '2026-12-09' }]);
    const s10 = at('2026-12-09', 's10');
    eq([at('2026-12-02', 's10'), s10.hour, s10.steps.filter(x => x.kind === 'set').every(x => x.weight_lb === 35), s10.steps.filter(x => x.kind === 'rest').length], [undefined, '16:00', true, 2]);
  } finally { setGear([]); }
});
test('weight buttons step through the dumbbell sizes: 3, 5, then every 5', async () => {
  const { nextWeight } = await import('../js/gear.js');
  eq([3, 5, 10, 20, 25, 35, 8].map(w => [nextWeight(w, -1), nextWeight(w, 1)]), [[3, 5], [3, 10], [5, 15], [15, 25], [20, 30], [30, 40], [5, 10]]);
});
test('v1.5: a break skips warm-up moves for regions worked in the last 15 min', () => {
  const p = planFor('2026-12-02'), br = p.blocks.find(b => b.id === 'sets').breaks;
  const at = hm => new Date(`2026-12-02T${hm}:00`).getTime();
  const done = (id, hm) => ({ type: 'break_done', block: 'sets', break: id, done_at: new Date(at(hm)).toISOString() });
  const warm = (x, events, hm) => x.steps.filter(s => s.warms).filter(s => stepApplies(s, events, at(hm), p)).map(s => s.exercise || 'easy_pushups');
  const chin = br.find(x => x.key === 'chin_up'), push = br.find(x => x.key === 'paused_pushup'), s1 = br.find(x => x.key === 's1');
  const ev = [done(chin.id, '08:10')];
  eq([warm(push, [], '08:20'), warm(push, ev, '08:20'), warm(push, ev, '08:26'), warm(s1, ev, '08:20')],
    [['arm_circles', 'easy_pushups'], [], ['arm_circles', 'easy_pushups'], ['leg_swings']]);
  // The Fab Five warms everything; a later break within 15 min starts at its working set.
  const ff = [{ type: 'block_done', block: 'gates', done_at: new Date(at('07:00')).toISOString() }];
  eq([warm(s1, ff, '07:10'), warm(s1, ff, '07:20')], [[], ['leg_swings', 'arm_circles']]);
});
test('Strength day keeps hangs after the routine', () => eq(planFor('2026-11-02').blocks.map(b => b.id), ['stretch', 'gates', 'strength_a', 'hangs', 'evening_legs']));
test('every v1.1 step has a cue except rests, palms choice and curls without cues', () => {
  for (const b of Object.values(planFor('2026-10-27').program.data.BLOCKS)) for (const s of b.steps) {
    if (s.kind === 'rest' || /curls/i.test(s.text)) continue;
    if (!s.cue) throw new Error(`no cue: ${b.name} / ${s.text}`);
  }
});
test('row, hangs, hourly, Fab Five each have warm-up and cooldown', () => {
  const B = planFor('2026-10-27').program.data.BLOCKS;
  for (const k of ['row', 'hangs', 'hourly']) { const ph = new Set(B[k].steps.map(s => s.phase)); if (!ph.has('Warm-up') || !ph.has('Cooldown')) throw new Error(k); }
  if (!B.gates.steps.some(s => s.phase === 'Cooldown')) throw new Error('gates');
});
test('Wed plan has no routine', () => eq(planFor('2026-10-28').blocks.map(b => b.id), ['stretch', 'gates', 'hangs', 'evening_legs']));
test('Sat has no hourly blocks', () => eq(planFor('2026-10-31').hourly, null));
group('Data');
test('cleanNumber keeps blank as null and 0 as 0', () => eq([cleanNumber(''), cleanNumber('0'), cleanNumber('about 6'), cleanNumber('22.9')], [null, 0, null, 22.9]));
group('Program');
test('every rest is its own step', () => {
  for (const b of Object.values(planFor('2026-10-26').program.data.BLOCKS)) for (const s of b.steps) if (s.kind === 'rest' && !s.sec) throw new Error(`rest without sec in ${b.name}`);
});

group('Data');
test('parse sample handoff', () => {
  const { day, sets } = parseHandoff(SAMPLE);
  eq([day.date, day.week, day.day, day.protein_g, day.water_oz, day.other_drinks_oz, day.weight_lb, day.bed_time], ['2026-10-27', 1, 1, 40, 22.9, 24, null, null]);
  eq([day.stretch_status, day.toe_touch_notes, day.routine_status, day.hourly_blocks_count, day.verse_ref], ['done', 'nearly palms flat, legs nearly straight', 'pending', 3, 'Galatians 6:9']);
  eq(sets.length, 0);
});
test('parse sets', () => {
  const { sets } = parseHandoff('DATE: 2026-11-02\nPULLUPS: 5 / 5 / 4 | chin-up | full range\nLEGS: Bulgarian split squats | 8 / 8 / 7 (per leg)\nHANGS_SEC: 20 / 18 / 15');
  eq(sets.filter(s => s.exercise === 'chin_up').map(s => s.reps), [5, 5, 4]);
  eq(sets.filter(s => s.exercise === 'bss').map(s => s.reps), [8, 8, 7]);
  eq(sets.filter(s => s.exercise === 'dead_hang').map(s => s.sec), [20, 18, 15]);
});
test('round trip keeps key lines', () => {
  const { day, sets } = parseHandoff(SAMPLE);
  const out = buildHandoff({ day, sets, events: [], fluids: [] });
  for (const line of ['DATE: 2026-10-27', 'PROGRAM: v1.1 | Week 1, Day 1 | Row', 'PROTEIN_G: 40', 'WATER_OZ: 22.9', 'OTHER_DRINKS_OZ: 24', 'STRETCH: done\nFAB_FIVE', 'ROUTINE: Row | pending', 'VERSE: Galatians 6:9 | '])
    if (!out.includes(line)) throw new Error(`missing "${line}"`);
});
test('imported done status closes blocks', () => {
  const { day } = parseHandoff(SAMPLE);
  eq(nextBlock(planFor('2026-10-27'), [], day).id, 'hangs');
});
test('fluid entries add up by bucket', () => {
  const t = fluidTotals(blankDay('2026-10-27'), [{ kind: 'huel_water', oz: 16.9 }, { kind: 'water', oz: 6 }, { kind: 'yerba_mate', oz: 24 }]);
  eq(t, { water_oz: 22.9, other_drinks_oz: 24 });
});
test('imported total plus new entries', () => {
  const t = fluidTotals({ ...blankDay('2026-10-27'), water_oz: 22.9, other_drinks_oz: 24 }, [{ kind: 'water', oz: 25 }]);
  eq(t, { water_oz: 47.9, other_drinks_oz: 24 });
});
test('Huel preset adds 40 g protein and 16.9 oz (500 ml) water', () => { const f = foodByKey('huel'); eq([f.protein_g, f.fluid.kind, f.fluid.oz, f.fluid.ml], [40, 'huel_water', 16.9, 500]); });
test('food note line adds and undoes cleanly', () => {
  const line = foodLine(FOODS[0], '08:10');
  eq(removeLine(addLine(null, line), line), null, 'blank stays blank');
  eq(removeLine(addLine('Eggs.', line), line), 'Eggs.', 'other notes kept');
});
test('template choices left in a handoff are not imported as values', () => {
  const t = SAMPLE.replace(/^PINCH:.*$/m, 'PINCH: none / squeeze / sharp | notes').replace(/^FAB_FIVE:.*$/m, 'FAB_FIVE: done / skipped');
  const { day } = parseHandoff(t);
  eq([day.pinch_level, day.fab_five_status], [null, null]);
});
group('Program');
test('Sunday offers the optional walk', () => eq(planFor('2026-11-01').blocks.some(b => b.id === 'walk'), true));
test('weekdays have no walk', () => eq(planFor('2026-11-02').blocks.some(b => b.id === 'walk'), false));
group('Data');
test('status: met at target, blank never crashes', async () => { const { paceStatus, staleStatus } = await import('../js/status.js'); eq([paceStatus('fluids', 100, 100), paceStatus('protein', null, 160) === 'met', staleStatus(0), staleStatus(null), staleStatus(2)], ['met', false, 'met', 'behind', 'behind']); });
group('Reminders');
test('the Nudge: 60 min after the last action, once, with what is left and not logged; first at 08:00', async () => {
  const { due } = await import('../worker/src/push.js');
  const t = s => Date.parse(s), off = 360;   // Central standard time: 14:00Z is 08:00
  const say = { left: ['Split squats', 'S2 Back and arms'], missing: ['creatine'], pumps: '30 per foot' };
  const rec = { offset: off, state: { nudge: t('2026-11-30T16:10:00Z'), pumps: t('2026-11-30T16:50:00Z'), say }, sent: {} };
  const kinds = (r, at) => due(r, t(at)).map(d => d.kind).join();
  eq([kinds(rec, '2026-11-30T17:09:00Z'), kinds(rec, '2026-11-30T17:10:00Z'), kinds({ ...rec, sent: { nudge: t('2026-11-30T17:10:00Z') } }, '2026-11-30T17:15:00Z')], ['', 'nudge', '']);
  const n = due(rec, t('2026-11-30T17:10:00Z'))[0];
  eq([n.title, n.body], ['An hour since your last set', 'Ready: Split squats, S2 Back and arms. Not logged: creatine.']);
  const fresh = { offset: off, state: { say: { left: ['Chin-up negatives'], missing: ['weight', 'creatine'] } }, sent: {} };
  eq([kinds(fresh, '2026-11-30T13:59:00Z'), due(fresh, t('2026-11-30T14:00:00Z')).map(d => `${d.title}: ${d.body}`).join()],
    ['', 'Start of the day: Ready: Chin-up negatives. Not logged: weight, creatine.']);
  eq(kinds({ ...rec, state: { ...rec.state, nudge: t('2026-11-30T22:20:00Z') } }, '2026-11-30T23:30:00Z'), '');   // 17:30: window closed
});
test('ankle pumps: 30 min after the last set on weekdays, once, no repeat; they never reset the Nudge', async () => {
  const { due } = await import('../js/reminder-rules.js');
  const t = s => Date.parse(s), off = 360;
  const rec = { offset: off, state: { nudge: t('2026-11-30T16:00:00Z'), pumps: t('2026-11-30T16:30:00Z'), say: { pumps: '30 per foot' } }, sent: {} };
  const kinds = (r, at) => due(r, t(at)).map(d => d.kind).join();
  eq([kinds(rec, '2026-11-30T16:59:00Z'), kinds(rec, '2026-11-30T17:00:00Z'), due(rec, t('2026-11-30T17:00:00Z')).find(d => d.kind === 'pumps').body],
    ['', 'nudge,pumps', '30 per foot.']);
  eq(kinds({ ...rec, sent: { nudge: t('2026-11-30T17:00:00Z'), pumps: t('2026-11-30T17:00:00Z') } }, '2026-11-30T17:20:00Z'), '');   // no repeats
});
test('weekends: the Nudge carries calf raises; no pumps', async () => {
  const { due } = await import('../js/reminder-rules.js');
  const t = s => Date.parse(s);
  const rec = { offset: 360, state: { nudge: t('2026-11-28T15:30:00Z'), say: { calf: '30 reps', missing: [] } }, sent: {} };
  eq([due(rec, t('2026-11-28T16:29:00Z')).length, due(rec, t('2026-11-28T16:31:00Z')).map(d => `${d.kind}: ${d.body}`).join()], [0, 'nudge: 30 reps.']);
});
test('a pause quiets its reminder kinds on its dates only', async () => {
  const { due } = await import('../js/reminder-rules.js');
  const t = s => Date.parse(s), off = 360;
  const pause = [{ from: '2026-11-11', to: '2026-11-13', kinds: ['grip', 'pumps', 'calf'] }];
  const kinds = (at, st = {}) => due({ offset: off, state: { ...st } }, t(at)).map(d => d.kind).sort().join();
  eq(kinds('2026-11-12T16:00:00Z'), 'nudge,pumps');                      // Thu 10:00, no pause: both due
  eq(kinds('2026-11-12T16:00:00Z', { pause }), '');                      // paused
  eq(kinds('2026-11-16T16:00:00Z', { pause }), 'nudge,pumps');           // Mon after: back
});
group('Program');
test('creatine: 5 g from 11-11, 10 g once a day from 11-16', () => {
  const c = d => { const x = dailyHabits(d).find(h => h.key === 'creatine'); return [x.grams, x.times]; };
  eq([c('2026-11-10'), c('2026-11-15'), c('2026-11-16'), c('2027-03-01')], [[10, 3], [5, 1], [10, 1], [10, 1]]);
});
test('a pause takes its blocks out of the day and marks the cloud copy', async () => {
  const { setPauses } = await import('../js/pause.js');
  setPauses([{ id: 'p1', preset: 'light', from: '2026-11-11', to: '2026-11-13', reason: 'tattoo healing', off: ['routine', 'grip', 'legs'] }]);
  try {
    const thu = planFor('2026-11-12');
    eq(thu.blocks.map(b => b.id), ['stretch', 'gates', 'hangs', 'evening_legs']);
    eq([thu.hourly, thu.pause.reason], [null, 'tattoo healing']);
    eq(planFor('2026-11-14').blocks.map(b => b.id).includes('row'), true);   // over: the row is back
    const text = buildHandoff({ day: { date: '2026-11-12' }, sets: [], events: [], fluids: [] });
    eq(text.includes('ROUTINE: Strength B | paused (Light: tattoo healing)'), true);
    eq(buildHandoff({ day: { date: '2026-11-11' }, sets: [], events: [], fluids: [] }).includes('ROUTINE: Off | none'), true);
  } finally { setPauses([]); }
});
group('Reminders');
test('leg habit: pumps on weekdays, calf raises on weekends', async () => {
  const { legHabit } = await import('../js/program/index.js');
  eq([legHabit('2026-10-30').key, legHabit('2026-10-31').key, legHabit('2026-11-01').short, legHabit('2026-11-02').amount], ['ankle_pumps', 'calf_raises', 'Calf', '30 per foot']);
});
group('Data');
test('toe touch reach from older handoffs still reads in (no longer exported)', () => eq(parseHandoff(SAMPLE).day.toe_touch_notes, 'nearly palms flat, legs nearly straight'));
test('no data stays blank', () => eq(fluidTotals(blankDay('2026-10-27'), []), { water_oz: null, other_drinks_oz: null }));
test('rowed minutes and meters: from the row block, else the imported numbers, blank when neither', async () => {
  eq([rowTotals({}, [{ exercise: 'row', min: 19 }, { exercise: 'row_dist', m: 3747 }]), rowTotals({ row_min: 20, row_m: null }, []), rowTotals({}, [])],
    [{ min: 19, m: 3747 }, { min: 20, m: null }, { min: null, m: null }]);
});
test('row distance next time compares meters, never reps', async () => {
  const { pushTip } = await import('../js/ui/detail.js');
  const EX = { row_dist: { name: 'Row distance' } };
  eq([pushTip('row_dist', [{ m: 3747 }], null, EX).step, pushTip('row_dist', [{ m: 3800 }], { rows: [{ m: 3747 }] }, EX).step], ['Beat 3747 m at an easy pace', 'Up 53 m. Keep it conversational']);
});
test('hourly: imported 3 plus 1 in app', () => {
  const { day, sets } = parseHandoff(SAMPLE);
  const out = buildHandoff({ day, sets, events: [{ type: 'block_done', block: 'hourly', palms: 'down' }], fluids: [] });
  if (!out.includes('HOURLY_BLOCKS: 4 | CoC Trainer | block 1 palm not noted, block 2 palms down, block 3 palms up, block 4 palms down')) throw new Error(out.split('\n').find(l => l.startsWith('HOURLY')));
});

test('every routine exercise prints, with per-set pull-up modes, per-arm rows, warm-up kept apart', () => {
  const d = '2026-10-29';
  const S = (exercise, set_no, n, o = {}) => ({ date: d, exercise, set_no, reps: n, block: 'strength_b', ...o });
  const sets = [
    S('scap_pullup', 1, 10), S('dead_hang', 1, null, { sec: 15, reps: undefined }), S('dead_hang', 2, null, { sec: 16, reps: undefined }),
    S('neutral_pullup', 1, 2, { mode: 'negative' }), S('neutral_pullup', 2, 5, { mode: 'full' }), S('neutral_pullup', 3, 5, { mode: 'full' }),
    S('sl_rdl', 1, 10, { side: 'L' }), S('sl_rdl', 1, 10, { side: 'R' }), S('sl_rdl', 2, 9, { side: 'L' }), S('sl_rdl', 2, 8, { side: 'R' }),
    S('goblet', 1, 12), S('goblet', 2, 11), S('paused_pushup', 1, 15), S('champagne_curl', 1, 10), S('windmills', 1, 15), S('windmills', 2, 15),
    { date: d, exercise: 'dead_hang', set_no: 1, sec: 24, block: 'hangs' },
  ];
  const events = [{ type: 'block_done', block: 'stretch', done_at: new Date(2026, 9, 29, 6, 41).toISOString() }, { type: 'habit', habit: 'ankle_pumps' }, { type: 'habit', habit: 'ankle_pumps' }];
  const out = buildHandoff({ day: blankDay(d), sets, events, fluids: [] });
  for (const line of ['  PULLUPS: 2 / 5 / 5 | neutral | negatives / full range / full range', '  LEGS: Single-leg RDL | 10 / L9 R8 (per leg)',
    '  SCAP_PULLUPS: 10', '  WARMUP_HANGS_SEC: 15 / 16', '  GOBLET_SQUATS: 12 / 11', '  PAUSED_PUSHUPS: 15', '  CHAMPAGNE_CURLS: 10', '  WINDMILLS: 15 / 15',
    '  SA_ROWS: ', 'HANGS_SEC: 24', 'PUMPS: 2', 'CALF_RAISES: \n', 'STRETCH: done\n', 'BLOCK_TIMES: Morning stretch 06:41'])
    if (!out.includes(line)) throw new Error(`missing "${line}"`);
  // And back again: the same sets come out of the text.
  const back = parseHandoff(out).sets;
  eq(back.filter(x => x.exercise === 'neutral_pullup').map(x => x.mode), ['negative', 'full', 'full']);
  eq(back.filter(x => x.exercise === 'sl_rdl').map(x => `${x.side}${x.reps}`), ['each10', 'L9', 'R8']);
  eq(back.filter(x => x.exercise === 'goblet').map(x => x.reps), [12, 11]);
  eq(back.filter(x => x.exercise === 'dead_hang' && x.block === 'strength_a').map(x => x.sec), [15, 16]);
  eq(buildHandoff({ day: blankDay(d), sets: back, events: [], fluids: [] }).includes('HANGS_SEC: 24'), true);
});
test('rest after the Fab Five only when it finished within 15 min; other steps always apply', async () => {
  const { stepApplies } = await import('../js/log.js');
  const rest = planFor('2026-11-05').blocks.find(b => b.id === 'strength_b').steps[0], t = s => Date.parse(s);
  const ev = [{ type: 'block_done', block: 'gates', done_at: '2026-11-05T13:50:00Z' }];
  eq([stepApplies(rest, ev, t('2026-11-05T14:00:00Z')), stepApplies(rest, ev, t('2026-11-05T14:06:00Z')), stepApplies(rest, ev, t('2026-11-05T22:06:00Z')), stepApplies(rest, [], t('2026-11-05T14:00:00Z')), stepApplies({ kind: 'rest', sec: 90 }, [], 0)],
    [true, false, false, false, true]);
  eq(planFor('2026-11-02').blocks.find(b => b.id === 'strength_a').steps[0].after, 'gates');
});
test('creatine loading: 10 g a tap three times a day 11-05 to 11-10, 5 g once before and after; grams and met from the log', async () => {
  const { takenGrams, habitMet } = await import('../js/log.js');
  const dose = iso => { const x = dailyHabits(iso)[0]; return [x.grams, x.times, x.amount]; };
  eq([dose('2026-11-04'), dose('2026-11-05'), dose('2026-11-10'), dose('2026-11-11')], [[5, 1, '5 g'], [10, 3, '10 g'], [10, 3, '10 g'], [5, 1, '5 g']]);
  const x = dailyHabits('2026-11-05')[0], tap = { type: 'habit', habit: 'creatine' };
  eq([takenGrams(null, [tap, tap], x), habitMet(null, [tap, tap], x), habitMet(null, [tap, tap, tap], x), takenGrams(null, [], x), takenGrams({ creatine_g: 20 }, [], x), habitMet({ creatine_g: 30 }, [], x)], [20, false, true, null, 20, true]);
  const two = buildHandoff({ day: blankDay('2026-11-05'), sets: [], events: [tap, tap], fluids: [] });
  eq(two.includes('CREATINE_G: 20\n'), true);
  eq(parseHandoff(two).day.creatine_g, 20);
  eq(LEG_HABITS.includes('creatine'), false);
});
test('creatine: one tap prints CREATINE_G 5, reads back, blank when not taken or before its start', () => {
  const d = '2026-11-04';
  const tapped = buildHandoff({ day: blankDay(d), sets: [], events: [{ type: 'habit', habit: 'creatine', at: 'x' }], fluids: [] });
  if (!tapped.includes('PROTEIN_G: \nCREATINE_G: 5\n')) throw new Error(tapped.split('\n').find(l => l.startsWith('CREATINE')));
  eq(parseHandoff(tapped).day.creatine_g, 5);
  eq(buildHandoff({ day: blankDay(d), sets: [], events: [], fluids: [] }).includes('CREATINE_G: \n'), true);
  eq(buildHandoff({ day: { ...blankDay(d), creatine_g: 5 }, sets: [], events: [], fluids: [] }).includes('CREATINE_G: 5\n'), true);
  eq(dailyHabits('2026-11-03').map(x => x.key), ['creatine']);
  eq(dailyHabits('2026-11-02'), []);
});
group('Data');
test('beat your past self: same weight more reps, heavier, negatives to full, lighter never counts', () => {
  const r = (a, b) => versusLast(a, b, 'reps')?.result ?? null;
  eq([r({ reps: 9, lb: 25 }, { reps: 8, lb: 25 }), r({ reps: 8, lb: 25 }, { reps: 8, lb: 25 }), r({ reps: 7, lb: 25 }, { reps: 8, lb: 25 })], ['up', 'tie', 'down']);
  eq([r({ reps: 8, lb: 30 }, { reps: 8, lb: 25 }), r({ reps: 6, lb: 30 }, { reps: 8, lb: 25 }), r({ reps: 12, lb: 20 }, { reps: 8, lb: 25 })], ['up', 'down', 'down']);
  eq([r({ reps: 2, mode: 'full' }, { reps: 4, mode: 'negative' }), r({ reps: 5, mode: 'negative' }, { reps: 3, mode: 'full' }), r({ reps: '' }, { reps: 3 }), r({ reps: 3 }, null)], ['up', 'down', null, null]);
  eq(versusLast({ reps: 10, lb: 25 }, { reps: 8, lb: 25 }, 'reps').by, 2);
});
test('the ghost is the same set and side from the last earlier session', () => {
  const all = [{ exercise: 'sa_row', date: '2026-10-26', set_no: 1, side: 'L', reps: 9 }, { exercise: 'sa_row', date: '2026-11-02', set_no: 1, side: 'L', reps: 12 },
    { exercise: 'sa_row', date: '2026-11-02', set_no: 2, side: 'R', reps: 11 }, { exercise: 'sa_row', date: '2026-11-09', set_no: 1, side: 'L', reps: 14 }];
  const t = lastSessionOf(all, 'sa_row', '2026-11-09');
  eq([t.date, sameSetLast(t.rows, { set_no: 1, side: 'L' }).reps, sameSetLast(t.rows, { set_no: 3, side: 'R' }).reps], ['2026-11-02', 12, 11]);
});

group('Data');
test('weights print and read back, one number or set by set', () => {
  const d = '2026-10-29';
  const sets = [1, 2, 3].map(k => ({ date: d, exercise: 'goblet', set_no: k, reps: 10, lb: 25, block: 'strength_b' }))
    .concat([{ date: d, exercise: 'magnet_curl', set_no: 1, reps: 10, lb: 20 }, { date: d, exercise: 'magnet_curl', set_no: 2, reps: 8, lb: 15 }])
    .concat([1, 2].flatMap(k => ['L', 'R'].map(side => ({ date: d, exercise: 'sl_rdl', set_no: k, reps: 10, side, lb: 20 }))));
  const out = buildHandoff({ day: blankDay(d), sets, events: [], fluids: [] });
  for (const line of ['  GOBLET_SQUATS: 10 / 10 / 10 | 25 lb', '  MAGNET_CURLS: 10 / 8 | 20 / 15 lb', '  LEGS: Single-leg RDL | 10 / 10 (per leg) | 20 lb'])
    if (!out.includes(line)) throw new Error(`missing "${line}"`);
  const back = parseHandoff(out).sets;
  eq(back.filter(x => x.exercise === 'magnet_curl').map(x => x.lb), [20, 15]);
  eq(back.filter(x => x.exercise === 'sl_rdl').map(x => x.lb), [20, 20]);
  eq(back.filter(x => x.exercise === 'goblet').map(x => `${x.reps}@${x.lb}`), ['10@25', '10@25', '10@25']);
});
test('two-bell sets print "2 x 25 lb", read back with their bells, and race in total (0.42.0)', () => {
  const d = '2026-12-08';
  const sets = [1, 2].flatMap(k => ['L', 'R'].map(side => ({ date: d, exercise: 'bss', set_no: k, reps: 11, side, lb: 25, bells: 2 })))
    .concat([{ date: d, exercise: 'magnet_curl', set_no: 1, reps: 10, lb: 20, bells: 2 }, { date: d, exercise: 'magnet_curl', set_no: 2, reps: 8, lb: 15, bells: 2 }]);
  const out = buildHandoff({ day: blankDay(d), sets, events: [], fluids: [] });
  for (const line of ['  LEGS: Bulgarian split squats | 11 / 11 (per leg) | 2 x 25 lb', '  MAGNET_CURLS: 10 / 8 | 2 x 20 / 2 x 15 lb'])
    if (!out.includes(line)) throw new Error(`missing "${line}"`);
  const back = parseHandoff(out).sets;
  eq(back.filter(x => x.exercise === 'bss').map(x => `${x.bells}x${x.lb}`), ['2x25', '2x25']);
  eq(back.filter(x => x.exercise === 'magnet_curl').map(x => `${x.bells}x${x.lb}`), ['2x20', '2x15']);
  eq(parseHandoff('DATE: 2026-12-07\n  LEGS: Bulgarian split squats | 11 (per leg) | 25 lb').sets.every(x => x.lb === 25 && x.bells === undefined), true);
  eq([weightLabel(25, 2), weightLabel(25, 1), weightLabel(25)], ['2 x 25 lb', '25 lb', '25 lb']);
  const r = (a, b) => versusLast(a, b, 'reps');
  eq(r({ reps: 11, lb: 25, bells: 2 }, { reps: 11, lb: 25, bells: 1 }).heavier, 25);
  eq(r({ reps: 11, lb: 25, bells: 2 }, { reps: 11, lb: 25 }).result, 'tie');   // a set from before 0.42.0: per dumbbell
});
test('v1.6 bells: two-bell moves say 2, one-bell moves say nothing', () => {
  const EX = planFor('2026-12-08').program.data.EXERCISES;
  const two = ['bss', 'squat_front_raise', 'lunge_lateral_raise', 'rdl_to_squat', 'wide_close_squat', 'goblet', 'db_goblet', 'db_thruster', 'floor_press',
    'prone_y', 'prone_t', 'prone_w', 'magnet_curl', 'champagne_curl', 'windmills', 'jc_combo', 'uppercut', 'squat_curl_pullover', 'crossbody_lunge', 'pullover'];
  eq(two.filter(k => EX[k]?.bells !== 2), []);
  eq(['sa_row', 'ss_row', 'sl_rdl', 'sl_rdl_row', 'halo', 'vsit_halo', 'db_swing', 'db_press', 'suitcase_carry', 'kb_thruster'].filter(k => EX[k].bells), []);
  eq(planFor('2026-12-03').program.data.EXERCISES.bss.bells, undefined);
});
test('a logged food shows once in EATING, whether or not old notes already hold its line', () => {
  const line = '08:50: Huel Black Edition, 1 serving (40 g protein, 400 kcal per label), 500 ml water.';
  const ev = [{ type: 'food', food: 'huel', protein_g: 40, line }];
  const once = (notes) => buildHandoff({ day: { ...blankDay('2026-10-30'), eating_notes: notes }, sets: [], events: ev, fluids: [] }).split('\n').find(l => l.startsWith('EATING:'));
  eq(once(null), `EATING: ${line}`);
  eq(once(line), `EATING: ${line}`);
  eq(once('Eggs and rice.'), `EATING: Eggs and rice. ${line}`);
});
test('quick amounts are the last 4 different ones, topped up from the starting set', async () => {
  const { lastFour } = await import('../js/ui/forms.js');
  eq(lastFour([12, 12, 20, 8, 30, 40], [8, 16.9, 24, 25]), [12, 20, 8, 30]);
  eq(lastFour([12], [8, 16.9, 24, 25]), [12, 8, 16.9, 24]);
});
test('grip and pumps fill toward your average, then your best', async () => {
  const { towardBest } = await import('../js/status.js');
  const past = [5, 7, 8, 0];                 // a day with none is left out: average 7 (6.7), best 8
  eq(towardBest(3, []), { p: 0, stage: null, label: ' today' });
  eq(towardBest(5, past).label, ' / 7 avg'); eq(towardBest(5, past).stage, 'avg');
  eq(towardBest(7, past), { p: 0, stage: 'best', label: ' / 8 best' });
  eq(towardBest(8, past), { p: 1, stage: 'top', label: ' best' });
  eq(towardBest(9, past).label, ' new best');
});
test('meters rowed: logged in the row block, printed and read back', () => {
  const plan = planFor('2026-10-30');
  const steps = plan.program.data.BLOCKS.row.steps.filter(s => s.kind === 'set').map(s => `${s.exercise}:${s.log}`);
  eq(steps, ['row:min', 'row_dist:m']);
  const out = buildHandoff({ day: blankDay('2026-10-30'), sets: [{ date: '2026-10-30', exercise: 'row', min: 18, block: 'row' }, { date: '2026-10-30', exercise: 'row_dist', m: 3747, block: 'row' }], events: [], fluids: [] });
  if (!out.includes('  ROW_M: 3747')) throw new Error('ROW_M missing');
  eq(parseHandoff('DATE: 2026-10-30\n  ROW_M: 3747').day.row_m, 3747);
});
group('Program');
test('push tips follow the progression rules and your last session', async () => {
  const { pushTip } = await import('../js/ui/detail.js');
  const EX = planFor('2026-10-29').program.data.EXERCISES;
  const S = (n, o = {}) => ({ reps: n, ...o });
  const prev = rows => ({ date: '2026-10-26', rows });
  const step = (...a) => pushTip(...a).step;
  eq(step('neutral_pullup', [S(2), S(2), S(5, { mode: 'negative' })], null, EX), 'Turn a negative into full reps');
  eq(step('chin_up', [S(5), S(5), S(5)], prev([S(5), S(5), S(5)]), EX), 'Add a rep to one set');
  eq(step('goblet', [S(30, { lb: 25 }), S(28, { lb: 25 })], prev([S(25)]), EX), '30 reps at 25 lb: go heavier');
  eq(step('goblet', [S(12), S(12)], prev([S(11), S(11)]), EX), 'Up 2. Keep building');
  eq(step('paused_pushup', [S(10)], prev([S(10)]), EX), 'Same as last. +1 on set 1');
  eq(pushTip('windmills', [S(15)], null, EX), { name: 'Windmills (forearm rotation)', step: 'Beat 15 at 25 lb', rule: false });
  eq(step('sl_rdl', [S(10, { side: 'L', lb: 20 }), S(10, { side: 'R', lb: 20 })], null, EX), 'Beat 10 a side at 20 lb');
  eq(step('dead_hang', [{ sec: 25 }], prev([{ sec: 20 }]), EX), 'Up 5 sec. Keep it active');
});
test('transitions: start 5, sides 5, new position 10, after rest 0, row segments 0', () => {
  const R = planFor('2026-10-27').program.data.BLOCKS.row.steps;
  const at = t => R.findIndex(s => s.text === t);
  const tr = t => transitionSec(R[at(t) - 1], R[at(t)]);
  eq([tr('Lunge with reach, left leg forward'), tr('Lunge with reach, right leg forward'), tr('Calf stretch, right leg'), tr('Hamstring stretch'), tr('Row steady, 15 min'), tr('Row easy, 1-2 min')], [10, 5, 5, 10, 0, 0]);
  eq(transitionSec(undefined, { kind: 'timed' }), 5);
  eq(transitionSec({ kind: 'rest' }, { kind: 'timed' }), 0);
});
group('Data');
test('hourly history: imported palms plus app blocks, next alternates', () => {
  const { day } = parseHandoff(SAMPLE);
  const hist = hourlyHistory(day, [{ type: 'block_done', block: 'hourly', palms: 'down', at: '2026-10-27T19:00:00Z' }]);
  eq(hist.map(x => x.palms), [null, 'down', 'up', 'down']);
  eq(nextPalms(hist), 'up');
});
await Promise.all(waits);
const failed = results.filter(r => !r[1]);
if (typeof document !== 'undefined') {
  document.body.innerHTML = `<h1>${failed.length ? failed.length + ' failed' : 'All ' + results.length + ' passed'}</h1>` +
    results.map(([n, ok, m]) => `<p style="color:${ok ? 'green' : 'crimson'}">${ok ? 'PASS' : 'FAIL'} ${n}${m ? ': ' + m : ''}</p>`).join('');
} else {
  // Node only: the release number must match in both files, or phones won't update.
  const fs = await import('fs');
  const app = fs.readFileSync(new URL('../js/version.js', import.meta.url), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/const VERSION = '([^']+)'/)[1];
  const orig = JSON.parse(fs.readFileSync(new URL('../data/original.json', import.meta.url), 'utf8'));
  const { BANK } = await import('../js/verses.js');
  const missingWords = BANK.flat().filter(ref => !orig.verses[ref]?.words?.length);
  group('Verses');
  results.push(['every bank verse has Greek or Hebrew key words', !missingWords.length, missingWords.join(', ')]);
  if (missingWords.length) failed.push(results[results.length - 1]);
  // The service worker must parse, or phones silently stop taking updates.
  group('App rules');
  try { new Function(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8')); results.push(['sw.js parses', true]); }
  catch (e) { results.push(['sw.js parses', false, e.message]); failed.push(results[results.length - 1]); }
  { const swText = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
    const install = (swText.match(/addEventListener\('install'[^\n]*/) || [''])[0];
    results.push(['an update waits for the tap (no skipWaiting on install)', !/skipWaiting/.test(install) && /'skipWaiting'/.test(swText), install]);
    // App files must come from the version in charge, or new code runs before the tap.
    const own = swText.slice(swText.indexOf('if (url.origin === location.origin)'));
    results.push(['app files come from the version in charge', own.indexOf('c.match(') > -1 && own.indexOf('c.match(') < own.indexOf('fetch(e.request')]); }
  results.push(['version.js and sw.js versions match', app === sw, app === sw ? '' : `version.js ${app}, sw.js ${sw}`]);
  if (app !== sw) failed.push(results[results.length - 1]);
  // The real app must never ship as the test app.
  const site = fs.readFileSync(new URL('../js/site.js', import.meta.url), 'utf8');
  results.push(['real app ships as live, not test', /SITE = 'live'/.test(site)]);
  if (!/SITE = 'live'/.test(site)) failed.push(results[results.length - 1]);
  // Every Watch video in the library must play in the app (YouTube or Facebook), and nothing opens another site.
  const { parseVideo } = await import('../js/ui/media.js');
  const { EXERCISES } = await import('../js/program/v1_1.js');
  const { EXERCISES: EX14, SUPERSETS: SS14 } = await import('../js/program/v1_4.js');
  const vids = E => Object.values(E).flatMap(e => [e.video, ...[].concat(e.alt || []).map(a => a.video)]).filter(Boolean);
  const urls = [...vids(EXERCISES), ...vids(EX14), ...Object.values(SS14).flatMap(x => x.source.map(y => y.url))];
  // v1.4: every move has a video, none is a Short (Shorts never play in the app), magnet curls excepted (Ross).
  const bad = [...urls.filter(u => !parseVideo(u)), ...vids(EX14).filter(u => u.includes('/shorts/') && !/r80W32kushY/.test(u)),
    ...Object.entries(EX14).filter(([k, e]) => e.superset && !e.video).map(([k]) => `${k}: no video`)];
  results.push(['every Watch video plays in the app', !bad.length, bad.join(', ')]);
  if (bad.length) failed.push(results[results.length - 1]);
  const fv = parseVideo('https://www.youtube.com/watch?v=mLVLLGUbyfU&t=36s');
  results.push(['forearm video starts at 0:36', fv?.id === 'mLVLLGUbyfU' && fv.start === 36]);
  if (!(fv?.id === 'mLVLLGUbyfU' && fv.start === 36)) failed.push(results[results.length - 1]);
  const { readdirSync } = await import('fs');
  const jsFiles = ['js', 'js/ui', 'js/program'].flatMap(d => readdirSync(new URL(`../${d}/`, import.meta.url)).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`));
  // One exception (Ross, 2026-11-27): a Facebook source post, which refuses to embed, opens in Facebook (media.js sourceButton).
  const ext = jsFiles.filter(f => /target:\s*'_blank'/.test(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/export const sourceButton[\s\S]*?\n};\n/, '')));
  results.push(['no links open another site', !ext.length, ext.join(', ')]);
  if (ext.length) failed.push(results[results.length - 1]);
  // Every module the app imports must be in the offline cache list, or the app breaks offline.
  const swText = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const { dirname, join, normalize } = await import('path');
  const seen = new Set(), queue = ['js/main.js'];
  while (queue.length) {
    const f = queue.shift(); if (seen.has(f)) continue; seen.add(f);
    const src = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/(?:import|from)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) queue.push(normalize(join(dirname(f), m[1])).replace(/\\/g, '/'));
  }
  const uncached = [...seen].filter(f => !swText.includes(`'${f}'`));
  results.push(['every app module is cached for offline', !uncached.length, uncached.join(', ')]);
  if (uncached.length) failed.push(results[results.length - 1]);
  // Every release is in the changelog.
  const log = fs.readFileSync(new URL('../docs/CHANGELOG.md', import.meta.url), 'utf8');
  results.push(['changelog has this version', log.includes(`## ${app} (`), app]);
  if (!log.includes(`## ${app} (`)) failed.push(results[results.length - 1]);
  // Verse study: key words of James 1:5 are found in the NKJV text and highlighted.
  const { markKeyWords } = await import('../js/ui/verse.js');
  const nkjv = 'If any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach, and it will be given to him.';
  const mk = markKeyWords(nkjv, orig.verses['James 1:5'].words);
  const hl = mk.parts.filter(p => p.w).map(p => p.t.toLowerCase());
  const okKw = ['lacks', 'wisdom', 'ask', 'god'].every(x => hl.includes(x)) && mk.parts.map(p => p.t).join('') === nkjv;
  group('Verses');
  results.push(['verse study highlights key words without changing the text', okKw, hl.join(', ')]);
  if (!okKw) failed.push(results[results.length - 1]);
  // Every key word lands inside the verse text (no separate chips), for James 1:5 and Galatians 6:9 in NKJV.
  {
    const { markWords } = await import('../js/ui/verse.js');
    const cases = [['James 1:5', nkjv, { liberally: 'generously', 'without reproach': 'finding fault' }],
      ['Galatians 6:9', 'And let us not grow weary while doing good, for in due season we shall reap if we do not lose heart.', { good: 'in well', season: 'in time', 'lose heart': 'giving up' }],
      ['Proverbs 1:7', 'The fear of the LORD is the beginning of knowledge, But fools despise wisdom and instruction.', { 'the fear of': 'the fear of', lord: 'Yahweh', despise: 'they despise' }]];
    for (const [ref, t, expect] of cases) {
      const r = markWords(t, orig.verses[ref].words);
      const map = Object.fromEntries(r.parts.filter(p => p.w).map(p => [p.t.toLowerCase(), p.w.en]));
      const ok = !r.leftover.length && r.parts.map(p => p.t).join('') === t && Object.entries(expect).every(([k, v]) => map[k] === v);
      results.push([`${ref}: every key word sits inside the text`, ok, JSON.stringify(map)]);
      if (!ok) failed.push(results[results.length - 1]);
    }
  }
  // No verse can print a word twice or drop one: for every bank verse, the marked pieces join back to the exact text,
  // none is empty, and none overlaps another (Proverbs 1:7 printed "of the" twice in 0.29.0). Checked on the
  // verse's own literal English (as written and in capitals) and on its dictionary meanings, which word it the way
  // another version might.
  {
    const { markWords } = await import('../js/ui/verse.js');
    const bad = [];
    for (const [ref, o] of Object.entries(orig.verses)) {
      const lit = o.words.map(w => w.en).filter(Boolean).join(' ') + '.';
      const dict = o.words.map(w => (w.g || w.en || '').replace(/[_:]/g, ' ').trim()).filter(Boolean).join(' ') + '.';
      for (const t of [lit, lit.toUpperCase(), dict]) {
        const r = markWords(t, o.words);
        const joined = r.parts.map(p => p.t).join('') === t, empty = r.parts.some(p => !p.t);
        if (!joined || empty) bad.push(ref);
      }
    }
    results.push(['every bank verse keeps its exact text when marked (no repeated or empty pieces)', !bad.length, [...new Set(bad)].join(', ')]);
    if (bad.length) failed.push(results[results.length - 1]);
  }
  group('App rules');
  // Design-system guards: every size and color comes from tokens.css, every selector is defined once, and text is
  // only ever fitted by the one routine in dom.js.
  {
    const css = fs.readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
    const rawSize = [...css.matchAll(/font(?:-size)?\s*:\s*([^;}]*)/g)].map(m => m[1]).filter(v => /\d+px/.test(v) && !/var\(--fs-/.test(v));
    results.push(['no text size outside the type scale', !rawSize.length, rawSize.slice(0, 3).join(' | ')]);
    if (rawSize.length) failed.push(results[results.length - 1]);
    const rawColor = [...css.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g)].map(m => m[0]).filter(c => !/^#000$|^rgb\((0 0 0|255 255 255|16 18 21)\b/.test(c));
    results.push(['no color outside the tokens', !rawColor.length, rawColor.slice(0, 3).join(' | ')]);
    if (rawColor.length) failed.push(results[results.length - 1]);
    // Selectors defined twice in the same scope (top level, or inside the same @media block).
    const scopes = [];
    let depth = 0, cur = [], mediaKey = 'top';
    for (const line of css.split('\n')) {
      const t = line.trim();
      if (t.startsWith('@media')) { if (/\}\s*$/.test(t) && (t.match(/\{/g) || []).length === (t.match(/\}/g) || []).length) continue; mediaKey = t.replace(/\s*\{.*$/, ''); cur = []; scopes.push([mediaKey, cur]); depth = 1; continue; }
      if (depth === 1 && t === '}') { depth = 0; mediaKey = 'top'; continue; }
      const m = t.match(/^([^@{}/][^{]*)\{/);
      if (m) { const target = depth === 1 ? cur : (scopes.find(x => x[0] === 'top') || scopes[scopes.push(['top', []]) - 1])[1]; target.push(m[1].trim().replace(/\s+/g, ' ')); }
    }
    const dupes = scopes.flatMap(([k, list]) => list.filter((x, i) => list.indexOf(x) !== i).map(x => `${x} (${k})`));
    results.push(['every selector defined once per scope', !dupes.length, [...new Set(dupes)].slice(0, 4).join(' | ')]);
    if (dupes.length) failed.push(results[results.length - 1]);
    // Line height 1 cuts off descenders (the g in "hangs") wherever a box clips; nothing may use it.
    const lh1 = [...css.matchAll(/(?:line-height:\s*1\s*[;}]|\/1\s+var\()/g)].length;
    results.push(['no line height of 1 (descenders stay whole)', !lh1, `${lh1} found`]);
    if (lh1) failed.push(results[results.length - 1]);
    const sizers = jsFiles.filter(f => !f.endsWith('dom.js') && /style\.fontSize/.test(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')));
    results.push(['text is fitted only by dom.js fitText', !sizers.length, sizers.join(', ')]);
    if (sizers.length) failed.push(results[results.length - 1]);
  }
  // One line per group; a failing test is named under its group with the reason.
  for (const g of [...new Set(['Program', 'Data', 'Verses', 'Reminders', 'App rules', ...results.map(r => r[3])])]) {
    const rs = results.filter(r => r[3] === g), bad = rs.filter(r => !r[1]);
    console.log(`${g.padEnd(10)} ${bad.length ? `${bad.length} of ${rs.length} failed` : `${rs.length} passed`}`);
    for (const [n, , m] of bad) console.log(`  FAIL ${n}${m ? ': ' + m : ''}`);
  }
  console.log(failed.length ? `${failed.length} failed` : `All ${results.length} passed`);
  if (failed.length) process.exitCode = 1;
}
