import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { PICS } from '../js/pics.js';
import { PHRASES } from '../js/phrases.js';
test('tranh nào cũng có tệp, có lời tả, đúng tình huống; không thừa tệp', () => {
  const keys = new Set(PHRASES.flatMap(([, l]) => l.map((s) => s.k)));
  for (const [k, [f, alt]] of Object.entries(PICS)) { assert.ok(keys.has(k), k); assert.ok(alt?.length > 8, f); assert.ok(existsSync(`img/s/${f}.webp`), f); }
  assert.deepEqual(new Set(Object.values(PICS).map(([f]) => f + '.webp')), new Set(readdirSync('img/s')));
  for (const [, l] of PHRASES) for (const s of l) assert.ok(PICS[s.k], 'thiếu tranh: ' + s.k);
  assert.equal(new Set(Object.values(PICS).map(([f]) => f)).size, 32);
});
