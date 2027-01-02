import test from 'node:test';
import assert from 'node:assert/strict';
import { GRAMMAR } from '../js/grammar.js';
import { FORMULAS } from '../js/formulas.js';
import { VOCAB } from '../js/vocab.js';
import { ADJ, MORE } from '../js/adjdata.js';
import { ADJS } from '../js/tracks.js';
import { align, plainJp, formula, pieces } from '../js/formula.js';
import { board, legend, lists, rows, inflect, fit } from '../js/formview.js';
import { conj, FORMS } from '../js/conj.js';
import { note, findAdj } from '../js/adjective.js';
import { romajiLine } from '../js/text.js';

const ALL = VOCAB.flatMap((g) => g[1]), LS = GRAMMAR.flatMap((g) => g[1]);
// Cách đọc khớp, và không có cụm chữ Hán nào ôm cách đọc của hai từ liền nhau
function fits(jp, yomi) {
  const a = align(jp, yomi); assert.ok(a, `${jp} | ${yomi}`);
  const cuts = new Set(); let p = 0, q = 0;
  for (const c of yomi.replace(/\*/g, '')) if (/[\s~]/.test(c)) cuts.add(p); else p++;
  for (const { t } of a) for (const [w, r] of t) { const n = (r || w).length; if (r) { assert.match(r, /^[ぁ-んー]+$/, jp + r); for (let z = q + 1; z < q + n; z++) assert.ok(!cuts.has(z), `${jp}: ${w} ${r}`); } q += n; }
}
test('bài nào cũng có công thức, câu ví dụ khớp với câu đọc', () => {
  assert.deepEqual(Object.keys(FORMULAS).sort(), LS.map((l) => l.k).sort());
  for (const l of LS) {
    const f = FORMULAS[l.k], find = (x) => l.c?.words?.find((w) => w[0] === x) || ALL.find((w) => w[0] === x);
    assert.equal(f.e.length, l.ex.length, l.k);
    f.e.forEach((e, i) => { assert.equal(plainJp(e), l.ex[i][0]); assert.match(e, /[*=^]/); fits(e, l.ex[i][1]); });
    for (const g of f.m?.x || []) for (const [jp, y] of g[1]) fits(jp, y);
    for (const w of f.m?.w || []) { assert.ok(find(w)?.[3], l.k + w); const h = rows(f.m, find(w)); assert.ok(!/undefined|NaN|\*|~/.test(h), h); for (const p of f.m.p || []) fits(...fit(find(w), p)); for (const x of f.m.f || []) fits(...inflect(find(w), x)); }
    if (f.m && !f.m.w) assert.ok(!/undefined|\*|~/.test(lists(f.m, find)), l.k);
    for (const html of [board(f), legend(f)]) { assert.ok(!/undefined|\[|\]|\*|~|\{|\}/.test(html), l.k + html); assert.equal((html.match(/<span/g) || []).length, (html.match(/<\/span>/g) || []).length, l.k); }
  }
});
test('phần tô màu ghép lại đúng bằng dạng đã chia', () => {
  for (const w of [...ALL.filter((x) => x[3] && x[3] !== 'n'), ...MORE]) for (const f of Object.keys(FORMS)) { const [jp, y] = inflect(w, f); assert.equal(plainJp(jp), conj(w[0], w[3], f)); assert.equal(y, conj(w[1], w[3], f)); fits(jp, y); }
  const nomu = ALL.find((w) => w[0] === '飲む'), ii = ALL.find((w) => w[0] === 'いい');
  assert.deepEqual(inflect(nomu, 'p-'), ['飲*み*=ません=', 'のみません']); assert.equal(inflect(nomu, 's+', 'p+')[0], '飲*む*');
  assert.equal(inflect(ii, 'p-')[0], 'よ*くない*=です='); assert.equal(inflect(ii, 'p+')[0], 'いい=です=');
  assert.deepEqual(fit(nomu, ['', 'te', '', '~は~いけません']).map((x) => x), ['飲んで*はいけません*', 'のんで~は~いけません']);
  assert.equal(romajiLine(fit(nomu, ['', 'te', '', '~は~いけません'])[1]), 'nonde wa ikemasen');
  assert.equal(romajiLine(fit(nomu, ['', 'te', '', '~も~いい', 'です~か'])[1]), 'nonde mo ii desu ka');
});
test('dấu + đi liền phần thêm vào', () => {
  assert.match(formula('A(い) > A(-い) + *くない =です'), /f-add"><span class="f-plus">\+<\/span><mark>くない<\/mark><mark class="de">です<\/mark><\/span>/);
  assert.deepEqual(pieces('{lý do} *から、 {kết quả}'), ['{lý do}', '*から、', '{kết quả}']);
});
test('bảng tính từ: đủ tính từ của app, mỗi từ một định nghĩa', () => {
  const ks = ADJ.flatMap(([, , d]) => Object.keys(d)), app = ALL.filter((w) => ['i', 'na'].includes(w[3]) && w[0] !== 'いろいろ');
  assert.equal(new Set(ks).size, ks.length);
  for (const w of [...app, ...MORE]) assert.ok(ks.includes(w[0]), w[0]);
  for (const [k, , d] of ADJ) for (const [x, t] of Object.entries(d)) { assert.equal(ADJS.find((w) => w[0] === x)?.[3], k, x); assert.match(t, /\.$/, x); assert.ok(!/[[\]]/.test(note(t)), x); assert.ok(!/[一-龯]/.test(t.replace(/[一-龯々]+\[.+?\]/g, '')), x); }
  assert.ok(findAdj('takai').some((w) => w[0] === '高い')); assert.ok(findAdj('đẹp').length >= 2);
});
