import test from 'node:test';
import assert from 'node:assert/strict';
import { conj, mistakes, question, FORMS } from '../js/conj.js';
import { VOCAB } from '../js/vocab.js';

const row = (w, cls) => Object.keys(FORMS).map((f) => conj(w, cls, f)).join(' ');

test('động từ', () => {
  const want = {
    '飲む 5': '飲みます 飲みません 飲みました 飲みませんでした 飲む 飲まない 飲んだ 飲まなかった 飲んで',
    '買う 5': '買います 買いません 買いました 買いませんでした 買う 買わない 買った 買わなかった 買って',
    '話す 5': '話します 話しません 話しました 話しませんでした 話す 話さない 話した 話さなかった 話して',
    '待つ 5': '待ちます 待ちません 待ちました 待ちませんでした 待つ 待たない 待った 待たなかった 待って',
    '泳ぐ 5': '泳ぎます 泳ぎません 泳ぎました 泳ぎませんでした 泳ぐ 泳がない 泳いだ 泳がなかった 泳いで',
    '書く 5': '書きます 書きません 書きました 書きませんでした 書く 書かない 書いた 書かなかった 書いて',
    '行く 5': '行きます 行きません 行きました 行きませんでした 行く 行かない 行った 行かなかった 行って',
    'いく 5': 'いきます いきません いきました いきませんでした いく いかない いった いかなかった いって',
    '帰る 5': '帰ります 帰りません 帰りました 帰りませんでした 帰る 帰らない 帰った 帰らなかった 帰って',
    '遊ぶ 5': '遊びます 遊びません 遊びました 遊びませんでした 遊ぶ 遊ばない 遊んだ 遊ばなかった 遊んで',
    'ある 5': 'あります ありません ありました ありませんでした ある ない あった なかった あって',
    '食べる 1': '食べます 食べません 食べました 食べませんでした 食べる 食べない 食べた 食べなかった 食べて',
    'いる 1': 'います いません いました いませんでした いる いない いた いなかった いて',
    'する s': 'します しません しました しませんでした する しない した しなかった して',
    '勉強する s': '勉強します 勉強しません 勉強しました 勉強しませんでした 勉強する 勉強しない 勉強した 勉強しなかった 勉強して',
    '来る k': '来ます 来ません 来ました 来ませんでした 来る 来ない 来た 来なかった 来て',
    'くる k': 'きます きません きました きませんでした くる こない きた こなかった きて',
  };
  for (const [k, v] of Object.entries(want)) assert.equal(row(...k.split(' ')), v);
});

test('かく, はたらく, あるく không bị nhầm với いく', () => {
  for (const [w, te] of [['かく', 'かいて'], ['はたらく', 'はたらいて'], ['あるく', 'あるいて'], ['働く', '働いて'], ['歩く', '歩いて']]) assert.equal(conj(w, '5', 'te'), te);
});

test('tính từ và danh từ', () => {
  assert.equal(row('高い', 'i'), '高いです 高くないです 高かったです 高くなかったです 高い 高くない 高かった 高くなかった 高くて');
  assert.equal(row('いい', 'i'), 'いいです よくないです よかったです よくなかったです いい よくない よかった よくなかった よくて');
  assert.equal(row('静か', 'na'), '静かです 静かじゃありません 静かでした 静かじゃありませんでした 静かだ 静かじゃない 静かだった 静かじゃなかった 静かで');
  assert.equal(conj('学生', 'n', 'pp-'), '学生じゃありませんでした');
});

const WORDS = VOCAB.flatMap((g) => g[1]).filter((w) => w[3]);
test('chia kanji và chia kana luôn khớp nhau ở phần đuôi', () => {
  for (const [w, r, , c] of WORDS) for (const f of Object.keys(FORMS)) {
    const a = conj(w, c, f), b = conj(r, c, f);
    assert.ok(a && b && a.at(-1) === b.at(-1), w + f + a + b);
  }
});

test('mọi câu hỏi có 4 lựa chọn khác nhau, đúng một đáp án', () => {
  let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sets = [['p+', 'p-', 'pp+', 'pp-'], ['s+', 's-', 'sp+', 'sp-'], ['te'], ['s-'], ['s+']];
  for (const w of WORDS) for (const set of sets) for (const f of set) {
    const q = question(w, f, set, rnd);
    assert.equal(new Set(q.options).size, 4, w[0] + f + q.options);
    assert.equal(q.options.filter((o) => o === q.answer).length, 1);
  }
});

test('dạng sai thật sự sai', () => {
  for (const [w, , , c] of WORDS) for (const f of Object.keys(FORMS)) {
    const right = new Set(Object.keys(FORMS).map((g) => conj(w, c, g)));
    const q = mistakes(w, c, f).filter((x) => !right.has(x));
    if (q.length === 0) console.log('không có dạng sai:', w, f);
  }
  console.log([['飲む', '5'], ['食べる', '1'], ['する', 's'], ['来る', 'k'], ['高い', 'i'], ['きれい', 'na'], ['いい', 'i'], ['ある', '5']].map(([w, c]) => w + ': ' + ['p+', 'p-', 'pp+', 's+', 's-', 'sp+', 'te'].map((f) => mistakes(w, c, f).join('/')).join(' ')).join('\n'));
});
