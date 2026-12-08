// Daily verse: theme by weekday, rotating one verse per week per theme (NKJV), 52 per theme from 2026-12-09. Weeks run Sunday to Saturday, so a
// Sunday takes the verse of the week it opens (program/index.js weekAndDay).
// Verse text comes live from Bible Gateway through the Telmyn API (scripture.js) in the version Ross picks,
// and is cached on the phone. Nothing is typed from memory. TEXT below stays empty unless a checked text is added.
import { weekday } from './clock.js';
import { weekAndDay } from './program/index.js';

export const COPYRIGHT = 'Scripture taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. Used by permission.';

export const THEMES = ['Jesus as example', 'Set God first', 'Perseverance', 'Wisdom', 'Challenge yourself', 'Kindness', 'Love']; // Sun..Sat

// 52 verses per theme, one a week for a year (Ross, 2026-12-08). The first 5 are the original bank: before
// BANK_FROM the rotation ran through those 5 only, so past days keep the verse they showed. From BANK_FROM the new
// verses follow in order (Wed 2026-12-09 is Wisdom verse 6), one a week, then the year starts over.
export const BANK_FROM = '2026-12-09';
export const BANK = [
  // Sun: Jesus as example
  ['John 13:15', '1 Peter 2:21', 'Philippians 2:5-8', 'Hebrews 12:2', 'Mark 1:35', '1 John 2:6', 'Matthew 11:29',
   'John 15:12', 'Luke 22:42', 'Mark 10:45', 'John 4:34', 'Luke 2:52', 'Matthew 4:4', 'Hebrews 4:15', 'Luke 5:16',
   'John 8:29', 'John 5:19', 'Luke 23:34', 'John 13:14', 'Philippians 2:3-4', 'Romans 15:2-3', 'Ephesians 5:1-2',
   '1 Corinthians 11:1', 'Matthew 26:39', 'Luke 19:10', 'Matthew 9:36', 'John 11:35', 'Luke 6:12', 'John 17:4',
   'John 6:38', 'Hebrews 5:8', 'Isaiah 53:7', '1 Peter 2:23', 'Romans 15:7', '2 Corinthians 8:9', 'John 10:11',
   'Luke 4:18', 'Mark 1:41', 'John 8:12', 'Luke 9:23', '1 John 3:16', 'Hebrews 12:3', 'Romans 8:29',
   'Colossians 2:6-7', 'Philippians 2:9-11', 'John 20:21', 'John 12:26', 'Matthew 4:19', '1 Peter 4:1',
   'Galatians 2:20', 'Luke 22:27', 'John 15:10'],
  // Mon: Set God first
  ['Matthew 6:33', 'Proverbs 3:5-6', 'Colossians 3:23', 'Deuteronomy 6:5', '1 Timothy 4:8', 'Exodus 20:3',
   'Psalm 37:4', 'Psalm 37:5', 'Proverbs 16:3', 'Psalm 5:3', 'Psalm 63:1', 'Joshua 24:15', 'Romans 12:1',
   'Colossians 3:1-2', 'Colossians 3:17', '1 Corinthians 10:31', 'Psalm 16:8', 'Psalm 27:4', 'Psalm 46:10',
   'Psalm 90:12', 'Psalm 1:1-2', 'Joshua 1:8', 'Proverbs 3:9-10', 'Matthew 6:24', 'Matthew 6:21', 'Luke 10:41-42',
   'Isaiah 26:3', 'Jeremiah 29:13', 'Psalm 73:25-26', 'Psalm 84:10', 'Psalm 143:8', 'Lamentations 3:22-23',
   'Psalm 121:1-2', 'Proverbs 16:9', 'Proverbs 19:21', 'James 4:8', 'James 4:10', '1 Peter 5:6-7',
   'Philippians 4:6-7', 'Psalm 62:1', 'Psalm 23:1', 'Deuteronomy 8:3', 'Deuteronomy 10:12', '1 Samuel 2:30',
   '2 Chronicles 16:9', 'Isaiah 55:6', 'Romans 11:36', 'Psalm 100:3', 'Ecclesiastes 12:13', 'Matthew 4:10',
   'Galatians 1:10', 'John 3:30'],
  // Tue: Perseverance
  ['Galatians 6:9', 'James 1:12', 'Hebrews 12:1', 'Romans 5:3-4', 'Isaiah 40:31', 'Romans 12:12', 'James 1:2-4',
   '2 Corinthians 4:16-18', '2 Corinthians 4:8-9', '2 Corinthians 12:9-10', 'Philippians 1:6', 'Hebrews 10:23',
   'Hebrews 10:35-36', '1 Corinthians 15:58', '2 Thessalonians 3:13', 'Revelation 2:10', 'Matthew 24:13',
   'Luke 18:1', '1 Peter 5:10', '1 Peter 1:6-7', 'Romans 8:18', 'Romans 8:28', 'Romans 8:37', 'Psalm 27:14',
   'Psalm 31:24', 'Psalm 46:1', 'Psalm 55:22', 'Isaiah 41:10', 'Isaiah 43:2', 'Lamentations 3:25-26', 'Micah 7:8',
   'Habakkuk 3:17-19', 'Proverbs 24:16', '2 Timothy 2:3', '2 Timothy 2:12', 'Hebrews 6:12', 'James 5:7-8',
   'James 5:11', '1 Corinthians 10:13', 'Colossians 1:11', '1 Thessalonians 5:16-18', 'Psalm 30:5', 'Psalm 34:19',
   'Psalm 126:5', 'Deuteronomy 31:6', '2 Chronicles 15:7', 'Job 23:10', 'Revelation 3:11', 'Romans 15:4',
   '1 Peter 4:12-13', 'Hebrews 10:39', 'Psalm 121:7-8'],
  // Wed: Wisdom
  ['James 1:5', 'Proverbs 1:7', 'Proverbs 4:7', 'Proverbs 9:10', 'Proverbs 27:17', 'Proverbs 2:6', 'Proverbs 3:13',
   'Proverbs 3:7', 'Proverbs 4:23', 'Proverbs 8:11', 'Proverbs 10:19', 'Proverbs 11:2', 'Proverbs 11:14',
   'Proverbs 12:15', 'Proverbs 13:20', 'Proverbs 14:12', 'Proverbs 15:1', 'Proverbs 15:22', 'Proverbs 16:16',
   'Proverbs 16:18', 'Proverbs 17:27', 'Proverbs 18:13', 'Proverbs 18:15', 'Proverbs 19:20', 'Proverbs 21:5',
   'Proverbs 22:3', 'Proverbs 24:3-4', 'Proverbs 26:12', 'Proverbs 28:26', 'Proverbs 29:11', 'Psalm 111:10',
   'Psalm 119:97-98', 'Psalm 32:8', 'Ecclesiastes 7:12', 'Ecclesiastes 3:1', 'Job 28:28', 'Daniel 2:20-21',
   'Colossians 3:16', 'Colossians 4:5-6', 'Ephesians 5:15-16', 'James 3:13', 'James 3:17', 'James 1:19',
   '1 Corinthians 1:25', 'Romans 11:33', 'Matthew 7:24', 'Matthew 10:16', '2 Timothy 3:16-17', 'Hosea 14:9',
   'Proverbs 1:5', 'Proverbs 20:5', 'Psalm 119:105'],
  // Thu: Challenge yourself
  ['1 Corinthians 9:24-27', 'Philippians 3:13-14', '2 Timothy 4:7', 'Philippians 4:13', 'Joshua 1:9',
   '1 Timothy 6:12', '2 Timothy 2:15', '2 Timothy 1:7', 'Hebrews 12:11', 'Hebrews 5:14', '1 Corinthians 16:13',
   'Ephesians 6:10-11', 'Ephesians 6:13', 'Colossians 1:29', 'Philippians 2:12-13', '2 Peter 1:5-7', '2 Peter 3:18',
   '1 Timothy 4:7', '1 Timothy 4:12', '1 Timothy 4:15', 'Titus 2:7-8', 'Proverbs 6:6-8', 'Proverbs 10:4',
   'Proverbs 13:4', 'Proverbs 14:23', 'Proverbs 12:24', 'Proverbs 22:29', 'Ecclesiastes 9:10', 'Isaiah 6:8',
   '1 Chronicles 28:20', '2 Chronicles 32:7', 'Psalm 18:32-34', 'Psalm 144:1', 'Isaiah 40:29', 'Esther 4:14',
   'Judges 6:12', '1 Samuel 17:45', 'Daniel 3:17-18', 'Matthew 25:21', 'Luke 16:10', 'Mark 9:23', 'Romans 12:11',
   '1 Corinthians 15:10', '2 Corinthians 5:9', 'Galatians 5:1', 'Ephesians 4:1', 'Philippians 1:27',
   'Hebrews 13:20-21', '1 John 5:4', 'Micah 3:8', 'Nehemiah 2:20', 'Deuteronomy 31:8'],
  // Fri: Kindness
  ['Ephesians 4:32', 'Colossians 3:12', 'Proverbs 11:17', 'Micah 6:8', 'Galatians 5:22-23', 'Proverbs 3:27',
   'Proverbs 19:17', 'Proverbs 14:31', 'Proverbs 31:26', 'Proverbs 16:24', 'Proverbs 25:21', 'Luke 6:31',
   'Luke 6:35-36', 'Luke 10:33-34', 'Matthew 5:7', 'Matthew 5:9', 'Matthew 25:40', 'Romans 12:10', 'Romans 12:13',
   'Romans 12:20-21', 'Romans 12:15', 'Romans 2:4', 'Galatians 6:2', 'Galatians 6:10', 'Ephesians 4:2',
   'Ephesians 4:29', 'Colossians 3:13', '1 Thessalonians 5:15', 'Titus 3:4-5', 'Titus 3:1-2', 'Hebrews 13:2',
   'Hebrews 13:16', 'Hebrews 10:24', 'James 2:15-16', 'James 1:27', '1 Peter 3:8-9', '1 Peter 4:9-10',
   '2 Samuel 9:7', 'Zechariah 7:9-10', 'Isaiah 58:10', 'Deuteronomy 15:11', 'Psalm 112:5', 'Psalm 41:1',
   'Acts 20:35', 'Luke 3:11', 'Matthew 10:42', '2 Corinthians 9:7', '1 Timothy 6:18', 'Psalm 145:9',
   'Proverbs 21:21', 'Proverbs 11:25', 'Ruth 2:12'],
  // Sat: Love
  ['1 Corinthians 13:4-7', 'John 13:34-35', '1 John 4:19', 'Romans 13:10', 'Mark 12:30-31', 'John 3:16',
   'John 15:13', 'Romans 5:8', 'Romans 8:38-39', '1 John 4:7-8', '1 John 4:10', '1 John 4:11', '1 John 4:16',
   '1 John 4:18', '1 John 3:18', '1 John 3:1', '1 Corinthians 13:13', '1 Corinthians 13:1-3', '1 Corinthians 16:14',
   'Colossians 3:14', 'Ephesians 3:17-19', 'Ephesians 4:15', 'Ephesians 5:25', '1 Peter 4:8', '1 Peter 1:22',
   'Romans 12:9', 'Galatians 5:13-14', 'John 15:9', 'John 14:21', 'John 14:15', 'Matthew 5:44', 'Luke 6:27-28',
   'Song of Solomon 8:7', 'Proverbs 10:12', 'Proverbs 17:17', 'Deuteronomy 7:9', 'Jeremiah 31:3', 'Zephaniah 3:17',
   'Psalm 136:1', 'Psalm 103:11', 'Psalm 86:15', 'Isaiah 54:10', 'Philippians 1:9', '1 Thessalonians 3:12',
   '2 Thessalonians 3:5', '1 Timothy 1:5', 'Hebrews 13:1', '2 John 1:6', 'Jude 1:21', 'Romans 13:8',
   'Leviticus 19:18', 'Hosea 11:4'],
];

