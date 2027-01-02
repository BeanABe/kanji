// Khóa 47 chặng, đề thi, giọng đọc, chuyện văn hóa: nội dung phải đủ và khớp nhau.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { stages, steps, WHY, N, vid } from '../js/course.js';
import { VOCAB } from '../js/vocab.js';
import { KANJI } from '../js/data.js';
import { GRAMMAR } from '../js/grammar.js';
import { ADJS } from '../js/tracks.js';
import { PHRASES } from '../js/phrases.js';
import { CULTURE, SOURCES } from '../js/culture.js';
import { ICONS } from '../js/stamps.js';
import { TESTS, DRILLS, READS } from '../js/examdata.js';
import { norm, score } from '../js/exam.js';
import { LESSONS as KANA, voiceKey, questions } from '../js/kana.js';
import { STROKES } from '../js/kanadata.js';
import { PICKED, wordPic } from '../js/wordpic.js';
import { example } from '../js/examples.js';
import { EXTRA } from '../js/extra.js';
import { merge } from '../js/merge.js';
import { bare } from '../js/text.js';
import { PREFS } from '../js/place.js';

const WORDS = VOCAB.flatMap(([, w]) => w);
const fresh = () => ({ cards: {}, log: {}, vocab: {}, gram: {}, talk: {}, kana: {}, trip: {}, exam: [], fav: {}, set: { met: true, why: 'work', kana: false } });

