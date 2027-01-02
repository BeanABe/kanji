// Khóa học 47 chặng, mỗi chặng là một tỉnh, từ Hokkaido xuống Okinawa. File này chỉ tính toán, không vẽ.
import { KANJI } from './data.js';
import { VOCAB } from './vocab.js';
import { GRAMMAR } from './grammar.js';
import { PHRASES } from './phrases.js';
import { LESSONS as KANA } from './kana.js';
import { DRILLS, READS, TESTS } from './examdata.js';
import { PREFS } from './place.js';
import { CULTURE } from './culture.js';
import { wordId } from './store.js';

export const N = 47;
const id = (w) => wordId({ w: w[0], r: w[1] });
const split = (list, k) => Array.from({ length: k }, (_, i) => list.slice(Math.round((i * list.length) / k), Math.round(((i + 1) * list.length) / k)));

/* Từ vựng: xếp các chủ đề cho hợp đường đi, rồi chia đều cho 47 chặng. */
const FIRST = ['Chào hỏi', 'Số đếm', 'Từ chỉ và từ hỏi', 'Người và gia đình', 'Sống và làm việc ở Nhật', 'Đồ vật', 'Ăn uống', 'Giờ và khoảng thời gian', 'Nơi chốn', 'Đếm đồ vật và người', 'Động từ nhóm 1', 'Thời gian', 'Động từ nhóm 2', 'Động từ nhóm 3', 'Tính từ đuôi い', 'Đi lại', 'Phương hướng', 'Tính từ đuôi な', 'Ngày và tháng', 'Trạng từ và từ nối', 'Bát đĩa và món ăn', 'Trong thành phố', 'Trong nhà'];
const themes = [...FIRST.map((t) => VOCAB.find((v) => v[0] === t)), ...VOCAB.filter((v) => !FIRST.includes(v[0]))];
const WORDS = split(themes.flatMap(([t, l]) => l.map((w) => [t, w])), N);

/* Chữ: 12 chặng đầu học kana, sau đó học kanji. */
const KANA_AT = [['h1', 'h2'], ['h3', 'h4'], ['h5', 'h6'], ['h7', 'h8'], ['h9', 'h10'], ['h11', 'h12'], ['k1'], ['k2'], ['k3'], ['k4'], ['k5'], ['k6']];
const KANJI_AT = split(KANJI.map((c) => c.k), N - KANA_AT.length);

/* Ngữ pháp: 41 bài, mỗi chặng một bài, từ chặng 6 đến chặng 46. Câu đơn và trợ từ trước, chia thể phức tạp sau. */
const GRAM = GRAMMAR.flatMap(([, l]) => l);
const GRAM_ORDER = 'n-desu p-ko p-wa q-word adj-i adj-na adj-noun v-group v-masu p-wo p-ni p-aru counter p-kara p-ne masho tai ni-iku p-dake v-te kudasai teiru temoii mou kara node v-dict v-nai nakereba mae noga yori naru v-ta koto hou tari tsumori deshou plain spoken'.split(' ');
const GRAM_AT = new Map(GRAM_ORDER.map((k, i) => [6 + i, k]));

/* Tình huống: thứ tự tùy lý do sang Nhật. */
const ORDER = 'tk-basic go-airport tk-again go-home sm-pay sm-conbini go-trash rs-order sm-point tr-train tk-neighbor tr-way go-sim wk-greet sm-find go-bank rs-pay af-hospital tr-bus sm-bag wk-ask af-office go-work af-drug sm-clothes wk-chat af-post sm-self wk-off tk-fest af-sos wk-report go-interview wk-phone kd-drop kd-bring kd-sick es-school es-club'.split(' ');
const UP = { work: ['go-interview', 'go-work', 'wk-greet', 'wk-ask', 'wk-off', 'wk-report', 'wk-chat'], study: ['tk-chat', 'rs-order', 'tk-neighbor', 'go-bank', 'wk-chat', 'go-interview'], family: ['kd-drop', 'kd-bring', 'kd-sick', 'es-school', 'es-club', 'af-hospital', 'af-office'], love: ['rs-order', 'rs-pay', 'tr-train', 'tr-way', 'tk-fest', 'sm-clothes'] };
export const WHY = [['work', 'Sang Nhật làm việc', '働'], ['study', 'Sang Nhật du học', '学'], ['family', 'Sống cùng gia đình ở Nhật', '家'], ['love', 'Thích tiếng Nhật và văn hóa Nhật', '和']];
export function talkOrder(why) {
  const keys = PHRASES.flatMap(([, s]) => s.map((x) => x.k)), base = ORDER.filter((k) => keys.includes(k)), up = (UP[why] || []).filter((k) => base.includes(k));
  const rest = base.filter((k) => !up.includes(k)), out = rest.splice(0, 4); // bốn tình huống đầu ai cũng cần
  while (rest.length || up.length) { if (up.length) out.push(up.shift()); if (rest.length) out.push(rest.shift()); }
  return out;
}

