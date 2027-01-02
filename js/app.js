import { KANJI } from './data.js';
import { fit, gradeStroke, scoreWriting, LEVELS } from './grader.js';
import { buildIndex, search, toRomaji, plain } from './search.js';
import { placeNumbers, numberedWidth, numberScale, PAD } from './numbers.js';
import { bookScreens } from './book.js';
import * as store from './store.js';
import { placeScreens, about } from './place.js';
import { LOGO } from './logo.js';
import { player } from './music.js';
import { trackScreens } from './tracks.js';
import { talkScreens } from './talk.js';
import { boldJa, romajiWord } from './text.js';
import { kanaHi, romajiHi, tell, LEGEND } from './pitch.js';
import { dayNumber, newCard, review, level, buildQueue } from './srs.js';

const BY = Object.fromEntries(KANJI.map((c) => [c.k, c]));
const ORDER = KANJI.map((c) => c.k);
const GROUPS = [...new Set(KANJI.map((c) => c.g))];
const KEY = 'kanji-tap-viet';
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

/* ---------- Lưu tiến độ ---------- */
const fresh = () => ({ v: 1, cards: {}, vocab: {}, gram: {}, talk: {}, fav: {}, log: {}, track: 'kanji', dir: 'jp', set: { perDay: 5, tol: 'normal', rj: true, music: true } });

// Đọc dữ liệu đã lưu hoặc dán vào; bỏ qua mọi thứ không đúng dạng.
function clean(raw) {
  const out = fresh();
  if (!raw || raw.v !== 1 || typeof raw.cards !== 'object') return null;
  const num = (x, d) => (Number.isFinite(x) ? x : d);
  const today = dayNumber();
  const card = (c) => ({ ivl: num(c?.ivl, 0), ease: num(c?.ease, 2.3), reps: num(c?.reps, 0), lapses: num(c?.lapses, 0), due: num(c?.due, today) });
  for (const k of ORDER) if (raw.cards[k]) out.cards[k] = { r: card(raw.cards[k].r), w: card(raw.cards[k].w) };
  for (const [d, l] of Object.entries(raw.log || {})) if (/^\d+$/.test(d)) out.log[d] = { n: num(l?.n, 0), r: num(l?.r, 0), v: num(l?.v, 0), p: num(l?.p, 0) };
  for (const [k, c] of Object.entries(raw.vocab || {})) if (/^w-[0-9a-f.-]+$/.test(k)) out.vocab[k] = card(c);
  for (const [k, g] of Object.entries(raw.gram || {})) if (/^[a-z-]+$/.test(k)) out.gram[k] = { best: Math.min(1, Math.max(0, num(g?.best, 0))), n: num(g?.n, 0) };
  for (const [k, g] of Object.entries(raw.talk || {})) if (/^[a-z-]+$/.test(k)) out.talk[k] = { best: Math.min(1, Math.max(0, num(g?.best, 0))), n: num(g?.n, 0) };
  for (const k of Object.keys(raw.fav || {}).slice(0, 500)) if (k.length <= 160) out.fav[k] = 1;
  if (['kanji', 'vocab', 'grammar', 'talk', 'place'].includes(raw.track)) out.track = raw.track;
  if (raw.dir === 'vi') out.dir = 'vi';
  if ([3, 5, 8, 10].includes(raw.set?.perDay)) out.set.perDay = raw.set.perDay;
  if (raw.set?.rj === false) out.set.rj = false;
  if (raw.set?.music === false) out.set.music = false;
  if (Object.hasOwn(LEVELS, raw.set?.tol ?? '')) out.set.tol = raw.set.tol;
  return out;
}
let db, canSave = true;
try { db = clean(JSON.parse(localStorage.getItem(KEY))); } catch { /* chưa có hoặc hỏng */ }
db ??= fresh();
function save() {
  document.body.classList.toggle('norj', !db.set.rj); // ẩn romaji nếu người học tắt
  try { localStorage.setItem(KEY, JSON.stringify(db)); canSave = true; } catch { canSave = false; }
}
save();
const logToday = () => (db.log[dayNumber()] ??= { n: 0, r: 0 });

/* ---------- Mảnh giao diện ---------- */
const I = {
  search: 'M11 4a7 7 0 110 14 7 7 0 010-14zM20 20l-4-4',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', book: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12',
  close: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.8z', big: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  ok: 'M5 12.5l4.5 4.5L19 7.5', fire: 'M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2.500-7 1.500 1 2 2 2 3.500C12 8 12.500 5 12 2z',
  note: 'M9 18V6l10-2v12M9 18a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0zM19 16a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0z',
  sound: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11',
};
const icon = (n) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const GUIDE = '<path class="guide" d="M54.5 -9V118M-9 54.5H118"/>';
const svg = (inner, label = '') => `<svg viewBox="0 0 109 109" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${inner}</svg>`;
const paths = (c, from = 0, to = c.d.length, anim = false) => c.d.slice(from, to)
  .map((d, i) => `<path d="${d}"${anim ? ` pathLength="1" style="--i:${i}"` : ''}/>`).join('');
const spots = new Map(); // nhớ chỗ đặt số của chữ đã tính
function numbers(c) {
  const k = numberScale(c.p.length);
  if (!spots.has(c.k)) spots.set(c.k, placeNumbers(c.p, numberedWidth(c.p.length) / 2));
  return spots.get(c.k).map((q, i) => {
    const a = c.p[i][0], far = Math.hypot(q.x - a[0], q.y - a[1]);
    // số phải đặt xa thì kẻ một đường mảnh dẫn về đầu nét
    const lead = far > 9 ? `<path class="lead-line" d="M${a[0]} ${a[1]}L${(q.x + ((a[0] - q.x) * 4.6 * k) / far).toFixed(1)} ${(q.y + ((a[1] - q.y) * 4.6 * k) / far).toFixed(1)}"/>` : '';
    return `<g class="n" style="--i:${i}">${lead}<circle cx="${a[0]}" cy="${a[1]}" r="1.25"/><text class="num" x="${q.x}" y="${(q.y + 3 * k).toFixed(1)}"${k < 1 ? ` style="font-size:${(8.4 * k).toFixed(1)}px"` : ''}>${i + 1}</text></g>`;
  }).join('');
}
// Hình có đánh số chừa lề rộng hơn và vẽ nét mảnh hơn, để số không đè lên nét.
function animated(c, nums = true) {
  const g = `${GUIDE}<g class="k draw"${nums ? ` style="--w:${numberedWidth(c.d.length)}"` : ''}>${paths(c, 0, undefined, true)}</g>${nums ? numbers(c) : ''}`;
  const pic = svg(g, `Thứ tự nét của chữ ${c.k}`);
  return `<div class="box">${nums ? pic.replace('viewBox="0 0 109 109"', `viewBox="${-PAD} ${-PAD} ${109 + 2 * PAD} ${109 + 2 * PAD}"`) : pic}</div>`;
}
const small = (c) => svg(small.strokes(c));
small.strokes = (c) => `<g class="k${c.d.length > 9 ? ' dense' : ''}">${paths(c)}</g>`;

