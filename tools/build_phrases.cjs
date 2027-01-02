#!/usr/bin/env node
// Dựng js/phrases.js từ tools/phrases.txt: tự thêm cách đọc kana, tách theo cụm từ.
// Cần kuromoji: npm i --no-save kuromoji   (hoặc KUROMOJI=/đường/dẫn/node_modules/kuromoji)
const fs = require('fs'), path = require('path');
const dir = process.env.KUROMOJI || path.dirname(require.resolve('kuromoji/package.json'));
const ROOT = path.join(__dirname, '..');
const hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
// Từ mà từ điển đọc sai hoặc không có
const FIX = [
  ...Object.entries({ 試着: 'しちゃく', お一人様: 'おひとりさま', お降り: 'おおり', もう少し: 'もう~すこし', もう一度: 'もう~いちど', 一人: 'ひとり', 二人: 'ふたり', 四人: 'よにん', 明後日: 'あさって', 六百: 'ろっぴゃく', 八百: 'はっぴゃく', 八千: 'はっせん', 一本: 'いっぽん', 一冊: 'いっさつ', 一個: 'いっこ', 一匹: 'いっぴき', 一週間: 'いっしゅうかん', 一階: 'いっかい', 三階: 'さんがい', 四時: 'よじ', 一分: 'いっぷん', 一か月: 'いっかげつ', 何月: 'なんがつ', 大勢: 'おおぜい', 七月七日: 'しちがつ~なのか', 誰か: 'だれか', 何名様: 'なんめいさま', 一点: 'いってん', 一回: 'いっかい', 三日前: 'みっかまえ', 一括: 'いっかつ',
    三千: 'さんぜん', 三百: 'さんびゃく', 何曜日: 'なんようび', 一つ上: 'ひとつうえ', この間: 'このあいだ', 九時: 'くじ', 辛い: 'からい', 取り皿: 'とりざら', かぜ薬: 'かぜぐすり',
    度八分: 'ど はちぶ', 度五分: 'ど ごぶ', 五十分: 'ごじゅっぷん', 三十分: 'さんじゅっぷん', 時十五分: 'じ じゅうごふん', 十分: 'じゅっぷん' }).map(([w, r]) => [new RegExp(w, 'g'), r]),
  [/(?<=[番り次]の|\*の|できる)方/g, 'かた'], [/他(?=に)/g, 'ほか'], [/日本(?!語)/g, 'にほん'], [/来(?=られ)/g, 'こ'],
  [/何(?=で|と|て|の)/g, 'なん'], [/角(?=を)/g, 'かど'], [/弾(?=き)/g, 'ひ'], [/(?<=早く)開(?=き)/g, 'あ'], [/いかが/g, 'いかが'],
];
const KATA = /^[ァ-ヶー]+$/, MARK = '、。？！?!・「」';