/* Luyện nghe kiểu đề thi: 3 câu mỗi chặng, xen với bài đọc ngắn. */
const DRILL_AT = new Map(split(DRILLS.map((_, i) => i), 13).map((l, i) => [8 + i * 3, l]));
const READ_AT = new Map(READS.map((_, i) => [10 + i * 4 - (i > 4 ? 1 : 0), i]));
const TEST_AT = new Map([[40, 0], [47, 1]].slice(0, TESTS.length));

const cache = {};
/** 47 chặng cho một người học. */
export function stages(why = '') {
  return (cache[why] ??= PREFS.slice().sort((a, b) => a.n - b.n).map((p, i) => {
    const n = i + 1, talk = talkOrder(why)[i];
    return { n, p, c: CULTURE[i], kana: KANA_AT[i] || null, kanji: KANJI_AT[i - KANA_AT.length] || null, words: WORDS[i].map((x) => x[1]), topic: [...new Set(WORDS[i].map((x) => x[0]))], gram: GRAM_AT.get(n) || null, talk: talk || null, drill: DRILL_AT.get(n) || null, read: READ_AT.get(n) ?? null, test: TEST_AT.get(n) ?? null };
  }));
}
export const gramOf = (k) => GRAM.find((l) => l.k === k);
export const talkOf = (k) => PHRASES.flatMap(([, s]) => s).find((s) => s.k === k);

/** Các việc của một chặng, kèm đã xong hay chưa. done tính từ tiến độ thật nên học ở đâu cũng được tính. */
export function steps(s, db) {
  const t = db.trip[s.n] || {}, out = [];
  const kanaOk = (k) => { const l = KANA.find((x) => x.k === k); return db.set.kana === true || (l.cs.length ? l.cs.every((c) => db.kana[c]) : !!db.kana[k]); };
  if (s.kana) out.push({ k: 'kana', t: 'Bảng chữ', d: s.kana.map((k) => KANA.find((x) => x.k === k).t).join(', '), m: 8, done: s.kana.every(kanaOk), next: s.kana.find((k) => !kanaOk(k)) || s.kana[0] });
  if (s.kanji) out.push({ k: 'kanji', t: 'Chữ Hán mới', d: s.kanji.join(' '), ja: 1, m: 5, done: s.kanji.every((k) => db.cards[k]) });
  const left = s.words.filter((w) => !db.vocab[id(w)]).length;
  out.push({ k: 'words', t: `${s.words.length} từ mới`, d: s.topic.join(', '), m: 5, done: left === 0, part: s.words.length - left });
  if (s.gram) out.push({ k: 'gram', t: 'Ngữ pháp', d: gramOf(s.gram).t, m: 5, done: (db.gram[s.gram]?.best || 0) >= 0.8 });
  if (s.talk) out.push({ k: 'talk', t: 'Tình huống', d: talkOf(s.talk).t, m: 5, done: (db.talk[s.talk]?.best || 0) >= 0.8 });
  out.push({ k: 'hear', t: 'Luyện tai', d: 'Nghe và chọn nghĩa', m: 2, done: !!t.h });
  if (s.drill) out.push({ k: 'drill', t: 'Nghe kiểu đề thi', d: `${s.drill.length} câu`, m: 3, done: !!t.d });
  if (s.read !== null) out.push({ k: 'read', t: 'Đọc hiểu', d: 'Một bài ngắn', m: 2, done: !!t.r });
  if (s.test !== null) out.push({ k: 'test', t: 'Thi thử N5', d: TESTS[s.test].t, m: 90, done: db.exam.some((e) => e.t === s.test && e.full) });
  return out;
}
/** Chặng đang đi: chặng đầu tiên chưa xong hoặc chưa đóng dấu. */
export function current(list, db) {
  return list.find((s) => !db.trip[s.n]?.stamp) || null;
}
export { id as vid };
