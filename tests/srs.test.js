import test from 'node:test';
import assert from 'node:assert/strict';
import { newCard, review, level, buildQueue, dayNumber } from '../js/srs.js';

test('khoảng ôn giãn dần khi nhớ', () => {
  let c = newCard(100), day = 100; const ivl = [];
  for (let i = 0; i < 6; i++) { c = review(c, 2, day); ivl.push(c.ivl); day = c.due; }
  assert.deepEqual(ivl.slice(0, 3), [1, 3, 7]);
  for (let i = 1; i < 6; i++) assert.ok(ivl[i] > ivl[i - 1]);
});

test('quên thì ôn lại ngay hôm đó, rồi về 1 ngày', () => {
  let c = { ivl: 20, ease: 2.3, reps: 5, lapses: 0, due: 50 };
  c = review(c, 0, 50);
  assert.equal(c.due, 50); assert.equal(c.lapses, 1);
  assert.equal(review(c, 2, 50).due, 51);
});

test('mức nhớ tính theo thẻ yếu hơn', () => {
  assert.equal(level(undefined), 0);
  assert.equal(level({ r: { ivl: 40 }, w: { ivl: 1 } }), 1);
  assert.equal(level({ r: { ivl: 40 }, w: { ivl: 30 } }), 3);
});

test('hàng đợi: ôn trước, chữ mới sau', () => {
  const at = (due) => ({ ...newCard(0), due });
  const q = buildQueue(['a', 'b', 'c', 'd'], { a: { r: at(9), w: at(12) }, b: { r: at(8), w: at(10) } }, 10, 1);
  assert.deepEqual(q, [{ t: 'read', k: 'b' }, { t: 'read', k: 'a' }, { t: 'write', k: 'b' }, { t: 'new', k: 'c' }]);
});

test('ngày đổi lúc nửa đêm giờ địa phương', () => {
  assert.equal(dayNumber(new Date(2027, 0, 2, 0, 1)) - dayNumber(new Date(2027, 0, 1, 23, 59)), 1);
});
