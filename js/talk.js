// Tuyến Câu nói: câu dùng hằng ngày theo tình huống. Mỗi ga có câu sẽ nghe (kèm cách đáp), câu muốn nói, hội thoại.
import { PHRASES } from './phrases.js';
import { shuffle } from './conj.js';
import { readingKey, plain, viet } from './search.js';
import { lines, hi, bare, kana, romajiLine, boldJa } from './text.js';
import { PICS } from './pics.js';
import { prep, play } from './voice.js';

const STOPS = PHRASES.flatMap(([, s]) => s);
const ZONE = new Map(PHRASES.flatMap(([z, ss]) => ss.map((s) => [s, z])));
const WAYS = [['n', 'Ngắn gọn'], ['l', 'Lịch sự'], ['t', 'Thân mật']];
const PASS = 0.8, ROUND = 8;
const same = (a, b) => bare(a).replace(/[。、？！\s]/g, '') === bare(b).replace(/[。、？！\s]/g, '');

/** Câu hỏi luyện tập của một ga: nghe hiểu, chọn câu đáp, chọn câu cần nói. */
export function makeTalk(stop, count = ROUND, r = Math.random) {
  const out = [], zone = ZONE.get(stop);
  const others = (list, ok, n = 3) => { const got = []; for (const x of list) if (got.length < n && ok(x) && !got.some((y) => y === x || (Array.isArray(x) && same(x[0], y[0])))) got.push(x); return got; };
  const far = shuffle(STOPS.filter((s) => s !== stop), r);
  for (const h of stop.hear) {
    const wrong = others([...shuffle(stop.hear, r), ...far.flatMap((s) => s.hear)].map((x) => x.vi), (v) => bare(v) !== bare(h.vi));
    out.push({ kind: 'mean', jp: h.s, vi: h.vi, ask: 'Câu này nghĩa là gì?', answer: h.vi, options: shuffle([h.vi, ...wrong], r) });
    const reply = h.a.find((a) => a[3]);
    if (!reply) continue;
    // câu đáp sai lấy từ khu khác để không có hai đáp án cùng hợp
    const bad = others(shuffle(STOPS.filter((s) => ZONE.get(s) !== zone).flatMap((s) => s.hear.flatMap((x) => x.a)), r), (a) => a[3] && !h.a.some((b) => same(a[0], b[0])) && !/^(はい|いいえ)/.test(bare(a[0])) , 2);
    out.push({ kind: 'reply', jp: h.s, vi: h.vi, ask: 'Bạn đáp thế nào?', answer: reply, options: shuffle([reply, ...bad], r) });
  }
  for (const s of stop.say) {
    const way = ['n', 'l', 't'].find((w) => s.w[w]), right = s.w[way];
    const pool = [...shuffle(stop.say, r), ...far.flatMap((x) => x.say)].filter((x) => x !== s && x.w[way] && !Object.values(x.w).some((v) => Object.values(s.w).some((q) => same(q[0], v[0])))).map((x) => x.w[way]);
    out.push({ kind: 'say', say: s.vi, ask: 'Nói tiếng Nhật thế nào?', answer: right, options: shuffle([right, ...others(pool, () => true, 2)], r), way });
  }
  // trộn đều ba loại
  const by = { mean: [], reply: [], say: [] };
  shuffle(out, r).forEach((q) => by[q.kind].push(q));
  const mixed = [];
  while (mixed.length < count && (by.mean.length || by.reply.length || by.say.length)) for (const k of ['mean', 'reply', 'say']) if (by[k].length && mixed.length < count) mixed.push(by[k].pop());
  return mixed;
}

