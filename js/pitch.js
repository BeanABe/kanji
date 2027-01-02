// Âm cao thấp (giọng Tokyo): âm nào đọc cao thì tô đỏ. Số liệu lấy từ từ điển, xem tools/build_pitch.py.
// Từ không có trong dữ liệu thì không tô, và nói rõ là chưa có nguồn.
import { PITCH } from './pitchdata.js';
import { romajiWord } from './text.js';
import { toRomaji, toHiragana } from './search.js';

const PACKS = 64, extra = new Map(), own = new Map(), packs = new Map();
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

/** Tách thành từng âm (phách): きょ là một âm; っ, ん, ー mỗi cái một âm. */
export const morae = (r) => r.match(/[^\s][ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ]?/g) || [];
/** Số âm trước chỗ hạ giọng (0: không hạ); undefined nếu chưa có nguồn. */
export const accent = (w, r) => PITCH[`${w}|${r}`] ?? own.get(`${w}|${toHiragana(r)}`) ?? extra.get(`${w}|${toHiragana(r)}`);
/** Thêm số liệu của mục khác (tên tỉnh): [[từ, cách đọc, số âm trước chỗ hạ], ...] */
export const learn = (list) => list.forEach(([w, r, a]) => own.set(`${w}|${toHiragana(r)}`, a));
/** Khoảng âm đọc cao [từ, đến), tính theo âm. */
export const high = (n, a) => (a === 1 ? [0, 1] : n < 2 ? [0, 0] : [1, a || n]);

/** Tải số liệu cho từ ngoài danh sách của app (từ trong Sổ từ); trả về true nếu có thêm từ mới. Mất mạng thì thôi, không tô. */
export async function load(words) {
  const had = extra.size;
  await Promise.all(words.filter(([w, r]) => w && accent(w, r) === undefined).map(async ([w, r]) => {
    const i = w.codePointAt(0) % PACKS;
    if (!packs.has(i)) {
      packs.set(i, fetch(`data/p/${String(i).padStart(2, '0')}.json`).then((x) => { if (!x.ok) throw new Error('HTTP ' + x.status); return x.json(); }));
      packs.get(i).catch(() => packs.delete(i));
    }
    try { const a = (await packs.get(i))[w]?.[toHiragana(r)]; if (a !== undefined) extra.set(`${w}|${toHiragana(r)}`, a); } catch { /* lần sau thử lại */ }
  }));
  return extra.size > had;
}

/** Kana có tô âm cao. Gạch đứng ở cuối là chỗ hạ giọng. */
export function kanaHi(w, r) {
  const a = accent(w, r);
  if (a === undefined) return esc(r);
  const m = morae(r), [s, e] = high(m.length, a), cut = (x, y) => esc(m.slice(x, y).join(''));
  return s === e ? esc(r) : `${cut(0, s)}<em class="up${a ? ' drop' : ''}">${cut(s, e)}</em>${cut(e)}`;
}
/** Romaji có tô âm cao. */
export function romajiHi(w, r) {
  const full = romajiWord(r), a = accent(w, r);
  if (a === undefined) return esc(full);
  const m = morae(r), [s, e] = high(m.length, a);
  // chỗ cắt: độ dài romaji của k âm đầu; っ ở cuối là một chữ cái (gakkou: ga-k-ko-u)
  const at = (k) => { const p = m.slice(0, k).join('').replace(/を/g, 'お'); return toRomaji(p).length + (/[っッ]$/.test(p) ? 1 : 0); };
  if (s === e || at(m.length) !== full.replace(/ /g, '').length) return esc(full);
  const pos = (k) => { let n = at(k), i = 0; while (n || full[i] === ' ') { if (full[i] !== ' ') n--; i++; } return i; };
  const x = pos(s), y = e === m.length ? full.length : pos(e);
  return `${esc(full.slice(0, x))}<em class="up">${esc(full.slice(x, y))}</em>${esc(full.slice(y))}`;
}
/** Một câu nói cách lên xuống giọng. */
export function tell(w, r) {
  const a = accent(w, r), m = morae(r), n = m.length;
  if (a === undefined) return 'Chưa đủ nguồn để ghi giọng cao thấp của từ này.';
  if (n === 1) return a ? 'Đọc cao, trợ từ theo sau hạ xuống.' : 'Đọc thấp, trợ từ theo sau lên cao.';
  if (a === 1) return `Cao ở ${m[0]}, rồi hạ xuống.`;
  if (!a) return `Lên cao từ ${m[1]}, không hạ giọng.`;
  return a >= n ? `Lên cao từ ${m[1]}, trợ từ theo sau hạ xuống.` : a === 2 ? `Lên cao ở ${m[1]}, rồi hạ xuống.` : `Lên cao từ ${m[1]}, hạ xuống sau ${m[a - 1]}.`;
}
export const LEGEND = '<p class="legend"><em class="up drop">Đỏ</em>: đọc cao giọng. Gạch đứng: hạ giọng ngay sau đó.</p>';
