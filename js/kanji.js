// Nét viết và cách đọc của mọi kanji, tải theo gói khi cần.
import { resample } from './grader.js';

const PACKS = 64, N = 24;
const loaded = new Map();

/** Đổi path SVG của KanjiVG (lệnh M, L, C, S) thành dãy điểm. */
export function flatten(d) {
  const tok = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  const pts = [];
  let i = 0, cmd = '', cur = [0, 0], ctl = null;
  const pair = (rel) => {
    const q = [+tok[i], +tok[i + 1]];
    i += 2;
    return rel ? [q[0] + cur[0], q[1] + cur[1]] : q;
  };
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(), c = cmd.toUpperCase();
    if (c === 'M' || c === 'L') {
      cur = pair(rel); pts.push(cur); ctl = null;
      if (c === 'M') cmd = rel ? 'l' : 'L';
    } else if (c === 'C' || c === 'S') {
      const a = c === 'C' ? pair(rel) : ctl ? [2 * cur[0] - ctl[0], 2 * cur[1] - ctl[1]] : cur;
      const b = pair(rel), e = pair(rel);
      for (let s = 1; s <= 20; s++) {
        const t = s / 20, u = 1 - t;
        pts.push([0, 1].map((n) => u ** 3 * cur[n] + 3 * u * u * t * a[n] + 3 * u * t * t * b[n] + t ** 3 * e[n]));
      }
      cur = e; ctl = b;
    } else throw new Error('Lệnh SVG lạ: ' + cmd);
  }
  return pts;
}

async function pack(i) {
  if (!loaded.has(i)) {
    const p = fetch(`data/k/${String(i).padStart(2, '0')}.json`).then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
    loaded.set(i, p);
    p.catch(() => loaded.delete(i)); // mất mạng thì lần sau thử lại
  }
  return loaded.get(i);
}

export const isKanji = (ch) => /^[\u4e00-\u9fff]$/.test(ch);

/** {on: [...], kun: [...], d: [...]} hoặc null nếu không có chữ này. */
export async function lookup(ch) {
  if (!isKanji(ch)) return null;
  const e = (await pack(ch.codePointAt(0) % PACKS))[ch];
  if (!e) return null;
  return { on: e[0] ? e[0].split(',') : [], kun: e[1] ? e[1].split(',') : [], d: e[2] };
}

/** Cách đọc viết gọn để hiện lên màn hình: き.る → き(る), tối đa vài âm thông dụng. */
export function display(r) {
  const kun = [...new Set(r.kun.map((k) => k.replace(/-/g, '').replace(/\.(.+)$/, '($1)')))];
  return { on: r.on.slice(0, 3).join(', '), kun: kun.slice(0, 4).join(', ') };
}

export const points = (d) => d.map((s) => resample(flatten(s), N));
