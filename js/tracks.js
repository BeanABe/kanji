// Hai phần học ngoài kanji: Từ mới (thẻ từ, có lịch ôn) và Ngữ pháp N5 (bài ngắn kèm luyện tập).
import { VOCAB } from './vocab.js';
import { GRAMMAR, KEYS } from './grammar.js';
import { hi, star, kana, romajiLine, romajiWord, boldJa } from './text.js';
import { conj, question, shuffle, FORMS } from './conj.js';
import { dayNumber, newCard, review } from './srs.js';
import { readingKey, plain } from './search.js';
import { kanaHi, romajiHi, accent, tell, LEGEND } from './pitch.js';
import * as store from './store.js';
import { WORDS as PLACES } from './place.js';
import { hanviet } from './hanviet.js';
import { example } from './examples.js';
import { wordPic } from './wordpic.js';
import { prep } from './voice.js';
import { FORMULAS } from './formulas.js';
import { ruby } from './formula.js';
import { board, legend, lists, rows, apart } from './formview.js';
import { ADJ, MORE } from './adjdata.js';

const LESSONS = GRAMMAR.flatMap(([, l]) => l);
const ALL = VOCAB.flatMap(([, ws]) => ws);
const PASS = 0.8, ROUND = 8;
/** Mọi tính từ trong bảng tính từ: từ N5 của app và từ N4 thêm vào. */
export const ADJS = ADJ.flatMap(([c, , d]) => Object.keys(d).map((k) => [...ALL, ...MORE].find((w) => w[0] === k && w[3] === c)));
const picOf = (w) => { const p = wordPic(w[0]); return p ? `<span class="wpic" aria-hidden="true">${p}</span>` : ''; };

/** Tên thể hiện cho người học. Động từ không có tương lai riêng nên ghi rõ. */
export function formName(f, cls) {
  const verb = '51ks'.includes(cls);
  if (f === 'te') return 'Thể て';
  if (verb && f === 's+') return 'Thể từ điển';
  if (verb && f === 's-') return 'Thể ない';
  if (verb && f === 'sp+') return 'Thể た';
  if (verb && f === 'sp-') return 'Thể なかった';
  const time = f === 'p+' || f === 'p-' ? (verb ? ', hiện tại hoặc tương lai' : ', hiện tại') : '';
  return `${f[0] === 'p' ? 'Lịch sự' : 'Thân mật'}: ${FORMS[f]}${time}`;
}

/** Từ nào khớp với ô tìm (chữ Nhật, kana, romaji, nghĩa có dấu hoặc không dấu). */
export function wordMatch([w, r, vi], q) {
  const s = q.normalize('NFKC').trim();
  if (!s) return true;
  const k = readingKey(s), v = plain(s);
  return w.includes(s) || (k && readingKey(r).startsWith(k)) || (v.length > 0 && ` ${plain(vi)}`.includes(' ' + v));
}

