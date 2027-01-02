// Mục Tỉnh và vùng: bản đồ, danh sách 47 tỉnh, 8 vùng, thẻ nhớ và đố vui. Nguồn số liệu: tools/build_places.py.
import { REGIONS, OTHERS, UNITS, CHARS } from './places.js';
import { SHAPES } from './mapdata.js';
import { shuffle } from './conj.js';
import { dayNumber } from './srs.js';
import { learn, kanaHi, romajiHi, LEGEND } from './pitch.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);
const KIND = { 都: 'thủ đô', 道: 'tỉnh', 府: 'phủ', 県: 'tỉnh' };
/** n: mã tỉnh; w, r: tên đủ; s, sr: tên ngắn (không có 都, 府, 県). */
export const PREFS = REGIONS.flatMap((g, i) => g.l.map(([n, w, r, a, sa, name, hv, cap, capR, capName]) => {
  const cut = n === 1 ? 0 : 1, tail = { 県: 2, 府: 1, 都: 1 }[w.at(-1)] || 0;
  return { n, w, r, a, sa, name, hv, cap, capR, capName, g: i, vi: `${KIND[w.at(-1)]} ${name}`, s: cut ? w.slice(0, -1) : w, sr: cut ? r.slice(0, -tail) : r };
}));
const BYN = Object.fromEntries(PREFS.map((p) => [p.n, p]));
const ALL = new Map([...PREFS, ...REGIONS, ...OTHERS].map((p) => [`${p.w}|${p.r}`, p])); // 北海道 là tỉnh lẫn vùng: lấy vùng sau cùng thì mất tỉnh lỵ
ALL.set('北海道|ほっかいどう', BYN[1]);
learn([...PREFS.flatMap((p) => [[p.w, p.r, p.a], [p.s, p.sr, p.sa]]), ...[...REGIONS, ...OTHERS, ...UNITS].map((p) => [p.w, p.r, p.a])]);