// Verified NKJV text keyed by reference. Empty until checked.
export const TEXT = {};

export function verseFor(iso) {
  const wd = weekday(iso);
  const { week } = weekAndDay(iso);
  // Before BANK_FROM: the first 5, week 1 = verse 1. From BANK_FROM each weekday starts at verse 6, the first new one,
  // on its first date on or after BANK_FROM (Wed-Sat in week 7, Sun-Tue in week 8), so none is skipped; after verse
  // 52 the original 5 come round again.
  const n = Math.max(week, 1);
  const start = weekAndDay(BANK_FROM).week + (wd < weekday(BANK_FROM) ? 1 : 0);
  const ref = iso < BANK_FROM ? BANK[wd][(n - 1) % 5] : BANK[wd][(5 + n - start) % BANK[wd].length];
  return { ref, theme: THEMES[wd], text: TEXT[ref] || null, links: links(ref) };
}

function parts(ref) {
  const m = ref.match(/^(.+?)\s(\d+):(\d+)/);
  return { book: m[1], chapter: m[2], verse: m[3] };
}

export function links(ref) {
  const { book, chapter, verse } = parts(ref);
  const q = encodeURIComponent(ref);
  const slug = book.toLowerCase().replace(/\s+/g, '_');
  return {
    read: `https://www.biblegateway.com/passage/?search=${q}&version=NKJV`,
    interlinear: `https://biblehub.com/interlinear/${slug}/${chapter}-${verse}.htm`,
    blb: `https://www.blueletterbible.org/search/preSearch.cfm?Criteria=${q}&t=NKJV`,
  };
}