// Trợ từ và です, だ viết rời trong romaji; て, で, ば nối động từ thì viết liền.
const loose = (t, prev) => (t.p === '助詞' && !(t.d === '接続助詞' && /^(て|で|ば|ちゃ)$/.test(t.s)) && !/^(たり|だり)$/.test(t.s)) || (t.p === '助動詞' && ['です', 'だ'].includes(t.b) && !(prev.p === '助動詞' && prev.s === 'ん')) || (t.p === '動詞' && t.d === '非自立' && /^[てで]$/.test(prev.s)) || (t.p === '名詞' && t.d === '非自立') || (t.p === '動詞' && ['する', 'なさる', 'いたす'].includes(t.b) && prev.p === '名詞') || (/^[ァ-ヶー]+$/.test(t.s) && /[ァ-ヶー一-龯]$/.test(prev.s));
module.exports = { loose };
const bad = [];
require(dir).builder({ dicPath: path.join(dir, 'dict') }).build((err, tk) => {
  if (err) throw err;
  // Câu có *từ khóa* → [câu có dấu, cách đọc có dấu]. Dấu * được đặt lại đúng ranh giới từ.
  function read(src) {
    let plain = '', edge = new Set(), fixed = [];
    for (let i = 0; i < src.length; i++) {
      if (src[i] === '*') { edge.add(plain.length); continue; }
      if (src[i] === '《') { const j = src.indexOf('》', i), m = /[一-龯々]+$/.exec(plain)[0]; fixed.push([plain.length - m.length, plain.length, src.slice(i + 1, j)]); i = j; continue; }
      plain += src[i];
    }
    for (const [w, r] of FIX) for (const m of plain.matchAll(w)) if (!fixed.some(([a, b]) => m.index < b && m.index + m[0].length > a)) fixed.push([m.index, m.index + m[0].length, r]);
    fixed.sort((x, y) => x[0] - y[0]);
    const toks = [];
    const feed = (t, at) => { for (const x of tk.tokenize(t)) { toks.push({ s: x.surface_form, r: x.reading, p: x.pos, d: x.pos_detail_1, b: x.basic_form, at }); at += x.surface_form.length; } };
    let pos = 0;
    for (const [a, b, r] of fixed) { if (a > pos) feed(plain.slice(pos, a), pos); toks.push({ s: plain.slice(a, b), r, p: '名詞', d: '一般', at: a, fix: 1 }); pos = b; }
    if (pos < plain.length) feed(plain.slice(pos), pos);
    let out = '', open = false, prev = null;
    const cuts = [...edge].sort((x, y) => x - y);
    for (const t of toks) {
      const punct = MARK.includes(t.s);
      const joins = punct || !prev || (prev.fix && /^(で|円|グラム)$/.test(t.s)) || MARK.includes(prev.s) || prev.p === '接頭詞' || ['助詞', '助動詞'].includes(t.p) || t.d === '接尾' || (t.d === '非自立' && t.p === '名詞')
        || (t.p === '動詞' && ['する', 'なさる', 'いたす'].includes(t.b) && prev.p === '名詞') || (t.p === '動詞' && t.d === '非自立' && !/^(くださ|いただ|もらえ|ほし)/.test(t.s)) || (prev.p === '名詞' && prev.d === '数' && t.p === '名詞') || (KATA.test(prev.s) && KATA.test(t.s));
      // ~ là chỗ chỉ romaji mới tách ra: gakusei desu, kinou wa
      const apart = joins && !punct && prev && !MARK.includes(prev.s) && loose(t, prev);
      const gap = !joins ? ' ' : apart ? '~' : prev && MARK.includes(prev.s) && !punct && prev.s !== '、' ? ' ' : '';
      if (!cuts.includes(t.at)) out += gap;
      const inside = cuts.filter((c) => c >= t.at && c < t.at + t.s.length);
      if (!punct && t.s !== '' && !t.r && /[一-龯]/.test(t.s)) bad.push(`không đọc được ${t.s} trong ${plain}`);
      let r = KATA.test(t.s) || !/[一-龯々]/.test(t.s) ? t.s : hira(t.r || t.s);
      for (const c of inside) {
        const k = c - t.at;
        if (k === 0) { out += open ? '*' + gap : gap + '*'; open = !open; } else if (!/[一-龯々]/.test(t.s)) { r = r.slice(0, k) + '*' + r.slice(k); open = !open; } else bad.push(`dấu * nằm giữa từ ${t.s}: ${src}`);
      }
      out += r; prev = t;
    }
    if (open) out += '*';
    return [src.replace(/《.*?》/g, ''), out.trim()];
  }

  const zones = [], ids = new Set(); let st, it, talk, n = 0;
  const two = (s, l) => { const k = s.indexOf(' | '); if (k < 0) throw new Error('thiếu nghĩa: ' + l); return [s.slice(0, k).trim(), s.slice(k + 3).trim()]; };
  for (const line of fs.readFileSync(path.join(__dirname, 'phrases.txt'), 'utf8').split('\n')) {
    const l = line.trim(), c = l[0], v = l.slice(2);
    if (!l || l.startsWith('//')) continue;
    if ((l.match(/\*/g) || []).length % 2) throw new Error('lẻ dấu *: ' + l);
    if (c === '#') zones.push([v, []]);
    else if (c === '@') { const [k, t] = two(v, l); if (ids.has(k)) throw new Error('trùng khóa ' + k); ids.add(k); st = { k, t, hear: [], say: [], talk: [] }; zones.at(-1)[1].push(st); } else if (c === 'H') { const [jp, vi] = two(v, l); it = { s: read(jp), vi, a: [] }; st.hear.push(it); n++; } else if (c === 'R' || c === 'r') { const [jp, vi] = two(v, l); it.a.push([...read(jp), vi, c === 'R' ? 1 : 0]); n++; } else if (c === 'S') { it = { vi: v, w: {} }; st.say.push(it); } else if ('nlt'.includes(c) && l[1] === ' ') { it.w[c] = read(v); n++; } else if (c === '!') it.note = v;
    else if (c === 'D') { talk = { t: v, l: [] }; st.talk.push(talk); } else if (c === 'a' || c === 'b') { const [jp, vi] = two(v, l); talk.l.push([c === 'b' ? 1 : 0, ...read(jp), vi]); n++; } else throw new Error('dòng lạ: ' + l);
  }
  const extra = fs.readFileSync(path.join(__dirname, 'examples.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('//')).map((l) => { const [jp, vi] = two(l, l); return [...read(jp), vi]; });
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  fs.writeFileSync(path.join(ROOT, 'js/phrases.js'), `// Tạo tự động bởi tools/build_phrases.cjs từ tools/phrases.txt, đừng sửa tay.
// [khu, [{k khóa, t tên ga, hear: [{s: [câu, cách đọc], vi, a: [[đáp, cách đọc, nghĩa, riêng?]], note}], say: [{vi, w: {n|l|t: [câu, cách đọc]}, note}], talk: [{t, l: [[mình nói?, câu, cách đọc, nghĩa]]}]}]]
// Dấu *...* bao quanh từ khóa.
export const PHRASES = ${JSON.stringify(zones).replace(/\{"k"/g, '\n{"k"')};
`);
  fs.writeFileSync(path.join(ROOT, 'js/extra.js'), `// Tạo tự động bởi tools/build_phrases.cjs từ tools/examples.txt, đừng sửa tay.\n// [[câu, cách đọc, nghĩa], ...]\nexport const EXTRA = [\n${extra.map((x) => JSON.stringify(x)).join(',\n')}\n];\n`);
  const all = zones.flatMap((z) => z[1]);
  console.log(`${zones.length} khu, ${all.length} ga, ${n} câu Nhật (nghe ${all.reduce((a, s) => a + s.hear.length, 0)}, nói ${all.reduce((a, s) => a + s.say.length, 0)} ý, hội thoại ${all.reduce((a, s) => a + s.talk.length, 0)})`);
});
