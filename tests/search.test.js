import test from 'node:test';
import assert from 'node:assert/strict';
import { KANJI } from '../js/data.js';
import { buildIndex, search, toRomaji, readingKey } from '../js/search.js';

const ix = buildIndex(KANJI);
const find = (q) => search(ix, q).map((c) => c.k).join('');
const first = (q) => find(q)[0];

test('kana sang romaji', () => {
  const want = { がっこう: 'gakkou', しゅっちょう: 'shucchou', にゅうがく: 'nyuugaku', 'ジン, ニン': 'jin, nin', 'ひと(つ)': 'hito(tsu)', 'よっ(つ)': 'yo(ttsu)', りょこう: 'ryokou', ふじさん: 'fujisan', いっち: 'icchi', コーヒー: 'koohii' };
  for (const [k, v] of Object.entries(want)) assert.equal(toRomaji(k), v);
});

test('mọi cách đọc đều đổi được hết sang romaji', () => {
  for (const c of KANJI) for (const r of [c.on, c.kun, ...c.words.map((w) => w[1])]) assert.match(toRomaji(r), /^[a-z(), ]*$/, r);
});

test('tìm bằng romaji, hiragana, katakana cho cùng kết quả', () => {
  for (const q of ['gaku', 'がく', 'ガク', 'ｶﾞｸ', 'GAKU', 'ｇａｋｕ']) assert.equal(first(q), '学', q);
  for (const q of ['mizu', 'みず', 'ミズ']) assert.equal(first(q), '水', q);
});

test('các lối gõ romaji khác nhau', () => {
  for (const q of ['juu', 'jū', 'ju', 'zyuu', 'jyuu', 'じゅう']) assert.equal(first(q), '十', q);
  for (const q of ['tsuchi', 'tuti', 'つち']) assert.equal(first(q), '土', q);
  for (const q of ['gakko', 'gakkou', 'gakkō', 'がっこう']) assert.equal(first(q), '学', q);
  assert.equal(readingKey('syougakusei'), readingKey('しょうがくせい'));
  assert.ok(find('hutatu').includes('二'));
  assert.ok(find('shi').slice(0, 2) === '四子');
});

test('đang gõ dở vẫn có kết quả', () => {
  for (const q of ['g', 'ga', 'gak', 'がｋ', 'がk']) assert.ok(find(q).includes('学'), q);
  for (const q of ['ts', 'tsu', 'tsuk', 'tsuki']) assert.ok(find(q).includes('月'), q);
});

test('bộ gõ Telex ăn mất chữ w', () => {
  assert.equal(first('kawa'), '川');
  assert.equal(first('kăa'), '川');
});

test('tìm bằng kun có và không có okurigana', () => {
  for (const q of ['おお', 'おおきい', 'ookii']) assert.equal(first(q), '大', q);
  for (const q of ['いく', 'iku']) assert.equal(first(q), '行', q);
});

test('tìm bằng Hán Việt và nghĩa, có dấu hoặc không dấu', () => {
  for (const q of ['học', 'hoc', 'Học']) assert.equal(first(q), '学', q);
  for (const q of ['hỏa', 'hoả', 'lửa', 'lua']) assert.equal(first(q), '火', q);
  assert.equal(find('hoa').slice(0, 2), '花火');
  for (const q of ['thủy', 'thuỷ', 'nước']) assert.equal(first(q), '水', q);
  assert.ok(find('ngày').includes('日'));
  assert.ok(find('ngân hàng').includes('行'));
  assert.ok(find('đại').startsWith('大'));
  assert.ok(!find('sống').includes('川'), 'có dấu thì phân biệt sống và sông');
});

test('tìm bằng kanji', () => {
  assert.equal(first('学'), '学');
  assert.equal(find('学生').slice(0, 2), '学生');
  assert.ok(find('学').includes('大'), 'kèm chữ có từ ví dụ chứa 学');
});

test('ô trống trả về tất cả, gõ linh tinh không ra gì', () => {
  assert.equal(search(ix, '  ').length, KANJI.length);
  for (const q of ['qqq', '123', '<>', '(', '犬']) assert.equal(find(q), '', q);
});

test('mọi chữ đều tìm được bằng chính cách đọc của nó', () => {
  for (const c of KANJI) for (const r of `${c.on}, ${c.kun}`.split(', ').filter(Boolean)) {
    const k = r.replace(/[()]/g, '');
    assert.ok(find(k).includes(c.k), c.k + k);
    assert.ok(find(toRomaji(k)).includes(c.k), c.k + toRomaji(k));
  }
});
