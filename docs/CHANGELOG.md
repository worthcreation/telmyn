# Changelog

## 0.44.0 (2026-12-17)
Program v1.6.1, from 2026-12-17 (Ross, 2026-12-17): grips by name.
- Every step that needs a grip names it three ways in its cue: overhand (pull-up grip, pronated), underhand (chin-up
  grip, supinated), neutral (hammer grip, parallel grip). Chin-ups are underhand; neutral-grip pull-ups are neutral.
- Dead hangs: one hang with each grip, overhand first while the grip is fresh, then underhand, then neutral. The step
  says the grip ("Active hang, set 1, overhand grip, 10-20 sec").
- Grip breaks: the hold at the end of each hand is 10 sec (Ross has done 10 for a few weeks).
- Everything else as v1.6. Past days keep v1.6.

## 0.43.0 (2026-12-08)
A year of verses (Ross, 2026-12-08): 52 per theme instead of 5, so no verse repeats for a year. The original 5 stay
first in each list; 47 new ones follow (329 in all, no verse twice, js/verses.js BANK).
- From Wed 2026-12-09 (BANK_FROM) each weekday starts at its first new verse on its first date on or after that day
  (Wed-Sat this week, Sun-Tue next week), one a week, then the original 5 come round after a year. Before that date
  the rotation runs through the first 5 as it did, so every past day keeps the verse it showed.
- Verse study for every new verse: tools/original.py (new) builds each bank verse missing from data/original.json
  from STEPBible TAGNT/TAHOT (words in order, how each reads, dictionary form and meaning, grammar, Strong's, key
  words), leaving the existing 35 as they were; tools/lexicon.py then rebuilt the word pages and the Hebrew behind
  each Greek key word (5,047 words).

## 0.42.0 (2026-12-07)
Two-bell moves read "2 x 25 lb" (Ross, 2026-12-07). A logged weight was already per dumbbell, but "25 lb" did not say
whether one bell or two was in hand. Each move now has a fixed count (program/v1_6.js TWO_BELLS, no switch on the set
screen); its sets save bells: 2 and read "2 x 25 lb" on the set screen, the Last time lines, the Day log, Progress
and the cloud copy, which reads it back. One-bell moves read as before.
- Two bells: Bulgarian split squats, S1 (all four), goblet squats, thruster, floor press, prone Y, T and W, magnet
  and champagne curls, windmills, Jefferson curl combo, uppercuts, squat curl to pullover, cross-body lunges, pullovers.
- One bell: single-arm rows, single-leg RDL and RDL row, halos and V-sit halos, swing, high pull, clean, press, clean
  and reverse lunge, suitcase carry, kettlebell moves.
- Cues: pullovers a bell in each hand, palms facing; goblet and wide to close squats both bells together at the chest.
- Racing last time compares total weight when both sets saved their bells (2 x 25 beats 1 x 25 by 25 lb). Sets from
  before 0.42.0 have no bells, read as logged and compare per dumbbell. Past days are unchanged.

## 0.41.0 (2026-12-03)
Program v1.6, from 2026-12-04 (Ross, 2026-12-03): the forearm stretch is back, 30 sec each arm, palm up, at the end
of the Fab Five (after the video) and after the dead hangs. Ross saw his range improve with it. The grip breaks stay
without it; everything else as v1.5.

## 0.40.1 (2026-12-01)
Weight buttons step through the dumbbell sizes (3, 5, then every 5; gear.js nextWeight) and show the weight they go
to, so 3 to 5 lb is one tap. S6's prone Y raise could only go 3, 8, 13 before (Ross, 2026-12-01).

## 0.40.0 (2026-12-01)
Dumbbell versions of the kettlebell moves, and Add gear (Ross, 2026-12-01). Part of v1.5, from 2026-12-02.
- S8 Power (Frameofdavid, benjamindmueller, fit___dad), Tue 11:00: thruster 10, swing 15, high pull 8 each arm,
  clean and reverse lunge 6 each leg. S9 Carry and press (CarlItó), Fri 12:00: clean 5 each arm, overhead press 5
  each arm, suitcase carry 30 sec each side, goblet squat 10. 2 rounds; every move starts at 20 lb; overhead moves
  have Pinch: skip.
