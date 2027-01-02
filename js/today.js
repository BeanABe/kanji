// Ba trang chính: Hôm nay (một nút Học tiếp), Học (mọi phần), Hành trình (47 chặng, con dấu, chuyện văn hóa). Kèm màn hình làm quen.
import { stages, steps, WHY, N, gramOf } from './course.js';
import { SOURCES } from './culture.js';
import { stampSvg } from './stamps.js';
import { mapSvg } from './place.js';
import { TESTS } from './examdata.js';
import { kana, romajiLine } from './text.js';
import { kanaHi, romajiHi } from './pitch.js';
import { dayNumber } from './srs.js';
import { speak, prep } from './voice.js';
import * as store from './store.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);
const ja = (s) => esc(s).replace(/[぀-ヿ一-龯々〜・]+/g, '<b lang="ja">$&</b>');

export function todayScreens({ show, on, icon, getDb, save, logToday, streak, line, walker, flower, run, due, review, settings, go, tuneBtn, topBar }) {
  const $ = (id) => document.getElementById(id);
  const list = () => stages(getDb().set.why);
  const now = () => { const db = getDb(), l = list(); return l.find((s) => !db.trip[s.n]?.stamp) || null; };
  const isDone = (s) => steps(s, getDb()).every((x) => x.done);
  const count = () => list().filter((s) => getDb().trip[s.n]?.stamp).length;
  const scene = (cls = '') => `<div class="scene ${cls}" aria-hidden="true"><div class="b-far"></div><div class="b-hills"></div><div class="b-near"></div><div class="b-road"></div><div class="stroll">${walker}</div></div>`;

  /* ---------- Làm quen ---------- */
  function hello() {
    const db = getDb(), had = Object.keys(db.cards).length + Object.keys(db.vocab).length > 3, a = { why: '', kana: null, perDay: 5 };
    const page = (n, title, sub, body, next, can) => {
      line('today');
      show(`<section class="ob"><div class="ob-cat"><img src="img/cat/${n === 3 ? 'wave' : 'hi'}.webp" alt="" width="635" height="705"></div><div class="wrap ob-in"><p class="dots" aria-label="Bước ${n + 1} trên 4">${[0, 1, 2, 3].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</p><h1>${title}</h1><p>${sub}</p>${body}<div class="foot row">${n ? '<button id="ob-back">Quay lại</button>' : ''}<button class="main" id="ob-next"${can ? '' : ' disabled'}>${next}</button></div></div></section>`, 'start');
      if (n) on('ob-back', () => screens[n - 1]());
    };
    const pick = (key, opts, after) => { document.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { a[key] = opts[+b.dataset.v]; document.querySelectorAll('[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('ob-next').disabled = false; after?.(); }; }); };
    const choice = (items, cur) => `<div class="picks">${items.map(([g, t, d], i) => `<button data-v="${i}" aria-pressed="${i === cur}"><b class="g" lang="ja" aria-hidden="true">${g}</b><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></button>`).join('')}</div>`;
    const screens = [
      () => { page(0, 'Chào bạn, mình là mèo lữ hành', had ? 'KanjiBud vừa có khóa học mới. Mọi thứ bạn đã học vẫn còn nguyên và được tính vào đây. Bạn học tiếng Nhật để làm gì?' : 'Mình sẽ đi cùng bạn qua 47 tỉnh của nước Nhật, từ chưa biết chữ nào tới thi thử N5. Bạn học tiếng Nhật để làm gì?', choice(WHY.map(([, t, g]) => [g, t]), WHY.findIndex((w) => w[0] === a.why)), 'Tiếp', a.why); pick('why', WHY.map((w) => w[0])); on('ob-next', screens[1]); },
      () => { const o = [false, true]; page(1, 'Bạn đã đọc được bảng chữ chưa?', 'Hiragana và katakana là hai bảng chữ phải biết trước tiên.', choice([['あ', 'Chưa, học từ đầu', '12 chặng đầu sẽ học từng chữ'], ['漢', 'Rồi, vào chữ Hán luôn', 'Vẫn mở bảng chữ ra ôn được']], a.kana === null ? (had ? 1 : -1) : o.indexOf(a.kana)), 'Tiếp', a.kana !== null || had); if (had && a.kana === null) a.kana = true; pick('kana', o); on('ob-next', screens[2]); },
      () => { const o = [3, 5, 8, 10]; page(2, 'Mỗi ngày học bao nhiêu?', 'Ít mà đều thì nhớ lâu hơn nhiều mà đứt quãng. Đổi lại lúc nào cũng được.', choice([['10', 'Thong thả', 'khoảng 10 phút'], ['15', 'Vừa phải', 'khoảng 15 phút'], ['25', 'Chăm chỉ', 'khoảng 25 phút'], ['30', 'Tăng tốc', 'khoảng 30 phút']], o.indexOf(a.perDay)), 'Tiếp', true); pick('perDay', o); on('ob-next', screens[3]); },
      () => { page(3, 'Sẵn sàng lên đường', 'Học xong mỗi chặng, mèo đến một tỉnh mới, đóng một con dấu và kể cho bạn nghe một chuyện ở đó.', '<p class="soft">Bạn đã có ngày thi hoặc ngày bay? Ghi vào để mèo đếm giúp, không có thì bỏ qua.</p><label class="date">Ngày thi hoặc ngày bay<input type="date" id="ob-date"></label>', 'Lên đường', true); on('ob-next', () => { const d = $('ob-date').value; Object.assign(db.set, { why: a.why, kana: a.kana === true, perDay: a.perDay, date: /^\d{4}-\d\d-\d\d$/.test(d) ? d : '', met: true }); settle(); save(); today(); }); },
    ];
    screens[0]();
  }
  // Người đã học từ trước: chặng nào đủ cả rồi thì đóng dấu luôn.
  function settle() { const db = getDb(); for (const s of list()) { const st = steps(s, db).filter((x) => !['hear', 'drill', 'read'].includes(x.k)); if (st.length && st.every((x) => x.done)) db.trip[s.n] = { ...db.trip[s.n], stamp: dayNumber(), h: 1, d: 1, r: 1 }; else break; } }

  /* ---------- Hôm nay ---------- */
  const days = () => { const d = getDb().set.date; if (!d) return null; const [y, m, k] = d.split('-').map(Number), n = Math.round((Date.UTC(y, m - 1, k) - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5); return n >= 0 ? n : null; };
  function plan() {
    const s = now(), r = due(), out = [];
    if (r.total) out.push({ k: 'review', t: 'Ôn lại', d: `${r.total} thẻ đến hạn`, m: Math.max(1, Math.ceil(r.total / 6)), done: false });
    return { s, r, all: [...out, ...(s ? steps(s, getDb()) : [])] };
  }
  function today() {
    const db = getDb();
    if (!db.set.met) return hello();
    const { s, all } = plan(), next = all.find((x) => !x.done), st = streak(), left = days(), done = all.filter((x) => x.done).length, arrive = s && !next;
    line('today');
    const week = Array.from({ length: 7 }, (_, i) => { const d = dayNumber() - 6 + i, l = db.log[d], on = l && l.n + l.r > 0, w = (d + 4) % 7; return `<li class="${on ? 'on' : ''}${i === 6 ? ' now' : ''}"><i>${on ? icon('ok') : ''}</i>${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][w]}</li>`; }).join('');
    show(`<section class="today"><div class="sky">${scene(next ? '' : 'rest')}<div class="wrap hud"><img class="brand" src="img/logo/all.webp" alt="KanjiBud" width="560" height="283">${st ? `<span class="streak">${icon('fire')}${st}<span class="sr"> ngày liền</span></span>` : ''}<button class="icon" id="set" aria-label="Cài đặt">${icon('gear')}</button></div>
        ${s ? `<div class="post"><small>Chặng ${s.n}/${N}</small><b lang="ja">${s.p.w}</b><span>${esc(s.p.name)}</span></div>` : ''}</div>
      <div class="wrap ground">
        <button class="puff big" id="go">${s ? (arrive ? 'Đã đến nơi' : done ? 'Học tiếp' : 'Bắt đầu chặng này') : 'Ôn tập tự do'}<small>${s ? (arrive ? `Đóng dấu ${esc(s.p.name)}` : `${next.t}, khoảng ${next.m} phút`) : 'Mèo đã đi hết 47 tỉnh'}</small></button>
        ${s ? `<ol class="plan">${all.map((x, i) => `<li class="${x.done ? 'done' : x === next ? 'now' : ''}"><button data-i="${i}"><i>${x.done ? icon('ok') : ''}</i><span><b>${x.t}</b><small${x.ja ? ' lang="ja"' : ''}>${esc(x.d)}${x.part && !x.done ? `, đã học ${x.part}` : ''}</small></span><em>${x.done ? '' : `${x.m} phút`}</em></button></li>`).join('')}</ol>` : ''}
        <div class="week"><ul>${week}</ul>${left !== null ? `<p>Còn <b>${left}</b> ngày đến ngày hẹn</p>` : ''}</div>
        ${s ? `<button class="teaser" id="story"><span class="st">${stampSvg(s.p, s.c[1], !arrive)}</span><span><small>Chuyện ở cuối chặng</small><b>${esc(s.c[4])}</b></span></button>` : ''}
      </div></section>`, 'today');
    on('set', settings);
    on('go', () => (!s ? go('learn') : arrive ? arrival(s) : start(next, s)));
    if (s) { document.querySelector('.plan').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) start(all[+b.dataset.i], s); }; on('story', () => (arrive ? arrival(s) : stage(s.n))); }
  }
  function start(x, s) {
    const from = { s, k: x.k };
    if (x.k === 'review') return review(() => after(from));
    run(x, s, (rate) => { const db = getDb(), t = (db.trip[s.n] ??= {}); const f = { hear: 'h', drill: 'd', read: 'r' }[x.k]; if (f && typeof rate === 'number') { t[f] = 1; save(); } after(from); });
  }
  // Xong một việc: mèo bước thêm một đoạn, rồi mời làm việc tiếp theo.
  function after({ s, k }) {
    const st = k === 'review' ? null : steps(s, getDb()).find((x) => x.k === k);
    if (st && !st.done) return s === now() ? today() : stage(s.n);
    const all = steps(s, getDb()), done = all.filter((x) => x.done).length, next = all.find((x) => !x.done), cur = now();
    if (s !== cur && k !== 'review') return stage(s.n);
    line('today');
    show(`<section class="step"><div class="sky">${scene('trip')}</div><div class="wrap ground"><h1>${k === 'review' ? 'Ôn xong rồi' : next ? 'Thêm một bước' : `Đến ${esc(s.p.name)} rồi!`}</h1>
      <div class="way" role="img" aria-label="Đã xong ${done} trên ${all.length} việc"><i style="width:${(100 * done) / all.length}%"></i>${all.map((x, i) => `<b style="left:${(100 * (i + 1)) / all.length}%"${x.done ? ' class="on"' : ''}></b>`).join('')}<span class="st">${stampSvg(s.p, s.c[1], !!next)}</span></div>
      <p>${next ? `Còn ${all.length - done} việc nữa là tới ${esc(s.p.name)}.` : 'Vào đóng dấu và nghe chuyện nhé.'}</p>
      <button class="puff big" id="go">${next ? 'Học tiếp' : 'Đóng dấu'}<small>${next ? `${next.t}, khoảng ${next.m} phút` : esc(s.p.w)}</small></button><button class="link" id="rest">Nghỉ một lát</button></div></section>`);
    on('go', () => (next ? start(next, s) : arrival(s))); on('rest', today);
  }

  /* ---------- Đến nơi: con dấu và chuyện văn hóa ---------- */
  function arrival(s) {
    const db = getDb(), first = !db.trip[s.n]?.stamp;
    if (first) { db.trip[s.n] = { ...db.trip[s.n], stamp: dayNumber() }; logToday().r++; save(); }
    story(s, first, today);
  }
  function story(s, fresh, back) {
    const [, icn, dish, craft, title, text, ex, src] = s.c, say = ex[0].replace(/ /g, '');
    prep([say]); line('place');
    const thing = (t, [w, r, vi]) => `<li><small>${t}</small><b lang="ja">${esc(w)}</b>${w === r ? '' : `<span lang="ja" class="soft">${esc(r)}</span>`}<span>${esc(vi)}</span></li>`;
    show(`<div class="lesson wrap free story">${topBar(`Chặng ${s.n}: ${esc(s.p.name)}`)}
      <div class="arrive${fresh ? ' fresh' : ''}"><div class="jpbox">${mapSvg({ hot: [s.p.n], on: list().filter((x) => getDb().trip[x.n]?.stamp).map((x) => x.p.n), label: `Vị trí của ${s.p.name}` })}</div><span class="st big">${stampSvg(s.p, icn)}</span></div>
      <p class="place"><b lang="ja">${s.p.w}</b> <span lang="ja">${kanaHi(s.p.w, s.p.r)}</span> <span class="rj">${romajiHi(s.p.w, s.p.r)}</span><button class="icon" data-say="${esc(s.p.w)}|${esc(s.p.r)}" aria-label="Nghe">${icon('sound')}</button></p>
      <h1 class="t">${esc(title)}</h1><p class="para">${ja(text)}</p>
      <ul class="things">${thing('Món nên thử', dish)}${thing('Nghề thủ công', craft)}</ul>
      <div class="quote"><p lang="ja" class="jp">${esc(ex[0].replace(/ /g, ''))}</p><p lang="ja" class="soft">${esc(kana(ex[1]))}</p><p class="rj">${esc(romajiLine(ex[1]))}</p><p>${esc(ex[2])}</p><button class="icon" data-say="${esc(say)}" aria-label="Nghe câu này">${icon('sound')}</button></div>
      <p class="credit">Nguồn: ${[...src].filter((c) => SOURCES[c]).map((c) => `<a href="${SOURCES[c][1]}" target="_blank" rel="noopener">${SOURCES[c][0]}</a>`).join(', ')}${src.includes('g') ? '. Phần kể thêm là kiến thức phổ thông về nước Nhật, chưa dẫn nguồn riêng' : ''}.</p>
      <div class="foot row sticks"><button class="main" id="next">${fresh ? (s.n < N ? 'Lên đường tới chặng sau' : 'Xem cả hành trình') : 'Xong'}</button></div></div>`);
    on('back', back); on('next', fresh && s.n === N ? trip : back);
    if (fresh) setTimeout(() => speak(say), 1400);
  }

  /* ---------- Hành trình ---------- */
  function trip() {
    const db = getDb(), l = list(), cur = now(), got = l.filter((s) => db.trip[s.n]?.stamp);
    line('place');
    show(`<section class="cover"><div class="wrap"><div class="row top"><h1>Hành trình</h1><span class="soft">${got.length}/${N} con dấu</span></div>
      <div class="jpcard">${mapSvg({ on: got.map((s) => s.p.n), hot: cur ? [cur.p.n] : [], tap: false, label: `Đã qua ${got.length} tỉnh` })}</div>
      <div class="row cta"><button id="names">Học tên các tỉnh</button>${cur ? `<button class="main" id="cur">Chặng ${cur.n}</button>` : ''}</div></div></section>
      <section class="home wrap"><ol class="stamps">${l.map((s) => { const on = !!db.trip[s.n]?.stamp; return `<li class="${on ? 'on' : s === cur ? 'now' : ''}"><button data-n="${s.n}"><span class="st">${stampSvg(s.p, s.c[1], !on)}</span><b>${esc(s.p.name)}</b><small>${on ? 'Đã đến' : `Chặng ${s.n}`}</small></button></li>`; }).join('')}</ol></section>`, 'trip');
    on('names', () => go('place')); if (cur) on('cur', () => stage(cur.n));
    document.querySelector('.stamps').onclick = (e) => { const b = e.target.closest('[data-n]'); if (b) stage(+b.dataset.n); };
  }
  function stage(n) {
    const s = list()[n - 1], db = getDb(), all = steps(s, db), got = !!db.trip[n]?.stamp, ready = all.every((x) => x.done);
    line('place');
    show(`<div class="lesson wrap free">${topBar(`Chặng ${n}`)}<div class="headword"><div><h1 class="ja" lang="ja">${s.p.w}</h1><p>${esc(s.p.name)}</p></div><span class="st">${stampSvg(s.p, s.c[1], !got)}</span></div>
      <ol class="plan">${all.map((x, i) => `<li class="${x.done ? 'done' : ''}"><button data-i="${i}"><i>${x.done ? icon('ok') : ''}</i><span><b>${x.t}</b><small${x.ja ? ' lang="ja"' : ''}>${esc(x.d)}</small></span><em>${x.done ? 'Ôn lại' : `${x.m} phút`}</em></button></li>`).join('')}</ol>
      <button class="teaser" id="story"><span><small>${got ? 'Đọc lại' : 'Đọc trước'}</small><b>${esc(s.c[4])}</b></span>${icon('back')}</button>
      ${ready && !got ? '<div class="foot row"><button class="main" id="arr">Đóng dấu</button></div>' : ''}</div>`);
    on('back', trip); on('story', () => story(s, false, () => stage(n))); if (ready && !got) on('arr', () => arrival(s));
    document.querySelector('.plan').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) start(all[+b.dataset.i], s); };
  }

  /* ---------- Học: mọi phần ---------- */
  const DOORS = [['kana', 'あ', 'Bảng chữ'], ['kanji', '字', 'Viết kanji'], ['vocab', '語', 'Từ mới'], ['grammar', '文', 'Ngữ pháp'], ['talk', '話', 'Câu nói'], ['exam', '聞', 'Luyện thi']];
  function learn() {
    line('today');
    show(`<section class="start"><h1 class="sr">Học</h1>${tuneBtn()}<div class="signpost">Hôm nay muốn học gì?</div>
      <div class="stage"><button class="cat" id="cat" aria-label="Chào mèo lữ hành"><img src="img/cat/hi.webp" alt="" draggable="false"><img class="wave" src="img/cat/wave.webp" alt="" draggable="false"></button></div>
      <div class="doors">${DOORS.map(([k, g, n]) => `<button class="puff" data-go="${k}"><b lang="ja" aria-hidden="true">${g}</b><span>${n}</span></button>`).join('')}</div></section>`, 'home');
    document.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
    const cat = $('cat');
    cat.onclick = () => { cat.classList.remove('hi'); void cat.offsetWidth; cat.classList.add('hi'); speak('こんにちは|こんにちは'); clearTimeout(cat.t); cat.t = setTimeout(() => cat.classList.remove('hi'), 1700); };
  }
  void TESTS; void gramOf; void store; void flower; void isDone; void count;
  return { today, trip, learn, stage, hello };
}
