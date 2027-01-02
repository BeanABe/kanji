// Câu ví dụ cho từng từ, lấy từ các câu có sẵn trong app (tình huống, ngữ pháp, chuyện văn hóa) nên câu nào cũng có giọng đọc.
import { PHRASES } from './phrases.js';
import { GRAMMAR } from './grammar.js';
import { CULTURE } from './culture.js';
import { bare, kana } from './text.js';
import { EXTRA } from './extra.js';

const LINES = [
  ...EXTRA,
  ...CULTURE.map((c) => [c[6][0].replace(/ /g, ''), c[6][1], c[6][2]]),
  ...GRAMMAR.flatMap(([, ls]) => ls.flatMap((l) => l.ex)),
  ...PHRASES.flatMap(([, ss]) => ss.flatMap((s) => [...s.hear.map((h) => [...h.s, h.vi]), ...s.hear.flatMap((h) => h.a.map((a) => a.slice(0, 3))), ...s.say.flatMap((x) => Object.values(x.w).map((w) => [...w, x.vi])), ...s.talk.flatMap((t) => t.l.map((l) => l.slice(1, 4)))])),
].map(([j, y, v]) => [bare(j), bare(y), bare(v)]).filter((l) => l[2]).sort((a, b) => a[0].length - b[0].length);
const TOK = LINES.map((l) => kana(l[1].replace(/~/g, ' ')).split(/[\s、。？！]+/));
const stem = (w, c) => (c && ('51'.includes(c) || c === 'i') ? w.slice(0, -1) : c === 's' ? w.slice(0, -2) : w);
const memo = new Map();
/** [câu, cách đọc, nghĩa] hoặc null. Ưu tiên câu ngắn vừa phải. */
export function example([w, r, , c = '']) {
  const k = w + '|' + r;
  if (memo.has(k)) return memo.get(k);
  const ok = (l) => l[0].length >= 5 && l[0].length <= 28;
  let hit = null;
  if (/[一-龯]/.test(w)) {
    const s = stem(w, c), y = stem(r, c), edge = new RegExp(`(^|[^一-龯])${s}${/[一-龯]$/.test(s) ? '(?![一-龯])' : ''}`);
    hit = LINES.find((l) => ok(l) && edge.test(l[0]) && l[1].replace(/[\s~]/g, '').includes(y));
  } else {
    const s = stem(w, c), full = s === w, i = TOK.findIndex((t, n) => ok(LINES[n]) && t.some((x) => (full ? x === w : x.startsWith(s) && s.length > 1 && x.length - s.length < 6)));
    hit = i < 0 ? null : LINES[i];
  }
  // câu chỉ gồm đúng từ đó thì không có gì để học thêm
  if (hit && hit[0].replace(/[。！？]/g, '') === w) hit = LINES.find((l) => ok(l) && l[0].includes(w) && l[0].length > w.length + 2) || null;
  memo.set(k, hit || null);
  return hit || null;
}
