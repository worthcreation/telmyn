// Bump with js/version.js on every release (any change to this file makes phones install the new version).
const VERSION = '0.44.0';
const CACHE = `telmyn-${VERSION}`;
// Fonts keep their own cache across versions: dropping them with each update made every update load with the
// stand-in font first and then jump when the real one arrived.
const FONTS = 'fonts-telmyn';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/tokens.css', 'css/app.css',
  'js/main.js', 'js/version.js', 'js/clock.js', 'js/db.js', 'js/log.js', 'js/schema.js', 'js/state.js', 'js/handoff.js', 'js/verses.js', 'js/xp.js', 'js/flow.js', 'js/hourly.js', 'js/foods.js', 'js/site.js', 'js/remind.js', 'js/sync.js', 'js/voice.js', 'js/status.js', 'js/config.js', 'js/scripture.js', 'js/grammar.js', 'js/pause.js', 'js/gear.js',
  'js/program/index.js', 'js/program/v1_1.js', 'js/program/v1_2.js', 'js/program/v1_3.js', 'js/program/v1_4.js', 'js/program/v1_5.js', 'js/program/v1_6.js', 'js/program/v1_6_1.js', 'js/program/steps.js',
  'js/ui/dom.js', 'js/ui/shell.js', 'js/ui/progress.js', 'js/ui/gear.js', 'js/ui/me.js', 'js/ui/journal.js', 'js/ui/study-player.js', 'js/ui/fx.js', 'js/ui/today.js', 'js/ui/runner.js', 'js/ui/breaks.js', 'js/readiness.js', 'js/ui/forms.js', 'js/ui/verse.js', 'js/ui/word.js', 'js/ui/data.js', 'js/ui/video-block.js', 'js/ui/media.js', 'js/ui/history.js', 'js/ui/day.js', 'js/ui/detail.js', 'js/ui/pause.js', 'js/reminder-rules.js',
  'data/original.json', 'icons/star-192.png', 'icons/star-512.png', 'icons/badge-96.png', 'icons/badge-grip.png', 'icons/badge-pumps.png', 'icons/badge-calf.png', 'icons/badge-weight.png', 'icons/icon-grip.png', 'icons/icon-pumps.png', 'icons/icon-calf.png', 'icons/icon-weight.png', 'icons/icon-creatine.png', 'icons/badge-creatine.png', 'icons/icon-nudge.png', 'icons/badge-nudge.png', 'icons/apple-touch-icon.png',
];

// A new version downloads its whole copy fresh (past the browser's own cache) and then waits. No skipWaiting here:
// it takes over only when you tap Update Ready (main.js), so the app never changes under you.
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith('telmyn-') && k !== CACHE) || k === 'engine-telmyn').map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

// App files come from this version's own copy, so the app you see is always the version that is in charge: a new
// release waits in its own copy until you tap Update Ready. (It used to fetch app files from the network first,
// which ran new code before the tap and left the update card with nothing to do.) Anything not in the copy is
// fetched and kept. Fonts: cache after the first load. Everything else (the verse service): straight to the network.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request, { ignoreSearch: true }))
      || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(FONTS).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; })));
  }
});

// Push reminders: the reminders arrive inside the push itself, encrypted for this phone (worker/src/push.js). Rings
// through Android's normal notification settings for Telmyn, and stays until dismissed.
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let list = [];
    try { list = e.data ? e.data.json() : []; } catch { /* unreadable payload */ }
    if (!Array.isArray(list) || !list.length) list = [{ kind: 'telmyn', title: 'Telmyn', body: 'A reminder is due.' }];
    for (const n of list) await show(n.kind, n.title, n.body);
    await noteArrival(list.map(n => n.kind));
  })());
});
// Keep the last push's time and kinds in the app's own store (meta push_last), so Me and the cloud copy can show
// whether reminders reach the phone with the app closed. Opens the store as it is; a store that is not there yet
// is skipped.
function noteArrival(kinds) {
  return new Promise(res => {
    try {
      const r = indexedDB.open('telmyn');
      r.onerror = () => res();
      r.onupgradeneeded = () => { r.transaction.abort(); res(); };   // no store yet: the app has never opened
      r.onsuccess = () => { const db = r.result; try { db.transaction('meta', 'readwrite').objectStore('meta').put({ key: 'push_last', value: { at: new Date().toISOString(), kinds } }).onsuccess = () => res(); } catch { res(); } db.close(); };
    } catch { res(); }
  });
}
// The one place a Telmyn notification is shaped. The page asks for its own (in-app checks) through postMessage, so
// every alert looks the same: the app icon stays on the left (Android's own), the picture on the right is a glyph for
// the kind in the app's gold on graphite (gripper, foot, rising arrow for calf raises, scale, scoop for creatine), the status-bar badge is
// the same glyph as a white silhouette, plus sound and vibration. Anything else gets the star.
const KINDS = ['nudge', 'grip', 'pumps', 'calf', 'weight', 'creatine'];
const pic = (kind, what, fallback) => (KINDS.includes(kind) ? `icons/${what}-${kind}.png` : fallback);
const show = (kind, title, body) => self.registration.showNotification(title, { body, tag: kind, icon: pic(kind, 'icon', 'icons/star-192.png'), badge: pic(kind, 'badge', 'icons/badge-96.png'),
  renotify: true, requireInteraction: true, silent: false, vibrate: [300, 150, 300, 150, 300], data: { kind } });
self.addEventListener('message', e => { if (e.data?.type === 'notify') e.waitUntil(show(e.data.kind, e.data.title, e.data.body)); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (all.length) return all[0].focus();
    return self.clients.openWindow('./#today');
  })());
});