/** Câu hỏi của một bài; r là hàm ngẫu nhiên. */
export function makeQuestions(lesson, count, r = Math.random) {
  const out = [];
  if (lesson.q) {
    for (const [jp, yomi, vi, answer, wrong] of shuffle(lesson.q, r)) out.push({ jp, yomi, vi, answer, options: shuffle([answer, ...wrong], r), key: jp });
  } else if (lesson.group) {
    const name = { 5: 'Nhóm 1', 1: 'Nhóm 2', s: 'Nhóm 3', k: 'Nhóm 3' };
    for (const w of shuffle(ALL.filter((x) => name[x[3]]), r).slice(0, count)) out.push({ word: w, ask: 'Động từ này thuộc nhóm nào?', answer: name[w[3]], options: ['Nhóm 1', 'Nhóm 2', 'Nhóm 3'], key: w[0] });
  } else {
    const { cls, forms, from, words } = lesson.c, seen = new Set();
    // です ở câu khẳng định hiện tại quá dễ với tính từ và danh từ nên không hỏi
    const pool = words || cls.includes('i') || cls.includes('na') ? forms.filter((f) => f !== 'p+') : forms;
    for (let guard = 0; out.length < count && guard < 400; guard++) {
      const c = cls && cls[Math.floor(r() * cls.length)];
      const list = words || ALL.filter((x) => x[3] === c), w = list[Math.floor(r() * list.length)];
      const f = pool[Math.floor(r() * pool.length)], key = w[0] + f;
      if (seen.has(key) || (cls && seen.has(w[0]))) continue;
      seen.add(key).add(w[0]);
      const q = question(w, f, forms.length > 1 ? forms : Object.keys(FORMS), r);
      out.push({ word: w, given: from ? conj(w[0], w[3], from) : w[0], givenYomi: from ? conj(w[1], w[3], from) : w[1], ask: formName(f, w[3]), answer: q.answer, yomi: conj(w[1], w[3], f), options: q.options, key });
    }
  }
  return out.slice(0, count).map((q) => ({ ...q, why: lesson.x }));
}

