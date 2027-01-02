// Luyện nghe, đọc hiểu và thi thử N5.
import { TESTS, DRILLS, READS } from './examdata.js';
import { PHRASES } from './phrases.js';
import { VOCAB } from './vocab.js';
import { PICS } from './pics.js';
import { shuffle } from './conj.js';
import { bare } from './text.js';
import { speak, play, prep, stop } from './voice.js';

export const TYPES = { yomi: 'Đọc chữ Hán', kaki: 'Chọn chữ viết', bun: 'Điền từ', ii: 'Câu cùng nghĩa', bp: 'Điền ngữ pháp', ku: 'Xếp câu', bs: 'Điền vào đoạn văn', dk: 'Đọc hiểu', jh: 'Tìm thông tin', ka: 'Nghe và làm theo', po: 'Nghe ý chính', ha: 'Chọn câu cần nói', so: 'Đáp lời nhanh' };
export const PARTS = { v: ['Chữ và từ vựng', 20], g: ['Ngữ pháp và đọc', 40], l: ['Nghe', 30] };
const ASK = { yomi: 'Từ gạch chân đọc thế nào?', kaki: 'Từ gạch chân viết thế nào?', bun: 'Từ nào hợp với chỗ trống?', ii: 'Câu nào gần nghĩa nhất?', bp: 'Chọn từ cho chỗ trống.', ku: 'Từ nào vào ô ★?', bs: 'Từ nào hợp với chỗ trống?' };
// Chữ Hán ngoài N5 trong bài đọc có ghi cách đọc ở trên, như đề thật.
const RUBY = Object.entries({ 市民: 'しみん', 市役所: 'しやくしょ', 去年: 'きょねん', 京都: 'きょうと', 田中: 'たなか', 山田: 'やまだ', 公園: 'こうえん', 交番: 'こうばん', 元気: 'げんき', 一度: 'いちど', 夏休: 'なつやす', 午前: '', 春: 'はる', 夏: 'なつ', 冬: 'ふゆ', 雪: 'ゆき', 海: 'うみ', 町: 'まち', 家: 'いえ', 紙: 'かみ', 朝: 'あさ', 夜: 'よる', 肉: 'にく', 作: 'つく', 使: 'つか', 帰: 'かえ', 燃: 'も', 楽: 'たの', 思: 'おも', 待: 'ま', 方: 'かた' }).filter(([, r]) => r);
const RE = new RegExp(RUBY.map(([w]) => w).join('|'), 'g'), RB = Object.fromEntries(RUBY);
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);
export const ja = (s) => esc(s).replace(RE, (w) => `<ruby>${w}<rt>${RB[w]}</rt></ruby>`).replace(/\[([^\]]+)\]/g, '<u>$1</u>').replace(/[＿★]/g, (c) => (c === '★' ? '<span class="gap star">★</span>' : '<span class="gap"></span>')).replace(/\n/g, '<br>');
// Số ngẫu nhiên có hạt giống (mulberry32): cùng một câu thì lúc nào cũng xáo như nhau, mà đáp án đúng vẫn rải đều.
const seeded = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Chuẩn hóa một câu: {type, ask, q, options, answer, why, audio, pic, text}. i dùng để xáo đáp án cố định. */
export function norm(raw, i, T) {
  const [type] = raw, r = seeded(97 + i * 131 + type.charCodeAt(0));
  const mix = (o) => { const s = shuffle(o.map((x, k) => k), r); return { options: s.map((k) => o[k]), answer: s.indexOf(0) }; };
  if (type === 'ku') { const [, q, parts, star, why] = raw, s = shuffle([0, 1, 2, 3], r); return { type, ask: ASK.ku, q, options: s.map((k) => parts[k]), answer: s.indexOf(star), why }; }
  if (type === 'bs') { const [, no, o, why] = raw; return { type, ask: `Chỗ trống (${no})`, text: T.cloze.p, title: T.cloze.t, no, ...mix(o), why }; }
  if (type === 'dk' || type === 'jh') { const [, no, q, o, why] = raw; return { type, ask: '', q, text: T.read[no], ...(type === 'jh' ? { options: [...o].sort(), answer: [...o].sort().indexOf(o[0]) } : mix(o)), why }; }
  if (type === 'ka' || type === 'po') { const [, q, talk, o, why] = raw; return { type, q, talk, audio: [q, ...talk.map((x) => x[1]), q], ...mix(o), why }; }
  if (type === 'ha') { const [, [pic, q], o, why] = raw, m = mix(o); return { type, pic, ask: q, audio: m.options, spoken: true, ...m, why }; }
  if (type === 'so') { const [, q, o, why] = raw, m = mix(o); return { type, q, audio: [q, ...m.options], spoken: true, ...m, why }; }
  const [, q, o, why] = raw;
  return { type, ask: ASK[type], q, ...mix(o), why };
}
/** Điểm ước tính theo thang JLPT: kiến thức và đọc 120, nghe 60. Điểm thật được quy đổi theo độ khó từng kỳ thi. */
export function score(right, total) {
  const kr = Math.round((120 * (right.v + right.g)) / (total.v + total.g)), li = Math.round((60 * right.l) / total.l);
  return { kr, li, sum: kr + li, pass: kr + li >= 80 && kr >= 38 && li >= 19 };
}
const WORDS = VOCAB.flatMap(([, l]) => l);