- Gear tab: + Add gear (kettlebell, dumbbell, gripper, band, mat, other; weight in lb or kg; a name; from a date).
  Added items show on the Gear tab and can be removed. Stored on the phone (meta 'gear', js/gear.js); the cloud
  copy has a GEAR line.
- S10 Kettlebell (Frameofdavid), Wed 16:00, 3 rounds, 60 sec rest: thruster, clock swing, high pull, belt chop swing.
  Only from the day a kettlebell is added, starting at its weight (planFor passes the date to blockFor).
- A timed superset move can be done each side (the suitcase carry). Short screens hide the gear rules so the list fits.

## 0.39.0 (2026-12-01)
Superset sides, part of v1.5 from 2026-12-02 (Ross, 2026-12-01). Each two-sided move names its sides in the step
(left leg back, left arm, standing on left, left hand) and its cue says once what L/R means. Cross-body lunges log
each leg, 5 each (the same total as 10 alternating). V-sit halos: round 1 left knee bent, round 2 right. Uppercuts:
20 alternating, 10 each arm. Cues shortened. The superset builder (v1_3.js) takes sides and round_note from a
move; v1.3 and v1.4 output unchanged.

## 0.38.1 (2026-12-01)
Warm-ups only when cold (Ross, 2026-12-01): a break's warm-up moves are skipped for the regions (upper body, legs) already worked by
something finished in the last 15 min (a break, the Fab Five, the row, dead hangs). Push-ups right after pull-ups
start at the working set; S1 right after push-ups keeps its leg swings. log.js stepApplies and warmRegions.

## 0.38.0 (2026-12-01)
Program v1.5 from Wed 2026-12-02 (Ross, 2026-12-01).
- Doorway chest stretch out of the morning stretch, the Fab Five, dead hangs and the row cooldown (uncomfortable
  after the Fab Five; the chest needs no range).
- Forearm stretch out of the Fab Five, dead hangs, the row and the grip break (little benefit; no range needed).
- Kept: dynamic warm-ups, the morning stretch's short holds, the row cooldown's calf, hamstring, hip flexor, figure-4.
- Every day: stretch, Fab Five, sets, row, dead hangs, legs up (hangs always last before legs up). The row no longer
  tires the back and grip before the pull-ups and grip breaks.
- A video block with no cooldown (the Fab Five from v1.5) ends at the video.
- Hourly sets: tapping a break closes the list and opens the break; finishing goes back to Today. The list used to
  stay on top of the break (layers sit above the runner), so a second tap started the break again underneath.
  Only one block can run at a time.

## 0.37.0 (2026-11-27)
Program v1.4 from Mon 2026-11-30 (Ross, 2026-11-27).
- S6 Shoulder control (Get Gymnast Fit, Bodyfit76): prone Y 3 lb, prone T and W 5 lb, Superman W pull; 2 rounds,
  2 sec at the top, Pinch: skip on every move. Tue and Fri 15:00.
- S7 Back and hips (Daniel Palicuk): Jefferson curl combo (Jefferson curl, rotational press, triceps extension as
  one rep), 10 lb, 3 rounds of 8, 60 sec between. Mon 12:00 and Wed 14:00.
- A Watch video on every superset move and regular videos for the single sets in place of the library Shorts, which
  never play in the app. All checked to allow playing in apps. Magnet curls stay without one (Ross).
