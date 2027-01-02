// Chạy offline: mở từ bộ nhớ đệm trước, đồng thời tải bản mới cho lần mở sau.
// Đổi VERSION khi thêm hoặc bớt file.
const VERSION = 'v22';
const FONTS = [400, 600, 700].flatMap((w) => ['latin', 'vietnamese'].map((s) => `fonts/signika-${s}-${w}-normal.woff2`));
const LOGO = ['base', 'K', 'a', 'n', 'j', 'i', 'B', 'u', 'd', 'leaf', 'kan', 'ji', 'ba', 'do'].map((k) => `img/logo/${k}.webp`);
const CAT = ['hi', 'wave', 'face', 'body', 'body2', 'bag', 'tail', 'foot'].map((k) => `img/cat/${k}.webp`).concat(['start', 'path', 'far', 'hills', 'near', 'road'].map((k) => `img/road/${k}.svg`));
const FILES = ['./', 'css/app.css', 'js/app.js', 'js/data.js', 'js/grader.js', 'js/search.js', 'js/book.js', 'js/place.js', 'js/places.js', 'js/mapdata.js', 'js/logo.js', 'js/music.js', 'js/tracks.js', 'js/talk.js', 'js/pics.js', 'js/phrases.js', 'js/text.js', 'js/pitch.js', 'js/pitchdata.js', 'js/vocab.js', 'js/grammar.js', 'js/conj.js', 'js/numbers.js', 'js/store.js', 'js/reading.js', 'js/kanji.js', 'js/srs.js',
  'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', ...LOGO, ...CAT, ...FONTS];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