// Giọng đọc có sẵn trong máy; không có giọng Nhật thì không hiện nút.
let voice = null;
if ('speechSynthesis' in window) {
  const find = () => { voice = speechSynthesis.getVoices().find((v) => /^ja/i.test(v.lang)) || null; };
  find();
  speechSynthesis.addEventListener?.('voiceschanged', find);
}
function speak(text) {
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP'; u.voice = voice; u.rate = 0.85;
  speechSynthesis.speak(u);
}
const sayBtn = (w) => (voice ? `<button class="icon" data-say="${esc(w[1])}" aria-label="Nghe ${esc(w[1])}">${icon('sound')}</button>` : '');

// w: từ gốc, có thì tô âm đọc cao
const rj = (r, w) => `<span class="rj">${w ? romajiHi(w, r) : esc(romajiWord(r))}</span>`;
// Âm on (gốc Hán, hay gặp trong từ ghép) và âm kun (gốc Nhật), kèm romaji.
const TAG = { on: 't-on', kun: 't-kun', riêng: 't-own' };
const kun = (c) => (c.kun ? `<span lang="ja">${c.kun}</span> <small>${toRomaji(c.kun)}</small>` : '<small>không có</small>');
const readings = (c) => `<dl class="yomi2">
    <div><dt><i class="tag t-on">on</i></dt><dd>${c.on ? `<span lang="ja">${c.on}</span> <small>${toRomaji(c.on)}</small>` : '<small>không có</small>'}</dd></div>
    <div><dt><i class="tag t-kun">kun</i></dt><dd>${kun(c)}</dd></div></dl>`;
function infoHTML(c) {
  const a = c.alike && BY[c.alike];
  return `<div class="info"><div id="anim">${animated(c)}</div><div>
      <p class="hv">${esc(c.hv)}</p><p class="mean">${esc(c.mean)}</p>
      <button class="link" id="replay" style="padding:0">Xem lại nét</button></div></div>
    ${readings(c)}
    ${c.tip ? `<p class="tip">${boldJa(c.tip)}</p>` : ''}
    <ul class="words">${c.words.map((w) => `<li${voice ? '' : ' class="plain"'}><span class="w" lang="ja">${[...w[0]].map((ch) => (ch === c.k ? `<mark>${ch}</mark>` : esc(ch))).join('')}</span>
      <span>${esc(w[2])}${w[4] ? ` <i class="tag ${TAG[w[4]]}">${w[4] === 'riêng' ? 'đọc riêng' : w[4]}</i>` : ''}<small><span lang="ja">${kanaHi(w[0], w[1])}</span> ${rj(w[1], w[0])}${w[3] ? `, Hán Việt: ${esc(w[3])}` : ''}</small></span>${sayBtn(w)}</li>`).join('')}</ul>${LEGEND}
    ${a ? `<div class="vs"><div class="box">${small(a)}</div><p>Dễ nhầm với <b>${a.hv}</b> (${a.mean}).</p></div>` : ''}`;
}
function bindInfo(c) {
  document.getElementById('replay').onclick = () => { document.getElementById('anim').innerHTML = animated(c); };
}
const TABS = [['home', 'Hôm nay', 'home'], ['table', 'Tra cứu', 'search'], ['book', 'Sổ từ', 'book']];
// Thanh bốn mục có ở mọi màn hình. tab: tên mục khi mở trang gốc của mục đó;
// không truyền thì là màn hình con (xem chữ, viết, học...) và vẫn thuộc mục đang mở.
let cur = 'home', root = true, turn = 0;
const Y = {}; // chỗ đang cuộn tới của từng trang gốc, để quay lại đúng chỗ cũ
function show(html, tab) {
  if (root && app.firstElementChild) Y[cur] = scrollY;
  if (tab) cur = tab;
  root = !!tab;
  turn++;
  app.innerHTML = `${html}<nav class="tabs" aria-label="Các mục">${TABS.map(([id, t, i]) => `<button data-tab="${id}"${id === cur ? ' aria-current="page"' : ''}>${icon(i)}<span>${t}</span></button>`).join('')}</nav>`;
  document.body.classList.toggle('sub', !root);
  document.body.classList.toggle('starting', tab === 'start');
  if (tab === 'start') tune.play(); else tune.stop(); // vào học thì tắt nhạc để nghe rõ giọng đọc
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(app.querySelector('.cover, section.start') || document.body).backgroundColor;
  scrollTo(0, 0);
}
// Màu của màn hình đi theo tuyến đang học: kanji, vocab hoặc grammar.
const line = (t) => { document.body.dataset.line = t; };
// Việc chạy ngầm (tải nét viết, lưu từ) xem lại số này để không chen ngang khi người dùng đã sang chỗ khác.
const stamp = () => turn;
function openTab(t) {
  if (t === cur && root) { Y[t] = 0; return scrollTo(0, 0); }
  ({ home, table, book: P.book })[t]();
}
// Chạm đúp: cú chạm thứ hai không được ăn vào nút vừa hiện ra ở cùng chỗ (Lật thẻ → Nhớ).
let tap = { t: 0, b: null };
addEventListener('click', (e) => {
  const b = e.pointerType === 'touch' && e.target.closest('button');
  if (!b) return;
  if (b !== tap.b && e.timeStamp - tap.t < 300) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  tap = { t: e.timeStamp, b };
}, true);
const on = (id, fn) => { document.getElementById(id).onclick = fn; };
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-say]');
  if (b) speak(b.dataset.say);
  const k = e.target.closest('[data-keep]');
  if (k) {
    const [w, r, vi] = JSON.parse(k.dataset.keep), had = store.saved({ w, r });
    k.setAttribute('aria-pressed', !had);
    (had ? store.remove({ w, r }) : store.save([{ w, r, vi }])).catch(() => k.setAttribute('aria-pressed', !!had));
  }
  const t = e.target.closest('[data-tab]')?.dataset.tab;
  if (t) openTab(t);
});

/* ---------- Trang chính ---------- */
const NAMES = ['chưa học', 'mới học', 'đang nhớ', 'nhớ chắc'];

const TRACKS = [['kanji', 'Kanji'], ['vocab', 'Từ mới'], ['grammar', 'Ngữ pháp'], ['talk', 'Câu nói'], ['place', 'Tỉnh']];
// Phần đầu trang chính: chọn đang học phần nào. Phần thân nối tiếp ngay sau.
const head3 = (t) => { const n = streak(); line(t); return `<section class="cover"><div class="wrap"><div class="row top"><button class="icon buddy" id="start" aria-label="Về trang mở đầu"><img src="img/cat/face.webp" alt="" width="42" height="42"></button><h1>Hôm nay</h1>${n ? `<span class="streak">${icon('fire')}${n} ngày<span class="more">liền</span></span>` : ''}<button class="icon" id="set" aria-label="Cài đặt">${icon('gear')}</button></div>
    <div class="seg tracks" role="group" aria-label="Phần học">${TRACKS.map(([id, n]) => `<button data-track="${id}" aria-pressed="${id === t}">${n}</button>`).join('')}</div>`; };
