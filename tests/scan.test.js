import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KANJI } from '../js/data.js';
import { parseScan, PROMPT } from '../js/scan.js';
import { explain } from '../js/reading.js';
import { flatten, points, display } from '../js/kanji.js';
import { gradeStroke } from '../js/grader.js';

const PACK = Array.from({ length: 64 }, (_, i) => JSON.parse(readFileSync(new URL(`../data/k/${String(i).padStart(2, '0')}.json`, import.meta.url))));
const entry = (ch) => { const e = PACK[ch.codePointAt(0) % 64][ch]; return e && { on: e[0] ? e[0].split(',') : [], kun: e[1] ? e[1].split(',') : [], d: e[2] }; };
const table = (w) => Object.fromEntries([...w].map((c) => [c, entry(c)]).filter((x) => x[1]));
const type = (w, r) => explain(w, r, table(w))?.filter((x) => x.type).map((x) => x.type).join(' ');

test('từ thật trên biển hiệu, vé tàu, bản hướng dẫn đều khớp cách đọc', () => {
  const list = '北口 きたぐち,出口 でぐち,入口 いりぐち,改札口 かいさつぐち,乗車券 じょうしゃけん,特急券 とっきゅうけん,乗換 のりかえ,乗り換え のりかえ,指定席 していせき,自由席 じゆうせき,運賃 うんちん,切符 きっぷ,発車 はっしゃ,当日限り とうじつかぎり,途中下車 とちゅうげしゃ,立入禁止 たちいりきんし,止まれ とまれ,工事中 こうじちゅう,非常口 ひじょうぐち,取扱説明書 とりあつかいせつめいしょ,電源 でんげん,保証書 ほしょうしょ,警告 けいこく,閉じる とじる,受付 うけつけ,お手洗い おてあらい,往復 おうふく,片道 かたみち,窓口 まどぐち,割引 わりびき,時々 ときどき,降り口 おりぐち,払戻し はらいもどし,日付 ひづけ,階段 かいだん,必ず かならず';
  for (const x of list.split(',')) { const [w, r] = x.split(' '); assert.ok(explain(w, r, table(w)), x); }
});

test('từ ví dụ N5 khớp, trừ những từ đọc cả cụm', () => {
  const odd = [];
  for (const c of KANJI) for (const [w, r] of c.words) if (!explain(w, r, table(w))) odd.push(w + r);
  assert.deepEqual([...new Set(odd)], []);
});

test('biết mỗi chữ đọc theo on hay kun', () => {
  assert.equal(type('改札口', 'かいさつぐち'), 'on on kun');
  assert.equal(type('大学', 'だいがく'), 'on on');
  assert.equal(type('大きい', 'おおきい'), 'kun');
  assert.equal(type('日本語', 'にほんご'), 'riêng on');
});

test('cách đọc sai bị phát hiện', () => {
  for (const [w, r] of [['運賃', 'うんしん'], ['禁煙', 'きんいん'], ['北口', 'ぎたぐち'], ['出口', 'いりぐち'], ['注意', 'ちゅうい'.slice(0, 3)]]) {
    assert.equal(explain(w, r, table(w)), null, w + r);
  }
});

test('mọi kanji đều có nét đọc được, nét mẫu tự chấm đúng', () => {
  let n = 0;
  for (const p of PACK) for (const [ch, [, , d]] of Object.entries(p)) {
    const pts = d.map((s) => flatten(s));
    assert.ok(pts.every((q) => q.length > 1 && q.flat().every(Number.isFinite)), ch); n++;
  }
  assert.ok(n > 6600);
  for (const ch of '改札乗換券警議鬱龍') { const p = points(entry(ch).d); p.forEach((s, i) => assert.ok(gradeStroke(s, p, i, 1, p).ok, ch + (i + 1))); }
});

test('nét tính trong máy trùng với nét đã tạo sẵn cho N5', () => {
  for (const c of KANJI) points(c.d).forEach((s, i) => s.forEach((q, j) => assert.ok(Math.hypot(q[0] - c.p[i][j][0], q[1] - c.p[i][j][1]) < 0.5, c.k)));
});

test('hiện cách đọc gọn', () => {
  assert.deepEqual(display({ on: ['ホク'], kun: ['きた'] }), { on: 'ホク', kun: 'きた' });
  assert.equal(display({ on: [], kun: ['き.る', '-き.る'] }).kun, 'き(る)');
});

const good = { w: '改札口', r: 'カイサツグチ', vi: 'cửa soát vé', hv: 'Cải trát khẩu', kanji: [{ k: '改', hv: 'cải', vi: 'sửa' }, { k: '犬', hv: 'khuyển', vi: 'chó' }], ex: { ja: '改札口です。', r: 'かいさつぐちです。', vi: 'Đây là cửa soát vé.' } };
test('lọc câu trả lời của Claude', () => {
  const s = parseScan({ text: '改札口', vi: 'Cửa soát vé', words: [good, good, { w: 'トイレ', r: 'といれ', vi: 'nhà vệ sinh' }, { w: '北口', r: 'kitaguchi', vi: 'x' }, { w: '北口', r: 'きたぐち' }, null, 5] });
  assert.equal(s.words.length, 1);
  assert.equal(s.words[0].r, 'かいさつぐち');
  assert.deepEqual(s.words[0].kanji.map((k) => k.k), ['改']);
  assert.equal(s.words[0].sure, true);
  for (const bad of [null, [], 'x', { words: 'x' }, {}]) assert.deepEqual(parseScan(bad), { text: '', vi: '', words: [] });
  assert.equal(parseScan({ words: Array.from({ length: 30 }, (_, i) => ({ ...good, w: String.fromCharCode(0x4e00 + i) })) }).words.length, 12);
});

test('ví dụ trong lời nhắc đúng dạng app cần', () => {
  const s = parseScan(JSON.parse(PROMPT.match(/^\{"text":"北口.*$/m)[0]));
  assert.equal(s.words.length, 1);
  assert.ok(explain(s.words[0].w, s.words[0].r, table(s.words[0].w)));
});
