# Map: where everything lives

Read this first in every build chat. One line per file: what it owns. Then "to change X, edit Y."

## App (js/)
| File | Owns |
|---|---|
| main.js | Boot: open storage, load today, start the shell, updates (Update Ready), reminders, cloud copy |
| clock.js | Time. now(), isoDate, hhmm, atTime, dayLabel, addDays, weekday, weekStart (weeks run Sunday to Saturday). Fake clock in the test app |
| db.js | IndexedDB stores and migrations (DB_VERSION), backups (exportAll, importAll) |
| schema.js | The day's fields (DAY_FIELDS: form, import, export), FLUID_KINDS, cleanNumber |
| log.js | What happened: every query over events, sets and fluids (grip breaks, leg habits, once-a-day habits like creatine, pulls, hangs, rowed, fluids), and how a set compares with the same set last time |
| state.js | The day on screen: load, add and remove events, sets, fluids, foods, protein; importDay; legToday |
| readiness.js | The rest clock: when each muscle was last worked, and the board of ready, resting and done breaks |
| ui/breaks.js | The Hourly sets screen (ready, resting, done, what is not logged), running one break, the in-app ready chime |
| program/index.js | Which program is in effect, planFor(date) (blocks in order, day type, week and day counted from the first version), blockStatus, legHabit, dailyHabits (creatine, with the day's dose), setsProgress (sets done and the next hourly break) |
| program/v1_1.js | Program v1.1 (to 2026-11-23): EXERCISES (videos, weights), BLOCKS (steps), DAY_TYPES, SCHEDULE, HABITS, TARGETS. Frozen |
| gear.js | Gear added on the phone (meta 'gear'): ownedOn(kind, date), the cloud copy's GEAR line; dumbbell sizes (nextWeight); how a set's weight reads (weightLabel: "2 x 25 lb") |
| program/v1_6_1.js | Program v1.6.1 (from 2026-12-17): grips named three ways (GRIPS) on every pull and hang step, one grip per dead hang, 10 sec grip-break holds; the rest from v1.6 |
| program/v1_6.js | Program v1.6 (from 2026-12-04): the forearm stretch after the Fab Five and after the dead hangs; which moves take a dumbbell in each hand (TWO_BELLS, 0.42.0); the rest from v1.5 |
| program/v1_5.js | Program v1.5 (from 2026-12-02): no doorway chest or forearm stretch, row and hangs after the sets; the rest from v1.4 |
| program/v1_4.js | Program v1.4 (from 2026-11-30): S6 and S7, a video for every move, each superset's source post; the builders and everything else from v1.3 |
| program/v1_3.js | Program v1.3 (from 2026-11-26): WEEK (each workday's breaks: hour, exercise or superset), SUPERSETS, the new moves in EXERCISES, MUSCLES and PULLS for the rest clock; the rest from v1.2 |
| program/v1_2.js | Program v1.2 (from 2026-11-24): WEEK (each workday's hourly breaks: hour, exercise, sets), the sets block built from it (blockFor), set days in SCHEDULE; everything else from v1.1 |
| program/steps.js | Step builders used by the program file (do, timed, rest, set, sets, sides, phase) |
| pause.js | Pauses (light days): what can go off, presets, pauseFor(date), saving and ending; planFor, Today, reminders and the cloud copy read it |
| reminder-rules.js | Reminder days, hours, intervals, follow-ups; due(). Bundled into the Worker too |
| remind.js | Reminders on the phone: permission, push subscription, state reports to the Worker, in-app checks |
| status.js | Judging the day: pace (fluids, protein), overdue (grip, pumps, calf), weight age, toward-best fills |
| hourly.js | Grip-break history and the next palms |
| handoff.js | The handoff text: parseHandoff (restore) and buildHandoff (cloud copy, export) |
| sync.js | Cloud copy: dayRecord(date) and sending it to the Worker |
| verses.js | The verse bank and verseFor(date) |
| scripture.js | Verse text, versions, study videos, the daily Fab Five video, favorites, watched, word page data (wordEntry) |
| grammar.js | Grammar in plain words for the word page; Bible book names for STEPBible refs (Psa.1.1 to Psalm 1:1) |
| foods.js | One-tap foods (Huel) |
| flow.js | Seconds to get into position between steps |
| voice.js | Reading speed for Listen (text-to-speech) |
| xp.js | Skills and XP (computed from the log; not shown yet) |
| config.js | Worker address, which blocks play a daily video |
| site.js, version.js | 'live' or 'test'; the release number (set with tools/bump.mjs) |

## Screens (js/ui/)
| File | Owns |
|---|---|
| dom.js | The kit: h, fill, layer, sheet, compose, noteField, fitText, toast, sounds, holdable, bar, tile, decode, plural |
| shell.js | The frame: status pills (Fluids, Protein, Grip, Pumps or Calf), the current tab, the tab bar |
| today.js | Today: date, verse card, next block, day list, Weight button |
| runner.js | The block runner: one step per screen, timers, set logging, resume, cooldown |
| video-block.js | A block that is a video (Fab Five) |
| study-player.js | Study while you train: video (auto-next, resume), read, listen; videoRow |
| media.js | The in-app video player for Watch buttons (YouTube, Facebook, Instagram), landscape; sourceButton (a superset's original post) |
| progress.js | This week: strip, bars, averages |
| day.js | The Day log for one day, with arrows between days |
| detail.js | Breakdowns (week or day, per area), the next-time tips from the progression rules, and the green "up" on sets that beat last time |
| forms.js | Fluid and Protein sheets, the full day form (Edit this day), entry lists |
| history.js | Hold on Grip, Pumps or Calf, Weight: today's entries, the last 7 weights |
| verse.js | Verse study: text, key words, chapter, videos, journal note; the word card shows every sense (and the root's for a one-sense word) and opens the word page |
| word.js | The word page: Meaning (senses, lexicon, Strong's), Grammar, Family, Verses (read in place) |
| journal.js | The journal (verse notes by day) |
| gear.js | Gear tab (dumbbell use comes from the program's weights) |
| me.js, data.js | Me tab; backups, restore, reading speed, reminders, cloud copy, test controls |
| pause.js | The pause sheet (from Me, or the pause line on Today) |
| fx.js | The burst when a block is done |

## Everything else
| Where | Owns |
|---|---|
| css/tokens.css | Every color, size, space, radius, height, layer order |
| css/app.css | One rule per component, token names only |
| sw.js | Offline copy of the app (SHELL list), update waiting, notifications (one shape; badge per kind) |
| icons/ | App icons; icon-*.png and badge-*.png are the reminder pictures and status-bar badges per kind |
| worker/src | The Worker: index.js (verses, videos, routing, cron), push.js (Web Push), sync.js (cloud copy) |
| tools/ | apply.ps1 (apply a patch, test, push, deploy), original.py (adds bank verses to data/original.json), lexicon.py (builds data/words and the Hebrew behind each Greek word), bump.mjs, cf.ps1, test-site.ps1, push-setup.ps1, sync-setup.ps1, instructions.ps1 |
| tests/tests.js | Unit and app-rule tests (node tests/tests.js) |
| tests/sweep.py | Layout, button and landscape sweeps in one browser (python3 tests/sweep.py) |
| test-site/ | The files swapped in for the test app (site.js, icons, manifest) |
| docs/ | PURPOSE (why), ARCHITECTURE (rules, data, release), CHANGELOG, this map |

## To change X, edit Y
- A superset's moves, reps, rounds, source post, or which breaks a weekday holds: program/v1_4.js SUPERSETS and WEEK
- Gear that turns on moves (a superset's needs): program/v1_5.js SUPERSETS and tablesOn; what is owned: gear.js
- A move's video: program/v1_4.js EXERCISES (video, alt: one or a list)
- What a grip is called, or which grip a pull or hang uses: program/v1_6_1.js GRIPS, PULL_GRIP, HANG_ORDER
- Whether a move takes one dumbbell or one in each hand: program/v1_6.js TWO_BELLS (or the newest version's)
- How long muscles rest before a break is ready: readiness.js REST_MIN, PULL_REST_MIN; which muscles a move uses: program/v1_3.js MUSCLES
- The Nudge or ankle pump alerts: reminder-rules.js
- Which set goes in which hourly break, or how many sets a break holds: program/v1_2.js WEEK
- A step, cue, rest, weight, or video in a block: program/v1_1.js (new program version: a new file, see ARCHITECTURE)
- A reminder's hours, interval or follow-up: reminder-rules.js (the Worker redeploys itself from apply.ps1)
- What a habit is called or its amount: program/v1_1.js HABITS (daily: true makes a row on Today, one tap per dose; grams, times and phases set the dose by date)
- A new fact to count or total: log.js, then use it where it shows
- A new daily field: schema.js DAY_FIELDS (the form, import and export follow); handoff.js only for its line
- How a screen looks: css/app.css with a token from css/tokens.css; a new shared piece goes in ui/dom.js
- A notification's text or pictures: reminder-rules.js (text), sw.js (which picture), icons/ (icon-* and badge-*)
- A new verse: add it to verses.js BANK (52 per theme, after the first 5), then `python3 tools/original.py` (adds its words to data/original.json) and `python3 tools/lexicon.py` (word pages, Hebrew behind Greek); the tests check every bank verse has key words
- What a pause can switch off, or its presets: pause.js (PAUSE_ITEMS, PRESETS, PAUSE_KINDS for reminders)
- The cloud copy's lines: handoff.js buildHandoff (and the handoff template in the Project instructions)

## Build steps
1. Start from the live repo head. Read this map, then only the files the change touches.
2. Make the change. `node tools/bump.mjs X.Y.Z`. Add the CHANGELOG entry.
3. `node tests/tests.js` and `python3 tests/sweep.py`.
4. One patch: `git format-patch -1 --stdout --binary > telmyn-X.Y.Z-YYYYMMDD-HHMM.patch`, checked with `git apply --check` on a fresh clone.