// Số ngày học liên tục; hôm nay chưa học thì vẫn giữ chuỗi tính đến hôm qua.
function streak() {
  const did = (d) => { const l = db.log[d]; return !!l && l.n + l.r > 0; };
  let d = dayNumber(), n = 0;
  if (!did(d)) d--;
  while (did(d)) { n++; d--; }
  return n;
}
// Số ga: chữ cái của tuyến và số thứ tự; p là phần trăm đã học, tô quanh vòng.
const ring = (code, no, p) => `<span class="ring" style="--p:${p}%" aria-hidden="true">${no ? `<i>${code}</i><b>${String(no).padStart(2, '0')}</b>` : icon('book')}</span>`;
// Biển tên ga: bài đang đến ở giữa, dải màu dưới ghi bài trước và bài sau.
const sign = ({ mark, zone, count, body, prev, next }) => `<div class="sign"><div class="sign-top">${mark}<div><b>${zone}</b><small>${count}</small></div></div>
    <div class="sign-name">${body}</div><div class="band">${prev ? `<button id="sg-prev" aria-label="Mở bài trước">${icon('back')}<span>${prev}</span></button>` : '<b></b>'}<i></i>${next ? `<button id="sg-next" aria-label="Mở bài sau"><span>${next}</span>${icon('back')}</button>` : '<b></b>'}</div></div>`;
// Chạm vào biển cũng mở bài như nút chính; dải dưới mở bài trước, bài sau.
function bindSign(prev, next) {
  const s = app.querySelector('.sign'), a = s.querySelector('#sg-prev'), b = s.querySelector('#sg-next');
  if (a) a.onclick = prev;
  if (b) b.onclick = next;
  s.onclick = (e) => { if (!e.target.closest('.band')) app.querySelector('#resume, #go, #more')?.click(); };
}
function home() {
  ({ kanji: kanjiHome, vocab: W.vocabHome, grammar: W.grammarHome, talk: C.talkHome, place: M.placeHome })[db.track]();
  on('set', settings);
  on('start', start);
  app.querySelectorAll('[data-track]').forEach((b) => { b.onclick = () => { if (b.dataset.track === db.track) return; db.track = b.dataset.track; save(); Y.home = 0; root = false; home(); }; });
  scrollTo(0, Y.home || 0);
}
// Trang mở đầu: logo và năm lối vào thẳng từng phần.
const DOORS = [['kanji', '字', 'Viết kanji'], ['vocab', '語', 'Từ mới'], ['grammar', '文', 'Ngữ pháp'], ['talk', '話', 'Câu nói'], ['place', '県', 'Tỉnh và vùng']];
const LETTERS = ['K', 'a', 'n', 'j', 'i', 'B', 'u', 'd', 'leaf', 'kan', 'ji', 'ba', 'do'];
const LAYERS = ['base', ...LETTERS];
// Ngón tay lướt tới chữ nào thì chữ đó rung, từng chữ một.
function wobble(logo, wait = 0) {
  const el = Object.fromEntries([...logo.querySelectorAll('[data-l]')].map((x) => [x.dataset.l, x]));
  const shake = (k, wait = 0) => { const x = el[k]; x.getAnimations().forEach((a) => a.cancel()); x.style.setProperty('--d', wait + 'ms'); x.classList.remove('jig'); void x.offsetWidth; x.classList.add('jig'); };
  const hit = (e) => { // ô chứa ngón tay; chữ nằm sát nhau thì lấy chữ có tâm gần hơn
    const r = logo.getBoundingClientRect(), x = 100 * (e.clientX - r.left) / r.width, y = 100 * (e.clientY - r.top) / r.height;
    return LETTERS.filter((k) => { const [l, t, w, h] = LOGO[k]; return x >= l && x <= l + w && y >= t && y <= t + h; })
      .sort((a, b) => far(a, x, y) - far(b, x, y))[0];
  };
  const far = (k, x, y) => { const [l, t, w, h] = LOGO[k]; return Math.hypot((x - l - w / 2) / w, (y - t - h / 2) / h); };
  let last = null;
  const move = (e) => { const k = hit(e); if (k && k !== last) shake(k); last = k; };
  logo.onpointerdown = (e) => { last = null; move(e); if (e.pointerType !== 'mouse') logo.releasePointerCapture?.(e.pointerId); };
  logo.onpointermove = move;
  logo.onpointerleave = logo.onpointercancel = () => { last = null; };
  const ripple = (from) => LETTERS.forEach((k, i) => shake(k, from + i * 55)); // gợn một lượt từ trái sang phải
  logo.onclick = (e) => { if (!e.detail) ripple(0); }; // bấm bằng bàn phím
  if (wait) setTimeout(() => ripple(0), wait); // màn hình chào: đợi các chữ hiện ra hết
  else booted.then(() => { if (logo.isConnected) ripple(150); });
}
const logoHTML = (id) => `<button class="logo" id="${id}" aria-label="KanjiBud, 漢字バド">${LAYERS.map((k, i) => { const [l, t, w, h] = LOGO[k]; return `<img${LETTERS.includes(k) ? ` data-l="${k}"` : ''} src="img/logo/${k}.webp" alt="" draggable="false" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;--p:${i * 45}ms">`; }).join('')}</button>`;

/* ---------- Nhạc nền ---------- */
const tune = player(() => db.set.music);
const tuneBtn = () => `<button class="tune" aria-label="Nhạc nền" aria-pressed="${db.set.music}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I.note}"/><path class="off" d="M4 4l16 16"/></svg></button>`;
// Nhạc tự phát ngay khi mở app nếu trình duyệt cho phép. Nếu chưa cho, lần chạm đầu tiên ở bất cứ đâu sẽ bật nhạc.
const unhint = () => document.querySelector('.hint')?.remove();
const wake = (e) => { if (!tune.blocked || e.target.closest?.('.tune')) return; tune.play(); unhint(); };
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) document.addEventListener(type, wake, true);
document.addEventListener('click', (e) => {
  const b = e.target.closest('.tune');
  if (!b) return;
  unhint();
  db.set.music = !tune.playing; save();
  if (db.set.music) tune.play(); else tune.stop(0.3);
  document.querySelectorAll('.tune').forEach((x) => x.setAttribute('aria-pressed', db.set.music));
}, true);

