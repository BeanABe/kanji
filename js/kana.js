// Khóa bảng chữ: 18 bài. Mỗi chữ: xem và nghe, tô, tự viết; cuối bài nghe chọn chữ, nhìn chữ chọn cách đọc.
import { STROKES } from './kanadata.js';
import { points } from './kanji.js';
import { toRomaji } from './search.js';
import { shuffle } from './conj.js';
import { dayNumber, newCard, review } from './srs.js';
import { kanaHi, romajiHi } from './pitch.js';
import { VOCAB } from './vocab.js';
import { speak, prep } from './voice.js';

// Mẹo nhớ hình chữ, dựa trên nét vẽ và cách đọc.
const TIP = {
  あ: 'Nét ngang, nét sổ, rồi một vòng tròn lớn như miệng há: a.', い: 'Hai nét đứng cạnh nhau như hai người bạn: i.', う: 'Một chấm trên cái lưng cong, như người cúi chào: u.', え: 'Một chấm rồi nét gấp khúc như người đang chạy: e.', お: 'Giống あ nhưng có thêm một chấm bên phải: ô.',
  か: 'Giống chữ 力 (sức lực) thêm một chấm: ka.', き: 'Hai nét ngang và một nét sổ như chiếc chìa khóa: ki.', く: 'Mỏ chim đang mở: ku.', け: 'Nét trái cong, bên phải như chữ t: ke.', こ: 'Hai nét ngang song song, trên dưới: kô.',
  さ: 'Giống き nhưng chỉ có một nét ngang: sa.', し: 'Lưỡi câu: shi.', す: 'Nét sổ thắt một vòng rồi kéo xuống: sư.', せ: 'Như người ngồi bế em bé: se.', そ: 'Một nét zíc zắc liền tay: sô.',
  た: 'Chữ t và chữ こ nhỏ bên phải: ta.', ち: 'Giống số 5: chi.', つ: 'Con sóng nhỏ: tsư.', て: 'Giống chữ T viết nghiêng: te.', と: 'Một cái gai cắm vào ngón chân: tô.',
  な: 'Có chữ t, một chấm và cái nút thắt dưới: na.', に: 'Nét đứng và chữ こ bên phải: ni.', ぬ: 'Giống め nhưng đuôi có vòng như sợi mì: nư.', ね: 'Nét sổ bên trái, đuôi phải cuộn như đuôi mèo (neko là mèo): ne.', の: 'Một vòng xoắn: nô.',
  は: 'Nét đứng, bên phải như chữ t có vòng. Làm trợ từ thì đọc wa: ha.', ひ: 'Nụ cười rộng: hi.', ふ: 'Bốn nét như núi Phú Sĩ: fư.', へ: 'Một ngọn đồi. Làm trợ từ thì đọc e: he.', ほ: 'Giống は nhưng thêm một nét ngang trên cùng: hô.',
  ま: 'Hai nét ngang, nét sổ thắt vòng: ma.', み: 'Giống số 21 viết liền: mi.', む: 'Nét sổ thắt vòng rồi đuôi vểnh lên, thêm một chấm: mư.', め: 'Giống ぬ nhưng đuôi không có vòng. め cũng là con mắt: me.', も: 'Lưỡi câu móc hai con cá: mô.',
  や: 'Sừng con bò: ya.', ゆ: 'Con cá đang quẫy: yư.', よ: 'Một nét ngang ngắn và vòng dưới: yô.',
  ら: 'Một chấm trên số 5 cong: ra, đọc gần như la.', り: 'Hai nét, nét phải dài hơn: ri.', る: 'Như số 3 có vòng ở đuôi: rư.', れ: 'Giống ね nhưng đuôi hất ra ngoài: re.', ろ: 'Giống る nhưng đuôi không có vòng: rô.',
  わ: 'Giống ね nhưng đuôi cong vào, không có vòng: wa.', を: 'Đọc là ô. Chỉ dùng làm trợ từ: を.', ん: 'Giống chữ n viết thường: n.',
  ア: 'Giống あ bỏ vòng tròn, như chữ マ có đuôi kéo xuống: a.', イ: 'Bộ nhân đứng 亻: i.', ウ: 'Có chấm và mái nhà, giống う: u.', エ: 'Thanh dầm chữ I: e.', オ: 'Chữ 才, như người dang tay: ô.',
  カ: 'Giống か bỏ chấm: ka.', キ: 'Giống phần trên của き: ki.', ク: 'Như chữ タ bỏ nét giữa: ku.', ケ: 'Chữ K viết nghiêng: ke.', コ: 'Cái hộp mở bên trái: kô.',
  サ: 'Hai nét đứng qua một nét ngang: sa.', シ: 'Hai chấm nằm dọc, nét dài kéo từ dưới lên: shi.', ス: 'Nét gấp rồi chân choãi ra như người trượt tuyết: sư.', セ: 'Giống せ bỏ nét giữa: se.', ソ: 'Một chấm, nét dài kéo từ trên xuống: sô.',
  タ: 'ク thêm một nét bên trong: ta.', チ: 'Giống chữ 千: chi.', ツ: 'Hai chấm nằm ngang, nét dài kéo từ trên xuống: tsư.', テ: 'Hai nét ngang và chân: te.', ト: 'Nét sổ và một nhánh: tô.',
  ナ: 'Hình chữ thập, chân cong: na.', ニ: 'Hai nét ngang, giống số 二: ni.', ヌ: 'ス có nét cắt qua: nư.', ネ: 'Giống bộ 礻: ne.', ノ: 'Một nét phẩy: nô.',
  ハ: 'Hai nét tách ra, giống số 八: ha.', ヒ: 'Cái thìa: hi.', フ: 'Một nét gấp: fư.', ヘ: 'Giống hệt へ: he.', ホ: 'Chữ thập có hai cánh: hô.',
  マ: 'Cái đầu nhọn xuống: ma.', ミ: 'Ba nét song song (mittsu là ba cái): mi.', ム: 'Hình tam giác hở: mư.', メ: 'Dấu x nghiêng: me.', モ: 'Giống も bỏ móc: mô.',
  ヤ: 'Giống や: ya.', ユ: 'コ có đáy dài ra: yư.', ヨ: 'Chữ E quay ngược: yô.',
  ラ: 'フ thêm nét ngang trên đầu: ra.', リ: 'Giống り: ri.', ル: 'Hai chân, chân phải hất lên: rư.', レ: 'Một nét sổ rồi hất lên: re.', ロ: 'Cái miệng vuông: rô.',
  ワ: 'Giống ク nhưng đầu bằng: wa.', ヲ: 'Giống フ thêm nét ngang giữa, hiếm gặp: ô.', ン: 'Một chấm, nét dài kéo từ dưới lên: n.',
};
const kata = (s) => [...s].map((c) => (/[ぁ-ゖ]/.test(c) ? String.fromCharCode(c.charCodeAt(0) + 96) : c)).join('');
const YOON = 'きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ';
// [khóa, tên, chữ, giải thích (chỉ có ở bài không tập viết)]
export const LESSONS = [
  ['h1', 'Hàng a', 'あ い う え お'], ['h2', 'Hàng ka', 'か き く け こ'], ['h3', 'Hàng sa', 'さ し す せ そ'], ['h4', 'Hàng ta', 'た ち つ て と'],
  ['h5', 'Hàng na', 'な に ぬ ね の'], ['h6', 'Hàng ha', 'は ひ ふ へ ほ'], ['h7', 'Hàng ma', 'ま み む め も'], ['h8', 'Hàng ya và ra', 'や ゆ よ ら り る れ ろ'], ['h9', 'wa, wo, n', 'わ を ん'],
  ['h10', 'Thêm hai chấm, vòng tròn', 'が ぎ ぐ げ ご ざ じ ず ぜ ぞ だ ぢ づ で ど ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ', ['Hai chấm ở góc phải làm âm đục đi: か (ka) thành が (ga), さ (sa) thành ざ (za), た (ta) thành だ (da), は (ha) thành ば (ba).', 'Vòng tròn nhỏ chỉ dùng với hàng は: は thành ぱ (pa).', 'じ và ぢ đọc giống nhau, ず và づ cũng vậy. Gần như lúc nào cũng viết じ và ず.']],
  ['h11', 'Âm ghép với ゃ ゅ ょ', YOON, ['Chữ ゃ, ゅ, ょ viết nhỏ thì ghép với chữ trước thành một âm: き + ゃ = きゃ (kya).', 'Viết to thì là hai âm: きや (ki ya). Vì vậy びょういん là bệnh viện, còn びよういん là tiệm làm tóc.']],
  ['h12', 'Âm ngắt っ và âm dài', '', ['っ viết nhỏ là một nhịp im lặng, romaji ghi gấp đôi phụ âm sau: きって (kitte).', 'Âm dài kéo đủ hai nhịp: おばあさん (bà) khác おばさん (cô, bác gái).', 'おう và おお đều đọc ô dài, えい đọc ê dài: せんせい nghe như "sensê".']],
  ['k1', 'Katakana: hàng a, ka', 'ア イ ウ エ オ カ キ ク ケ コ'], ['k2', 'Katakana: hàng sa, ta', 'サ シ ス セ ソ タ チ ツ テ ト'], ['k3', 'Katakana: hàng na, ha', 'ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ'],
  ['k4', 'Katakana: hàng ma, ya', 'マ ミ ム メ モ ヤ ユ ヨ'], ['k5', 'Katakana: hàng ra, wa', 'ラ リ ル レ ロ ワ ヲ ン'],
  ['k6', 'Từ mượn: ー và chữ nhỏ', '', ['Katakana dùng cho từ mượn nước ngoài và tên người nước ngoài, kể cả tên của bạn.', 'Dấu ー kéo dài âm trước nó: コーヒー (kōhī, cà phê).', 'Chữ nhỏ ghép âm không có trong tiếng Nhật: ティ (ti), ファ (fa), ウェ (we).']],
].map(([k, t, cs, x]) => ({ k, t, cs: cs ? cs.split(' ') : [], x, write: !x }));
// Cặp từ dễ nhầm để luyện tai: [đúng theo nghĩa, nghĩa]
const PAIRS = [['おばさん|おばさん', 'おばさん', 'cô, bác gái'], ['おばあさん|おばあさん', 'おばあさん', 'bà'], ['おじさん|おじさん', 'おじさん', 'chú, bác trai'], ['おじいさん|おじいさん', 'おじいさん', 'ông'], ['切手|きって', 'きって', 'con tem'], ['一杯|いっぱい', 'いっぱい', 'một cốc'], ['病院|びょういん', 'びょういん', 'bệnh viện'], ['学校|がっこう', 'がっこう', 'trường học'], ['切符|きっぷ', 'きっぷ', 'vé']];
const HEAR = { おばさん: ['おばあさん', 'おばさ'], おばあさん: ['おばさん', 'おばあん'], おじさん: ['おじいさん', 'おじいん'], おじいさん: ['おじさん', 'おじさ'], きって: ['きて', 'きっで'], いっぱい: ['いぱい', 'いっはい'], びょういん: ['びよういん', 'びょいん'], がっこう: ['がこう', 'がっこ'], きっぷ: ['きぷ', 'きっふ'] };
const LOAN = ['コーヒー', 'テレビ', 'タクシー', 'エレベーター', 'パーティー', 'フォーク', 'スーパー', 'コンビニ', 'レストラン', 'ホテル', 'シャワー', 'ニュース'];