export function examScreens({ show, on, icon, getDb, save, logToday, home, line, flower, verdict, head }) {
  const $ = (id) => document.getElementById(id), KEY = 'kanji-thi-thu';
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const keep = (r) => { try { if (r) localStorage.setItem(KEY, JSON.stringify(r)); else localStorage.removeItem(KEY); } catch { /* không lưu được thì thôi */ } };
  let clock = 0;
  const halt = () => { clearInterval(clock); clock = 0; stop(); };

  function examHome() {
    const db = getDb(), run = saved();
    const best = (t) => db.exam.filter((e) => e.t === t && e.full).sort((a, b) => b.sum - a.sum)[0];
    show(`${head('exam')}<div class="todo exinfo"><p>67 câu như đề thật. Đỗ khi được từ 80/180, phần kiến thức và đọc từ 38, phần nghe từ 19.</p></div>
      ${run ? `<button class="nextcard" id="resume"><b class="glyph">${icon('clock')}</b><span><b>Làm tiếp ${TESTS[run.t].t}</b><small>${PARTS[run.parts[run.p]][0]}, câu ${run.i + 1}</small></span></button>` : ''}</div></section>
      <section class="home wrap"><h2>Thi thử</h2>${TESTS.map((T, t) => { const b = best(t); return `<article class="exam"><div><b>${T.t}</b><small>${b ? `Cao nhất ${b.sum}/180, ${b.pass ? 'đỗ' : 'chưa đỗ'}` : 'Chưa làm'}</small></div><button class="main" data-full="${t}">Làm cả đề<small>90 phút</small></button><div class="parts">${Object.entries(PARTS).map(([k, [n, m]]) => `<button data-part="${t}${k}">${n}<small>${m} phút</small></button>`).join('')}</div></article>`; }).join('')}
      <h2>Luyện từng phần</h2><ul class="menu"><li><button id="d-so"><b>Đáp lời nhanh</b><small>${DRILLS.filter((d) => d[0] === 'so').length} câu nghe ngắn</small></button></li><li><button id="d-ha"><b>Chọn câu cần nói</b><small>${DRILLS.filter((d) => d[0] === 'ha').length} tình huống có tranh</small></button></li><li><button id="d-ka"><b>Nghe hội thoại</b><small>${DRILLS.filter((d) => 'kapo'.includes(d[0])).length} đoạn</small></button></li><li><button id="d-read"><b>Đọc hiểu</b><small>${READS.length} bài ngắn có dịch</small></button></li></ul>
      <p class="credit">Đề do app tự soạn theo cấu trúc công bố trên jlpt.jp, không phải đề thật. Số câu mỗi dạng lấy theo mức trung bình được nhiều nơi ghi lại.</p></section>`, 'home');
    const begin = (t, parts) => { const r = { t, parts, p: 0, i: 0, ans: {}, left: PARTS[parts[0]][1] * 60 }; keep(r); intro(r); };
    document.querySelectorAll('[data-full]').forEach((b) => { b.onclick = () => begin(+b.dataset.full, ['v', 'g', 'l']); });
    document.querySelectorAll('[data-part]').forEach((b) => { b.onclick = () => begin(+b.dataset.part[0], [b.dataset.part[1]]); });
    if (run) on('resume', () => sit(run));
    const pick = (f) => DRILLS.map((d, i) => [d, i]).filter(([d]) => f(d[0])).map(([, i]) => i);
    on('d-so', () => drill(shuffle(pick((k) => k === 'so')).slice(0, 8), examHome)); on('d-ha', () => drill(shuffle(pick((k) => k === 'ha')), examHome)); on('d-ka', () => drill(shuffle(pick((k) => 'kapo'.includes(k))).slice(0, 6), examHome));
    on('d-read', () => reading(shuffle(READS.map((_, i) => i)).slice(0, 4), examHome));
  }
  const list = (t, k) => TESTS[t][k].map((q, i) => norm(q, i + t * 50, TESTS[t]));

  /* ---------- Làm bài thi ---------- */
  function intro(r) {
    const k = r.parts[r.p], [n, m] = PARTS[k];
    line('exam');
    show(`<div class="lesson wrap"><div class="row top"><button class="icon" id="back" aria-label="Thoát">${icon('close')}</button><h2>${TESTS[r.t].t}</h2></div><div class="done"><img class="peek" src="img/cat/hi.webp" alt="" width="200" height="222"><h1>${n}</h1><p>${TESTS[r.t][k].length} câu, ${m} phút.${k === 'l' ? ' Mỗi câu chỉ phát một lần, như thi thật. Hãy bật loa hoặc đeo tai nghe.' : ' Câu nào khó thì bỏ qua, quay lại sau.'}</p></div><div class="foot row"><button class="main" id="go">Bắt đầu</button></div></div>`);
    on('back', home); on('go', () => sit(r));
    if (k === 'l') prep(TESTS[r.t].l.flatMap((q) => norm(q, 0, TESTS[r.t]).audio || []));
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const passage = (q) => (q.text ? `<div class="passage" lang="ja">${q.title ? `<b>${q.title}</b>` : ''}<p>${ja(q.text).replace(/\((\d)\)/g, (_, d) => `<span class="gap num${+d === q.no ? ' here' : ''}">${d}</span>`)}</p></div>` : '');
  function sit(r) {
    const k = r.parts[r.p], qs = list(r.t, k);
    line('exam');
    const key = (i) => k + i;
    const nextPart = () => { halt(); r.p++; r.i = 0; if (r.p < r.parts.length) { r.left = PARTS[r.parts[r.p]][1] * 60; keep(r); intro(r); } else result(r); };
    const draw = () => {
      const q = qs[r.i], a = r.ans[key(r.i)], last = r.i === qs.length - 1;
      show(`<div class="lesson wrap quiz sitting"><div class="row top"><button class="icon" id="back" aria-label="Tạm dừng">${icon('close')}</button><div class="bar"><i style="width:${(100 * r.i) / qs.length}%"></i></div><span class="pos timer" id="timer">${mmss(r.left)}</span></div>
        <p class="qno">Câu ${r.i + 1}/${qs.length}<span>${TYPES[q.type]}</span></p>${passage(q)}
        <div class="ques left">${q.pic ? `<img class="pic" src="img/s/${PICS[q.pic]?.[0] || q.pic}.webp" alt="">` : ''}${q.audio ? '<div class="playing" id="pl"><i></i><i></i><i></i><i></i></div>' : q.q ? `<p class="jp" lang="ja">${ja(q.q)}</p>` : ''}${q.ask && !q.audio ? `<p class="soft">${q.ask}</p>` : q.ask ? `<p><b>${esc(q.ask)}</b></p>` : ''}</div>
        <div class="opts one${q.spoken ? ' nums' : ''}">${q.options.map((o, n) => `<button data-n="${n}" aria-pressed="${a === n}"${q.spoken ? '' : ' lang="ja"'}>${q.spoken ? n + 1 : `<i>${n + 1}</i>${ja(o)}`}</button>`).join('')}</div>
        <div class="foot row">${k === 'l' ? '' : `<button id="prev"${r.i ? '' : ' disabled'}>Câu trước</button>`}<button class="main" id="next">${last ? 'Nộp phần này' : 'Câu sau'}</button></div></div>`);
      on('back', () => { halt(); keep(r); home(); });
      if (k !== 'l') on('prev', () => { r.i--; keep(r); draw(); });
      on('next', () => { stop(); if (last) { const blank = qs.filter((_, i) => r.ans[key(i)] === undefined).length; if (blank && $('next').dataset.ok !== '1') { $('next').dataset.ok = '1'; $('next').textContent = `Còn ${blank} câu trống, vẫn nộp`; return; } nextPart(); } else { r.i++; keep(r); draw(); } });
      document.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { r.ans[key(r.i)] = +b.dataset.n; keep(r); document.querySelectorAll('[data-n]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }; });
      if (q.audio) listen(q);
    };
    halt();
    clock = setInterval(() => {
      const el = $('timer');
      if (!el) return halt();
      r.left--; el.textContent = mmss(Math.max(0, r.left)); el.classList.toggle('late', r.left < 60);
      if (r.left % 10 === 0) keep(r);
      if (r.left <= 0) nextPart();
    }, 1000);
    draw();
  }
  function listen(q, rate = 1) {
    const pl = $('pl'), off = q.type === 'so' ? 1 : 0;
    pl?.classList.add('on');
    return play(q.audio, { rate, gap: q.spoken ? 700 : 500, each: (i) => { if (q.spoken) document.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('now', +b.dataset.n === i - off)); } }).then((x) => { pl?.classList.remove('on'); document.querySelectorAll('.now').forEach((b) => b.classList.remove('now')); return x; });
  }
  function result(r) {
    halt(); keep(null);
    const right = {}, total = {}, rows = [], by = {};
    for (const k of r.parts) { const qs = list(r.t, k); right[k] = 0; total[k] = qs.length; qs.forEach((q, i) => { const a = r.ans[k + i], ok = a === q.answer; if (ok) right[k]++; (by[q.type] ??= [0, 0])[1]++; if (ok) by[q.type][0]++; rows.push({ k, i, q, a, ok }); }); }
    const full = r.parts.length === 3, s = full ? score(right, total) : null, db = getDb(), good = Object.values(right).reduce((a, b) => a + b, 0), all = rows.length;
    db.exam.push({ t: r.t, at: Date.now(), full, good, all, ...(s ? { kr: s.kr, li: s.li, sum: s.sum, pass: s.pass } : { part: r.parts[0] }) }); db.exam = db.exam.slice(-40);
    logToday().r++; save(); line('exam');
    const bar = (n, v, max, min) => `<div class="sbar"><span>${n}</span><b>${v}<small>/${max}</small></b><div><i style="width:${(100 * v) / max}%" class="${v >= min ? 'ok' : ''}"></i><em style="left:${(100 * min) / max}%"></em></div><small>${v >= min ? 'Qua điểm liệt' : `Cần từ ${min}`}</small></div>`;
    const weak = Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).filter(([, [g, n]]) => g / n < 0.7).slice(0, 2).map(([t]) => TYPES[t][0].toLowerCase() + TYPES[t].slice(1));
    show(`<div class="lesson wrap free"><div class="row top"><button class="icon" id="back" aria-label="Xong">${icon('close')}</button><h2>${TESTS[r.t].t}</h2></div>
      <div class="verd${s?.pass || (!s && good / all >= 0.6) ? ' good' : ''}"><img src="img/cat/${s?.pass || good / all >= 0.6 ? 'wave' : 'hi'}.webp" alt="" width="120" height="138"><div><h1>${s ? (s.pass ? 'Đỗ rồi!' : 'Chưa đỗ') : `Đúng ${good}/${all}`}</h1><p>${s ? `Khoảng ${s.sum}/180 điểm` : PARTS[r.parts[0]][0]}</p></div></div>
      ${s ? bar('Kiến thức và đọc', s.kr, 120, 38) + bar('Nghe', s.li, 60, 19) + bar('Tổng', s.sum, 180, 80) + '<p class="soft fine">Điểm ước tính theo số câu đúng. Kỳ thi thật quy đổi điểm theo độ khó, nên có thể lệch.</p>' : ''}
      ${weak.length ? `<p class="tip">Nên luyện thêm: ${weak.join(', ')}.</p>` : ''}
      <h2>Theo dạng câu</h2><ul class="types">${Object.entries(by).map(([t, [g, n]]) => `<li><span>${TYPES[t]}</span><div class="bar"><i style="width:${(100 * g) / n}%"></i></div><b>${g}/${n}</b></li>`).join('')}</ul>
      <h2>Xem lại câu sai</h2>${rows.some((x) => !x.ok) ? `<ol class="wrongs">${rows.filter((x) => !x.ok).map((x) => `<li><small>${PARTS[x.k][0]}, câu ${x.i + 1}</small>${x.q.text ? `<details><summary>Xem bài đọc</summary>${passage(x.q)}</details>` : ''}${x.q.talk ? `<details><summary>Xem lời thoại</summary><p lang="ja">${x.q.talk.map((l) => esc(l[1])).join('<br>')}</p></details>` : ''}<p lang="ja" class="jp2">${ja(x.q.q || '')}${x.q.pic ? esc(x.q.ask) : ''}</p><p class="bad-a" lang="ja">${x.a === undefined ? 'Bỏ trống' : ja(x.q.options[x.a])}</p><p class="good-a" lang="ja">${ja(x.q.options[x.q.answer])}</p><p class="soft">${ja(x.q.why)}</p>${x.q.audio ? `<button class="act" data-again="${x.k}${x.i}">${icon('sound')}Nghe lại</button>` : ''}</li>`).join('')}</ol>` : '<p>Không sai câu nào.</p>'}
      <div class="foot row sticks"><button class="main" id="out">Xong</button></div></div>`);
    on('back', home); on('out', home);
    document.querySelector('.wrongs')?.addEventListener('click', (e) => { const b = e.target.closest('[data-again]'); if (b) play(rows.find((x) => x.k + x.i === b.dataset.again).q.audio); });
  }

  /* ---------- Luyện có giải thích ngay ---------- */
  function run(qs, done, title) {
    let n = 0, good = 0;
    prep(qs.flatMap((q) => q.audio || []));
    const step = () => {
      const q = qs[n];
      if (!q) return end();
      line('exam');
      show(`<div class="lesson wrap quiz sitting"><div class="row top"><button class="icon" id="back" aria-label="Dừng">${icon('close')}</button><div class="bar"><i style="width:${(100 * n) / qs.length}%"></i></div><span class="pos">${n + 1}/${qs.length}</span></div>${passage(q)}
        <div class="ques left">${q.pic ? `<img class="pic" src="img/s/${PICS[q.pic]?.[0] || q.pic}.webp" alt="">` : ''}${q.audio ? `<button class="ear" id="pl" aria-label="Nghe lại">${icon('sound')}</button>` : ''}${q.q && !q.audio ? `<p class="jp" lang="ja">${ja(q.q)}</p>` : ''}${q.ask ? `<p><b>${esc(q.ask)}</b></p>` : q.type === 'ka' || q.type === 'po' ? '<p><b>Nghe câu hỏi, hội thoại, rồi chọn đáp án.</b></p>' : q.type === 'so' ? '<p><b>Nghe rồi chọn câu đáp.</b></p>' : ''}</div>
        <div class="opts one${q.spoken ? ' nums' : ''}">${q.options.map((o, i) => `<button data-n="${i}"${q.spoken || q.vi ? '' : ' lang="ja"'}>${q.spoken ? i + 1 : q.vi ? esc(o) : ja(o)}</button>`).join('')}</div>
        <div class="sheet" id="sheet"><p class="say" id="say" aria-live="polite"></p><div class="foot row" id="foot">${q.audio ? '<button id="slow">Nghe chậm</button>' : ''}</div></div></div>`);
      on('back', () => { stop(); home(); });
      if (q.audio) { on('pl', () => listen(q)); on('slow', () => listen(q, 0.75)); listen(q); }
      document.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => {
        stop();
        const a = +b.dataset.n, ok = a === q.answer; if (ok) good++;
        document.querySelectorAll('[data-n]').forEach((x, i) => { x.disabled = true; if (q.spoken) x.innerHTML = `<i>${i + 1}</i><span lang="ja">${esc(q.options[i])}</span>`; if (i === q.answer) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        document.querySelector('.opts').classList.remove('nums');
        if (q.talk) document.querySelector('.ques').insertAdjacentHTML('beforeend', `<div class="script" lang="ja">${[q.q, ...q.talk.map((l) => (l[0] ? '男: ' : '女: ') + l[1])].map((x) => `<p>${esc(x)}</p>`).join('')}</div>`); else if (q.type === 'so') document.querySelector('.ques').insertAdjacentHTML('beforeend', `<p class="jp" lang="ja">${esc(q.q)}</p>`); else if (q.shown) document.querySelector('.ques').insertAdjacentHTML('beforeend', q.shown);
        if (q.tr) document.querySelector('.passage').insertAdjacentHTML('beforeend', `<p class="soft">${esc(q.tr)}</p>`);
        verdict(ok, '');
        $('say').insertAdjacentHTML('beforeend', `<span>${ok ? 'Đúng. ' : 'Chưa đúng. '}${ja(q.why || '')}</span>`);
        $('foot').innerHTML = '<button class="main" id="next">Câu tiếp</button>';
        on('next', () => { stop(); n++; step(); });
      }; });
    };
    const end = () => {
      logToday().r++; save();
      show(`<div class="lesson wrap"><div class="done">${good / qs.length >= 0.6 ? flower : ''}<h1>Đúng ${good}/${qs.length} câu</h1><p>${title || ''}</p></div><div class="foot row"><button id="again">Làm lại</button><button class="main" id="next">Tiếp tục</button></div></div>`);
      on('again', () => run(qs, done, title)); on('next', () => done(good / qs.length));
    };
    step();
  }
  const drill = (idx, done) => run(idx.map((i) => norm(DRILLS[i], i, null)), done, 'Câu nào sai, hãy nghe lại chậm rồi nhắc theo.');
  const reading = (idx, done) => run(idx.map((i) => { const [text, q, o, why, tr] = READS[i]; return { ...norm(['dk', 0, q, o, why], i, { read: [text] }), tr }; }), done, 'Đọc lại bài thành tiếng một lần để nhớ lâu.');
  /** Luyện tai bằng từ và câu của chặng: nghe, chọn nghĩa. */
  function ear(words, talkKey, done) {
    const say = PHRASES.flatMap(([, s]) => s).find((s) => s.k === talkKey), qs = [];
    const mk = (audio, a, pool, shown) => { const o = shuffle([a, ...shuffle([...new Set(pool)].filter((x) => x !== a)).slice(0, 3)]); qs.push({ type: 'ear', vi: 1, audio: [audio], options: o, answer: o.indexOf(a), why: '', shown }); };
    for (const w of shuffle(words).slice(0, 5)) mk(`${w[0]}|${w[1]}`, w[2], [...words, ...shuffle(WORDS).slice(0, 8)].map((x) => x[2]), `<p class="jp" lang="ja">${esc(w[0])}${w[0] === w[1] ? '' : `<small>${esc(w[1])}</small>`}</p>`);
    if (say) for (const h of shuffle(say.hear).slice(0, 2)) mk(bare(h.s[0]), bare(h.vi), say.hear.map((x) => bare(x.vi)).concat(shuffle(PHRASES.flatMap(([, s]) => s).flatMap((s) => s.hear)).slice(0, 6).map((x) => bare(x.vi))), `<p class="jp" lang="ja">${esc(bare(h.s[0]))}</p>`);
    run(qs.map((q) => ({ ...q, ask: 'Bạn nghe thấy gì?' })), done, 'Tai quen dần mỗi ngày một chút.');
  }
  return { examHome, drill, reading, ear, sitTest: (t) => { const r = saved(); if (r && r.t === t) sit(r); else { const x = { t, parts: ['v', 'g', 'l'], p: 0, i: 0, ans: {}, left: PARTS.v[1] * 60 }; keep(x); intro(x); } }, halt };
}
export { speak };
