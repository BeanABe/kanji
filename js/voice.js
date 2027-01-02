// Giọng đọc đi kèm app. Mỗi gói data/v/*.mp3 là nhiều đoạn MP3 nối liền; index.json ghi vị trí từng đoạn.
// Khóa: "từ|cách đọc" cho từ, nguyên câu cho câu. Câu không có trong gói thì nhờ giọng của máy.
const A = typeof Audio === 'undefined' ? { addEventListener() {} } : new Audio();
A.preload = 'auto';
let index = null, device = null, url = '', turn = 0;
const packs = new Map(), byKana = new Map();

export const ready = fetch('data/v/index.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then((j) => {
  index = j;
  for (const k of Object.keys(j.c)) { const i = k.indexOf('|'); if (i > 0 && !byKana.has(k.slice(i + 1))) byKana.set(k.slice(i + 1), k); }
}).catch(() => { index = null; });

if ('speechSynthesis' in globalThis) {
  const find = () => { device = speechSynthesis.getVoices().find((v) => /^ja/i.test(v.lang)) || null; };
  find();
  speechSynthesis.addEventListener?.('voiceschanged', find);
}
const clean = (t) => t.replace(/[*\s]/g, '');
function find(t) {
  if (!index) return null;
  const c = index.c, k = clean(t);
  return c[t] || c[k] || c[k.replace(/[。]$/, '')] || c[k + '。'] || c[byKana.get(k)] || null;
}
/** Đoạn này có giọng đi kèm app không. */
export const has = (t) => !!find(t);
/** Người Nhật đọc (true) hay giọng tổng hợp (false). */
export const human = (t) => !!find(t)?.[3];
const from = (name) => index ? Object.values(index.c).filter((e) => index.p[e[0]].startsWith(name)).length : 0;
/** Số đoạn theo nguồn: human*.mp3 của Tofugu, alive*.mp3 của Kanji alive. */
export const counts = () => ({ tofugu: from('human'), alive: from('alive'), all: index ? Object.keys(index.c).length : 0 });
export const canSpeak = (t) => has(t) || !!device;

function pack(i) {
  if (!packs.has(i)) {
    const p = fetch(`data/v/${index.p[i]}`).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); });
    packs.set(i, p);
    p.catch(() => packs.delete(i));
  }
  return packs.get(i);
}
/** Tải trước các gói cần cho bài sắp học. */
export async function prep(texts) { await ready; for (const t of texts) { const e = find(t); if (e) pack(e[0]).catch(() => {}); } }
export async function bytes(t) {
  await ready;
  const e = find(t);
  if (!e) return null;
  return (await pack(e[0])).slice(e[1], e[1] + e[2]);
}
export function stop() { turn++; A.pause(); if (device) speechSynthesis.cancel(); }

/** Đọc một đoạn. Trả về khi đọc xong; false nếu không đọc được hoặc bị đoạn khác ngắt. */
export async function speak(t, { rate = 1 } = {}) {
  stop();
  const my = turn;
  let b = null;
  try { b = await bytes(t); } catch { /* mất mạng: thử giọng của máy */ }
  if (my !== turn) return false;
  if (!b) return speakDevice(t, rate);
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
  A.src = url;
  A.preservesPitch = true;
  A.defaultPlaybackRate = A.playbackRate = rate;
  return new Promise((done) => {
    const end = (ok) => () => { A.onended = A.onerror = A.onpause = null; done(ok && my === turn); };
    A.onended = end(true); A.onerror = end(false);
    A.onpause = () => { if (my !== turn) end(false)(); };
    A.play().catch(end(false));
  });
}
function speakDevice(t, rate) {
  if (!device) return Promise.resolve(false);
  return new Promise((done) => {
    const i = t.indexOf('|'), u = new SpeechSynthesisUtterance(clean(i > 0 ? t.slice(i + 1) : t));
    u.lang = 'ja-JP'; u.voice = device; u.rate = 0.85 * rate;
    u.onend = () => done(true); u.onerror = () => done(false);
    speechSynthesis.speak(u);
  });
}
/** Đọc lần lượt nhiều đoạn, nghỉ giữa các đoạn. each(i) gọi khi bắt đầu từng đoạn. */
export async function play(list, { gap = 450, rate = 1, each } = {}) {
  let my = null;
  for (let i = 0; i < list.length; i++) {
    if (my !== null && my !== turn) return false;
    each?.(i);
    const p = speak(list[i], { rate });
    my = turn;
    const ok = await p;
    if (!ok && my !== turn) return false;
    if (i < list.length - 1) await new Promise((r) => setTimeout(r, gap));
  }
  return my === turn;
}
// Lần chạm đầu tiên mở khóa loa trên điện thoại.
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
globalThis.addEventListener?.('pointerup', function unlock() { removeEventListener('pointerup', unlock, true); if (!A.src) { A.src = SILENT; A.play().catch(() => {}); } }, true);