/** Tìm câu theo nghĩa tiếng Việt, chữ Nhật, kana hoặc romaji. Trả về [ga, 'hear' | 'say', thứ tự, câu, nghĩa]. */
export function findPhrases(q) {
  const s = q.normalize('NFKC').trim(), v = plain(s), k = readingKey(s), out = [];
  const hit = ([jp, y], vi) => !s || bare(jp).includes(s) || (v && ` ${plain(bare(vi))}`.includes(' ' + v)) || (k.length > 2 && readingKey(kana(bare(y)).replace(/\s/g, '')).includes(k));
  STOPS.forEach((st, i) => {
    st.hear.forEach((h, n) => { if (hit(h.s, h.vi)) out.push([i, 'hear', n, h.s, h.vi]); });
    st.say.forEach((x, n) => { const w = ['n', 'l', 't'].map((c) => x.w[c]).filter(Boolean), f = w.find((c) => hit(c, x.vi)); if (f) out.push([i, 'say', n, v && ` ${plain(bare(x.vi))}`.includes(' ' + v) ? w[0] : f, x.vi]); });
  });
  // gõ có dấu thì câu đúng dấu đứng trước ("vé" trước "về")
  const at = (vi) => (` ${viet(bare(vi))} `.includes(` ${viet(s)} `) ? 0 : 1);
  return s && viet(s) !== v ? out.sort((a, b) => at(a[4]) - at(b[4])) : out;
}