export const romaji = (c) => ({ を: 'o', ヲ: 'o', ぢ: 'ji', づ: 'zu' }[c] || toRomaji(c));
const hira = (c) => [...c].map((x) => (/[ァ-ヶ]/.test(x) ? String.fromCharCode(x.charCodeAt(0) - 96) : x)).join('');
/** Khóa giọng đọc của một chữ: katakana dùng chung với hiragana. */
export const voiceKey = (c) => `${hira(c)}|${hira(c)}`;
const memo = {};
export const glyph = (c) => (memo[c] ??= { k: c, d: STROKES[c], p: points(STROKES[c]), hv: romaji(c), mean: '', words: [] });
const WORDS = VOCAB.flatMap(([, l]) => l);
/** Từ ví dụ: từ toàn kana có chữ này, ngắn trước. */
export function sample(c, n = 2) {
  const ka = /[ァ-ヶ]/.test(c);
  return WORDS.filter((w) => (ka ? /^[ァ-ヶー]+$/.test(w[0]) : true) && w[1].length < 7 && (ka ? w[0] : w[1]).includes(c)).sort((a, b) => (ka ? w0(a, c) - w0(b, c) : a[1].indexOf(c) - b[1].indexOf(c)) || a[1].length - b[1].length).slice(0, n);
}
const w0 = (w, c) => w[0].indexOf(c);
/** Câu hỏi của một bài. */
export function questions(l, r = Math.random) {
  if (l.k === 'h12') return shuffle(PAIRS, r).slice(0, 8).map(([key, a, vi]) => ({ t: 'hear', key, a, vi, options: shuffle([a, ...HEAR[a]], r) }));
  if (l.k === 'k6') return shuffle(LOAN, r).slice(0, 8).map((w) => ({ t: 'hear', key: `${w}|${w}`, a: w, vi: WORDS.find((x) => x[0] === w)?.[2], options: shuffle([w, ...shuffle(LOAN.filter((x) => x !== w), r).slice(0, 2)], r) }));
  const pool = LESSONS.filter((x) => x.k[0] === l.k[0] && x.cs.length && x.cs[0].length === l.cs[0].length).flatMap((x) => x.cs), list = l.cs.length > 10 ? shuffle(l.cs, r).slice(0, 10) : l.cs;
  const near = (c) => { const same = new Set([romaji(c)]), out = []; for (const x of [...shuffle(l.cs, r), ...shuffle(pool, r)]) if (!same.has(romaji(x)) && out.length < 3) { same.add(romaji(x)); out.push(x); } return out; };
  return [...shuffle(list, r).map((c) => ({ t: 'hear', key: voiceKey(c), c, a: c, options: shuffle([c, ...near(c)], r) })), ...shuffle(list, r).map((c) => ({ t: 'read', key: voiceKey(c), c, a: romaji(c), options: shuffle([romaji(c), ...near(c).map(romaji)], r) }))].slice(0, 16);
}

