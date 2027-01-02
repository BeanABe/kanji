// Đo mức báo lỗi oan trên chữ do người thật viết tay, chứ không chỉ trên chữ máy tạo ra.
// tests/hand.json: 101 chữ N5 rút từ bộ mẫu viết tay của Kanji Canvas (MIT, http://github.com/asdfjkl/kanjicanvas),
// đổi về ô 109 x 109, mỗi nét 12 điểm, đã xếp lại theo thứ tự nét KanjiVG. Giấy phép: tests/hand.LICENSE.txt
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KANJI } from '../js/data.js';
import { gradeStroke, LEVELS } from '../js/grader.js';

const HAND = JSON.parse(readFileSync(new URL('./hand.json', import.meta.url)));
const BY = Object.fromEntries(KANJI.map((c) => [c.k, c]));
const pairs = (a) => a.reduce((o, v, i) => (i % 2 ? o[o.length - 1].push(v) : o.push([v]), o), []);

// Viết cả chữ với cỡ k, lệch (dx, dy) so với ô; trả về phần trăm nét bị từ chối
function refused(level, k, dx, dy) {
  let bad = 0, n = 0;
  for (const [ch, strokes] of Object.entries(HAND)) {
    const mine = strokes.map((s) => pairs(s).map(([x, y]) => [54.5 + (x - 54.5) * k + dx, 54.5 + (y - 54.5) * k + dy])), drawn = [];
    mine.forEach((s, i) => { n++; if (!gradeStroke(s, BY[ch].p, i, LEVELS[level], drawn, ch).ok) bad++; drawn.push(s); });
  }
  return 100 * bad / n;
}

test('đủ dữ liệu chữ viết tay', () => assert.ok(Object.keys(HAND).length >= 100));
for (const [name, ...at] of [['viết bình thường', 1, 0, 0], ['viết nhỏ còn 75%', 0.75, 0, 0], ['viết nhỏ và lệch góc', 0.8, 10, -10], ['viết lệch xuống dưới', 1, 0, 14], ['viết to', 1.12, -5, 5]]) {
  test(`chữ viết tay thật, ${name}: từ chối oan dưới 1% số nét`, () => {
    for (const level of ['easy', 'normal']) { const p = refused(level, ...at); assert.ok(p < 1, `${level}: ${p.toFixed(2)}%`); }
  });
}
