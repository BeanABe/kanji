// Giai điệu chỉ dùng năm nốt của âm giai ヨナ抜き長音階 (giọng Fa) và vừa khít số ô nhịp để lặp vòng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TUNE, CHORDS, LOOP } from '../js/music.js';
test('giai điệu đủ 12 ô nhịp, chỉ gồm Fa Sol La Đô Rê', () => {
  assert.equal(TUNE.reduce((s, [, n]) => s + n, 0), CHORDS.length * 4);
  assert.ok(TUNE.every(([m]) => !m || [5, 7, 9, 0, 2].includes(m % 12)));
  assert.ok(LOOP > 40 && LOOP < 46);
});