export function trackScreens({ show, on, esc, icon, getDb, save, logToday, speakBtn, speak, home, flower, head, line, ring, sign, bindSign, verdict, openAdj, inFlow = () => false }) {
  const $ = (id) => document.getElementById(id);
  const id = (w) => store.wordId({ w: w[0], r: w[1] });
  const mine = () => store.words().map((w) => [w.w, w.r, w.vi]);
  const card = (w) => getDb().vocab[id(w)];
  const rj = (r, w) => `<span class="rj">${w ? romajiHi(w, r) : esc(romajiWord(r))}</span>`;
  // chữ viết của từ: từ toàn kana thì tô ngay trên chữ
  const face = (w) => (w[0] === w[1] ? kanaHi(w[0], w[1]) : esc(w[0]));
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);

  /* ========== Từ mới ========== */
  const themes = () => { const m = mine(); return [...(m.length ? [['Từ bạn đã lưu', m]] : []), ...VOCAB]; };
  function today() {
    const day = dayNumber(), db = getDb(), seen = new Set(), all = [];
    for (const [, ws] of themes()) for (const w of ws) if (!seen.has(id(w))) { seen.add(id(w)); all.push(w); }
    const due = all.filter((w) => card(w) && card(w).due <= day);
    const left = Math.max(0, db.set.perDay - (db.log[day]?.v || 0));
    return { due, fresh: all.filter((w) => !card(w)), left, all };
  }
  function vocabHome() {
    const { due, fresh, left, all } = today(), news = fresh.slice(0, left), list = [...due, ...news];
    const parts = [due.length && `${due.length} từ cần ôn`, news.length && `${news.length} từ mới`].filter(Boolean).join(', ');
    const ts = themes(), own = ts.length - VOCAB.length, done = (ws) => ws.filter(card).length;
    const hero = list[0] || fresh[0] || all[0], at = all.indexOf(hero), t = ts.findIndex(([, ws]) => ws.some((w) => id(w) === id(hero)));
    const near = (w) => (w ? `<span lang="ja">${esc(w[0])}</span>` : ''), mark = (i) => ring('T', i + 1 - own, pct(done(ts[i][1]), ts[i][1].length));
    const now = ts.findIndex(([, ws]) => done(ws) < ws.length);
    show(`${head('vocab')}<div class="todo"><h2>${list.length ? 'Từ hôm nay' : 'Hôm nay xong rồi'}</h2><p>${list.length ? `${parts}.` : 'Bạn có thể nghỉ, hoặc mở một chủ đề để học thêm.'}</p></div>
        ${sign({ mark: mark(t), zone: esc(ts[t][0]), count: `${done(ts[t][1])}/${ts[t][1].length} từ đã học`, prev: near(all[at - 1]), next: near(all[at + 1]),
    body: `<p class="big${size(hero)}" lang="ja">${face(hero)}</p>${hero[0] === hero[1] ? '' : `<p class="kana" lang="ja">${kanaHi(hero[0], hero[1])}</p>`}<p>${rj(hero[1], hero[0])}</p><p class="vi">${esc(hero[2])}</p>` })}
        ${list.length ? '<button class="main" id="go">Học hôm nay</button>' : fresh.length ? '<button class="main" id="more">Học thêm 5 từ mới</button>' : ''}</div></section>
      <section class="home wrap"><div class="row"><h2>Lộ trình từ N5</h2><span class="soft">${done(all)}/${all.length} từ</span></div>
        <ol class="route">${ts.map(([name, ws], i) => { const n = done(ws); return `<li class="stop${n === ws.length ? ' full' : ''}${i === now ? ' now' : ''}"><button data-i="${i}">${mark(i)}<span><b>${esc(name)}</b><small>${n}/${ws.length} từ</small></span></button></li>`; }).join('')}</ol></section>`, 'home');
    const near2 = (w) => () => theme(ts.findIndex(([, ws]) => ws.some((x) => id(x) === id(w))));
    bindSign(near2(all[at - 1]), near2(all[at + 1]));
    if (list.length) on('go', () => cards(list, home));
    else if (fresh.length) on('more', () => cards(fresh.slice(0, 5), home));
    document.querySelector('.route').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) theme(+b.dataset.i); };
  }
  const size = (w) => (w[0].length > 6 ? ' w5' : w[0].length > 3 ? ' w3' : '');
  // Ngôi sao: lưu từ vào Sổ từ, chạm lần nữa để bỏ
  const keepBtn = (w) => { const on = !!store.saved({ w: w[0], r: w[1] }); return `<button class="icon keep" data-keep="${esc(JSON.stringify(w.slice(0, 3)))}" aria-pressed="${on}" aria-label="Lưu ${esc(w[0])} vào Sổ từ">${icon('star')}</button>`; };
  const wordRow = (w) => `<li><span class="w" lang="ja">${face(w)}</span><span>${esc(w[2])}<small>${w[0] === w[1] ? '' : `<span lang="ja">${kanaHi(w[0], w[1])}</span> `}${rj(w[1], w[0])}</small></span><span class="acts">${speakBtn(`${w[0]}|${w[1]}`)}${keepBtn(w)}</span></li>`;
  function theme(i) {
    line('vocab');
    const list = themes(), [name, ws] = list[i], go = (n) => theme(n);
    show(`<div class="lesson wrap free">${nav(i, list.length)}<h1 class="t">${esc(name)}</h1>${LEGEND}<ul class="words vw">${ws.map(wordRow).join('')}</ul>
      <div class="foot row sticks"><button class="main" id="go">Học bằng thẻ</button></div></div>`);
    bindNav(i, list.length, go, home);
    // từ chưa học và từ đến hạn đi trước
    const day = dayNumber(), rank = (w) => (!card(w) ? 0 : card(w).due <= day ? 1 : 2);
    on('go', () => cards([...ws].sort((a, b) => rank(a) - rank(b)).slice(0, 20), () => theme(i)));
  }

  // Lật thẻ. Từ quên quay lại cuối lượt; từ nhớ rồi mà chưa đến hạn thì không đổi lịch.
  function cards(list, back, kind = 'v') { // kind: ô đếm số từ mới trong ngày (v: từ vựng, p: tên tỉnh)
    const st = { q: [...list], total: list.length, done: 0, good: 0, tries: 0, seen: new Set() };
    prep(list.map((w) => `${w[0]}|${w[1]}`));
    // Từ gặp lần đầu: giới thiệu trước (nghe, Hán Việt, câu ví dụ), ba từ một lượt rồi mới hỏi.
    const meet = (w) => {
      const same = w[0] === w[1], hv = hanviet(w[0]), ex = example(w);
      st.seen.add(id(w));
      show(`<div class="lesson wrap"><div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><div class="bar"><i style="width:${pct(st.done, st.total)}%"></i></div><span class="pos">Từ mới</span></div>
        <div class="meet">${picOf(w)}<p class="big${w[0].length > 6 ? ' w5' : w[0].length > 2 ? ' w3' : ''}" lang="ja">${face(w)}</p>${same ? '' : `<p class="yomi" lang="ja">${kanaHi(w[0], w[1])}</p>`}<p>${rj(w[1], w[0])}</p>
          <p class="viq">${esc(w[2])}</p>${hv ? `<p class="hvw">Hán Việt: <b>${esc(hv)}</b></p>` : ''}<div class="row mid">${speakBtn(`${w[0]}|${w[1]}`)}${keepBtn(w)}</div>
          ${ex ? `<div class="exw"><div><p lang="ja">${esc(ex[0])}</p><p class="soft" lang="ja">${esc(kana(ex[1]))}</p><p class="rj">${esc(romajiLine(ex[1]))}</p><p>${esc(ex[2])}</p></div>${speakBtn(ex[0])}</div>` : ''}</div>
        <div class="foot row"><button class="main" id="next">Tiếp</button></div></div>`);
      speak(`${w[0]}|${w[1]}`);
      on('back', back);
      on('next', () => { const i = st.q.findIndex((x, n) => n > 0 && n < 3 && !card(x) && !st.seen.has(id(x))); if (i > 0) meet(st.q[i]); else step(); });
    };
    const step = () => {
      const w = st.q[0], db = getDb();
      if (!w) return end();
      if (!card(w) && !st.seen.has(id(w))) return meet(w);
      const flip = db.dir === 'vi';
      const front = flip ? `${picOf(w)}<p class="viq">${esc(w[2])}</p>` : `<p class="big${w[0].length > 6 ? ' w5' : w[0].length > 2 ? ' w3' : ''}" lang="ja">${esc(w[0])}</p>`;
      const tone = `<p>${rj(w[1], w[0])}</p>${tell(w[0], w[1]) ? `<p class="tone">${tell(w[0], w[1])}</p>` : ''}`, same = w[0] === w[1], hv = hanviet(w[0]), hvLine = hv ? `<p class="hvw">Hán Việt: <b>${esc(hv)}</b></p>` : '';
      const rest = flip ? `<p class="big w3${w[0].length > 6 ? ' w5' : ''}" lang="ja">${face(w)}</p>${same ? '' : `<p class="yomi" lang="ja">${kanaHi(w[0], w[1])}</p>`}${tone}${hvLine}` : `${same && accent(w[0], w[1]) === undefined ? '' : `<p class="yomi" lang="ja">${kanaHi(w[0], w[1])}</p>`}${tone}<p class="viq">${picOf(w)}${esc(w[2])}</p>${hvLine}`;
      show(`<div class="lesson wrap free"><div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><div class="bar"><i style="width:${pct(st.done, st.total)}%"></i></div><span class="pos">${st.done + 1}/${st.total}</span></div>
        <div class="seg two" role="group" aria-label="Chiều học"><button data-dir="jp" aria-pressed="${!flip}">Nhật → Việt</button><button data-dir="vi" aria-pressed="${flip}">Việt → Nhật</button></div>
        <button class="flash" id="flash">${front}<span class="ans" id="ans"></span></button>
        <div class="foot row" id="foot"><button class="main" id="open">Lật thẻ</button></div></div>`);
      on('back', back);
      document.querySelectorAll('[data-dir]').forEach((b) => { b.onclick = () => { db.dir = b.dataset.dir; save(); step(); }; });
      const open = () => {
        $('flash').onclick = null;
        $('flash').classList.add('open');
        $('ans').innerHTML = rest;
        $('foot').innerHTML = '<button id="no">Chưa nhớ</button><button class="main" id="yes">Nhớ</button>';
        speak(`${w[0]}|${w[1]}`);
        on('no', () => answer(0)); on('yes', () => answer(2));
      };
      on('open', open); on('flash', open);
      const answer = (q) => {
        const day = dayNumber(), old = card(w);
        if (!old) { const l = logToday(); l[kind] = (l[kind] || 0) + 1; }
        if (!old || q === 0 || old.due <= day) db.vocab[id(w)] = review(old || newCard(day), q, day);
        logToday().r++;
        save();
        st.q.shift(); st.done++; st.tries++;
        if (q) st.good++; else { st.q.push(w); st.total++; }
        step();
      };
    };
    const end = () => {
      show(`<div class="lesson wrap"><div class="done">${flower}<h1>Xong lượt thẻ này</h1><p>Nhớ ${st.good}/${st.tries} lượt. Từ quên sẽ gặp lại sớm hơn.</p></div><div class="foot row"><button class="main" id="out">Tiếp tục</button></div></div>`);
      on('out', back);
    };
    step();
  }

  /* ========== Ngữ pháp ========== */
  const mark = (l) => getDb().gram[l.k]?.best || 0;
  const passed = (l) => mark(l) >= PASS;
  function grammarHome() {
    const done = LESSONS.filter(passed), next = LESSONS.find((l) => !passed(l));
    const hero = next || LESSONS[LESSONS.length - 1], at = LESSONS.indexOf(hero), near = (l) => (l ? esc(l.t) : ''), no = (l) => LESSONS.indexOf(l) + 1;
    const mk = (l) => ring('N', no(l), passed(l) ? 100 : Math.round(mark(l) * 100)), zone = GRAMMAR.find(([, ls]) => ls.includes(hero));
    show(`${head('grammar')}<div class="todo"><h2>${next ? 'Bài tiếp theo' : 'Đã qua hết các bài'}</h2><p>Đã đạt ${done.length}/${LESSONS.length} bài.</p></div>
        ${sign({ mark: mk(hero), zone: zone[0], count: `${zone[1].filter(passed).length}/${zone[1].length} bài đã đạt`, prev: near(LESSONS[at - 1]), next: near(LESSONS[at + 1]), body: `<p class="big w3 t3">${esc(hero.t)}</p><p class="kana" lang="ja">${esc(hero.p)}</p>` })}
        <div class="row cta">${done.length > 1 ? '<button id="mix">Ôn tổng hợp</button>' : ''}${next ? '<button class="main" id="go">Học bài này</button>' : ''}</div></div></section>
      <section class="home wrap"><h2>Thư viện tính từ</h2><p class="soft">Chạm vào để tra nghĩa và cách chia từng từ.</p>
        <div class="shelf gl">${[['i', 'い', '高*くない*', 'たかくない'], ['na', 'な', '静か*じゃない*', 'しずかじゃない']].map(([k, c, jp, y]) => `<button data-shelf="${k}"><span class="sign1" lang="ja">${c}</span><b>Đuôi <span lang="ja">${c}</span></b><span class="rb" lang="ja">${ruby(jp, y)}</span><small>${ADJS.filter((w) => w[3] === k).length} từ</small></button>`).join('')}</div>
        <div class="row"><h2>Lộ trình ngữ pháp N5</h2><span class="soft">${done.length}/${LESSONS.length} bài</span></div><p class="soft">Đúng từ 80% phần luyện tập là đạt.</p>
        ${GRAMMAR.map(([g, ls]) => `<h3><span>${g}</span><span class="soft">${ls.filter(passed).length}/${ls.length}</span></h3><ol class="route">${ls.map((l) => `<li class="stop${passed(l) ? ' full' : ''}${l === next ? ' now' : ''}"><button data-k="${l.k}">${mk(l)}<span><b>${esc(l.t)}</b><small>${esc(l.p)}</small></span>
        ${!passed(l) && mark(l) ? `<span class="soft">${Math.round(mark(l) * 100)}%</span>` : ''}</button></li>`).join('')}</ol>`).join('')}</section>`, 'home');
    bindSign(() => lesson(at - 1), () => lesson(at + 1));
    document.querySelectorAll('[data-shelf]').forEach((b) => { b.onclick = () => openAdj(b.dataset.shelf, grammarHome); });
    if (next) on('go', () => lesson(LESSONS.indexOf(next)));
    if (done.length > 1) on('mix', () => practice(shuffle(done).flatMap((l) => makeQuestions(l, 2)).slice(0, 10), 'Ôn tổng hợp', null, home));
    document.querySelectorAll('.route').forEach((u) => { u.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) lesson(LESSONS.findIndex((l) => l.k === b.dataset.k)); }; });
  }

  // Thanh trên dùng chung: quay lại, trước, sau
  const nav = (i, n) => `<div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><h2></h2><button class="icon" id="prev" aria-label="Trước"${i ? '' : ' disabled'}>${icon('back')}</button>
    <span class="pos">${i + 1}/${n}</span><button class="icon flip" id="fwd" aria-label="Sau"${i < n - 1 ? '' : ' disabled'}>${icon('back')}</button></div>`;
  const bindNav = (i, n, go, back) => { on('back', back); on('prev', () => go(i - 1)); on('fwd', () => go(i + 1)); };
  const seg = (m) => `<div class="seg two" role="group" aria-label="Chế độ"><button data-mode="view" aria-pressed="${m === 'view'}">Bài học</button><button data-mode="quiz" aria-pressed="${m === 'quiz'}">Luyện tập</button></div>`;
  // Câu ví dụ, tô đậm phần ngữ pháp của bài
  const ja = ([jp, yomi, vi], keys = '', marked) => {
    let b = yomi, c = vi;
    for (const k of keys.split('+')) { const [j, v] = k.split('='), [p, r = p] = j.split('/'); b = star(b, r); c = star(c, v); }
    return `<li><div><p class="rb" lang="ja">${ruby(marked, yomi)}</p><p class="rj">${hi(romajiLine(b))}</p><p>${hi(c)}</p></div>${speakBtn(esc(jp))}</li>`;
  };

  function lesson(i) {
    line('grammar');
    const l = LESSONS[i];
    const F = FORMULAS[l.k], m = F.m, find = (x) => l.c?.words?.find((w) => w[0] === x) || ALL.find((w) => w[0] === x), words = (m?.w || []).map(find);
    const first = F.r.some((x) => x[2]) ? '<p class="soft">Phủ định ở đây dùng cách 1.</p>' : '', lib = l.k.startsWith('adj') && !inFlow();
    show(`<div class="lesson wrap free gl">${nav(i, LESSONS.length)}${seg('view')}<h1 class="t">${esc(l.t)}</h1>${board(F)}${legend(F)}${F.n ? `<p class="f-note">${boldJa(F.n)}</p>` : ''}
      ${m ? `<h2>Ví dụ</h2>${m.w ? `${first}<div class="chips" role="group" aria-label="Chọn từ để chia">${words.map((w, n) => `<button data-w="${n}" lang="ja">${ruby(w[0], w[1])}</button>`).join('')}</div><div class="made" id="table"></div>` : lists(m, find)}` : ''}
      ${lib ? `<button class="tolib" id="lib">${icon('search')}<span><b>Bảng tính từ</b><small>${ADJS.length} từ, chạm vào là thấy nghĩa và cách chia</small></span></button>` : ''}
      <h2>Trong câu</h2><ul class="exs">${l.ex.map((e, n) => ja(e, KEYS[l.k]?.[n], F.e[n])).join('')}</ul>
      <div class="foot row sticks"><button class="main" id="go">Luyện tập</button></div></div>`);
    bindNav(i, LESSONS.length, lesson, home);
    const quiz = () => start(i);
    on('go', quiz);
    if (lib) on('lib', () => openAdj({ 'adj-i': 'i', 'adj-na': 'na' }[l.k], () => lesson(i)));
    document.querySelector('[data-mode=quiz]').onclick = quiz;
    if (!m?.w) return;
    const draw = (n) => { // bảng chia: chạm từ khác để xem từ đó chia thế nào
      const w = words[n];
      $('table').innerHTML = `<div class="head"><p><span class="rb" lang="ja">${ruby(w[0], w[1])}</span><span>${esc(w[2])}</span></p>${speakBtn(`${w[0]}|${w[1]}`)}</div><dl>${rows(m, w)}</dl>`;
      document.querySelectorAll('.gl [data-w]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.w === n));
    };
    document.querySelectorAll('.gl [data-w]').forEach((b) => { b.onclick = () => draw(+b.dataset.w); });
    draw(0);
  }
  const start = (i) => practice(makeQuestions(LESSONS[i], ROUND), LESSONS[i].t, i, () => lesson(i));

  // Romaji dưới mỗi lựa chọn: kana đổi thẳng; dạng chia thì thay phần chữ Hán bằng cách đọc của từ gốc.
  function optRj(q, o) {
    let k = o;
    if (/[一-龯]/.test(o)) {
      if (!q.word || q.word[0].includes('来')) return '';
      const [w, r] = q.word; let n = 0;
      while (n < Math.min(w.length, r.length) && w.at(-1 - n) === r.at(-1 - n)) n++;
      const stem = w.slice(0, w.length - n);
      if (!o.startsWith(stem)) return '';
      k = r.slice(0, r.length - n) + o.slice(stem.length);
      if (/[一-龯]/.test(k)) return '';
    } else if (/^Nhóm/.test(o)) return '';
    return `<small class="rj">${esc({ は: 'wa', へ: 'e' }[k] || romajiWord(apart(k)))}</small>`;
  }
  function practice(qs, title, i, back) {
    let n = 0, good = 0;
    const top = () => (i === null ? `<div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><h2>${esc(title)}</h2></div>` : nav(i, LESSONS.length) + seg('quiz'));
    const bind = () => { if (i === null) on('back', back); else { bindNav(i, LESSONS.length, lesson, home); document.querySelector('[data-mode=view]').onclick = back; } };
    const step = () => {
      const q = qs[n];
      if (!q) return end();
      const blank = '<span class="gap"></span>';
      show(`<div class="lesson wrap free quiz">${top()}<div class="bar" aria-label="Câu ${n + 1} trên ${qs.length}"><i style="width:${pct(n, qs.length)}%"></i></div>
        <div class="ques">${q.jp ? `<p class="jp" lang="ja" id="jp">${esc(q.jp).replace('＿', blank)}</p><p class="soft" lang="ja" id="yo">${esc(kana(q.yomi)).replace('＿', blank)}</p><p class="rj" id="ro">${esc(romajiLine(q.yomi)).replace('＿', blank)}</p><p class="vi">${esc(q.vi)}</p>`
    : `<p class="jp" lang="ja">${esc(q.given || q.word[0])}</p><p class="soft"><span lang="ja">${esc(q.givenYomi || q.word[1])}</span> ${rj(q.givenYomi || q.word[1])}: ${esc(q.word[2])}</p><p class="vi"><b>${esc(q.ask)}</b></p>`}</div>
        <div class="opts">${q.options.map((o) => `<button data-o="${esc(o)}" ><span lang="ja">${esc(o)}</span>${optRj(q, o)}</button>`).join('')}</div>
        <div class="sheet" id="sheet"><p class="say" id="say" aria-live="polite"></p><div class="foot row" id="foot"></div></div></div>`);
      bind();
      document.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => {
        const right = b.dataset.o === q.answer;
        if (right) good++;
        document.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (x.dataset.o === q.answer) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        if (q.jp) { $('jp').innerHTML = hi(q.jp.replace('＿', `*${q.answer}*`)); if (!/[一-龯]/.test(q.answer)) { const y = q.yomi.replace('＿', /^[はへがをにでともやのかなねよ]$|^(から|まで|より|だけ|ごろ|ぐらい|ので|けど|でしょう)$/.test(q.answer) ? `~*${q.answer}*` : `*${q.answer}*`); $('yo').innerHTML = hi(kana(y)); $('ro').innerHTML = hi(romajiLine(y)); } speak(q.jp.replace('＿', q.answer)); } else if (q.yomi) speak(q.yomi);
        verdict(right, `${right ? 'Đúng.' : `Chưa đúng, đáp án là ${q.answer}.`}${!q.jp && q.yomi ? ` Đọc là ${q.yomi} (${romajiWord(apart(q.yomi))}).` : ''}`);
        if (!right && q.why) $('say').insertAdjacentHTML('beforeend', `<small class="why">${boldJa(q.why)}</small>`);
        $('foot').innerHTML = `<button class="main" id="next">${n === qs.length - 1 ? 'Xem kết quả' : 'Câu tiếp'}</button>`;
        on('next', () => { n++; step(); });
      }; });
    };
    const end = () => {
      const rate = good / qs.length, db = getDb();
      logToday().r++;
      if (i !== null) { const k = LESSONS[i].k, o = db.gram[k] || { best: 0, n: 0 }; db.gram[k] = { best: Math.max(o.best, rate), n: o.n + 1 }; }
      save();
      const ok = rate >= PASS, more = i !== null && i < LESSONS.length - 1 && !inFlow();
      show(`<div class="lesson wrap"><div class="done">${ok ? flower : ''}<h1>Đúng ${good}/${qs.length} câu</h1><p>${i === null ? 'Ôn lại thường xuyên để nhớ lâu.' : ok ? 'Bài này đã đạt.' : 'Cần đúng từ 80% để đạt. Xem lại bài rồi thử lần nữa nhé.'}</p></div>
        <div class="foot row"><button id="again">${i === null ? 'Xong' : ok ? 'Làm lại' : 'Xem lại bài'}</button>${i === null ? '' : `<button class="main" id="next">${ok && more ? 'Bài sau' : ok ? 'Xong' : 'Làm lại'}</button>`}</div></div>`);
      on('again', i === null ? back : ok ? () => start(i) : back);
      if (i !== null) on('next', ok && more ? () => lesson(i + 1) : ok ? home : () => start(i));
    };
    step();
  }

  /** Dòng kết quả cho mục Tra cứu, phần Từ. */
  function findWords(q) {
    const seen = new Set(), out = [];
    for (const w of [...mine(), ...ALL, ...PLACES, ...(q.trim() ? MORE : [])]) if (!seen.has(id(w)) && wordMatch(w, q)) { seen.add(id(w)); out.push(w); }
    return out;
  }
  /** Luyện chia tính từ trong bảng; kind: '' cả hai, 'i' hoặc 'na'. */
  const drillAdj = (kind, back) => practice(makeQuestions({ c: { words: ADJS.filter((w) => !kind || w[3] === kind), forms: ['p+', 'p-', 'pp+', 'pp-'] }, x: 'Đuôi い: bỏ い rồi thêm くない, かった, くなかった. Đuôi な: giữ nguyên từ, chỉ thay phần です.' }, 10), 'Luyện chia tính từ', null, back);
  const dueWords = () => { const day = dayNumber(), seen = new Set(); return [...mine(), ...ALL, ...PLACES].filter((w) => { const c = card(w), k = id(w); if (!c || c.due > day || seen.has(k)) return false; seen.add(k); return true; }); };
  return { dueWords, drillAdj, openLesson: (k) => lesson(LESSONS.findIndex((l) => l.k === k)), vocabHome, grammarHome, findWords, wordRow, cards, card, keepBtn, nav, bindNav };
}
