import test from 'node:test';
import assert from 'node:assert/strict';
import { GRAMMAR } from '../js/grammar.js';
import { VOCAB } from '../js/vocab.js';
import { makeQuestions, formName, wordMatch } from '../js/tracks.js';

let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

test('bài nào cũng ra đủ câu hỏi, mỗi câu đúng một đáp án, không lặp', () => {
  for (const [, ls] of GRAMMAR) for (const l of ls) for (let t = 0; t < 30; t++) {
    const qs = makeQuestions(l, 8, rnd);
    assert.ok(qs.length >= (l.q ? l.q.length : 8), l.k + qs.length);
    assert.equal(new Set(qs.map((q) => q.key)).size, qs.length, l.k);
    for (const q of qs) { assert.equal(new Set(q.options).size, q.options.length, l.k); assert.ok(q.options.includes(q.answer)); if (q.given) assert.ok(!(q.given === q.answer), l.k + q.given); }
  }
});
test('tên thể', () => {
  assert.equal(formName('p+', '5'), 'Lịch sự: khẳng định, hiện tại hoặc tương lai');
  assert.equal(formName('pp-', 'i'), 'Lịch sự: quá khứ phủ định');
  assert.equal(formName('sp+', '1'), 'Thể た');
});
test('tìm từ', () => {
  const all = VOCAB.flatMap((g) => g[1]), f = (q) => all.filter((w) => wordMatch(w, q)).map((w) => w[0]);
  assert.ok(f('taberu').includes('食べる')); assert.ok(f('たべる').includes('食べる')); assert.ok(f('uong').includes('飲む')); assert.ok(f('食').includes('食べ物')); assert.equal(f('zzz').length, 0);
});