- An exercise can have more than one extra video (S7: one per part of the rep).
- From (source post) on every superset move: Instagram plays in the app (Instagram's embed); Facebook reels refuse
  to embed, so those open in Facebook, marked with ↗. The one exception to "nothing opens another site".
- v1.3's superset builders take a version's tables (v1.3's own output unchanged).

## 0.36.0 (2026-11-25)
Program v1.3 from Thu 2026-11-26 (Ross, 2026-11-25). The hourly sets become breaks you pick in any order. Hourly
sets opens its own screen: anything not logged yet (weight, creatine), then Ready now, Resting (a live countdown and
which muscles hold it) and Done (with the time). Each break names the muscles it uses; a break is ready 3 min after
those muscles last worked, 5 min if it pulls (back and grip). While the app is open, a chime says when one turns
ready. Five dumbbell supersets join the single sets: S1 Legs and shoulders, S2 Back and arms, S3 Shoulders and core,
S4 Control, S5 Chest, 2 rounds each, no rest between moves, 30 sec between rounds. Pullovers and halos are in, with
Pinch: skip on those moves (logged). Pulls, push-ups, split squats, single-leg RDLs, magnet curls and windmills stay
as single sets; goblet squats, champagne curls and two row sets move into supersets.
Alerts (Ross: less is more): two pushes, neither repeats. The Nudge, 60 min after the last break, block or calf set,
08:00 to 17:00 (the first at 08:00), lists the breaks left (calf raises on weekends) and what is not logged. Ankle
pumps every 30 min on weekdays. The separate grip, weight and creatine pushes and the 15 min repeats are gone.
The cloud copy: SETS counts breaks; SUPERSETS lists each one's reps by round, weights and pinch skips.
Gear: shorter pull-up bar line, so it fits again.

## 0.35.0 (2026-11-23)
Program v1.2 from Tue 2026-11-24 (Ross, 2026-11-23): Strength A and B are spread through the workday. All 35
weekly working sets stay. Pulls, push-ups, legs and rows are one set per hourly break, done fresh; curls and windmills
do all their sets in one break (magnet curls x3 Mon, x2 Thu; champagne curls x2 Wed; windmills x2 Mon and Thu).
Monday to Friday carry sets (Wednesday too); the row stays one block on Tue, Fri and Sat. Each break is a short
warm-up, its set or sets, then the grip break, which logs like a Grip pill tap; then the block closes and opens on
the next break next time. Today names the next break and its hour, and counts the day's sets; the grip reminder
names the next set. The week and day count carries on from v1 (Tue 11-24 is Week 5, Day 29). The cloud copy gains
SETS (done of total), and MORE_PULLUPS and MORE_LEGS for a day with both pull or both leg exercises. Progress counts
a sets day as a strength day.

## 0.34.0 (2026-11-17)
Timed negatives (Ross, 2026-11-17). Chin-up and pull-up sets start on Negatives (11-16's third set was logged as full
range only because the switch defaulted there). On Negatives, Start runs the reps on beeps, back to back: Jump (2 sec,
rising double tone), Hold chin over the bar (3 sec, middle tone), Down slowly (5 sec, low long tone), then the next
Jump, counting each finished rep, until Stop. Stop puts the reps in the box to adjust and save; typing a number skips
the timer, and Full range logs as before. The seconds live in program/v1_1.js (PULL.cycle).

## 0.33.1 (2026-11-16)
Creatine 10 g once a day in the morning Huel from 2026-11-16 (Ross). Earlier days keep their doses (5 g from 11-11).
The 09:30 reminder now says 10 g.

## 0.33.0 (2026-11-11)
Pauses (Ross, 2026-11-11). Me has Pause or light days: pick Light, Sick or Travel, the dates, what stays on (morning
stretch, Fab Five, routine, dead hangs, legs up, grip breaks, pumps and calf raises, creatine, weight) and a reason.
Each preset remembers its last choices. On paused days the blocks that went off leave Today and the day ring, a
paused habit's pill stays quiet and dimmed (still tappable), creatine and weight leave Today when paused, and the
Worker sends no reminder for anything paused. Today's list opens with the pause and its end date (tap to change or
end it). Progress counts a paused block as not planned, never missed, and dims the day's circle; the Day log says
paused. The cloud copy reads "paused" for paused stretch and Fab Five, and the routine line names the pause, such as
ROUTINE: Strength B | paused (Light: tattoo healing). One pause on any date; End now brings today back.
Day log: on a day with fluid entries, Water and Other drinks now take what the entries do not hold (drinks reported
later), with the day's total under each, so a past day can be completed.

## 0.32.0 (2026-11-09)
Lower-body warm-up and cooldown (Ross, 2026-11-09). Strength A and B warm-ups add leg swings (front to back and side to
side, 10 each leg), and a bodyweight ramp set comes before the first leg set (8 split squats each leg on A, 8
single-leg RDLs each leg on B; warm-up, not raced). Strength cooldowns add the half-kneeling hip flexor and the figure-4
glute stretch, 30 sec each side. The row's lunge hip stretch becomes the half-kneeling hip flexor, with clearer cues
(tuck, squeeze, small shift), plus the figure-4. Ask Doctor Jo videos for both stretches (Ross: use hers when she has
one). Single-arm rows start at 25 lb (Ross, 2026-11-02).

## 0.31.1 (2026-11-09)
Windmills are 25 lb in the program (Ross, 2026-11-06), so Gear and a first set start there.

## 0.31.0 (2026-11-09)
Weeks run Sunday to Saturday (Ross: Sunday is the first day of the week, everywhere). One rule in clock.js
(WEEK_START, weekStart) now sets the program's week numbers, the verse rotation and Progress. Progress shows Sunday
first, the title reads Week of the Sunday, and every bar, tile and breakdown covers Sunday to Saturday. Week 1 is the
week the program started in (Tue 10-27 to Sat 10-31); each Sunday opens the next week, so Sun 11-08 is Week 3, Day 13.
A Sunday takes the verse of the week it opens: Sun 11-15 (Week 4) is Hebrews 12:2. Past Sundays with no saved
reference show their new week's verse.

## 0.30.1 (2026-11-06)
The 3 min rest after the Fab Five shows only when the Fab Five finished within the last 15 minutes (Ross: on 11-05
Strength B opened on it at 16:06, eight hours after the Fab Five). A rest step can name the block it follows and a
window (after, within); log.js stepApplies decides, and the runner leaves out steps that do not apply. A block left
mid-way is saved by the step's place in the block, so it resumes on the same step whether or not the rest applied
when it was left (older saves still resume).

## 0.30.0 (2026-11-05)
Creatine takes more than one dose a day (Ross, loading 10 g three times a day, Thu 11-05 to Tue 11-10; the one-tap
row vanished after the first 5 g and could log nothing else). The Creatine row on Today now stays until the day's
doses are all taken, each tap logging one dose at the day's amount ("10 g, 1 of 3 taken"), with Undo; then it joins
the done line with the day's grams. The dose comes from the program: HABITS.creatine has grams and times, and a
phase (from, to, grams, times) replaces them while it runs; dailyHabits(date) answers the day's dose. log.js
takenDoses, takenGrams (doses times grams) and habitMet answer the rest. The Fuel breakdown lists every dose with
its time, "Creatine 20 of 30 g" until met, green when met. CREATINE_G exports the total. New push reminder,
creatine: a dose is due at 09:30, 13:30 and 18:30 (as many of those as the day's doses) until that many are logged,
repeating every 15 min until 21:00; a gold scoop picture and badge; the phone reports doses taken and the day's
count with every log, and the PUSH report shows them. Tests: the dose by date, grams and met, the reminder's day.

## 0.29.1 (2026-11-04)
Verse study no longer prints words twice (Ross, Proverbs 1:7 read "The fear of the of the Lord"). Cause, fixed at
the source in markWords: a meaning in capitals ("LORD") escaped to an empty pattern, matched an empty spot, and split
the verse so "of the" printed again; the same broke every bank verse with the divine name (Deuteronomy 6:5, Joshua
1:9, Proverbs 1:7, 3:5-6, 9:10, Isaiah 40:31, Micah 6:8). Patterns are lowercased and never empty, empty matches are
refused, and a match grows over each of its own words only once ("The fear of", not "The fear of the"). The divine
name now shows in capitals as printed (LORD): the Worker keeps small capitals as capitals, and the verse format moves
to 3 so saved copies refresh. New test: every bank verse keeps its exact text when marked, checked on its literal
English, in capitals, and on its dictionary meanings.

## 0.29.0 (2026-11-03)
Creatine as a one-tap daily habit (Ross started 5 g on 2026-11-03). Today shows a Creatine row (5 g, tap when
taken) until it is logged, with Undo; then it joins the done line. The Fuel breakdown shows it with its time, or
"not logged", from the start date. The cloud copy has a new line, CREATINE_G (5 when taken, blank when not), read
back on restore. The habit lives in program HABITS (daily, since); dailyHabits(date) and log.js takenEvent and
takenGrams answer it once.

## 0.28.3 (2026-11-03)
Today's verse no longer shifts on open (Ross). Two causes, both fixed at the source: Today is redrawn about a second
after opening (and every minute), and each redraw built the verse at the largest size and shrank it a moment later;
and the verse's serif font could arrive after the first fit, which then had to be redone at different measurements.
Now the verse is fitted only in its own font (loaded by name first), stays hidden until that first fit, and each
redraw starts at the size it was last fitted to, so nothing moves. fitText returns the size it chose.

## 0.28.2 (2026-11-03)
Verse study says nothing twice and gives the words more room (Ross). Gone: the citation under the verse (the title is
the reference, the menu is the version) and the theme line (it is on Today). The page tabs and the version share one
row. The verse takes only the room its text needs, at most 40% of the page (its type shrinks first), and the word
card gets everything below it. The Strong's definition joins the senses when it adds something they do not already
say (makarios: "supremely blest; by extension, fortunate, well off"). The word stays on one line with "More ›" beside
it, the counter reads 1/20, and the Original/Hebrew switch is smaller. Landscape: the verse on the left, the open page
(word card or Study) on the right.

## 0.28.1 (2026-11-03)
Senses first, in the card (Ross: too many steps to the definitions). The word card in verse study now opens with
every sense of the word, indented by level, right under the word, where the one-word "Meaning" line was. A word with
a single short sense also shows its root's senses (osher, "happiness", then "From the root ashar": go straight,
advance, call blessed). The Greek, literal, version and order lines follow below. The card keeps one height (42% of
the page) and its contents scroll inside it, so the verse above never resizes while stepping through words. Senses
for every word in the verse load when the page opens. "More ›" still opens the full word page.

## 0.28.0 (2026-11-03)
Word page (Ross: "more granularity to the translation"). Tap the word in the verse card ("More ›") for its own page:
Meaning (every sense, indented by level; for Greek the full Abbott-Smith entry; the Strong's entry with its KJV
renderings and origin), Grammar (this verse's form in plain words: "Subject: the one doing or being"), Family (the
root and words built from it, each opening its own page) and Verses (every verse it appears in, up to 60 spread across
the Bible; tap one to read it in place, this verse marked). Hebrew words listed under "Also" open their pages too.
Everything shows in the app. One small file per word in data/words/, fetched only when opened.

The Hebrew behind the Greek, corrected. It was matched by letters only, so words sharing letters were confused:
makarios showed ashar "to bless" where Abbott-Smith gives osher "happiness"; thanatos showed davar "to speak"
(now mavet, death); morphe showed taar "to border" (now toar, appearance). tools/lexicon.py rebuilds it from the
sources, matching vowels too and, when two words share a spelling, the one whose meaning fits the Greek. 112 of 293
Greek key words changed. Each Hebrew word now carries its Strong's number.

Also released here (built as 0.27.0, not pushed yet): beat your past self, and swipe through weeks.

## 0.27.0 (2026-11-02)
Beat your past self (Ross). Every working set races the same set (and side) from your last session: under "Last
time" a line says how the number in the box compares, updated as it changes ("2 reps to beat it", "Ties it. One more
beats it", green "Beats it by 1", "Beats it: 5 lb heavier", "Beats it: full reps"). Saving a set that beat it plays a
rising chime with a buzz and a burst, and a notice says by how much. More reps at the same weight, as many at a heavier
weight, or full reps where last time was negatives count; a lighter weight never does. Warm-up sets show last time but
are not raced. In the Day log, each set that beat last time carries the green "up". The rule lives once in js/log.js
(lastSessionOf, sameSetLast, versusLast), used by the runner, the breakdowns and the tests.

Swipe through weeks (Ross; built as 0.26.3, released here). On Progress, a sideways swipe on the day strip (and only there) moves between weeks:
right for the week before, left back toward this week, from the program's first week to this one. The title reads
This Week, Last Week, or N Weeks Ago, and every bar, tile and breakdown follows the week shown. The strip slides in
from the side the week came from; a swipe never also opens the day under the finger. Leaving and coming back to the
tab starts at this week. The layout sweep swipes to last week and back at every height.

## 0.26.2 (2026-11-02)
Top strip spacing (Ross). With "10 new best" and "17 new best" the Grip and Pumps pills grew wider than a quarter of
the screen and pushed Pumps past the right edge. The strip is now four columns that can never grow past a quarter,
and every pill has the same three lines: name, number, then the rest (/ 100 oz, new best, / 8 avg), so the strip keeps
one height whatever the words say. The button sweep fills every pill with its widest words and fails if the strip
leaves the screen or cuts a line.

## 0.26.1 (2026-11-02)
Verse spacing. Bible Gateway sets each line of poetry (Proverbs, Psalms, much of the prophets) in its own piece, and
the Worker joined them with nothing between, so Proverbs 3:5-6 read "heart,And lean". Lines now join with a space.
Copies of verses saved on the phone and in the Worker's cache are fetched fresh once.

## 0.26.0 (2026-11-02)
Hebrew in verse study (Ross). The word panel has a switch, Original or Hebrew, remembered between visits. Original
is the language the verse was written in (Greek for the New Testament, Hebrew for the Old). Hebrew, on a New
Testament verse, leads with the Hebrew word the Greek stands for in the Septuagint (STEPBible's Abbott-Smith lexicon
data, CC BY 4.0), with its transliteration and meaning, any second and third equivalents on an Also line, and the
Greek on its own line; 240 of the 293 Greek key words have one, the rest say so. Old Testament verses are Hebrew in
both modes. The version menu now carries two Hebrew Bibles from Bible Gateway, HHH (with the New Testament) and WLC
(Hebrew Old Testament); they read right to left in the Hebrew face, with the word panel still walking every word.
A dictionary cannot always tell two Hebrew words spelled alike apart, so a gloss can occasionally be the wrong
sense; the Greek line is always there to check against. Includes 0.25.1.

## 0.25.1 (2026-11-02)
Reminders that only showed when the app was opened: three things changed. (1) If reminders are on but the phone's
push subscription is gone (Chrome and Android drop them), the app subscribes again at start instead of quietly
falling back to in-app checks. (2) A push now waits up to 15 minutes for the phone to reconnect (was 2), which is
how long the follow-up cycle is anyway. (3) The picture of what is happening is now visible: the service worker
notes every push that reaches the phone; Me shows "Push reminders on, last arrived HH:MM" or "in-app only, no push
subscription"; the cloud copy read link ends with the Worker's report (keys set, cron last ran, each site's
subscription, what the phone last reported, what was last sent and the push service's answer) and each day carries
the phone's side. Whether an alert pops up and sounds is still Android's setting for Telmyn's notifications.

## 0.25.0 (2026-10-31)
Audit release: one source of truth, nothing new to learn. No change in how the app behaves except two fixes.
Fixes: meters pasted in from a chat handoff (no logged set) now show in the Endurance breakdown; the Day log's
Grip detail counts imported and app grip breaks together like everywhere else; the Gear tab's dumbbell line comes
from the program's weights (it said rows were 25s; they are 20s).
Structure: js/log.js answers every question about the log (grip breaks, leg habits, pulls, hangs, rowed, fluids) for
every screen, the handoff and the reminders, replacing 14 copies of the same filters. The kit pieces (bar, tile) and
text helpers (date labels, decode, plural) live once in js/ui/dom.js and js/clock.js, replacing seven copies.
Program v1 is folded into v1.1 (the only program in effect; one file to read). Voice stop and its 7 MB engine and
model are removed from the app (tag voice-stop keeps them). The three sweeps are one script, tests/sweep.py, run in
one browser at once (about a minute, was over two). docs/MAP.md says where everything lives and what to edit for
what; the CHANGELOG's first 90 entries are rolled into a summary. The toe touch note and the curl cue placeholders
are gone (Ross, 2026-10-31).
Notifications: the picture on the right of a reminder is now the kind's glyph in gold on graphite (gripper, foot,
rising arrow, scale); the app icon on the left is Android's and stays. The small status-bar badge is the same glyph.
Whether a reminder pops up and sounds is the phone's setting for Telmyn's notifications (Notification settings on
the alert, or Settings, Apps, Telmyn, Notifications): set it to pop on screen with sound.

