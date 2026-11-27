// Program v1.4, effective 2026-11-30 (Ross, 2026-11-27): two more supersets in open grip-only hours, a video for
// every move that plays inside the app, and the post each superset came from.
// - S6 Shoulder control (Get Gymnast Fit's prone shoulder end-range work, Bodyfit76's Superman W): light bells,
//   slow, 2 sec at the top. Tue and Fri 15:00.
// - S7 Back and hips (Daniel Palicuk): Jefferson curl, rotational press, triceps extension as one rep, 3 x 8-10,
//   10 lb. Mon 12:00 and Wed 14:00.
// - Videos: YouTube clips checked to allow playing in apps (2026-11-27); the library Shorts (which never play in the
//   app) are replaced. Ask Doctor Jo where she has the move.
// - source: the original post. Instagram plays in the app; Facebook reels refuse to embed (tested 2026-11-27), so
//   those open in Facebook.
// Content only, no logic. Never edit this file after a newer version exists.
import * as v13 from './v1_3.js';

const yt = id => `https://www.youtube.com/watch?v=${id}`;
const B = v13.EXERCISES;
const vid = (key, id, extra = {}) => ({ ...B[key], video: yt(id), ...extra });

export const EXERCISES = {
  ...B,
  // Single sets: regular videos in place of Shorts.
  chin_up: vid('chin_up', 'EKoFaBb53eo', { alt: undefined }),                    // Seriously Strong Training: negative chin-ups
  neutral_pullup: vid('neutral_pullup', 'tSRo8ksP27I', { alt: { label: 'Negatives', video: yt('EKoFaBb53eo') } }),
  bss: vid('bss', 'hPlKPjohFS0', { alt: { label: 'Quick demo', video: yt('Fmjj7wFJWRE') } }),   // Squat University; The Active Life
  sl_rdl: vid('sl_rdl', '_DhDkij1vxY'),                                            // Catalyst Athletics
  sa_row: vid('sa_row', 'dFzUjzfih7k'),                                            // Max Euceda
  pushup: vid('pushup', 'WDIpL0pjun0'),                                            // NASM
  paused_pushup: vid('paused_pushup', '3ho2aRxnKsQ'),                              // Zac Cupples
  goblet: vid('goblet', 'IaInMN_WZDM'),                                            // Ask Doctor Jo: squats
  // S1 to S5 moves.
  squat_front_raise: vid('squat_front_raise', '97c1T0390rk'),                      // Anne Jones
  lunge_lateral_raise: vid('lunge_lateral_raise', 'FQWw4qeH2fo'),                  // FITBODY with Julie Lohre
  rdl_to_squat: vid('rdl_to_squat', '1N5MQpNd32k'),                                // M2 Fitness
  wide_close_squat: vid('wide_close_squat', '7EUvKm6Mv-U', { alt: { label: 'Wide', video: yt('vBA3vyOxJv0') } }),
  ss_row: vid('ss_row', 'vaiWXunNywE'),                                            // Warbird Academy: split stance row
  squat_curl_pullover: vid('squat_curl_pullover', '0Mr-iQO-6Gw', { alt: { label: 'Pullover', video: yt('Jc03rlIn2WM') } }),
  sl_rdl_row: vid('sl_rdl_row', 'zF62qmZphRM'),                                    // Paul Sandburg Fitness
  halo: vid('halo', 'UKD089FDPcs'),                                                // Rewire Neuro Dynamics
  uppercut: vid('uppercut', '4sT0MR0eOao'),                                        // Made to Move
  vsit_halo: vid('vsit_halo', 'd0FZ-4JiK3g'),                                      // Depth Training and Physiotherapy
  crossbody_lunge: vid('crossbody_lunge', 'jz-cvnHXHm8'),                          // Athlete Ready Global
  table_taps: vid('table_taps', 'Bg8LP_4ms84'),                                    // Dynamic Physical Therapy Chicago
  back_taps_plank: vid('back_taps_plank', '2SzK6VZ2jRs'),                          // Martyr Made
  diagonal_reach: vid('diagonal_reach', 'IXiL855Ig_U'),                            // Trident Physical Therapy
  ss_pushup: vid('ss_pushup', 'WDIpL0pjun0'),                                      // NASM
  floor_press: vid('floor_press', 'Bx4QPVH-J1g'),                                  // Colossus Fitness
  pullover: vid('pullover', 'Jc03rlIn2WM'),                                        // Josh Williams Fitness
  // S6 Shoulder control. Light and slow: range and control, not load.
  prone_y: { name: 'Prone Y raise', weight_lb: 3, video: yt('Xgi0r1pYmvk'), cue: 'Face down, arms overhead in a Y, thumbs up. Lift slow, hold 2 sec, lower slow.', superset: true },
  prone_t: { name: 'Prone T raise', weight_lb: 5, video: yt('Ygok5LNB1tY'), cue: 'Face down, arms straight out to the sides, thumbs up. Squeeze the shoulder blades, lift, hold 2 sec.', superset: true },
  prone_w: { name: 'Prone W', weight_lb: 5, video: yt('CgYUs74-j60'), cue: 'Face down, elbows bent into a W. Pull the shoulder blades back and down, lift, hold 2 sec.', superset: true },
  superman_w: { name: 'Superman W pull', video: yt('1dpy78C3jKk'), cue: 'Face down, arms reach long overhead, then pull the elbows down into a W. Chest just off the floor.', superset: true },
  // S7 Back and hips: one rep is all three.
  jc_combo: {
    name: 'Jefferson curl combo', weight_lb: 10, superset: true,
    video: yt('YGlAdtSKQaU'),                                                      // The Barbell Physio: Jefferson curl
    alt: [{ label: 'Rotational press', video: yt('CkwbmtrhOH8') }, { label: 'Triceps extension', video: yt('YM8iX9BJWjA') }],
    cue: 'One rep: Jefferson curl (roll down slow, roll up), rotational press, overhead triceps extension. Pinch: keep only the curl.',
  },
};
export const HABITS = v13.HABITS;
export const TARGETS = v13.TARGETS;

