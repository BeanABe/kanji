import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, OTHERS, UNITS, CHARS } from '../js/places.js';
import { SHAPES } from '../js/mapdata.js';
import { PREFS, WORDS, makeQuiz, mapSvg } from '../js/place.js';
import { morae, accent } from '../js/pitch.js';
import { KANJI } from '../js/data.js';

test('đủ 47 tỉnh theo mã 01 đến 47, chia 8 vùng', () => {
  assert.deepEqual(PREFS.map((p) => p.n), Array.from({ length: 47 }, (_, i) => i + 1));
  assert.deepEqual(REGIONS.map((g) => g.l.length), [1, 6, 7, 9, 7, 5, 4, 8]);
  const end = (c) => PREFS.filter((p) => p.w.endsWith(c)).length;
  assert.deepEqual(['都', '道', '府', '県'].map(end), [1, 1, 2, 43]);
});
test('cách đọc khớp đuôi, Hán Việt đủ từng chữ, giọng nằm trong tên', () => {
  for (const p of PREFS) {
    assert.ok(p.r.endsWith({ 都: 'と', 道: 'どう', 府: 'ふ', 県: 'けん' }[p.w.at(-1)]), p.w);
    assert.equal(p.hv.split(' ').length, [...p.s].length, p.w);
    assert.match(p.r + p.capR, /^[ぁ-ん]+$/); assert.ok(accent(p.w, p.r) <= morae(p.r).length && accent(p.s, p.sr) <= morae(p.sr).length);
    if (p.n !== 1) assert.equal(p.a, p.n === 13 ? 3 : morae(p.sr).length, p.w + ': tên đủ hạ giọng ngay trước 県, 府');
  }
  assert.equal(accent('中国', 'ちゅうごく'), 1); // nghĩa là nước Trung Quốc trong phần Từ mới, không được đổi
});
test('chữ nào trong tên cũng có Hán Việt và nghĩa', () => {
  const n5 = new Set(KANJI.map((c) => c.k));
  for (const p of [...PREFS, ...REGIONS, ...OTHERS, ...UNITS]) for (const ch of p.w) assert.ok(n5.has(ch) || CHARS[ch]?.length === 2, ch);
});
test('bản đồ có hình của cả 47 tỉnh, tâm nằm trong khung', () => {
  assert.equal(Object.keys(SHAPES).length, 47);
  for (const [n, [x1, y1, x2, y2, x, y, d]] of Object.entries(SHAPES)) assert.ok(x >= x1 && x <= x2 && y >= y1 && y <= y2 && d.startsWith('M'), n);
  assert.ok(!/NaN|undefined/.test(mapSvg({ names: 'region', tap: true }) + mapSvg({ names: 'pref' }) + mapSvg({ hot: [47], on: [] })));
});
test('đố vui: bốn đáp án khác nhau, có đáp án đúng', () => {
  for (let i = 0; i < 30; i++) for (const q of makeQuiz(PREFS, 10)) { assert.equal(new Set(q.options.map((o) => o.n)).size, 4); assert.ok(q.options.includes(q.p)); }
  assert.equal(new Set(WORDS.map((w) => w[0])).size, 47 + 7 + OTHERS.length);
});