// Màn hình chào: mèo đi bộ đến khi người học bấm Bắt đầu.
const BOOT = document.getElementById('boot'), WALKER = BOOT?.querySelector('svg').outerHTML || ''; // dùng lại mèo đi bộ ở chỗ khác
const booted = new Promise((done) => {
  if (!BOOT) return done();
  const leg = Math.max(5, (innerWidth - 140) / 26);
  BOOT.style.setProperty('--leg', leg + 's'); BOOT.style.setProperty('--k', leg);
  BOOT.querySelector('p').remove();
  BOOT.insertAdjacentHTML('beforeend', `${logoHTML('hello')}${tuneBtn()}<button class="puff go" id="enter">Bắt đầu</button>`);
  wobble(document.getElementById('hello'), 1100);
  app.inert = true;
  setTimeout(() => { if (tune.blocked && BOOT.isConnected && !BOOT.classList.contains('bye')) BOOT.insertAdjacentHTML('beforeend', '<span class="hint">Chạm màn hình để bật nhạc</span>'); }, 1500);
  document.getElementById('enter').onclick = () => { app.inert = false; BOOT.classList.add('bye'); setTimeout(() => BOOT.remove(), 650); done(); };
});
function start() {
  line('kanji');
  show(`<section class="start"><h1 class="sr">KanjiBud</h1>
    ${tuneBtn()}${logoHTML('bud')}
    <div class="stage"><button class="cat" id="cat" aria-label="Chào mèo lữ hành"><img src="img/cat/hi.webp" alt="" draggable="false"><img class="wave" src="img/cat/wave.webp" alt="" draggable="false"></button></div>
    <div class="doors">${DOORS.map(([k, g, n]) => `<button class="puff" data-go="${k}"><b lang="ja" aria-hidden="true">${g}</b><span>${n}</span></button>`).join('')}</div></section>`, 'start');
  app.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => {
    const k = b.dataset.go;
    if (k !== db.track) { db.track = k; save(); }
    Y.home = 0;
    home();
  }; });
  wobble(document.getElementById('bud'));
  const cat = document.getElementById('cat');
  cat.onclick = () => { cat.classList.remove('hi'); void cat.offsetWidth; cat.classList.add('hi'); speak('こんにちは'); clearTimeout(cat.t); cat.t = setTimeout(() => cat.classList.remove('hi'), 1700); };
}
function kanjiHome() {
  const today = dayNumber();
  const left = Math.max(0, db.set.perDay - (db.log[today]?.n || 0));
  const q = buildQueue(ORDER, db.cards, today, left);
  const n = (t) => q.filter((s) => s.t === t).length;
  const learned = Object.keys(db.cards).length;
  const moreNew = ORDER.length - learned;
  if (L && (L.day !== today || !L.q.length)) L = null;
  const hero = BY[(L?.q[0] || q[0])?.k] || BY[ORDER[today % ORDER.length]];
  const parts = [n('read') && `${n('read')} chữ cần đọc`, n('write') && `${n('write')} chữ cần viết`, n('new') && `${n('new')} chữ mới`].filter(Boolean);
  const mins = Math.max(1, Math.round((n('read') * 8 + n('write') * 25 + n('new') * 80) / 60));
  const at = ORDER.indexOf(hero.k), near = (i) => (KANJI[i] ? `<span lang="ja">${KANJI[i].k}</span> ${KANJI[i].hv}` : '');
  const stops = GROUPS.map((g) => { const ks = KANJI.filter((c) => c.g === g); return { g, ks, n: ks.filter((c) => db.cards[c.k]).length }; });
  const now = stops.findIndex((s) => s.n < s.ks.length), here = stops.findIndex((s) => s.g === hero.g), pc = (s) => Math.round((100 * s.n) / s.ks.length);
  show(`${head3('kanji')}
    <div class="todo"><h2>${L ? 'Đang học dở' : q.length ? 'Bài hôm nay' : 'Hôm nay xong rồi'}</h2>
      <p>${L ? `Đã xong ${L.done}/${L.total} lượt. Học tiếp từ chỗ vừa dừng.` : q.length ? `${parts.join(', ')}. Khoảng ${mins}\u00a0phút.` : moreNew ? 'Bạn có thể nghỉ, hoặc học trước vài chữ.' : 'Đã học hết bộ chữ này. Mai quay lại ôn nhé.'}</p>
    </div>${sign({ mark: ring('K', here + 1, pc(stops[here])), zone: hero.g, count: `${stops[here].n}/${stops[here].ks.length} chữ đã học`, prev: near(at - 1), next: near(at + 1),
      body: `${animated(hero, false)}<p class="vi">${esc(hero.hv)}: ${esc(hero.mean)}</p>` })}
    ${L ? '<button class="main" id="resume">Học tiếp</button>' : q.length ? '<button class="main" id="go">Học hôm nay</button>'
      : moreNew ? `<button class="main" id="more">Học thêm ${Math.min(5, moreNew)} chữ mới</button>` : ''}
  </div></section>
  <section class="home wrap"><div class="row"><h2>Lộ trình kanji N5</h2><span class="soft">${learned}/${ORDER.length} chữ</span></div>
    <div class="key"><span>${NAMES[0]}</span>${NAMES.map((t, i) => `<i class="l${i}"></i>`).join('')}<span>${NAMES[3]}</span></div>
    <ol class="route">${stops.map((s, i) => `<li class="stop${s.n === s.ks.length ? ' full' : ''}${i === now ? ' now' : ''}"><div class="stophead">${ring('K', i + 1, pc(s))}<b>${s.g}</b><span class="soft">${s.n}/${s.ks.length}</span></div>
    <div class="tiles">${s.ks.map((c) => { const l = level(db.cards[c.k]); return `<button class="tile l${l}" data-k="${c.k}" aria-label="${c.k}, ${c.hv}, ${NAMES[l]}">${small(c)}</button>`; }).join('')}</div></li>`).join('')}</ol>
    ${canSave ? '' : '<p class="tip" style="margin-top:16px">Trình duyệt này không cho lưu dữ liệu, nên tiến độ sẽ mất khi đóng trang.</p>'}
  </section>`, 'home');
  bindSign(() => detail(KANJI[at - 1], home, KANJI), () => detail(KANJI[at + 1], home, KANJI));
  if (L) on('resume', step);
  else if (q.length) on('go', () => startLesson(q));
  else if (moreNew) on('more', () => startLesson(buildQueue(ORDER, db.cards, today, 5)));
  app.querySelectorAll('.tile').forEach((b) => { b.onclick = () => detail(BY[b.dataset.k], home, KANJI); });
}