## 0.24.1 (2026-10-31)
Meters rowed show at a glance. This Week's Endurance bar reads rows, minutes and meters, and the Endurance breakdown
says the amounts on each row ("Rowing 19 min", "Row distance 3,747 m") instead of "1 set" behind a tap. The meters
were always saved at the end of the row block; they were only hidden.

## 0.24.0 (2026-10-31)
Weekend calf raises, follow-up reminders, a badge per reminder, and study videos that keep going. Includes 0.23.4.
On Saturday and Sunday the Pumps pill becomes Calf (30 reps a set, Ross's change): tap logs a set, hold for the
list, and it has its own Day log tile, breakdown row and CALF_RAISES line in the handoff. Sets logged with Pumps on
a weekend before this update move to calf raises with their times (database version 2). Reminders: calf raises
hourly on weekends 08:00-17:00; any grip, pumps or calf reminder you leave unlogged comes again every 15 min, and
weight follows up every 15 min from 07:00 to noon. The rules live in one file (js/reminder-rules.js) that the app
and the Worker both use. Notifications keep the app icon; the small badge is now a gripper, a foot, a rising arrow or
a scale for the kind. Study videos: when one ends the next plays; when a block ends, where the video stopped is kept
and the next block picks up there (by itself if it was playing). The toe touch no longer asks for your reach, and the
STRETCH line drops it (older handoffs still read in). 0.23.4: minutes and meters rowed show in the Day log, and the
row distance's next-time step compares meters (it read "Beat 0").

## 0.23.3 (2026-10-30)
Meters rowed. The row block ends with Minutes rowed, then Meters rowed (from the monitor, +/- in steps of 10). The
distance shows in the Endurance breakdown and goes in the handoff as ROW_M, and a pasted ROW_M line fills it in for
a past day.

## 0.23.2 (2026-10-30)
Voice stop is shelved. One switch (VOICE_STOP in js/config.js) hides the mic button and the Voice stop screen and
keeps anything from listening, even if voice stop was left on. The code, the model and any recordings stay for
when it comes back.

## 0.23.1 (2026-10-30)
The Weight button's pulsing glow shows whole (the page cut it flat along the top). In video blocks, opening a
step's explainer centers it with the cue in its own box and grows it upward; Back and Done keep their size.

## 0.23.0 (2026-10-30)
Voice stop learns your voice (Me, Voice stop). Record 20 of your "stop"s as prompted, 20 seconds of your room (10
quiet, 10 talking), then Train: it learns your "stop" on the phone in about a minute and uses it from then on. The
recordings and the trained add-on stay on the phone (more stops can be added and trained again; Start over clears
them). The test meter and dial stay on the same screen. Includes 0.22.4 (say "stop" once).

## 0.22.3 (2026-10-30)
Voice stop no longer fires on room noise. A reading counted whenever "stop" scored past the mark, even when the
model's best guess was background noise, so quiet spikes stopped timers. Now "stop" must be the best guess, past the
mark, on two readings in a row (about a quarter second apart). The dial's meter uses the same rule.

## 0.22.2 (2026-10-30)
Voice stop dial (Me, Voice stop). A live meter shows how sure the model is that it hears "stop", with a mark at the
setting; slide toward Softer stop until your normal "stop" passes the mark. The setting is saved (85% to start,
50 to 95%) and blocks use it. Nothing is recorded; the mic closes with the sheet.

## 0.22.1 (2026-10-30)
tools/model.ps1 reads the model's words from either field the speech library accepts (this model lists them as
"words", not "wordLabels"), so the download no longer stops with "no stop word".

