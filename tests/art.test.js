// Mọi cánh tay trong tranh phải nằm trong tầm với thật và cổ tay không gập quá mức.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOG, BODY } from '../tools/art/kit.mjs';
import { SCENES } from '../tools/art/scenes.mjs';
import { MORE } from '../tools/art/scenes2.mjs';
import { REST } from '../tools/art/scenes3.mjs';
import { GO } from '../tools/art/scenes4.mjs';
const ALL = Object.entries({ ...SCENES, ...MORE, ...REST, ...GO });

test('tỷ lệ bắp tay : cẳng tay : bàn tay xấp xỉ 5 : 4 : 3', () => {
  const sum = BODY.upper + BODY.fore + BODY.hand;
  [[BODY.upper, 5], [BODY.fore, 4], [BODY.hand, 3]].forEach(([v, n]) => assert.ok(Math.abs(v / sum - n / 12) < .01));
});
test('đồ vật luôn nằm giữa tay áo và bàn tay: 35 tranh có người cầm đồ', () => {
  const held = ALL.filter(([, draw]) => { LOG.length = 0; draw(); return LOG.some((a) => a.hand.endsWith('.b')); }).map(([k]) => k);
  assert.deepEqual(ALL.map(([k]) => k).filter((k) => !held.includes(k)).sort(), ['basic', 'club', 'greet', 'newYear']);
});
test('39 tranh: tay không dài quá, cổ tay gập dưới 45 độ', () => {
  assert.equal(ALL.length, 39);
  for (const [k, draw] of ALL) {
    LOG.length = 0; const svg = draw();
    assert.ok(LOG.length >= 2, k + ': thiếu tay');
    for (const a of LOG) { assert.ok(a.need <= .985, `${k}: tay phải với ${a.need.toFixed(2)} lần chiều dài`); assert.ok(Math.abs(a.ha) <= 45, k + ': cổ tay gập quá'); }
    assert.ok(!/NaN|undefined/.test(svg), k + ': số liệu vẽ bị lỗi');
  }
});