/* ---------- Ô viết ---------- */
// mode: 'trace' tô theo nét mờ, 'start' chỉ có điểm đầu nét, 'blank' ô trống
function writer(el, c, mode, { onEnd, say }) {
  const total = c.p.length;
  let i = 0, misses = 0, hints = 0, run = 0, hinted = false, live = null, pid = null, drawn = [];
  el.innerHTML = svg(`${GUIDE}<g class="k ghost" id="w-ghost"></g><g class="k hint" id="w-hint"></g><g class="k" id="w-ink"></g><g class="k model" id="w-model"></g><g id="w-dot"></g>`, 'Ô viết chữ');
  const s = el.firstElementChild;
  const g = (n) => s.querySelector('#w-' + n);
  const line = (p, cls = '') => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    if (cls) e.setAttribute('class', cls);
    e.setAttribute('points', p.map((q) => q.map((v) => v.toFixed(1)).join()).join(' '));
    return g('ink').appendChild(e);
  };
  // Gợi ý đi theo chữ người học đang viết (to, nhỏ, lệch), không bắt quay về vị trí mẫu.
  function aids() {
    const more = i < total, [k, x, y] = mode === 'trace' ? [1, 0, 0] : fit(c.p, drawn);
    g('ghost').innerHTML = mode === 'trace' ? paths(c, i) : '';
    g('hint').innerHTML = more && hinted ? `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})">${paths(c, i, i + 1)}</g>` : '';
    const dot = more && (mode !== 'blank' || hinted);
    g('dot').innerHTML = dot ? `<circle class="start" cx="${(c.p[i][0][0] * k + x).toFixed(1)}" cy="${(c.p[i][0][1] * k + y).toFixed(1)}" r="3"/>` : '';
  }
  const at = (e) => {
    const b = s.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * 109, ((e.clientY - b.top) / b.height) * 109];
  };
  el.onpointerdown = (e) => {
    if (pid !== null || i >= total || e.button > 0) return;
    e.preventDefault();
    pid = e.pointerId;
    try { el.setPointerCapture(pid); } catch { /* máy không hỗ trợ */ }
    live = { p: [at(e)] };
    live.e = line(live.p);
  };
  el.onpointermove = (e) => {
    if (e.pointerId !== pid || !live) return;
    const q = at(e), l = live.p[live.p.length - 1];
    if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 0.6) return;
    live.p.push(q);
    live.e.setAttribute('points', live.p.map((v) => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' '));
  };
  el.onpointercancel = (e) => {
    if (e.pointerId !== pid) return;
    live?.e.remove(); live = null; pid = null;
  };
  el.onpointerup = (e) => {
    if (e.pointerId !== pid || !live) return;
    const { p, e: node } = live;
    live = null; pid = null;
    const res = gradeStroke(p, c.p, i, LEVELS[db.set.tol], drawn, c.k);
    if (res.ok) {
      drawn.push(p); i++; run = 0; hinted = false; aids();
      if (i === total) return end();
      return say(`Nét ${i}/${total} đúng.`);
    }
    node.setAttribute('class', 'bad');
    setTimeout(() => node.remove(), 700);
    if (res.why === 'tap') return say(res.msg);
    misses++; run++;
    if (run >= 2 && !hinted) hint(res.msg);
    else say(res.msg, true);
  };
  function hint(msg = '') {
    if (i >= total) return;
    if (!hinted) { hinted = true; if (mode === 'blank') hints++; }
    aids();
    say(`${msg} Viết theo nét mờ màu xanh.`.trim(), !!msg);
  }
  function end() {
    const q = scoreWriting({ strokes: total, misses, hints });
    if (mode === 'blank') g('model').innerHTML = paths(c);
    const side = document.querySelector('.ask .word');
    if (side) side.outerHTML = readings(c); // viết xong thì nhắc lại âm on, kun
    onEnd({ q, misses, hints });
  }
  aids();
  return { hint, get done() { return i >= total; } };
}
// Hoa điểm mười: vòng xoáy bút đỏ với cánh hoa quanh mép.
const HANAMARU = (() => {
  const cx = 20, cy = 20, pt = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  let d = `M${pt(1, 0)}`;
  for (let a = 0.3; a <= Math.PI * 4; a += 0.3) d += `L${pt(1 + a * 0.68, a)}`;
  let f = `M${pt(11, 0)}`;
  for (let i = 1; i <= 8; i++) f += `A5 5 0 0 1 ${pt(11, (i * Math.PI) / 4)}`;
  return `<path pathLength="1" d="${d}"/><path pathLength="1" style="animation-delay:.6s" d="${f}"/>`;
})();

const FLOWER = `<svg class="maru flower" viewBox="2 2 36 36" aria-hidden="true">${HANAMARU}</svg>`;
const CHEER = `<span class="cheer"><img src="img/cat/wave.webp" alt="" width="610" height="705">${FLOWER}</span>`; // học xong cả bài

/* ---------- Buổi học ---------- */
let L = null;

function startLesson(queue) {
  L = { day: dayNumber(), q: queue, done: 0, total: queue.length, good: 0, tries: 0, learned: [] };
  step();
}
const head = () => `<div class="row top"><button class="icon" id="quit" aria-label="Dừng buổi học">${icon('close')}</button>
  <div class="bar" role="progressbar" aria-label="Tiến độ buổi học" aria-valuenow="${L.done}" aria-valuemax="${L.total}"><i style="width:${(100 * L.done) / L.total}%"></i></div><span style="width:12px"></span></div>`;
function step() {
  line('kanji');
  const s = L.q[0];
  if (!s) return finish();
  const c = BY[s.k];
  if (s.t === 'read') askRead(c);
  else if (s.t === 'write') askWrite(c);
  else learn(c, s.stage || 0);
}
// Ghi nhận ngay khi làm xong, không đợi bấm Tiếp tục: rời đi lúc nào cũng không mất.
function advance(...more) {
  L.q.shift();
  L.done++;
  for (const m of more) if (m) { L.q.push(m); L.total++; }
}
function grade(c, t, q) {
  const e = db.cards[c.k];
  e[t] = review(e[t], q, dayNumber());
  logToday().r++;
  L.tries++;
  if (q > 0) L.good++;
  save();
}

function askRead(c) {
  const w = c.words[db.cards[c.k].r.reps % c.words.length];
  const big = [...w[0]].map((ch) => (ch === c.k ? `<em>${ch}</em>` : ch)).join('');
  show(`<div class="lesson wrap">${head()}
    <div class="read"><p class="soft">Đọc thế nào, nghĩa là gì?</p>
      <p class="big${w[0].length > 4 ? ' w5' : w[0].length > 2 ? ' w3' : ''}" lang="ja">${big}</p><div class="ans" id="ans"></div></div>
    <div class="foot row" id="foot"><button class="main" id="open">Xem đáp án</button></div></div>`);
  on('quit', home);
  on('open', () => {
    document.getElementById('ans').innerHTML = `<p class="yomi" lang="ja">${kanaHi(w[0], w[1])}</p><p>${rj(w[1], w[0])}</p><p class="tone">${tell(w[0], w[1])}</p><p class="mean">${w[2]}</p>
      <p class="soft">${c.k === w[0] ? '' : `<span lang="ja">${c.k}</span> là `}${c.hv}: ${c.mean}</p>${readings(c)}`;
    document.getElementById('foot').innerHTML = '<button id="no">Chưa nhớ</button><button class="main" id="yes">Nhớ</button>';
    speak(w[1]);
    on('no', () => { grade(c, 'r', 0); advance({ t: 'read', k: c.k }); step(); });
    on('yes', () => { grade(c, 'r', 2); advance(); step(); });
  });
}

// Câu hỏi khi viết: âm Hán Việt, nghĩa, và một từ bị che mất chữ cần viết.
function prompt(c, turn) {
  const w = c.words[turn % c.words.length];
  const hide = [...w[0]].map((ch) => (ch === c.k ? '<span class="blank"></span>' : esc(ch))).join('');
  return `<div class="ask"><div><p class="hv">${esc(c.hv)}</p><p>${esc(c.mean)}</p></div>
    <p class="word" lang="ja" aria-label="Từ bị che chữ, đọc là ${esc(w[1])}">${hide}<small>${esc(w[1])}</small></p></div>`;
}
const VERDICT = ['Chưa nhớ chữ này, lát nữa viết lại nhé.', 'Viết được, nhưng cần ôn sớm.', 'Viết đúng.', 'Hoàn hảo, không sai nét nào.'];

