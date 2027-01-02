// Chạy offline: mở từ bộ nhớ đệm trước, đồng thời tải bản mới cho lần mở sau.
// Đổi VERSION khi thêm hoặc bớt file, và mỗi khi gói giọng đọc thay đổi (index.json phải khớp với các gói).
// Giọng đọc và tranh không tải sẵn cả 29 MB: nghe tới đâu, lưu tới đó.
const VERSION = 'v27';
const FONTS = [400, 600, 700].flatMap((w) => ['latin', 'vietnamese'].map((s) => `fonts/signika-${s}-${w}-normal.woff2`));
const LOGO = ['base', 'K', 'a', 'n', 'j', 'i', 'B', 'u', 'd', 'leaf', 'kan', 'ji', 'ba', 'do'].map((k) => `img/logo/${k}.webp`);
const CAT = ['hi', 'wave', 'face', 'body', 'bag', 'tail', 'foot'].map((k) => `img/cat/${k}.webp`).concat(['start', 'path', 'far', 'hills', 'near', 'road', 'front'].map((k) => `img/road/${k}.svg`));
const JS = ['adjdata', 'adjective', 'app', 'book', 'conj', 'course', 'culture', 'data', 'exam', 'examdata', 'examples', 'extra', 'formula', 'formulas', 'formview', 'grader', 'grammar', 'hanviet', 'kana', 'kanadata', 'kanji', 'logo', 'mapdata', 'merge', 'music', 'numbers', 'phrases', 'pics', 'pitch', 'pitchdata', 'place', 'places', 'reading', 'search', 'shadow', 'srs', 'stamps', 'store', 'talk', 'text', 'today', 'tracks', 'vocab', 'voice', 'wordpic'].map((f) => `js/${f}.js`);
const FILES = ['./', 'css/app.css', ...JS, 'data/v/index.json', 'img/logo/all.webp',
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
