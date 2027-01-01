import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PITCH } from '../js/pitchdata.js';
import { morae, high, accent, kanaHi, romajiHi, tell, load } from '../js/pitch.js';
import { VOCAB } from '../js/vocab.js';
import { KANJI } from '../js/data.js';

const flat = (h) => h.replace(/<em[^>]*>/g, '[').replace(/<\/em>/g, ']');
test('tách âm: âm ghép là một, っ ん ー đứng riêng', () => {
  assert.deepEqual(morae('きょう'), ['きょ', 'う']);
  assert.deepEqual(morae('がっこう'), ['が', 'っ', 'こ', 'う']);
  assert.deepEqual(morae('コーヒー'), ['コ', 'ー', 'ヒ', 'ー']);
  assert.deepEqual(high(3, 0), [1, 3]); assert.deepEqual(high(3, 1), [0, 1]); assert.deepEqual(high(4, 2), [1, 2]);
  assert.deepEqual(high(1, 0), [0, 0]); assert.deepEqual(high(1, 1), [0, 1]);
});
test('tô đúng như từ điển ghi', () => {
  const t = (w, r, k, ro) => { assert.equal(flat(kanaHi(w, r)), k); assert.equal(flat(romajiHi(w, r)), ro); };
  t('学校', 'がっこう', 'が[っこう]', 'ga[kkou]');
  t('中国', 'ちゅうごく', '[ちゅ]うごく', '[chu]ugoku');
  t('先生', 'せんせい', 'せ[んせ]い', 'se[nse]i');
  t('女の人', 'おんなのひと', 'お[んなのひと]', 'o[nna no hito]');
  t('勉強する', 'べんきょうする', 'べ[んきょうする]', 'be[nkyousuru]');
  assert.ok(kanaHi('女の人', 'おんなのひと').includes('drop') && !kanaHi('学校', 'がっこう').includes('drop'));
});
test('từ chưa đủ nguồn thì không tô và nói rõ', () => {
  for (const [w, r] of [['五分', 'ごふん'], ['二月', 'にがつ'], ['一万円', 'いちまんえん']]) {
    assert.equal(accent(w, r), undefined); assert.equal(kanaHi(w, r), r); assert.match(tell(w, r), /Chưa đủ nguồn/);
  }
});
test('số liệu khớp bảng nguồn; mỗi từ đã tô có hai nguồn hoặc có OJAD', () => {
  const rows = readFileSync('tools/pitch_sources.tsv', 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t'));
  const all = new Set([...VOCAB.flatMap(([, l]) => l), ...KANJI.flatMap((c) => c.words)].map((w) => `${w[0]}|${w[1]}`));
  assert.equal(rows.length, all.size);
  for (const [w, r, a, k, u, d, o] of rows) {
    assert.ok(all.has(`${w}|${r}`), w);
    if (a === '') { assert.equal(PITCH[`${w}|${r}`], undefined); continue; }
    assert.equal(PITCH[`${w}|${r}`], +a); assert.ok(+a >= 0 && +a <= morae(r).length, w);
    assert.ok([k, u, d, o].some((x) => x.split(',').includes(a)), w);
    assert.ok(o || [k, u, d].filter(Boolean).length > 1, w);
    const bare = (h) => h.replace(/<[^>]*>/g, ''); assert.equal(bare(kanaHi(w, r)), r);
    assert.equal((romajiHi(w, r).match(/<em/g) || []).length, morae(r).length === 1 && +a === 0 ? 0 : 1, w);
  }
});
test('từ ngoài danh sách lấy từ gói tải thêm', async () => {
  globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(readFileSync(u, 'utf8')) });
  assert.equal(accent('改札', 'かいさつ'), undefined);
  assert.equal(await load([['改札', 'かいさつ']]), true);
  assert.equal(accent('改札', 'かいさつ'), 0);
});