// Kết quả: bảng dưới đổi màu, kèm dấu đúng hoặc sai để không chỉ dựa vào màu.
function verdict(ok, msg, mark = `<svg class="badge" viewBox="0 0 24 24" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[ok ? 'ok' : 'close']}"/></svg>`) {
  sayer()(msg);
  document.getElementById('say').insertAdjacentHTML('afterbegin', mark);
  document.getElementById('sheet').classList.add(ok ? 'ok' : 'no');
}
const praise = (q) => verdict(q > 0, VERDICT[q], q === 3 ? FLOWER : undefined);
function sayer() {
  const el = document.getElementById('say');
  return (m, err = false) => { el.textContent = m; el.classList.toggle('err', err); };
}
// Màn hình viết dùng chung cho bài ôn, bài mới và luyện tự do.
function writeScreen({ top, c, mode, turn, first, foot, done, free }) {
  show(`<div class="lesson wrap${free ? ' free' : ''}">${top}${prompt(c, turn)}
    <div class="box pad" id="pad"></div><div class="sheet" id="sheet"><p class="say" id="say" aria-live="polite">${first}</p>
    <div class="foot row" id="foot">${foot}</div></div></div>`);
  const w = writer(document.getElementById('pad'), c, mode, { say: sayer(), onEnd: done });
  const h = document.getElementById('hint');
  if (h) h.onclick = () => w.hint();
  return w;
}

function askWrite(c) {
  writeScreen({
    top: head(), c, mode: 'blank', turn: db.cards[c.k].w.reps, first: `Viết chữ này, ${c.p.length} nét.`,
    foot: '<button id="hint">Gợi ý nét tiếp</button>',
    done: ({ q }) => {
      grade(c, 'w', q);
      praise(q);
      document.getElementById('foot').innerHTML = '<button class="main" id="next">Tiếp tục</button>';
      advance(q === 0 && { t: 'write', k: c.k });
      on('next', step);
    },
  });
  on('quit', home);
}

const STAGES = ['Xem', 'Tô', 'Viết', 'Nhớ'];
function learn(c, stage) {
  L.q[0].stage = stage; // rời đi giữa chừng thì học tiếp từ bước này
  const top = head() + `<p class="steps" aria-label="Bước ${stage + 1} trên 4">${STAGES.map((t, i) => `<span${i <= stage ? ' class="on"' : ''}>${i === stage ? `<b>${t}</b>` : t}</span>`).join('')}</p>`;
  if (stage === 0) {
    show(`<div class="lesson wrap">${top}${infoHTML(c)}<div class="foot row"><button class="main" id="next">Tập viết</button></div></div>`);
    bindInfo(c);
    on('next', () => learn(c, 1));
  } else {
    const mode = ['', 'trace', 'start', 'blank'][stage];
    writeScreen({
      top, c, mode, turn: 0,
      first: ['', 'Tô theo nét mờ, bắt đầu từ chấm xanh.', 'Giờ chỉ còn chấm xanh ở đầu nét.', 'Tự viết lại từ trí nhớ.'][stage],
      foot: stage === 3 ? '<button id="hint">Gợi ý nét tiếp</button>' : '<button id="redo">Xem lại chữ</button>',
      done: ({ q }) => {
        if (stage < 3) {
          verdict(true, 'Tốt rồi.');
          document.getElementById('foot').innerHTML = `<button id="same">Viết lại</button><button class="main" id="next">${stage === 1 ? 'Bỏ nét mờ' : 'Tự viết'}</button>`;
          on('same', () => learn(c, stage));
          on('next', () => learn(c, stage + 1));
          return;
        }
        if (!db.cards[c.k]) {
          const t = dayNumber();
          db.cards[c.k] = { r: newCard(t), w: newCard(t) };
          logToday().n++;
          L.learned.push(c.k);
        }
        grade(c, 'w', q);
        praise(q);
        document.getElementById('foot').innerHTML = '<button class="main" id="next">Tiếp tục</button>';
        // Cuối buổi hỏi lại mặt chữ; viết chưa được thì viết lại luôn.
        advance({ t: 'read', k: c.k }, q === 0 && { t: 'write', k: c.k });
        on('next', step);
      },
    });
    if (stage < 3) on('redo', () => learn(c, 0));
  }
  on('quit', home);
}

function finish() {
  show(`<div class="lesson wrap"><div class="done">
    ${CHEER}
    <h1>Xong bài hôm nay</h1>
    ${L.learned.length ? `<p class="chars" lang="ja">${L.learned.join(' ')}</p>` : ''}
    <div class="stats"><div><b>${L.learned.length}</b><span>chữ mới</span></div><div><b>${L.good}/${L.tries}</b><span>lượt nhớ</span></div><div><b>${streak()}</b><span>ngày liền</span></div></div></div>
    <div class="foot row"><button class="main" id="home">Về trang chính</button></div></div>`);
  L = null;
  Y.home = 0;
  on('home', home);
}

/* ---------- Xem một chữ, luyện tự do ---------- */
const topBar = (title) => `<div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><h2>${title}</h2></div>`;
const inDays = (due) => { const d = due - dayNumber(); return d <= 0 ? 'hôm nay' : d === 1 ? 'ngày mai' : `sau ${d} ngày`; };

/**
 * Một khung chung để xem và luyện chữ. Đổi chế độ hoặc sang chữ khác lúc nào cũng được.
 * x = { list: các chữ, i: chữ đang mở, mode: 'view' | 'trace' | 'blank', back: nơi quay về,
 *       set: true khi đang tập một nhóm chữ đã chọn }
 * Luyện ở đây không làm thay đổi lịch ôn.
 */
