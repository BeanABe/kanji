import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KANJI } from '../js/data.js';
import { points } from '../js/kanji.js';
import { placeNumbers, clearance, inkPoints, numberedWidth, numberScale } from '../js/numbers.js';

function bad(p) {
  const k = numberScale(p.length), half = numberedWidth(p.length) / 2, ink = inkPoints(p), at = placeNumbers(p, half), out = [];
  at.forEach((q, i) => {
    if (clearance(q.x, q.y, i + 1, ink, half, k) < 0) out.push(i + 1);
    at.slice(0, i).forEach((r) => { if (Math.abs(q.x - r.x) < 5 * k && Math.abs(q.y - r.y) < 6.2 * k) out.push('số ' + (i + 1)); });
  });
  return { out, far: Math.max(...at.map((q, i) => Math.hypot(q.x - p[i][0][0], q.y - p[i][0][1]))) };
}

test('số thứ tự không đè lên nét hay số khác, với mọi chữ N5', () => {
  const list = KANJI.map((c) => [c.k, bad(c.p)]).filter(([, b]) => b.out.length);
  console.log('xa nhất:', KANJI.map((c) => [c.k, +bad(c.p).far.toFixed(1)]).sort((a, b) => b[1] - a[1]).slice(0, 8).join(' '));
  assert.deepEqual(list.map(([k, b]) => k + b.out), []);
});

test('chữ ngoài N5: hầu hết không đè', () => {
  let n = 0, hit = 0; const ex = [];
  for (const i of [3, 17, 40]) {
    const pack = JSON.parse(readFileSync(new URL(`../data/k/${String(i).padStart(2, '0')}.json`, import.meta.url)));
    for (const [k, [, , d]] of Object.entries(pack)) { n++; const b = bad(points(d)); if (b.out.length) { hit++; ex.push(k + d.length); } }
  }
  console.log(`đè ở ${hit}/${n} chữ:`, ex.slice(0, 30).join(' '));
  assert.ok(hit / n < 0.1);
});
