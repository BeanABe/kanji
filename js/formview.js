// Vẽ khung công thức, bảng chia từ và chú giải. Dùng chung cho bài ngữ pháp và bảng tính từ.
import { formula, pieces, ruby } from './formula.js';
import { conj } from './conj.js';
import { romajiLine, romajiWord } from './text.js';

export const TIMES = { 'p+': 'Khẳng định', 'p-': 'Phủ định', 'pp+': 'Quá khứ', 'pp-': 'Quá khứ phủ định', 's+': 'Khẳng định', 's-': 'Phủ định', 'sp+': 'Quá khứ', 'sp-': 'Quá khứ phủ định', te: 'Thể て' };
/** Viết rời trong romaji: がくせいです → gakusei desu. */
export const apart = (k) => k.replace(/(?<=.)(です|でした)$/, ' $1').replace(/(?<=.)じゃ(あり|な)/, ' じゃ $1').replace(/(?<=.)(だった)$/, ' $1');
const same = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
const paint = (add, soft) => (add ? `*${add}*` : '') + (soft ? `=${soft}=` : '');

/** Một từ đã chia: [chữ có đánh dấu đuôi mới, cách đọc]. from: thể cho sẵn, mặc định là dạng trong từ điển. */
export function inflect([w, r, , cls], form, from) {
  const full = conj(w, cls, form), yomi = conj(r, cls, form);
  if (cls === 'i') {
    if (form === 'p+') return [`${w}=です=`, yomi];
    const n = w === 'いい' && form !== 's+' ? 1 : same(w, full), m = /^(.*?)(です)?$/.exec(full.slice(n));
    return [full.slice(0, n) + paint(m[1], m[2]), yomi];
  }
  const verb = !/^(na|n)$/.test(cls), n = verb ? same(from ? conj(w, cls, from) : w, full) : w.length;
  const m = (verb ? /^(.*?)(ませんでした|ません|ました|ます)?$/ : /^(.*?)(です|でした)?$/).exec(full.slice(n));
  return [full.slice(0, n) + paint(m[1], m[2]), yomi];
}
const sound = (s) => s.replace(/[一-龯々]+\[(.+?)\]/g, '$1');
/** Ghép từ vào mẫu câu: [nghĩa, thể, đuôi bỏ đi, phần thêm vào, phần lịch sự, từ đứng trước]. Dấu ~ tách từ trong romaji. */
export function fit([w, r, , cls], [, form, cut, add, soft = '', lead = '']) {
  const base = (x) => conj(x, cls, form).slice(0, cut ? -cut.length : undefined), bare = (s) => s.replace(/~/g, '');
  const [de, q] = soft.split('~');
  return [(lead ? `*${lead}*` : '') + base(w) + paint(bare(add), de) + (q ? `*${q}*` : ''), `${lead ? lead + '~' : ''}${base(r)}${sound(add)}${soft && !/^ま/.test(soft) && add ? '~' : ''}${soft}`];
}
export const row = (name, jp, yomi, rj) => `<div><dt>${name}</dt><dd><span class="rb" lang="ja">${ruby(jp, yomi)}</span><span class="rj">${rj || romajiLine(yomi)}</span></dd></div>`;
const formRow = (name, w, f, from) => { const [jp, yomi] = inflect(w, f, from); return row(name, jp, yomi, romajiWord(apart(/^(na|n)$/.test(w[3]) ? yomi.replace(/(?<=.)だ$/, ' だ') : yomi))); };
const TE = { te: 'Thể て', 'sp+': 'Đã làm', 's-': 'Không làm', 'sp-': 'Đã không làm' };
/** Các dòng chia của một từ theo mô tả m (xem formulas.js). */
export const rows = (m, w) => (m.p ? m.p.map((p) => row(p[0], ...fit(w, p))) : m.f.map((f) => formRow(m.f[0] === 'te' ? TE[f] : TIMES[f], w, f))).join('');
/** Bảng đổi thể cho nhiều từ một lúc, và bảng cụm viết sẵn. find: tìm từ theo chữ viết. */
export const lists = (m, find) => (m.x
  ? m.x.map(([n, l]) => `<div class="made"><h3>${n}</h3><dl>${l.map(([jp, y, vi]) => row(vi, jp, y)).join('')}</dl></div>`)
  : m.g.map(([n, l]) => `<div class="made"><h3>${n}</h3><dl>${l.map((x) => { const w = find(x), b = m.from ? [conj(w[0], w[3], m.from), conj(w[1], w[3], m.from)] : null; return m.to ? formRow(`<span class="rb" lang="ja">${ruby(...b)}</span>`, w, m.to, m.from) : row(w[2], w[0], w[1]); }).join('')}</dl></div>`)).join('');

/** Khung công thức: các thể, rồi phần từ đặc biệt. */
export const board = ({ r, o }) => `<section class="board" aria-label="Công thức"><dl>${r.map(([n, f, ways]) => `<div><dt>${n}${ways ? `<span>${ways.length} cách nói</span>` : ''}</dt><dd>${formula(f)}${ways ? `<ol class="ways">${ways.map(([w, when]) => `<li>${formula(w)}<span>${when}</span></li>`).join('')}</ol>` : ''}</dd></div>`).join('')}</dl>
  ${o ? `<div class="special"><h3><span>${o[0]}</span>${o[1]}</h3>${o[2].map(formula).join('')}</div>` : ''}</section>`;

const SIGNS = { A: 'tính từ', N: 'danh từ', V: 'động từ' };
/** Chú giải: chỉ nêu ký hiệu có dùng trong bài. */
export function legend({ r, o }) {
  const ps = [...r.flatMap(([, f, w]) => [f, ...(w || []).map((x) => x[0])]), ...(o?.[2] || [])].flatMap(pieces), out = [];
  for (const [s, t] of Object.entries(SIGNS)) if (ps.some((p) => new RegExp(`^${s}(\\d|:|\\(|$)`).test(p))) out.push(`<b class="f-sign">${s}</b> ${t}`);
  for (const f of ['て', 'た', 'ない']) if (ps.includes(`V:${f}`)) out.push(`<span class="f-word" lang="ja"><b class="f-sign">V</b><span class="f-form">${f}</span></span> thể <span lang="ja">${f}</span>`);
  const cut = ps.map((p) => /\(-(.+)\)|^-(.+)/.exec(p)).find(Boolean);
  if (cut) out.push(`<del lang="ja">${cut[1] || cut[2]}</del> bỏ đi`);
  const mark = ps.find((p) => /^\*[^{]/.test(p)), soft = ps.find((p) => /^=./.test(p)), show = (p) => p.slice(1).replace(/\[.*?\]/g, '');
  if (mark) out.push(`<mark lang="${/[a-z]/.test(mark) ? 'vi' : 'ja'}">${show(mark)}</mark> ${ps.includes('+') ? 'thêm vào' : 'phần cần nhớ'}`);
  if (soft) out.push(`<mark class="de" lang="ja">${show(soft)}</mark> nói lịch sự`);
  return `<p class="f-key">${out.map((x) => `<span>${x}</span>`).join('')}</p>`;
}