export function talkScreens({ show, on, esc, icon, getDb, save, logToday, speakBtn, speak, home, flower, head, line, verdict, shadow, inFlow = () => false }) {
  const $ = (id) => document.getElementById(id);
  const best = (s) => getDb().talk[s.k]?.best || 0, passed = (s) => best(s) >= PASS;
  const pic = (s) => (PICS[s.k] ? `<img class="pic" src="img/s/${PICS[s.k][0]}.webp" alt="${esc(PICS[s.k][1])}" width="1080" height="660">` : '');
  const voiceOf = ([jp]) => esc(bare(jp));
  const key = (vi) => bare(vi).slice(0, 160);
  const faved = (vi) => !!getDb().fav[key(vi)];
  // Nút dưới mỗi câu, có chữ để khỏi phải đoán biểu tượng
  const tools = (s, vi) => `<div class="tools"><button class="act" data-big="${esc(bare(s[0]))}" data-y="${esc(bare(s[1]))}">${icon('big')}Phóng to</button><button class="act fav" data-fav="${esc(key(vi))}" aria-pressed="${faved(vi)}">${icon('star')}<span>${faved(vi) ? 'Đã lưu' : 'Lưu'}</span></button></div>`;

  // Mỗi câu là một dòng trong danh sách: nghĩa tiếng Việt trước, câu Nhật, romaji. Phần còn lại nằm gọn bên trong, chạm vào mới mở.
  const trio = ([jp, y], vi = '') => `${vi ? `<span class="vi">${hi(vi)}</span>` : ''}<span class="ja" lang="ja">${hi(jp)}</span><span class="kana" lang="ja">${hi(kana(y))}</span><span class="rj">${hi(romajiLine(y))}</span>`;
  const opener = (s, vi, extra, more, id) => `<li class="ph" id="${id}"><div class="ph-top"><button class="line" aria-expanded="false">${trio(s, vi)}<small>${extra || 'Xem thêm'}${icon('back')}</small></button>${speakBtn(voiceOf(s))}</div><div class="more" hidden>${more}${tools(s, vi)}</div></li>`;
  const sub = (name, s, vi) => `<div class="rep"><span class="lab">${name}</span><div class="ph-top"><p>${trio(s, vi)}</p>${speakBtn(voiceOf(s))}</div></div>`;
  const tip = (x) => (x.note ? `<p class="tip">${boldJa(x.note)}</p>` : '');
  const hearCard = (h, id) => opener(h.s, h.vi, h.a.length > 1 ? `${h.a.length} cách đáp` : h.a.length ? 'Cách đáp' : '', h.a.map((a, n) => sub(n ? 'Hoặc đáp' : 'Bạn đáp', a, a[2])).join('') + tip(h), id);
  const sayCard = (x, id) => { const ws = WAYS.filter(([c]) => x.w[c]), [first, ...rest] = ws; return opener(x.w[first[0]], x.vi, rest.length ? `${rest.length} cách nói khác` : '', (first[0] === 't' ? '<p class="soft">Chỉ nói với bạn bè, người nhà.</p>' : '') + rest.map(([c, n]) => sub(c === 't' ? 'Thân mật, chỉ nói với bạn bè, người nhà' : n, x.w[c])).join('') + tip(x), id); };
  const unfold = (li, on) => { li.querySelector('.line').setAttribute('aria-expanded', on); li.querySelector('.more').hidden = !on; };

  // Nút trong các dòng câu: mở, lưu, phóng to
  function bindCards(root) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('line')) unfold(b.closest('.ph'), b.getAttribute('aria-expanded') !== 'true');
      else if (b.dataset.fav) {
        const fav = getDb().fav, k = b.dataset.fav;
        if (fav[k]) delete fav[k]; else fav[k] = 1;
        save();
        b.setAttribute('aria-pressed', !!fav[k]);
        b.querySelector('span').textContent = fav[k] ? 'Đã lưu' : 'Lưu';
      } else if (b.dataset.big) zoom(b.dataset.big, b.dataset.y);
    });
  }
  function zoom(jp, y) {
    const d = document.createElement('dialog');
    d.className = 'zoom';
    d.innerHTML = `<p lang="ja">${esc(jp)}</p><p class="soft" lang="ja">${jp === kana(y).replace(/ /g, '') ? '' : esc(kana(y))}</p><p class="soft rj">${esc(romajiLine(y))}</p><button class="main">Đóng</button>`;
    d.querySelector('button').onclick = () => d.close();
    d.onclose = () => d.remove();
    document.body.append(d);
    d.showModal();
  }

  /* ---------- Trang Hôm nay ---------- */
  const openZones = new Set();
  const thumb = (s) => (PICS[s.k] ? `<img src="img/s/${PICS[s.k][0]}.webp" alt="" width="108" height="66" loading="lazy">` : '');
  const many = (s) => s.hear.length + s.say.length;
  function talkHome() {
    const next = STOPS.find((s) => !passed(s)), hero = next || STOPS[0], at = STOPS.indexOf(hero), n = Object.keys(getDb().fav).length;
    if (!openZones.size) openZones.add(ZONE.get(hero));
    show(`${head('talk')}<div class="todo"><h2>${next ? 'Học tiếp' : 'Đã qua hết các tình huống'}</h2></div>
        <button class="nextcard" id="card">${thumb(hero)}<span><b>${esc(hero.t)}</b><small>${esc(ZONE.get(hero))}, ${many(hero)} câu</small></span></button>
        <div class="row cta"><button id="find">Tìm câu</button><button class="main" id="go">Bắt đầu học</button></div></div></section>
      <section class="home wrap"><h2>Chọn tình huống</h2>
        ${n ? `<button class="favs" id="favs">${icon('star')}Câu đã lưu<span class="soft">${n}</span></button>` : ''}
        ${PHRASES.map(([z, ss]) => `<details class="grp" data-z="${esc(z)}"${openZones.has(z) ? ' open' : ''}><summary><b>${esc(z)}</b><span class="soft">${ss.filter(passed).length ? `Đã đạt ${ss.filter(passed).length}/${ss.length}` : `${ss.length} tình huống`}</span>${icon('back')}</summary><ul>${ss.map((s) => `<li><button data-k="${s.k}">${thumb(s)}<span><b>${esc(s.t)}</b><small>${many(s)} câu</small></span>${passed(s) ? `<i class="pass">${icon('ok')}</i>` : best(s) ? `<span class="soft">${Math.round(best(s) * 100)}%</span>` : ''}</button></li>`).join('')}</ul></details>`).join('')}</section>`, 'home');
    on('go', () => stop(at)); on('card', () => stop(at));
    on('find', () => home.find());
    if (n) on('favs', favs);
    document.querySelectorAll('.grp').forEach((d) => {
      d.ontoggle = () => (d.open ? openZones.add(d.dataset.z) : openZones.delete(d.dataset.z));
      d.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) stop(STOPS.findIndex((s) => s.k === b.dataset.k)); };
    });
  }

  /* ---------- Một ga ---------- */
  const MODES = [['view', 'Xem'], ['say', 'Tập nói'], ['quiz', 'Luyện tập'], ['card', 'Lật thẻ']];
  const frame = (i, m) => `<div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><h2></h2><button class="icon" id="prev" aria-label="Tình huống trước"${i ? '' : ' disabled'}>${icon('back')}</button>
    <span class="pos">${i + 1}/${STOPS.length}</span><button class="icon flip" id="fwd" aria-label="Tình huống sau"${i < STOPS.length - 1 ? '' : ' disabled'}>${icon('back')}</button></div>
    <div class="seg four" role="group" aria-label="Chế độ">${MODES.map(([k, n]) => `<button data-mode="${k}" aria-pressed="${k === m}">${n}</button>`).join('')}</div>`;
  const open = { say: (i, back) => shadow(saidIn(STOPS[i]), () => stop(i, back), STOPS[i].t), view: (i, back) => stop(i, back), quiz: (i, back) => quiz(i, back), card: (i, back) => flash(i, back) };
  function bindFrame(i, back, m = 'view') {
    on('back', back);
    on('prev', () => open[m](i - 1, back)); on('fwd', () => open[m](i + 1, back)); // giữ nguyên chế độ đang học
    document.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => open[b.dataset.mode](i, back); });
  }
  // các câu để tập nói: câu mình cần nói trước, rồi lời của mình trong hội thoại
  const saidIn = (s) => { const out = new Map(); for (const x of s.say) { const w = x.w.n || x.w.l || x.w.t; out.set(bare(w[0]), [...w, x.vi]); } for (const t of s.talk) for (const [me, jp, y, vi] of t.l) if (me && !out.has(bare(jp))) out.set(bare(jp), [jp, y, vi]); return [...out.values()].slice(0, 10); };
  function stop(i, back = home, target = '') {
    line('talk');
    const s = STOPS[i];
    prep([...s.hear.map((h) => bare(h.s[0])), ...s.say.flatMap((x) => Object.values(x.w).map((w) => bare(w[0]))), ...s.talk.flatMap((t) => t.l.map((l) => bare(l[1])))]);
    show(`<div class="lesson wrap free talk">${frame(i, 'view')}<h1 class="t">${esc(s.t)}</h1>${pic(s)}
      ${s.hear.length ? `<h2>Họ nói với bạn</h2><ul class="phs">${s.hear.map((h, n) => hearCard(h, `hear-${n}`)).join('')}</ul>` : ''}
      ${s.say.length ? `<h2>Bạn nói</h2><ul class="phs">${s.say.map((x, n) => sayCard(x, `say-${n}`)).join('')}</ul>` : ''}
      ${s.talk.map((t) => `<div class="row h2row"><h2>Hội thoại: ${esc(t.t[0].toLowerCase() + t.t.slice(1))}</h2><button class="act" data-talk="${s.talk.indexOf(t)}">${icon('sound')}Nghe cả đoạn</button></div><ol class="chat">${t.l.map(([me, jp, y, vi]) => `<li class="${me ? 'me' : ''}"><span class="lab">${me ? 'Bạn' : 'Họ'}</span><div class="ph-top"><p>${trio([jp, y], vi)}</p>${speakBtn(voiceOf([jp]))}</div></li>`).join('')}</ol>`).join('')}
      <div class="foot row sticks"><button id="say-it">Tập nói</button><button class="main" id="go">Luyện tập</button></div></div>`);
    bindFrame(i, back);
    on('say-it', () => open.say(i, back));
    on('go', () => quiz(i, back));
    bindCards(document.querySelector('.talk'));
    document.querySelectorAll('[data-talk]').forEach((b) => { b.onclick = () => { const ls = [...b.closest('.h2row').nextElementSibling.children]; play(s.talk[+b.dataset.talk].l.map((l) => bare(l[1])), { gap: 500, each: (k) => ls.forEach((x, n) => x.classList.toggle('on-air', n === k)) }).then(() => ls.forEach((x) => x.classList.remove('on-air'))); }; });
    const el = target && $(target);
    if (el) { el.classList.add('hit'); unfold(el, true); el.scrollIntoView({ block: 'center' }); }
  }

  /* ---------- Luyện tập ---------- */
  function quiz(i, back = home) {
    line('talk');
    const s = STOPS[i], qs = makeTalk(s);
    let n = 0, good = 0;
    const text = (o) => (Array.isArray(o) ? `<span lang="ja">${esc(bare(o[0]))}</span><small class="rj">${esc(bare(romajiLine(o[1])))}</small>` : esc(bare(o)));
    const step = () => {
      const q = qs[n];
      if (!q) return end();
      show(`<div class="lesson wrap free quiz talk-quiz">${frame(i, 'quiz')}<div class="bar" aria-label="Câu ${n + 1} trên ${qs.length}"><i style="width:${Math.round((100 * n) / qs.length)}%"></i></div>
        <div class="ques">${q.jp ? `<div class="heard">${lines(q.jp)}${speakBtn(voiceOf(q.jp))}</div>${q.kind === 'reply' ? `<p class="soft">${hi(q.vi)}</p>` : ''}` : `<p class="viq">${hi(q.say)}</p>${q.way === 't' ? '<p class="soft">Nói với người nhà</p>' : ''}`}<p class="vi"><b>${q.ask}</b></p></div>
        <div class="opts one">${q.options.map((o, k) => `<button data-o="${k}">${text(o)}</button>`).join('')}</div>
        <div class="sheet" id="sheet"><p class="say" id="say" aria-live="polite"></p><div class="foot row" id="foot"></div></div></div>`);
      bindFrame(i, back, 'quiz');
      if (q.jp) speak(bare(q.jp[0]));
      document.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => {
        const right = q.options[+b.dataset.o] === q.answer;
        if (right) good++;
        document.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (q.options[+x.dataset.o] === q.answer) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        if (Array.isArray(q.answer)) speak(bare(q.answer[0]));
        verdict(right, right ? (q.kind === 'reply' ? `Đúng. Nghĩa là: ${bare(q.answer[2])}` : 'Đúng.') : `Chưa đúng. Đáp án: ${Array.isArray(q.answer) ? `${bare(q.answer[0]).replace(/。$/, '')} (${bare(romajiLine(q.answer[1])).replace(/\.$/, '')})` : bare(q.answer)}`);
        $('foot').innerHTML = `<button class="main" id="next">${n === qs.length - 1 ? 'Xem kết quả' : 'Câu tiếp'}</button>`;
        on('next', () => { n++; step(); });
      }; });
    };
    const end = () => {
      const rate = good / qs.length, db = getDb(), o = db.talk[s.k] || { best: 0, n: 0 };
      db.talk[s.k] = { best: Math.max(o.best, rate), n: o.n + 1 };
      logToday().r++;
      save();
      const ok = rate >= PASS, more = i < STOPS.length - 1 && !inFlow();
      show(`<div class="lesson wrap"><div class="done">${ok ? flower : ''}<h1>Đúng ${good}/${qs.length} câu</h1><p>${ok ? 'Bạn đã đạt tình huống này.' : 'Cần đúng từ 80% để đạt. Xem lại các câu rồi thử lần nữa nhé.'}</p></div>
        <div class="foot row"><button id="again">${ok ? 'Làm lại' : 'Xem lại các câu'}</button><button class="main" id="next">${ok && more ? 'Tình huống sau' : ok ? 'Xong' : 'Làm lại'}</button></div></div>`);
      on('again', () => (ok ? quiz(i, back) : stop(i, back)));
      on('next', () => (ok && more ? stop(i + 1, back) : ok ? back() : quiz(i, back)));
    };
    step();
  }

  /* ---------- Lật thẻ: thấy tiếng Việt, tự nói, rồi lật ---------- */
  function flash(i, back = home) {
    line('talk');
    const q = shuffle(STOPS[i].say, Math.random), total = q.length;
    let done = 0;
    const step = () => {
      const x = q[0];
      if (!x) {
        show(`<div class="lesson wrap"><div class="done">${flower}<h1>Xong ${total} câu</h1><p>Câu chưa nhớ đã được hỏi lại đến khi nhớ.</p></div><div class="foot row"><button id="again">Luyện tập</button><button class="main" id="out">Xong</button></div></div>`);
        on('again', () => quiz(i, back)); on('out', () => stop(i, back));
        return;
      }
      show(`<div class="lesson wrap free">${frame(i, 'card')}<div class="bar" aria-label="Đã nhớ ${done} trên ${total}"><i style="width:${Math.round((100 * done) / total)}%"></i></div>
        <div class="flash" id="flash"><p class="viq">${hi(x.vi)}</p><div class="ans" id="ans"><p class="soft">Tự nói câu này bằng tiếng Nhật rồi lật.</p></div></div>
        <div class="foot row" id="foot"><button class="main" id="open">Lật thẻ</button></div></div>`);
      bindFrame(i, back, 'card');
      const flip = () => {
        $('flash').onclick = null; $('flash').classList.add('open');
        const ws = WAYS.filter(([c]) => x.w[c]);
        $('ans').innerHTML = ws.map(([c, name]) => `<div><span class="lab">${name}</span>${lines(x.w[c])}</div>`).join('');
        $('foot').innerHTML = '<button id="no">Chưa nhớ</button><button class="main" id="yes">Nhớ</button>';
        speak(bare(x.w[ws[0][0]][0]));
        on('no', () => { q.push(q.shift()); step(); });
        on('yes', () => { q.shift(); done++; step(); });
      };
      on('open', flip); $('flash').onclick = flip;
    };
    step();
  }

  /* ---------- Câu đã lưu ---------- */
  function favs() {
    line('talk');
    const list = STOPS.flatMap((s) => [...s.hear.map((h) => ['hear', h]), ...s.say.map((x) => ['say', x])]).filter(([, x]) => faved(x.vi));
    show(`<div class="lesson wrap free talk"><div class="row top"><button class="icon" id="back" aria-label="Quay lại">${icon('back')}</button><h2>Câu đã lưu</h2></div>
      <ul class="phs">${list.map(([t, x], n) => (t === 'hear' ? hearCard : sayCard)(x, `fav-${n}`)).join('') || '<li class="empty soft">Chưa có câu nào. Chạm vào một câu rồi bấm Lưu để thêm vào đây.</li>'}</ul></div>`);
    on('back', home);
    bindCards(document.querySelector('.talk'));
  }

  /** Dòng kết quả cho mục Tra cứu, phần Câu. */
  const phraseRow = ([i, kind, n, s, vi]) => `<li class="prow"><button class="entry" data-stop="${i}" data-at="${kind}-${n}"><span class="what">${trio(s, vi)}<small>${esc(STOPS[i].t)}</small></span></button>${speakBtn(voiceOf(s))}</li>`;
  return { openStop: (k) => stop(STOPS.findIndex((s) => s.k === k)), talkHome, findPhrases, phraseRow, openPhrase: (b, back) => stop(+b.dataset.stop, back, b.dataset.at) };
}