## 0.22.0 (2026-10-30)
Voice stop runs on the phone. It no longer uses Chrome's speech service (which sent audio to Google and chimed every
few seconds). A small open speech model (Google's speech-commands, which knows "stop") runs on the phone with
TensorFlow.js; the mic's sound is scored in memory and never stored or sent. The engine and model are Telmyn's own
files, cached for offline use and loaded only when voice stop is first used. Say "stop" ("done" is not one of its
words). tools/model.ps1 fetches the model into the repo once.

## 0.21.8 (2026-10-30)
Voice stop. A mic in a block's top bar turns it on (remembered). While a timer runs, saying "stop" or "done" acts as
the main button: a hang stops and saves what you held, a hold ends early, a rest ends. It listens only while a
timer runs, never during "Starts in". It uses the phone's speech recognition, so it needs a connection and the
microphone allowed for Telmyn. Includes 0.21.7.

## 0.21.7 (2026-10-30)
What was done and when, everywhere. Every stretch, hold and move finished in a block is now logged with its time
(and the seconds held). Opening any block in a breakdown shows its full timeline: each step and set in order, with
times, seconds, reps and weight. Mobility also lists every warm-up and cooldown done in the day's other blocks
(Fab Five, hangs, the row, strength, grip breaks), one row per block. Days before this update only have block start
and finish times.

## 0.21.6 (2026-10-30)
No more blinking. Today is redrawn every minute and after every change, and the verse was loaded fresh each time
(hidden, fetched, faded back in), with the weight button appearing a moment later. Today is now gathered first and
built complete before it shows, with the verse kept in memory, so a redraw changes nothing you can see. Ankle pumps
are 30 per foot (Ross's count), one number used by every screen and reminder; the server's reminder no longer names a
count.

## 0.21.5 (2026-10-30)
Grip and Pumps measure against your own days. Each pill fills toward your daily average first (plain fill, "5 / 7
avg"), then, once you pass it, fills green toward your best day ("12 / 15 best"), and reads "best" or "new best"
when you match or beat it. Days with none (weekends without grip breaks) are left out of the average.

## 0.21.4 (2026-10-30)
The video timer belongs to the top bar. In landscape it fills the room between the block's name and the Study button
and never reaches past either, the same height as the bar, leaving the video clear; in portrait it spans the full
width under the title bar, the count with a bar that takes the rest.

## 0.21.3 (2026-10-30)
Weight floats. The weight card is gone from the bottom of Today; a small Weight button floats in the header's corner,
level with the date, pulsing as the morning goes on, and disappears once today's weight is logged. Hold it for the
last 7 readings. It floats, so nothing moves when it goes.

## 0.21.2 (2026-10-30)
Update Ready can no longer loop. The tap now asks whichever version is waiting at that moment, and if it has not
taken over within 4 seconds the app drops the stuck copy and reloads, so the new version installs fresh. Tested with
a version that ignores the tap: one tap still lands on the new version.

## 0.21.1 (2026-10-30)
Update Ready shows up while the app is open. The phone only looked for a new version when the app opened; now it
also checks every 5 minutes and whenever you come back to the app.

## 0.21.0 (2026-10-30)
One look, every screen. The tab bar is on every full screen (compact on layers), replacing the Home button; blocks
keep ✕ and Home at the top, and video keeps only ✕. The top strip holds Fluids, Protein, Grip and Pumps; the bottom
chips are retired and Weight is a slim card on Today until logged, then a small tile with a green check. Huel lives
in Protein (it still adds its water) and is no longer a drink to pick. Quick amounts are your last 4 different
amounts, per drink for Fluids and in grams for Protein; grams show whole. A logged food no longer copies itself into
the eating notes, so it shows once; the handoff builds EATING from the entries. Breakdowns use the Fluids and Protein
row (time, what, amount), a green check when a target is met or a block is done, a meter toward each target, a
green "up" tag when a session beats the last one, and notes behind their own line. Today's date sits above a
centered day title ("Row Day"); every tab's header has the same form. In landscape video the timer sits centered
and large between the title and the step.

## 0.20.1 (2026-10-30)
No more jumping text. Today's verse was measured while its card could squeeze it, so its size flipped between visits
(30 px one time, 21 the next); it is now measured whole, fitted before it shows, and fades in at its final size.
Switching tabs builds the new tab off screen and swaps it in whole instead of showing an empty page that fills.
Fonts keep their own cache across updates (they were dropped with each version, so every update opened with the
stand-in font and jumped when the real one arrived), and text waits for its font instead of swapping. Windmills log
their weight (20 lb to start).

## 0.20.0 (2026-10-30)
Weights. Dumbbell sets log their weight: the step shows it with −5 and +5, starting at your last session's weight
(to begin: 25 lb for RDLs and squats, 20 lb for rows and curls, Ross's call; step texts no longer name a weight).
Every set step shows what you did: the set before it today and the same set last time, with reps and weight, and
starts the count at that number. Weights print in
the handoff and the breakdowns, and the next-time steps use them. Next time now reads at a glance: one row per
exercise with a short step, in the same name-and-detail look as This week. A Home button sits on every layer, in
the block runner and in video blocks: one tap closes everything and goes to Today. No more flash of giant buttons
when a block opens (each part of the runner now has its own row, so the study bar loading late moves nothing).
Restore takes several days in one paste, keeps every pasted handoff text for a day, and no longer drops imported
sets the paste does not mention.

## 0.1.0 to 0.19.4 (2026-10-27 to 2026-10-30), in short
90 releases over the first days. Foundation: on-phone storage with migrations, program v1 then v1.1 (warm-ups and
cooldowns, cues), Today, the block runner with chained timers and hang stopwatches, quick logs, the daily log form,
handoff import and export, backups, the test app with its fake clock. Verses from Bible Gateway through the Worker,
verse study with Greek and Hebrew key words (STEPBible), study videos and chapter reading while you train, favorites,
the journal. Fab Five as Gator's daily video. Push reminders through the Worker. Progress (This week), Gear, Me, the
Day log and the breakdowns. The design system (tokens.css, one rule per component) and the tests that guard it. The
full text of these entries is in the git history of this file before 0.25.0.