const MODES = [['view', 'Xem'], ['trace', 'Tô theo'], ['blank', 'Tự viết']];
function study(x) {
  const { list, i, mode, back, set, turn: t = 0 } = x;
  line('kanji'); // màn hình viết luôn dùng màu của tuyến Kanji
  if (i >= list.length) return setDone(x);
  const go = (to) => study({ ...x, turn: 0, ...to });
  const c = list[i], many = list.length > 1, last = i === list.length - 1;
  const top = `<div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button>
      <h2>${set ? 'Chữ đã chọn' : ''}</h2>${many ? `<button class="icon" id="prev" aria-label="Chữ trước"${i ? '' : ' disabled'}>${icon('back')}</button>
      <span class="pos">${i + 1}/${list.length}</span><button class="icon flip" id="fwd" aria-label="Chữ sau"${last ? ' disabled' : ''}>${icon('back')}</button>` : ''}</div>
    <div class="seg" role="group" aria-label="Chế độ">${MODES.map(([m, name]) => `<button data-mode="${m}" aria-pressed="${m === mode}">${name}</button>`).join('')}</div>`;
  if (mode === 'view') {
    const f = c.full || c, e = db.cards[c.k];
    const note = !BY[c.k] ? 'Chữ ngoài N5.' : e ? `Ôn đọc ${inDays(e.r.due)}, ôn viết ${inDays(e.w.due)}.` : 'Chưa học chữ này.';
    show(`<div class="lesson wrap free">${top}${infoHTML(f)}<p class="soft note">${note}</p>
      <div class="foot row"><button class="main" id="next">Tô theo</button></div></div>`);
    bindInfo(f);
    on('next', () => go({ mode: 'trace' }));
  } else {
    writeScreen({
      top, c, mode, turn: t, free: true,
      first: mode === 'trace' ? 'Tô theo nét mờ, bắt đầu từ chấm xanh.' : `Viết chữ này, ${c.p.length} nét.`,
      foot: '<button id="hint">Gợi ý nét tiếp</button>',
      done: ({ q }) => {
        if (mode === 'blank' && q) praise(q);
        else verdict(mode === 'trace', mode === 'trace' ? 'Tốt rồi.' : 'Chưa nhớ, thử viết lại nhé.');
        // Việc hay làm tiếp nhất: tô xong thì tự viết, viết xong thì sang chữ sau.
        const [name, to] = mode === 'trace' && !set ? ['Tự viết', () => go({ mode: 'blank' })]
          : !last ? ['Chữ sau', () => go({ i: i + 1 })]
            : set ? ['Xong', () => go({ i: i + 1 })] : ['Xong', back];
        document.getElementById('foot').innerHTML = `<button id="same">Viết lại</button><button class="main" id="next">${name}</button>`;
        on('same', () => study({ ...x, turn: t + 1 }));
        on('next', to);
      },
    });
  }
  on('back', back);
  if (many) { on('prev', () => go({ i: i - 1 })); on('fwd', () => go({ i: i + 1 })); }
  app.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => { if (b.dataset.mode !== mode) go({ mode: b.dataset.mode }); }; });
}
function setDone({ list, mode, back }) {
  show(`<div class="lesson wrap"><div class="done">${CHEER}<h1>Đã tập ${list.length} chữ</h1><p class="chars" lang="ja">${list.map((c) => c.k).join(' ')}</p></div>
    <div class="foot row"><button id="again">${mode === 'trace' ? 'Giờ tự viết' : 'Tập lại'}</button><button class="main" id="out">Xong</button></div></div>`);
  on('again', () => study({ list, i: 0, mode: 'blank', back, set: true, turn: 1 }));
  on('out', back);
}
/** Xem một chữ; list là dãy chữ để chuyển trước, sau. */
const detail = (c, back = home, list = [c]) => study({ list, i: Math.max(0, list.findIndex((y) => y.k === c.k)), mode: 'view', back });
/** Tập lần lượt một nhóm chữ. */
const drill = (list, mode, back) => study({ list, i: 0, mode, back, set: true });

/* ---------- Bảng chữ: tìm, xem âm on kun, chọn chữ để tập ---------- */
const INDEX = buildIndex(KANJI);
const T = { q: '', kind: 'kanji', pick: new Set() }; // giữ lại khi vào xem chữ rồi quay ra

function table() {
  show(`<div class="table"><div class="sticky"><div class="wrap"><div class="row top solo"><h1>Tra cứu</h1><div class="seg kind" role="group" aria-label="Tìm trong"><button data-kind="kanji">Kanji</button><button data-kind="word">Từ</button><button data-kind="talk">Câu</button></div></div>
      <div class="searchbox">${icon('search')}<input id="q" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="gaku, がく, học, 学" aria-label="Tìm chữ bằng romaji, kana, Hán Việt hoặc nghĩa">
        <button class="icon" id="clear" aria-label="Xóa ô tìm">${icon('close')}</button></div>
      <div class="row count"><span id="n" aria-live="polite"></span><button class="link" id="all"></button></div></div></div>
    <ul class="list wrap" id="list"></ul>
    <div class="pickbar" id="bar"><div class="wrap"><div class="row"><b id="picked"></b><button class="link" id="none">Bỏ chọn</button></div>
      <div class="row"><button id="t-trace">Tô theo</button><button class="main" id="t-blank">Tự viết</button></div></div></div></div>`, 'table');
  const $ = (id) => document.getElementById(id);
  const input = $('q');
  let found = [];
  function picks() {
    const n = T.pick.size, word = T.kind !== 'kanji';
    $('bar').hidden = n === 0 || word;
    $('picked').textContent = `Đã chọn ${n} chữ`;
    const allIn = found.length > 0 && found.every((c) => T.pick.has(c.k));
    $('all').hidden = found.length === 0 || allIn || word;
    $('all').textContent = `Chọn cả ${found.length} chữ`;
    $('list').querySelectorAll('input').forEach((x) => { x.checked = T.pick.has(x.value); });
  }
  function draw() {
    const word = T.kind === 'word', talk = T.kind === 'talk';
    line({ word: 'vocab', talk: 'talk', kanji: 'kanji' }[T.kind]);
    found = talk ? C.findPhrases(T.q) : word ? W.findWords(T.q) : search(INDEX, T.q);
    input.placeholder = talk ? 'thẻ, ポイント, fukuro' : 'gaku, がく, học, 学';
    $('clear').hidden = !T.q;
    app.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === T.kind));
    $('list').classList.toggle('words', word);
    $('n').textContent = T.q.trim() ? `${found.length} kết quả` : `${found.length} ${talk ? 'câu, gõ để tìm' : word ? 'từ' : 'chữ'}`;
    if (talk) { $('list').innerHTML = found.slice(0, 60).map(C.phraseRow).join('') || '<li class="empty">Không thấy câu nào. Thử một từ ngắn hơn, như "túi", "trả tiền" hoặc "fukuro".</li>'; return picks(); }
    if (word) { $('list').innerHTML = found.map(W.wordRow).join('') || '<li class="empty">Không thấy từ nào. Thử gõ cách đọc (taberu, たべる) hoặc nghĩa (ăn).</li>'; return picks(); }
    $('list').innerHTML = found.map((c, i) => {
      const l = level(db.cards[c.k]);
      const title = !T.q.trim() && c.g !== found[i - 1]?.g ? `<li class="gh"><h3>${c.g}</h3></li>` : '';
      return `${title}<li><label class="check"><input type="checkbox" value="${c.k}" aria-label="Chọn chữ ${c.k}, ${c.hv}"></label>
        <button class="entry" data-k="${c.k}"><span class="face l${l}" role="img" aria-label="${c.k}, ${NAMES[l]}">${small(c)}</span>
        <span class="what"><b>${c.hv}</b> <span>${c.mean}</span>
          <span class="r"><i class="tag t-on">on</i> <span lang="ja">${c.on}</span> <small>${toRomaji(c.on)}</small></span>
          <span class="r"><i class="tag t-kun">kun</i> ${kun(c)}</span></span></button></li>`;
    }).join('') || `<li class="empty">Không thấy chữ nào. Thử gõ cách đọc (mizu, みず), âm Hán Việt (thủy) hoặc nghĩa (nước). Bản này mới có ${KANJI.length} chữ.</li>`;
    picks();
  }
  input.value = T.q;
  input.oninput = () => { T.q = input.value; draw(); scrollTo(0, 0); };
  app.querySelectorAll('[data-kind]').forEach((b) => { b.onclick = () => { T.kind = b.dataset.kind; draw(); scrollTo(0, 0); }; });
  on('clear', () => { T.q = input.value = ''; draw(); input.focus(); });
  on('all', () => { found.forEach((c) => T.pick.add(c.k)); picks(); });
  on('none', () => { T.pick.clear(); picks(); });
  $('list').onchange = (e) => { T.pick[e.target.checked ? 'add' : 'delete'](e.target.value); picks(); };
  $('list').onclick = (e) => {
    const b = e.target.closest('.entry');
    if (b?.dataset.stop) { C.openPhrase(b, table); return; }
    if (b) detail(BY[b.dataset.k], table, found);
  };
  const go = (mode) => drill(ORDER.filter((k) => T.pick.has(k)).map((k) => BY[k]), mode, table);
  on('t-trace', () => go('trace'));
  on('t-blank', () => go('blank'));
  draw();
  scrollTo(0, Y.table || 0);
}