/** Các từ của mục này, cùng dạng với từ vựng: [chữ, cách đọc, nghĩa]. */
export const WORDS = [...ALL.values()].map((p) => [p.w, p.r, p.vi]);
/** Câu đố. Một nửa nhìn bản đồ chọn chữ, một nửa nhìn chữ chọn cách đọc. Đáp án sai ưu tiên tỉnh cùng vùng. */
export function makeQuiz(pool, count, r = Math.random) {
  return shuffle(pool, r).slice(0, count).map((p, i) => {
    const near = shuffle(PREFS.filter((x) => x.g === p.g && x.n !== p.n), r), far = shuffle(PREFS.filter((x) => x.g !== p.g), r);
    return { p, map: i % 2 === 0, options: shuffle([p, ...[...near, ...far].slice(0, 3)], r) };
  });
}
const box = (ns, pad = 14) => {
  const b = ns.map((n) => (n === 13 ? [...SHAPES[13].slice(0, 3), 640] : SHAPES[n])), // bỏ các đảo Izu ở rất xa phía nam
    x = Math.min(...b.map((s) => s[0])) - pad, y = Math.min(...b.map((s) => s[1])) - pad;
  return [x, y, Math.max(...b.map((s) => s[2])) + pad - x, Math.max(...b.map((s) => s[3])) + pad - y];
};
const WHOLE = [0, 0, 853, 948];
// Khung nhìn của một vùng: các tỉnh quá nhỏ hoặc quá dẹt vẫn được một khung cân đối
const frame = (ns) => {
  let [x, y, w, h] = box(ns);
  const min = 150; if (w < min) { x -= (min - w) / 2; w = min; } if (h < min) { y -= (min - h) / 2; h = min; }
  if (h > w * 1.15) { x -= (h / 1.15 - w) / 2; w = h / 1.15; }
  return [x, y, w, h].map(Math.round);
};
const NAME_AT = { tohoku: [690, 420], kanto: [690, 640], chubu: [470, 500], kinki: [395, 760], chugoku: [180, 590], shikoku: [235, 775], kyushu: [62, 905], hokkaido: [700, 130] };
const MOVE = { 13: [-6, 2], 27: [-4, 4], 14: [0, 3], 11: [-2, 0], 28: [0, -4], 42: [-20, 12], 43: [2, -3], 45: [5, 12], 41: [-4, 0], 26: [-9, 0], 25: [5, 3], 39: [-4, 13] }; // đẩy nhãn khỏi chỗ chật
/** Bản đồ. on: các tỉnh tô màu; hot: tỉnh đang hỏi; names: 'region' | 'pref' | ''. Mỗi hình có data-n để chạm. */
export function mapSvg({ view = WHOLE, on = null, hot = [], names = '', label = 'Bản đồ Nhật Bản', tap = false }) {
  const f = view[2] / 15.5, inset = view === WHOLE;
  const shape = ([n, s]) => `<path d="${s[6]}"${tap && (!on || on.includes(+n)) ? ` data-n="${n}"` : ''} class="${hot.includes(+n) ? 'hot' : on && !on.includes(+n) ? 'off' : 'g' + BYN[n].g}"/>`;
  const list = Object.entries(SHAPES).filter(([n]) => +n !== 47 || inset || on?.includes(47) || hot.includes(47));
  const text = (x, y, t, size) => `<text x="${x}" y="${y}" font-size="${size.toFixed(1)}" lang="ja">${t}</text>`;
  const words = names === 'region' ? REGIONS.map((g) => text(...NAME_AT[g.k], g.w.replace('地方', ''), 42)).join('') + text(128, 205, '沖縄', 34)
    : names === 'pref' ? (on || PREFS.map((p) => p.n)).filter((n) => n !== 47 || inset || on.length === 1).map((n) => { const [dx, dy] = MOVE[n] || [0, 0], s = SHAPES[n]; return text(s[4] + dx, s[5] + dy, BYN[n].s, BYN[n].s.length > 2 ? f * .8 : f); }).join('') : '';
  // tỉnh quá nhỏ thì khoanh tròn cho dễ thấy
  const ringed = hot.length === 1 && (() => { const s = SHAPES[hot[0]], r = Math.max(s[2] - s[0], s[3] - s[1]) / 2; return r < view[2] / 12 || hot[0] === 47 ? `<circle cx="${hot[0] === 47 ? 232 : s[4]}" cy="${hot[0] === 47 ? 104 : s[5]}" r="${view[2] / 13}"/>` : ''; })() || '';
  return `<svg class="jp" viewBox="${view.join(' ')}" role="img" aria-label="${esc(label)}">${list.map(shape).join('')}${inset ? '<path class="cut" d="M14 268H262V34"/>' : ''}${inset ? ringed : ''}${words}</svg>`;
}
// Khung riêng cho 九州: 沖縄 nằm xa nên vẽ thành một ô nhỏ bên cạnh
const regionMap = (i, hot = []) => {
  const ns = REGIONS[i].l.map((p) => p[0]), main = ns.filter((n) => n !== 47), on = ns;
  const big = mapSvg({ view: frame(main), on, hot, names: hot.length ? '' : 'pref', tap: !hot.length, label: `Bản đồ ${REGIONS[i].vi}` });
  return ns.includes(47) ? `<div class="jpbox">${big}<div class="oki">${mapSvg({ view: [172, 44, 92, 92], on: [47], hot, tap: !hot.length, label: 'Okinawa' })}${hot.length ? '' : '<span lang="ja">沖縄</span>'}</div></div>` : `<div class="jpbox">${big}</div>`;
};

/** Phần thêm cho trang chi tiết một từ: bản đồ nhỏ, tên ngắn, tỉnh lỵ. Từ thường thì trả về null. */
export function about(w, r, say) {
  const p = ALL.get(`${w}|${r}`);
  if (!p) return null;
  const hot = p.n ? [p.n] : p.in || p.l.map((x) => x[0]);
  const row = (t, ja, kana, more) => `<div><dt>${t}</dt><dd><span><b lang="ja">${esc(ja)}</b> ${more}<small><span lang="ja">${kanaHi(ja, kana)}</span> <span class="rj">${romajiHi(ja, kana)}</span></small></span>${say([ja, kana])}</dd></div>`;
  const g = p.n && REGIONS[p.g];
  return {
    hv: p.hv, chars: CHARS,
    html: `<div class="jpbox mini">${mapSvg({ hot, on: [], label: `Vị trí của ${p.vi}` })}</div>${p.note ? `<p class="tip">${ja(p.note)}</p>` : ''}
      ${p.n ? `<dl class="facts">${p.s !== p.w ? row('Tên ngắn', p.s, p.sr, '') : ''}${row('Thuộc vùng', g.w, g.r, '')}${row(p.n === 13 ? 'Trụ sở' : 'Tỉnh lỵ', p.cap, p.capR, esc(p.capName))}</dl>` : ''}`,
  };
}
const ja = (t) => esc(t).replace(/[一-龯ぁ-んァ-ヶ・]+/g, '<span lang="ja">$&</span>');