export function kanaScreens({ show, on, esc, icon, getDb, save, logToday, home, line, flower, verdict, animated, writer, head, small }) {
  const $ = (id) => document.getElementById(id);
  const card = (c) => getDb().kana[c], done = (l) => (l.cs.length ? l.cs.every(card) : !!getDb().kana[l.k]);
  const top = (p, t = '') => `<div class="row top"><button class="icon" id="back" aria-label="Dừng">${icon('close')}</button><div class="bar"><i style="width:${Math.round(p * 100)}%"></i></div>${t ? `<span class="pos">${t}</span>` : '<span style="width:12px"></span>'}</div>`;

  function kanaHome() {
    const next = LESSONS.find((l) => !done(l)) || LESSONS[0];
    const tile = (c) => `<button class="kt${card(c) ? ' got' : ''}" data-c="${c}"><b lang="ja">${c}</b><small>${romaji(c)}</small></button>`;
    const grid = (pre) => LESSONS.filter((l) => l.k[0] === pre).map((l) => `<section class="ks"><div class="row"><h3>${l.t}</h3>${done(l) ? `<i class="pass">${icon('ok')}</i>` : ''}<button class="mini" data-l="${l.k}">${done(l) ? 'Ôn' : 'Học'}</button></div>${l.cs.length ? `<div class="kg${l.cs[0].length > 1 ? ' wide' : ''}">${l.cs.map(tile).join('')}</div>` : `<p class="soft">${esc(l.x[0])}</p>`}</section>`).join('');
    show(`${head('kana')}<button class="nextcard" id="go"><b class="glyph" lang="ja">${next.cs[0]?.[0] || 'っ'}</b><span><b>${esc(next.t)}</b><small>${next.cs.slice(0, 8).join(' ') || 'Nghe và phân biệt'}</small></span></button></div></section>
      <section class="home wrap"><h2>Hiragana</h2><p class="soft">Viết từ tiếng Nhật, trợ từ và đuôi từ.</p>${grid('h')}<h2>Katakana</h2><p class="soft">Viết từ mượn và tên người nước ngoài.</p>${grid('k')}</section>`, 'home');
    on('go', () => lesson(next));
    document.querySelector('.home').onclick = (e) => {
      const l = e.target.closest('[data-l]'), c = e.target.closest('[data-c]');
      if (l) lesson(LESSONS.find((x) => x.k === l.dataset.l));
      else if (c) { speak(voiceKey(c.dataset.c)); if (STROKES[c.dataset.c]) look(c.dataset.c, kanaHome); }
    };
  }
  const info = (c) => `<div class="info"><div id="anim">${animated(glyph(c))}</div><div><p class="hv">${romaji(c)}</p><button class="icon big-say" id="say1" aria-label="Nghe">${icon('sound')}</button><button class="link" id="replay" style="padding:0">Xem lại nét</button></div></div>
      <p class="tip">${esc(TIP[c]).replace(/[぀-ヿ一-龯亻礻]+/g, '<b lang="ja">$&</b>')}</p>
      <ul class="words">${sample(c).map((w) => `<li><span class="w" lang="ja">${(/[ァ-ヶ]/.test(c) ? esc(w[0]) : esc(w[1])).replaceAll(c, `<mark>${c}</mark>`)}</span><span>${esc(w[2])}<small class="rj">${romajiHi(w[0], w[1])}</small></span><button class="icon" data-say="${esc(w[0])}|${esc(w[1])}" aria-label="Nghe">${icon('sound')}</button></li>`).join('')}</ul>`;
  function bindInfo(c) { on('replay', () => { $('anim').innerHTML = animated(glyph(c)); }); on('say1', () => speak(voiceKey(c))); }
  function look(c, back) {
    line('kana');
    show(`<div class="lesson wrap free"><div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><h2></h2></div>${info(c)}<div class="foot row"><button class="main" id="next">Tập viết</button></div></div>`);
    bindInfo(c); on('back', back);
    on('next', () => pen(c, 'trace', 0, '', () => pen(c, 'blank', 0, '', () => look(c, back), back), back));
  }
  // Ô viết. Viết xong thì đọc chữ đó lên.
  function pen(c, mode, p, t, next, quit) {
    line('kana');
    show(`<div class="lesson wrap">${top(p, t)}<div class="ask"><div><p class="hv">${romaji(c)}</p></div><button class="icon big-say" id="say1" aria-label="Nghe">${icon('sound')}</button></div>
      <div class="box pad" id="pad"></div><div class="sheet" id="sheet"><p class="say" id="say" aria-live="polite">${mode === 'trace' ? 'Tô theo nét mờ, bắt đầu từ chấm tròn.' : 'Tự viết lại từ trí nhớ.'}</p><div class="foot row" id="foot"><button id="hint">Gợi ý nét tiếp</button></div></div></div>`);
    const say = (m, err = false) => { const el = $('say'); el.textContent = m; el.classList.toggle('err', err); };
    const w = writer($('pad'), glyph(c), mode, { say, onEnd: ({ q }) => {
      speak(voiceKey(c));
      verdict(mode === 'trace' || q > 0, mode === 'trace' ? 'Tốt rồi.' : q ? 'Viết đúng.' : 'Thử viết lại một lần nữa nhé.');
      $('foot').innerHTML = '<button id="same">Viết lại</button><button class="main" id="next">Tiếp tục</button>';
      on('same', () => pen(c, mode, p, t, next, quit)); on('next', next);
    } });
    on('hint', () => w.hint()); on('say1', () => speak(voiceKey(c))); on('back', quit);
  }
  function lesson(l) {
    prep([...l.cs.map(voiceKey), ...PAIRS.map((x) => x[0]), ...LOAN.map((w) => `${w}|${w}`)]);
    const fresh = l.write ? l.cs.filter((c) => !card(c)) : [], list = l.write ? (fresh.length ? fresh : []) : [];
    const total = list.length * 3 + 1; let n = 0;
    const steps = list.flatMap((c) => [() => see(c), () => pen(c, 'trace', n / total, '', go, home), () => pen(c, 'blank', n / total, '', go, home)]);
    const go = () => { n++; steps[n] ? steps[n]() : quiz(l); };
    const see = (c) => {
      line('kana');
      show(`<div class="lesson wrap">${top(n / total)}${info(c)}<div class="foot row"><button class="main" id="next">Tập viết</button></div></div>`);
      bindInfo(c); on('back', home); on('next', go); speak(voiceKey(c));
    };
    if (l.x) return explain(l);
    steps.length ? steps[0]() : quiz(l);
  }
  function explain(l) {
    line('kana');
    const cells = l.cs.map((c) => `<button class="kt" data-c="${c}"><b lang="ja">${c}</b><small>${romaji(c)}</small></button>`).join('');
    const ex = l.k === 'h12' ? PAIRS : l.k === 'k6' ? LOAN.slice(0, 6).map((w) => [`${w}|${w}`, w, WORDS.find((x) => x[0] === w)[2]]) : [];
    show(`<div class="lesson wrap free"><div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><h2></h2></div><h1 class="t">${esc(l.t)}</h1>
      ${l.x.map((p) => `<p class="para">${esc(p).replace(/[぀-ヿ一-龯ー]+/g, '<b lang="ja">$&</b>')}</p>`).join('')}
      ${cells ? `<p class="soft" style="margin-top:12px">Chạm vào chữ để nghe.</p><div class="kg${l.cs[0].length > 1 ? ' wide' : ''}">${cells}</div>` : ''}
      ${ex.length ? `<ul class="words">${ex.map(([k, w, vi]) => `<li><span class="w" lang="ja">${w}</span><span>${esc(vi)}<small class="rj">${toRomaji(w)}</small></span><button class="icon" data-say="${esc(k)}" aria-label="Nghe">${icon('sound')}</button></li>`).join('')}</ul>` : ''}
      <div class="foot row sticks"><button class="main" id="go">Luyện tai và mắt</button></div></div>`);
    on('back', home); on('go', () => quiz(l));
    document.querySelector('.kg')?.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) speak(voiceKey(b.dataset.c)); });
  }
  // mark: ghi nhận kết quả vào lịch ôn
  function quiz(l) { ask(questions(l), (good, n) => {
    const db = getDb(), day = dayNumber();
    for (const c of l.cs.length ? l.cs : [l.k]) db.kana[c] ??= { ...newCard(day), due: day + 1, ivl: 1, reps: 1 };
    logToday().r++; logToday().k = (logToday().k || 0) + 1; save();
    const ok = good / n >= 0.7; // dưới mức này thì mời làm lại trước, vẫn cho đi tiếp
    show(`<div class="lesson wrap"><div class="done">${ok ? flower : '<img class="peek" src="img/cat/hi.webp" alt="" width="200" height="222">'}<h1>Đúng ${good}/${n} câu</h1><p class="chars" lang="ja">${l.cs.slice(0, 10).join(' ')}</p><p>${ok ? 'Mai mèo sẽ hỏi lại các chữ này.' : 'Còn lẫn vài chữ. Làm lại một lượt ngay lúc này là nhớ được lâu nhất.'}</p></div><div class="foot row"><button id="${ok ? 'again' : 'next'}">${ok ? 'Làm lại' : 'Để mai ôn'}</button><button class="main" id="${ok ? 'next' : 'again'}">${ok ? 'Tiếp tục' : 'Làm lại'}</button></div></div>`);
    on('again', () => quiz(l)); on('next', home);
  }); }
  function ask(qs, end) {
    let n = 0, good = 0;
    const step = () => {
      const q = qs[n];
      line('kana');
      if (!q) return end(good, qs.length);
      show(`<div class="lesson wrap quiz kq">${top(n / qs.length, `${n + 1}/${qs.length}`)}<div class="ques">${q.t === 'hear' ? `<button class="ear" id="ear" aria-label="Nghe lại">${icon('sound')}</button><p class="vi"><b>Bạn nghe thấy gì?</b></p>` : `<p class="huge" lang="ja">${q.c}</p><p class="vi"><b>Đọc thế nào?</b></p>`}</div>
        <div class="opts">${q.options.map((o) => `<button data-o="${esc(o)}"${q.t === 'hear' ? ' lang="ja" class="kan"' : ''}>${esc(o)}</button>`).join('')}</div>
        <div class="sheet" id="sheet"><p class="say" id="say" aria-live="polite"></p><div class="foot row" id="foot"></div></div></div>`);
      on('back', home);
      if (q.t === 'hear') { on('ear', () => speak(q.key)); speak(q.key); }
      document.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => {
        const right = b.dataset.o === q.a;
        if (right) good++; else if (!q.again) qs.push({ ...q, again: 1 });
        if (q.c) { const d = getDb(), day = dayNumber(), c = d.kana[q.c]; if (c && c.due <= day) { d.kana[q.c] = review(c, right ? 2 : 0, day); save(); } }
        document.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (x.dataset.o === q.a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        if (q.t === 'read' || !right) speak(q.key);
        verdict(right, right ? (q.vi ? `Đúng. ${q.a}: ${q.vi}.` : 'Đúng.') : `Chưa đúng, đáp án là ${q.a}${q.c && q.t === 'hear' ? ` (${romaji(q.c)})` : ''}.`);
        $('foot').innerHTML = '<button class="main" id="next">Câu tiếp</button>';
        on('next', () => { n++; step(); });
      }; });
    };
    step();
  }
  /** Ôn các chữ đến hạn. */
  const due = () => Object.entries(getDb().kana).filter(([c, x]) => x.due <= dayNumber() && (STROKES[c] || /^[ぁ-ゖ]+$/.test(c))).map(([c]) => c);
  function reviewDue(list, next) {
    const l = { k: /[ァ-ヶ]/.test(list[0]) ? 'k' : 'h', cs: list };
    const all = LESSONS.flatMap((x) => x.cs), qs = shuffle(list, Math.random).map((c, i) => {
      const near = []; for (const x of shuffle(all.filter((y) => y.length === c.length && /[ァ-ヶ]/.test(y) === /[ァ-ヶ]/.test(c)), Math.random)) if (near.length < 3 && romaji(x) !== romaji(c) && !near.some((y) => romaji(y) === romaji(x))) near.push(x);
      return i % 2 ? { t: 'hear', key: voiceKey(c), c, a: c, options: shuffle([c, ...near], Math.random) } : { t: 'read', key: voiceKey(c), c, a: romaji(c), options: shuffle([romaji(c), ...near.map(romaji)], Math.random) };
    });
    prep(l.cs.map(voiceKey));
    ask(qs, () => { logToday().r++; save(); next(); });
  }
  return { kanaHome, kanaLesson: (k) => lesson(LESSONS.find((l) => l.k === k)), kanaDone: (k) => done(LESSONS.find((l) => l.k === k)), kanaDue: due, kanaReview: reviewDue };
}
export { kata, kanaHi };
