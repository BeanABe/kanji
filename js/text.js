// Chữ Nhật cho người mới học: romaji của cả câu và tô đậm từ khóa (*...*).
import { toRomaji } from './search.js';

// Cách đọc ghi bằng kana, cách nhau theo cụm từ. Dấu ~ chỉ tách trong romaji (きのう~は → kinou wa).
// は, へ làm trợ từ thì đọc wa, e; を luôn đọc o.
function token(t, part) {
  const b = t.replace(/\*/g, '');
  let s = t.replace(/を/g, 'お');
  if (part || (b.length > 1 && b !== 'はは')) s = s.replace(/は(\**)$/, 'わ$1').replace(/へ(\**)$/, 'え$1');
  return s.split('*').map(toRomaji).join('*');
}
/** Romaji của một câu. Dấu * giữ nguyên chỗ. */
const loosen = (y) => y.replace(/^(おんな|おとこ)の/, '$1~の~').replace(/(?<=[ぁ-ん])(\*?)ござ/g, '~$1ござ').replace(/(おねがい)(します|いたします)/g, '$1~$2').replace(/(くらい|ぐらい)(\*?)(?=[いまかべ])/g, '$1$2~').replace(/(ません)(でした)/g, '$1~$2').replace(/じゃ(?=\*?(あり|ない|なか))/g, 'じゃ~').replace(/(ないで|なおして|けて|せて|って|んで|いて|して)(ください|くださ)/g, '$1~$2').replace(/(べんきょう|れんしゅう|しょくじ|かくにん)([しす])/g, '$1~$2');
export const romajiLine = (yomi) => {
  const p = loosen(yomi).split(/([\s、。，．？！?!＿~]+)/);
  return p.map((t, i) => (i % 2 ? t.replace(/~/g, ' ').replace(/、/g, ', ').replace(/。/g, '. ').replace(/？/g, '? ').replace(/！/g, '! ') : token(t, /~$/.test(p[i - 1] || '')))).join('')
    .replace(/ - /g, '-').replace(/ {2,}/g, ' ').replace(/ ([,.?!])/g, '$1').trim();
};
export const kana = (yomi) => yomi.replace(/~/g, '');
/** Romaji của một từ: は trong từ vẫn là ha (はは → haha), trừ vài câu chào. */
export const romajiWord = (r) => (/(にち|ばん)は$/.test(r) ? romajiLine(r) : loosen(r).split(/[ ~]/).map((t) => toRomaji(t.replace(/を/g, 'お'))).join(' '));

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ESC[m]);
/** Đổi *từ khóa* thành phần tô đậm (đã thoát HTML). */
export const hi = (s) => esc(s).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
export const bare = (s) => s.replace(/\*/g, '');
const KANJI = /[一-龯々]/;
/** Ba dòng: câu Nhật, kana (chỉ khi có chữ Hán), romaji. */
export const lines = ([jp, yomi]) => `<p class="ja" lang="ja">${hi(jp)}</p>${KANJI.test(jp) ? `<p class="kana" lang="ja">${hi(kana(yomi))}</p>` : ''}<p class="rj">${hi(romajiLine(yomi))}</p>`;
/** Bọc *...* quanh từ khóa trong câu, bỏ qua dấu cách khi so. */
export function star(text, key) {
  if (!key) return text;
  const re = new RegExp([...key].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[ ~]?'));
  return text.replace(re, '*$&*');
}
/** Làm đậm mọi đoạn chữ Nhật nằm trong lời giải thích tiếng Việt. */
export const boldJa = (s) => esc(s).replace(/[぀-ヿ一-龯々〜]+/g, '<b lang="ja">$&</b>');