export function placeScreens({ show, on, esc: _, icon, getDb, save, logToday, speak, home, head, line, ring, flower, verdict, speakBtn, cards, card, keepBtn, nav, bindNav, openWord }) {
  const $ = (id) => document.getElementById(id);
  const words = (list) => list.map((p) => [p.w, p.r, p.vi]), done = (l) => l.filter((p) => card([p.w, p.r])).length;
  const inRegion = (i) => PREFS.filter((p) => p.g === i);
  const open = (p, back) => openWord({ w: p.w, r: p.r, vi: p.vi }, back);

  function today() {
    const day = dayNumber(), db = getDb(), list = [...PREFS, ...REGIONS.slice(1)]; // 北海道 chỉ học một lần
    const due = list.filter((p) => card([p.w, p.r])?.due <= day), fresh = list.filter((p) => !card([p.w, p.r]));
    return { list, due, fresh, news: fresh.slice(0, Math.max(0, db.set.perDay - (db.log[day]?.p || 0))) };
  }
  function placeHome() {
    const { list, due, fresh, news } = today(), q = [...due, ...news];
    const parts = [due.length && `${due.length} tên cần ôn`, news.length && `${news.length} tên mới`].filter(Boolean).join(', ');
    const now = REGIONS.findIndex((_, i) => done(inRegion(i)) < inRegion(i).length);
    show(`${head('place')}<div class="todo"><h2>Tỉnh và vùng của Nhật</h2><p>${q.length ? `Hôm nay: ${parts}.` : 'Hôm nay xong rồi.'} Chạm vào bản đồ để mở một vùng.</p></div>
        <div class="jpcard">${mapSvg({ names: 'region', tap: true })}</div>
        <div class="row cta"><button id="quiz">Đố vui</button>${q.length ? '<button class="main" id="go">Học hôm nay</button>' : fresh.length ? '<button class="main" id="more">Học thêm 5 tên</button>' : ''}</div></div></section>
      <section class="home wrap"><div class="row"><h2>8 vùng, 47 tỉnh</h2><span class="soft">${done(list)}/${list.length} tên đã học</span></div>
        <ol class="route">${REGIONS.map((g, i) => { const l = inRegion(i), n = done(l); return `<li class="stop${n === l.length ? ' full' : ''}${i === now ? ' now' : ''}"><button data-i="${i}">${ring('V', i + 1, Math.round((100 * n) / l.length))}<span><b lang="ja">${g.w}</b> ${i ? esc(g.vi) : 'Hokkaido'}<small lang="ja">${l.map((p) => `<span class="nb">${p.s}</span>`).join(' ')}</small></span><span class="soft">${n}/${l.length}</span></button></li>`; }).join('')}</ol>
        <h2>Tên vùng hay gặp khác</h2><ul class="words plc">${OTHERS.map(rowOf).join('')}</ul>
        <h2>Bốn chữ chỉ đơn vị</h2><p class="soft">Gộp lại là <span lang="ja">都道府県</span>, tức 47 tỉnh.</p>
        <ul class="words units">${UNITS.map((u) => `<li><span class="w" lang="ja">${u.w}</span><span>${esc(u.vi)}<small><span lang="ja">${kanaHi(u.w, u.r)}</span> <span class="rj">${romajiHi(u.w, u.r)}</span>, Hán Việt: ${u.hv}</small><small>${ja(u.note)}</small></span>${speakBtn(`${u.w}|${u.r}`)}</li>`).join('')}</ul></section>`, 'home');
    document.querySelector('.jpcard').onclick = (e) => { const n = e.target.dataset.n; if (n) region(BYN[n].g); };
    document.querySelector('.route').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) region(+b.dataset.i); };
    bindRows(document.querySelector('.plc'), OTHERS, home);
    on('quiz', () => quiz(PREFS, home));
    if (q.length) on('go', () => cards(words(q), home, 'p'));
    else if (fresh.length) on('more', () => cards(words(fresh.slice(0, 5)), home, 'p'));
  }
  const rowOf = (p) => `<li><button class="entry" data-w="${esc(p.w)}"><span class="w" lang="ja">${p.w}</span><span>${esc(p.vi)}<small><span lang="ja">${kanaHi(p.w, p.r)}</span></small><small class="rj">${romajiHi(p.w, p.r)}</small><small>${esc(p.hv)}</small></span></button><span class="acts">${speakBtn(`${p.w}|${p.r}`)}${keepBtn([p.w, p.r, p.vi])}</span></li>`;
  const bindRows = (ul, list, back) => { ul.onclick = (e) => { const b = e.target.closest('[data-w]'); if (b) open(list.find((p) => p.w === b.dataset.w), back); }; };

  function region(i) {
    line('place');
    const g = REGIONS[i], l = inRegion(i), again = () => region(i);
    show(`<div class="lesson wrap free">${nav(i, REGIONS.length)}<div class="headword"><div><h1 class="ja" lang="ja">${g.w}</h1><p class="yomi" lang="ja">${kanaHi(g.w, g.r)}</p><p><span class="rj">${romajiHi(g.w, g.r)}</span>, ${esc(g.hv)}</p></div>${speakBtn(`${g.w}|${g.r}`)}</div>
      <p class="para">${ja(g.note)}</p>${regionMap(i)}${LEGEND}<ul class="words plc">${l.map(rowOf).join('')}</ul>
      <div class="foot row sticks">${l.length > 3 ? '<button id="quiz">Đố vui</button>' : ''}<button class="main" id="go">Học bằng thẻ</button></div></div>`);
    bindNav(i, REGIONS.length, region, home);
    document.querySelector('.jpbox').onclick = (e) => { const n = e.target.dataset.n; if (n) open(BYN[n], again); };
    bindRows(document.querySelector('.plc'), l, again);
    on('go', () => cards(words(i ? [...l, g] : l), again, 'p'));
    if (l.length > 3) on('quiz', () => quiz(l, again));
  }

  function quiz(pool, back) {
    const qs = makeQuiz(pool, 10); let n = 0, good = 0;
    const step = () => {
      const q = qs[n];
      if (!q) return end();
      const { p } = q, far = pool === PREFS;
      show(`<div class="lesson wrap free quiz plq"><div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><div class="bar"><i style="width:${(100 * n) / qs.length}%"></i></div><span class="pos">${n + 1}/${qs.length}</span></div>
        <div class="ques">${q.map ? `<p class="vi"><b>Tỉnh màu đỏ tên là gì?</b></p>${far ? `<div class="jpbox">${mapSvg({ hot: [p.n], label: 'Một tỉnh được tô đỏ trên bản đồ' })}</div>` : regionMap(p.g, [p.n])}` : `<p class="jp" lang="ja">${p.w}</p><p class="vi"><b>Tên này đọc thế nào?</b></p>`}</div>
        <div class="opts">${q.options.map((o) => `<button data-o="${o.n}">${q.map ? `<span lang="ja">${o.w}</span>` : `<span lang="ja">${o.r}</span><small class="rj">${esc(o.name)}</small>`}</button>`).join('')}</div>
        <div class="sheet" id="sheet"><p class="say" id="say" aria-live="polite"></p><div class="foot row" id="foot"></div></div></div>`);
      on('back', back);
      document.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => {
        const right = +b.dataset.o === p.n;
        if (right) good++;
        document.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (+x.dataset.o === p.n) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        speak(`${p.w}|${p.r}`);
        verdict(right, `${right ? 'Đúng.' : 'Chưa đúng.'} ${p.w} đọc là ${p.r} (${p.name}).`);
        $('foot').innerHTML = `<button class="main" id="next">${n === qs.length - 1 ? 'Xem kết quả' : 'Câu tiếp'}</button>`;
        on('next', () => { n++; step(); });
      }; });
    };
    const end = () => {
      logToday().r++; save();
      const ok = good / qs.length >= .8;
      show(`<div class="lesson wrap"><div class="done">${ok ? flower : ''}<h1>Đúng ${good}/${qs.length} câu</h1><p>${ok ? 'Nhớ tốt lắm.' : 'Xem lại danh sách rồi thử lần nữa nhé.'}</p></div><div class="foot row"><button id="again">Làm lại</button><button class="main" id="out">Xong</button></div></div>`);
      on('again', () => quiz(pool, back)); on('out', back);
    };
    step();
  }
  return { placeHome };
}