export const MUSCLES = {
  ...v13.MUSCLES,
  prone_y: ['shoulders', 'upper back'], prone_t: ['shoulders', 'upper back'], prone_w: ['shoulders', 'upper back'],
  superman_w: ['upper back', 'lower back'], jc_combo: ['hamstrings', 'lower back', 'shoulders', 'triceps'],
};
export const PULLS = v13.PULLS;
// S6 works the area around the right shoulder blade, so every move offers Pinch: skip.
const PINCH = new Set([...v13.PINCH, 'prone_y', 'prone_t', 'prone_w', 'superman_w']);

const ig = (who, code, kind = 'reel') => ({ who, url: `https://www.instagram.com/${kind}/${code}/` });
const fb = (who, id) => ({ who, url: `https://www.facebook.com/reel/${id}` });
export const SUPERSETS = {
  s1: { ...v13.SUPERSETS.s1, source: [ig('elikabang', 'DgGwDOwjVD_', 'p')] },
  s2: { ...v13.SUPERSETS.s2, source: [ig('apapakle', 'DfaoLldxyeH'), ig('train.with.adrian', 'Dfcwtk7KFtc')] },
  s3: { ...v13.SUPERSETS.s3, source: [ig('train.with.adrian', 'Dfcwtk7KFtc')] },
  s4: { ...v13.SUPERSETS.s4, source: [fb('LeoMoves', '28895955836772853')] },
  s5: { ...v13.SUPERSETS.s5, source: [ig('apapakle', 'DfaoLldxyeH')] },
  s6: { label: 'S6 Shoulder control', from: 'Get Gymnast Fit, Bodyfit76', rounds: 2,
    moves: [['prone_y', 8], ['prone_t', 8], ['prone_w', 8], ['superman_w', 10]],
    source: [fb('Get Gymnast Fit', '1933827954662342'), fb('Bodyfit76', '1878885733126330')] },
  s7: { label: 'S7 Back and hips', from: 'Daniel Palicuk', rounds: 3, rest: 60,
    moves: [['jc_combo', 8]], source: [fb('Daniel Palicuk', '2676395842816636')] },
};

const add = (day, extra) => [...day, ...extra].sort((a, b) => a[0] - b[0]);
export const WEEK = {
  ...v13.WEEK,
  1: add(v13.WEEK[1], [[12, 's7']]),
  2: add(v13.WEEK[2], [[15, 's6']]),
  3: add(v13.WEEK[3], [[14, 's7']]),
  5: add(v13.WEEK[5], [[15, 's6']]),
};
const WARM = { ...v13.WARM, s6: v13.WARM.s5, s7: v13.WARM.s1.slice(0, 1) };

const T = { EXERCISES, SUPERSETS, WEEK, MUSCLES, PULLS, PINCH, WARM };
export function blockFor(id, wd) { return id === 'sets' ? v13.build(wd, T) : null; }
export const BLOCKS = { ...v13.BLOCKS, sets: { ...v13.build(1, T), steps: [1, 2, 3, 4, 5].flatMap(wd => v13.build(wd, T).steps) } };
export const DAY_TYPES = v13.DAY_TYPES;
export const SCHEDULE = v13.SCHEDULE;
export const DEFAULT_TIMING = v13.DEFAULT_TIMING;
export const dayOrder = v13.dayOrder;