test('47 chặng dạy đủ mọi chữ, từ, bài ngữ pháp; mỗi thứ đúng một lần', () => {
  for (const [why] of WHY) {
    const l = stages(why), flat = (f) => l.flatMap((s) => s[f] || []);
    assert.equal(l.length, N);
    assert.deepEqual(new Set(flat('kanji')), new Set(KANJI.map((k) => k.k))); assert.equal(flat('kanji').length, KANJI.length);
    assert.equal(new Set(flat('words').map(vid)).size, new Set(WORDS.map(vid)).size); assert.equal(flat('words').length, WORDS.length);
    assert.deepEqual(new Set(l.map((s) => s.gram).filter(Boolean)), new Set(GRAMMAR.flatMap(([, g]) => g.map((x) => x.k))));
    assert.deepEqual(new Set(flat('kana')), new Set(KANA.map((k) => k.k)));
    const talk = l.map((s) => s.talk).filter(Boolean), all = PHRASES.flatMap(([, s]) => s.map((x) => x.k));
    assert.equal(new Set(talk).size, talk.length); assert.deepEqual(new Set(talk), new Set(all), 'thiếu tình huống');
    assert.deepEqual(new Set(flat('drill')).size, DRILLS.length);
    for (const s of l) { const st = steps(s, fresh()); assert.ok(st.length >= 3, 'chặng ' + s.n); assert.ok(st.every((x) => !x.done && x.t && x.d)); }
  }
});
test('chuyện văn hóa: đủ 47 tỉnh, có biểu tượng, câu tiếng Nhật và nguồn', () => {
  assert.equal(CULTURE.length, 47); assert.equal(PREFS.length, 47);
  for (const c of CULTURE) {
    assert.ok(ICONS.includes(c[1]), c[0]); assert.ok(c[5].length > 80 && c[5].length < 420, c[0] + c[5].length); assert.equal(c[6].length, 3);
    assert.ok(c[7].length && [...c[7]].every((x) => x === 'g' || SOURCES[x]), c[0]);
  }
});
test('đề thi: 67 câu, chia 21, 22, 24 câu, một đáp án đúng, lựa chọn không trùng', () => {
  for (const T of TESTS) {
    assert.deepEqual([T.v.length, T.g.length, T.l.length], [21, 22, 24]);
    for (const k of 'vgl') T[k].forEach((q, i) => { const x = norm(q, i, T); assert.ok(x.answer >= 0 && x.answer < x.options.length, T.t + k + i); assert.equal(new Set(x.options).size, x.options.length, T.t + k + i); assert.ok(x.why, T.t + k + i); });
  }
  for (const r of READS) assert.equal(new Set(r[2]).size, 4);
  const all = { v: 21, g: 22, l: 24 };
  assert.deepEqual(score(all, all), { kr: 120, li: 60, sum: 180, pass: true });
  assert.equal(score({ v: 21, g: 22, l: 5 }, all).pass, false); // nghe dưới 19 là trượt
});
test('đáp án đúng không dồn về một vị trí', () => {
  const c = {}; let n = 0;
  TESTS.forEach((T, t) => { for (const k of 'vgl') T[k].forEach((q, i) => { const x = norm(q, i + t * 50, T); if (x.options.length === 4) { c[x.answer] = (c[x.answer] || 0) + 1; n++; } }); });
  for (const i of [0, 1, 2, 3]) assert.ok(c[i] / n > 0.14 && c[i] / n < 0.38, JSON.stringify(c));
});
test('bảng chữ: chữ nào cũng có nét viết; câu hỏi có một đáp án', () => {
  for (const l of KANA) { for (const c of l.cs) for (const x of c) assert.ok(STROKES[x] || STROKES[x.normalize('NFD')[0]] || 'ゃゅょャュョ'.includes(x), x); for (const q of questions(l)) { assert.equal(new Set(q.options).size, q.options.length, l.k); assert.ok(q.options.includes(q.a), l.k); } }
});
test('mọi chỗ có nút loa đều có tiếng thu sẵn', () => {
  const ix = JSON.parse(readFileSync('data/v/index.json', 'utf8')), c = ix.c, strip = (t) => bare(t).replace(/\s/g, '');
  const need = new Set([
    ...ADJS.map((w) => `${w[0]}|${w[1]}`), ...GRAMMAR.flatMap(([, g]) => g.flatMap((l) => (l.q || []).map((q) => q[0].replace('＿', q[3])))),
    ...WORDS.map((w) => `${w[0]}|${w[1]}`), ...KANA.flatMap((l) => l.cs.map(voiceKey)), ...KANA.flatMap((l) => Array.from({ length: 6 }, () => questions(l)).flat().map((q) => q.key)), ...EXTRA.map((e) => e[0]), ...CULTURE.map((x) => x[6][0].replace(/ /g, '')),
    ...GRAMMAR.flatMap(([, g]) => g.flatMap((l) => l.ex.map((e) => e[0]))), ...PREFS.map((p) => `${p.w}|${p.r}`),
    ...PHRASES.flatMap(([, ss]) => ss.flatMap((s) => [...s.hear.flatMap((h) => [h.s[0], ...h.a.map((a) => a[0])]), ...s.say.flatMap((x) => Object.values(x.w).map((w) => w[0])), ...s.talk.flatMap((t) => t.l.map((l) => l[1]))])),
    ...[...TESTS.flatMap((T) => T.l), ...DRILLS].flatMap((q, i) => norm(q, i, TESTS[0]).audio || []),
  ].map(strip));
  const miss = [...need].filter((k) => !c[k] && !c[k + '。']);
  assert.deepEqual(miss, []);
  const size = ix.p.map((p) => statSync('data/v/' + p).size);
  for (const [k, [p, o, n]] of Object.entries(c)) assert.ok(n > 900 && o + n <= size[p], k);
});
test('hình và câu ví dụ của từ', () => {
  const all = new Set(WORDS.map((w) => w[0]));
  for (const k of PICKED.keys()) assert.ok(all.has(k), k);
  assert.ok(wordPic('犬') && !wordPic('たぶん'));
  const ex = WORDS.filter((w) => example(w)); assert.ok(ex.length / WORDS.length > 0.9, `${ex.length}/${WORDS.length}`);
  for (const w of ex) assert.notEqual(example(w)[0].replace(/[。！？]/g, ''), w[0], w[0]);
});
test('gộp tiến độ hai máy không làm mất gì', () => {
  const c = (reps, due) => ({ reps, lapses: 0, due, ivl: 1, ease: 2 }), a = fresh(), b = fresh();
  a.vocab.x = c(3, 10); b.vocab.x = c(5, 20); b.vocab.y = c(1, 5); a.cards['一'] = { r: c(1, 2), w: c(4, 9) }; b.cards['一'] = { r: c(2, 3), w: c(1, 1) };
  a.trip[1] = { stamp: 9 }; b.trip[1] = { stamp: 7 }; b.trip[2] = { h: 1 }; a.exam = [{ at: 1 }]; b.exam = [{ at: 1 }, { at: 2 }]; a.log[5] = { n: 2, r: 9 }; b.log[5] = { n: 4, r: 1 };
  for (const m of [merge(a, b), merge(b, a)]) {
    assert.equal(m.vocab.x.reps, 5); assert.ok(m.vocab.y); assert.equal(m.cards['一'].r.reps, 2); assert.equal(m.cards['一'].w.reps, 4);
    assert.equal(m.trip[1].stamp, 7); assert.ok(m.trip[2].h); assert.equal(m.exam.length, 2); assert.deepEqual([m.log[5].n, m.log[5].r], [4, 9]);
  }
});
// Tên riêng cần tránh ghi ở tests/private.txt (không đưa lên repo), mỗi dòng một tên.
test('không để lộ tên thật trong nội dung công khai', { skip: !existsSync('tests/private.txt') && 'chưa có tests/private.txt' }, () => {
  const names = readFileSync('tests/private.txt', 'utf8').split('\n').map((x) => x.trim()).filter(Boolean);
  for (const f of ['phrases', 'extra', 'examdata', 'culture', 'today', 'examples', 'kana', 'grammar']) { const t = f === 'culture' ? '' : readFileSync(`js/${f}.js`, 'utf8'); for (const n of names) assert.ok(!t.includes(n), f); }
});