/* ---------- Cài đặt ---------- */
function settings() {
  const opt = (v, t, cur) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${t}</option>`;
  show(`<div class="lesson wrap">${topBar('Cài đặt')}
    <div class="field"><label for="perDay">Số chữ và số từ mới mỗi ngày</label><select id="perDay">${[3, 5, 8, 10].map((n) => opt(n, `${n} chữ, ${n} từ`, db.set.perDay)).join('')}</select></div>
    <div class="field"><label for="tol">Độ khắt khe khi chấm nét</label><select id="tol">${opt('easy', 'Dễ', db.set.tol)}${opt('normal', 'Vừa', db.set.tol)}${opt('strict', 'Khắt khe', db.set.tol)}</select><p class="soft">Dễ và Vừa: người khác đọc ra chữ là được, viết to nhỏ hay lệch chỗ đều không sao. Khắt khe: nét còn phải cân đối như chữ mẫu.</p></div>
    <div class="field"><label for="rj">Romaji</label><select id="rj">${opt(true, 'Hiện dưới câu và từ', db.set.rj)}${opt(false, 'Ẩn, chỉ đọc kana', db.set.rj)}</select></div>
    <div class="field"><label for="dump">Sao lưu tiến độ</label><p>Tiến độ chỉ nằm trong máy này. Chép đoạn mã dưới đây cất đi, khi đổi máy thì dán vào rồi bấm Khôi phục.</p>
      <textarea id="dump" spellcheck="false" autocomplete="off"></textarea>
      <div class="row"><button id="copy">Chép mã</button><button id="load">Khôi phục</button></div><p class="say" id="say" aria-live="polite" style="margin:0"></p></div>
    <div class="field"><div class="lab">Học lại từ đầu</div><div class="row" id="wipe-row"><button id="wipe">Xóa tiến độ</button></div></div>
    <p class="credit">Dữ liệu nét viết: KanjiVG, © Ulrich Apel, giấy phép CC BY-SA 3.0. Cách đọc: KANJIDIC2, EDRDG, giấy phép CC BY-SA 4.0.</p>
    <p class="credit">Giọng cao thấp (chữ đỏ) là giọng Tokyo. Chỉ tô từ có ít nhất hai nguồn khớp nhau, hoặc có trong OJAD; từ chưa đủ nguồn thì để trống. Nguồn: Kanjium của Uros O. (CC BY-SA 4.0), UniDic, Wadoku, và OJAD của Đại học Tokyo.</p></div>`);
  const say = sayer(), dump = document.getElementById('dump');
  dump.value = JSON.stringify(db);
  on('back', home);
  document.getElementById('perDay').onchange = (e) => { db.set.perDay = +e.target.value; save(); dump.value = JSON.stringify(db); };
  document.getElementById('tol').onchange = (e) => { db.set.tol = e.target.value; save(); dump.value = JSON.stringify(db); };
  document.getElementById('rj').onchange = (e) => { db.set.rj = e.target.value === 'true'; save(); dump.value = JSON.stringify(db); };
  on('copy', async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(db)); say('Đã chép.'); } catch { dump.select(); say('Không tự chép được, hãy chép phần đang bôi đen.'); }
  });
  on('load', () => {
    let d = null;
    try { d = clean(JSON.parse(dump.value)); } catch { /* báo lỗi bên dưới */ }
    if (!d) return say('Mã không đúng, tiến độ hiện tại vẫn giữ nguyên.', true);
    db = d; L = null; save(); settings();
    sayer()(`Đã khôi phục ${Object.keys(db.cards).length} chữ.`);
  });
  on('wipe', () => {
    document.getElementById('wipe-row').innerHTML = '<button id="keep">Giữ lại</button><button id="sure" style="color:var(--red)">Xóa hết</button>';
    on('keep', settings);
    on('sure', () => { const s = db.set; db = { ...fresh(), set: s }; L = null; save(); home(); });
  });
}

const P = bookScreens({ show, stamp, Y, on, esc, icon, small, BY, TAG, readings, sayBtn, rj, drill, detail, home, topBar, plain, line, about, walker: WALKER });
const W = trackScreens({ show, on, esc, icon, getDb: () => db, save, logToday, speak, home, topBar, flower: CHEER, head: head3, line, ring, sign, bindSign, verdict, speakBtn: (t) => (voice ? `<button class="icon" data-say="${t}" aria-label="Nghe">${icon('sound')}</button>` : '') });
const M = placeScreens({ show, on, esc, icon, getDb: () => db, save, logToday, speak, home, flower: CHEER, head: head3, line, ring, verdict, speakBtn: (t) => (voice ? `<button class="icon" data-say="${t}" aria-label="Nghe">${icon('sound')}</button>` : ''), cards: W.cards, card: W.card, keepBtn: W.keepBtn, nav: W.nav, bindNav: W.bindNav, openWord: (w, back) => P.word(w, null, back, 'place') });
home.find = () => { T.kind = 'talk'; T.q = ''; Y.table = 0; table(); document.getElementById('q').focus(); };
const C = talkScreens({ show, on, esc, icon, getDb: () => db, save, logToday, speak, home, flower: CHEER, head: head3, line, verdict, speakBtn: (t) => (voice ? `<button class="icon" data-say="${t}" aria-label="Nghe">${icon('sound')}</button>` : '') });
start();
const newWords = () => { if (root && cur === 'home' && db.track === 'vocab') home(); }; // Sổ từ vừa mở xong: thêm từ đã lưu vào danh sách
P.onWords(newWords);
// Mở lại app sang ngày mới thì cập nhật bài hôm nay.
let seen = dayNumber();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && dayNumber() !== seen) { seen = dayNumber(); if (document.getElementById('set')) home(); }
});
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
