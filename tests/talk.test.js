import test from 'node:test';
import assert from 'node:assert/strict';
import { PHRASES } from '../js/phrases.js';
import { GRAMMAR, KEYS } from '../js/grammar.js';
import { VOCAB } from '../js/vocab.js';
import { makeTalk, findPhrases } from '../js/talk.js';
import { romajiLine, romajiWord, bare, star, hi } from '../js/text.js';

const STOPS = PHRASES.flatMap(([, s]) => s);
const all = STOPS.flatMap((s) => [...s.hear.flatMap((h) => [[...h.s, h.vi], ...h.a]), ...s.say.flatMap((x) => Object.values(x.w).map((w) => [...w, x.vi])), ...s.talk.flatMap((t) => t.l.map((l) => l.slice(1)))]);
const stars = (s) => (s.match(/\*/g) || []).length;

test('romaji của câu: trợ từ đọc đúng và viết rời', () => {
  assert.equal(romajiLine('きのう~は とうきょう~へ いきました。'), 'kinou wa toukyou e ikimashita.');
  assert.equal(romajiLine('は~を みがきます。'), 'ha o migakimasu.');
  assert.equal(romajiLine('*ポイント カード*~は おもち~です~か。'), '*pointo kaado* wa omochi desu ka.');
  assert.equal(romajiWord('はは'), 'haha');
  assert.equal(romajiWord('こんにちは'), 'konnichiwa');
  assert.equal(romajiWord('フォーク'), 'fooku');
  assert.equal(romajiWord('ありがとうございます'), 'arigatou gozaimasu');
});
test('mọi câu có cách đọc kana, từ khóa khớp và romaji chỉ gồm chữ Latinh', () => {
  assert.ok(all.length > 1000);
  for (const [jp, yomi, vi] of all) {
    assert.ok(!/[一-龯]/.test(yomi), jp + ' ' + yomi);
    assert.equal(stars(jp), stars(yomi), jp + ' ' + yomi);
    assert.equal(stars(jp) % 2 + stars(vi) % 2, 0, jp);
    assert.match(romajiLine(yomi), /^[a-zA-Z*\s.,?!・-]+$/, jp);
  }
  for (const [, ws] of VOCAB) for (const w of ws) assert.match(romajiWord(w[1]), /^[a-z\s.,?!~〜()-]+$/, w[1]);
});
test('từ khóa ngữ pháp có mặt trong ví dụ', () => {
  for (const [, ls] of GRAMMAR) for (const l of ls) {
    assert.equal(KEYS[l.k].length, l.ex.length, l.k);
    l.ex.forEach(([jp, yo, vi], i) => KEYS[l.k][i].split('+').forEach((k) => {
      const [j, v] = k.split('='), [p, r = p] = j.split('/');
      assert.notEqual(star(jp, p), jp, jp + p); assert.notEqual(star(yo, r), yo, yo + r); if (v) assert.notEqual(star(vi, v), vi, vi + v);
    }));
  }
  assert.equal(hi('<b>*a*'), '&lt;b&gt;<mark>a</mark>');
});
test('câu hỏi: đủ số câu, có đúng một đáp án, lựa chọn không trùng', () => {
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const s of STOPS) for (let n = 0; n < 5; n++) {
    const qs = makeTalk(s, 8, r);
    assert.equal(qs.length, 8, s.k);
    for (const q of qs) {
      const t = q.options.map((o) => bare(Array.isArray(o) ? o[0] : o));
      assert.ok(t.length >= 3, s.k); assert.equal(new Set(t).size, t.length, t.join()); assert.equal(q.options.filter((o) => o === q.answer).length, 1);
    }
  }
});
test('xáo trộn chạy được khi không truyền nguồn ngẫu nhiên', async () => { const { shuffle } = await import('../js/conj.js'); assert.equal(shuffle([1, 2, 3]).length, 3); });
test('tìm câu bằng tiếng Việt, kana, romaji, chữ Nhật', () => {
  for (const q of ['tích điểm', 'tich diem', 'ポイントカード', 'pointokaado', 'fukuro']) assert.ok(findPhrases(q).length > 0, q);
  assert.equal(findPhrases('zzzqq').length, 0);
});
