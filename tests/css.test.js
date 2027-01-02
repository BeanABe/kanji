// Hai @keyframes trùng tên thì cái sau đè cái trước: từng làm số thứ tự nét biến mất.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css = readFileSync('css/app.css', 'utf8');
test('không có hiệu ứng trùng tên, hiệu ứng nào dùng cũng có', () => {
  const names = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  const used = [...css.matchAll(/animation:\s*([a-z][\w-]*)/g)].map((m) => m[1]).filter((n) => n !== 'none');
  for (const n of used) assert.ok(names.includes(n), n);
});
