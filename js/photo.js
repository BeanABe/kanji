// Các màn hình: chụp, cắt ảnh, kết quả đọc, chi tiết từ, Sổ từ.
import { PROMPT, parseScan, errorText } from './scan.js';
import { explain } from './reading.js';
import { lookup, display, points, isKanji } from './kanji.js';
import { readingKey } from './search.js';
import { kanaHi, tell, load as loadPitch } from './pitch.js';
import * as store from './store.js';

// Trong app Claude trên điện thoại, trang không được dùng máy ảnh: nút chọn file chỉ mở thư viện ảnh.
// Trình duyệt thật (Chrome, Safari...) thì mở thẳng máy ảnh.
const UA = navigator.userAgent, BRANDS = (navigator.userAgentData?.brands || []).map((b) => b.brand).join();
const PHONE = /Android|iPhone|iPad/i.test(UA);
const IN_APP = PHONE && (/; wv\)|\bClaude\b/i.test(UA) || /WebView/i.test(BRANDS)
  || (/iPhone|iPad/.test(UA) && !/Safari\//.test(UA))
  || (/Android/.test(UA) && !!BRANDS && !/Google Chrome|Edge|Opera|Samsung|Brave|Vivaldi/i.test(BRANDS)));
const PAGE = 'https://claude.ai/artifact/Rt1WJ4pcvCq5cWeWrqhjw9';

export function photoScreens({ show, stamp, Y, on, esc, icon, svg, small, BY, TAG, readings, sayBtn, rj, drill, detail, home, topBar, plain, line }) {
  const $ = (id) => document.getElementById(id);
  const sampleP = window.claude?.use ? window.claude.use('sample').catch(() => null) : Promise.resolve(null);
  const canRead = sampleP.then(async (s) => (s && (await s.limits().catch(() => null))?.images ? s : null));
  const day = (t) => new Intl.DateTimeFormat('vi', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(t);
  const thumb = (src, alt = '') => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src || '') ? `<img src="${src}" alt="${esc(alt)}">` : '');

  // Việc đang dở ở mục Chụp (đang cắt, đang đọc, hoặc kết quả chưa lưu). Sang mục khác rồi quay lại vẫn còn.
  let pending = null;
  const keep = (reopen, news = false) => { pending = reopen; document.body.classList.toggle('news', news); };
  const resume = () => { line('vocab'); document.body.classList.remove('news'); (pending || capture)(); };

  /* ---------- Chụp ---------- */
  function capture(note = '') {
    line('vocab');
    document.body.classList.remove('news');
    const left = pending;
    show(`<div class="intro wrap"><h1>Chụp chữ</h1>
      <p class="lead">Chụp biển hiệu, vé tàu hay tờ hướng dẫn. Claude đọc chữ, giải nghĩa tiếng Việt, rồi bạn chọn từ muốn học.</p>
      <div class="finderview" aria-hidden="true">${svg(small.strokes(BY['駅']))}<i></i><i></i><i></i><i></i></div>
      <p class="say${note ? ' err' : ''}" id="say" aria-live="polite">${esc(note)}</p>
      ${left ? '<button class="link" id="left">Quay lại ảnh đang làm dở</button>' : ''}<div class="stack">${IN_APP ? '' : `<label class="btn main">${icon('cam')}Chụp ảnh<input id="cam" type="file" accept="image/*" capture="environment"></label>`}
        <label class="btn${IN_APP ? ' main' : ''}">${icon('pic')}${IN_APP ? 'Chọn ảnh vừa chụp' : 'Chọn ảnh có sẵn'}<input id="pick" type="file" accept="image/*"></label></div>
      ${IN_APP ? `<div class="tip inapp"><p>App Claude không cho trang này mở máy ảnh. Hãy chụp bằng máy ảnh của điện thoại trước, rồi chọn ảnh ở đây.</p>
        <p>Muốn chụp thẳng: chép liên kết, dán vào Chrome và đăng nhập Claude. Sổ từ dùng chung cho cả hai nơi.</p><button id="link">Chép liên kết</button></div>`
    : PHONE ? '<p class="soft fine">Nếu nút Chụp ảnh chỉ mở thư viện, hãy chụp bằng máy ảnh của điện thoại trước rồi chọn ảnh có sẵn.</p>' : ''}
      <p class="soft fine">Chỉ vùng bạn cắt được gửi cho Claude. Đừng chụp thẻ cư trú, thẻ bảo hiểm hay giấy tờ có số cá nhân.</p></div>`, 'photo');
    for (const el of document.querySelectorAll('.btn input')) el.onchange = () => { const f = el.files[0]; if (f) open(f); };
    if (left) on('left', resume); // lấy bản mới nhất, vì việc đọc có thể đã xong
    if ($('link')) on('link', async () => {
      try { await navigator.clipboard.writeText(PAGE); $('link').textContent = 'Đã chép'; } catch { $('link').outerHTML = `<p class="url">${PAGE}</p>`; }
    });
    canRead.then((s) => {
      if (s || !$('pick')) return;
      $('say').textContent = 'Phần đọc ảnh chỉ chạy khi bạn mở app trong Claude và đã đăng nhập.';
      document.querySelectorAll('.btn').forEach((b) => { b.classList.add('off'); b.querySelector('input').disabled = true; });
    });
  }

  async function open(file) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      crop(c);
    } catch { capture('Không mở được ảnh này. Hãy thử ảnh khác.'); }
  }

  /* ---------- Cắt ảnh ---------- */
  function crop(canvas, box = { x: 0.06, y: 0.2, w: 0.88, h: 0.6 }, note = '') {
    show(`<div class="lesson wrap crop">${topBar('Cắt vùng có chữ')}
      <div class="stage" id="stage"><div class="shot" id="shot"><div class="cut" id="cut" tabindex="0" role="group" aria-label="Vùng cắt, kéo để di chuyển">
        ${['nw', 'ne', 'sw', 'se'].map((h) => `<b data-h="${h}" class="${h}"></b>`).join('')}</div></div></div>
      <p class="say${note ? ' err' : ''}" id="say" aria-live="polite">${esc(note) || 'Kéo bốn góc cho vừa dòng chữ muốn học.'}</p>
      <div class="foot row"><button id="turn">Xoay ảnh</button><button class="main" id="read">Đọc chữ</button></div></div>`);
    const shot = $('shot'), cut = $('cut'), b = { ...box };
    keep(() => crop(canvas, b));
    shot.prepend(canvas);
    shot.style.setProperty('--ratio', canvas.width / canvas.height);
    const draw = () => { cut.style.cssText = `left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%`; };
    draw();
    const MIN = 0.08, lim = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    let drag = null;
    cut.onpointerdown = (e) => {
      if (drag) return;
      e.preventDefault();
      try { cut.setPointerCapture(e.pointerId); } catch { /* máy không hỗ trợ */ }
      drag = { id: e.pointerId, h: e.target.dataset.h || '', x: e.clientX, y: e.clientY, b: { ...b } };
    };
    cut.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      const r = shot.getBoundingClientRect(), s = drag.b;
      const dx = (e.clientX - drag.x) / r.width, dy = (e.clientY - drag.y) / r.height;
      if (!drag.h) { b.x = lim(s.x + dx, 0, 1 - s.w); b.y = lim(s.y + dy, 0, 1 - s.h); } else {
        const right = s.x + s.w, low = s.y + s.h;
        if (drag.h.includes('w')) { b.x = lim(s.x + dx, 0, right - MIN); b.w = right - b.x; } else b.w = lim(s.w + dx, MIN, 1 - s.x);
        if (drag.h.includes('n')) { b.y = lim(s.y + dy, 0, low - MIN); b.h = low - b.y; } else b.h = lim(s.h + dy, MIN, 1 - s.y);
      }
      draw();
    };
    cut.onpointerup = cut.onpointercancel = (e) => { if (drag?.id === e.pointerId) drag = null; };
    cut.onkeydown = (e) => { // bàn phím: mũi tên di chuyển, Shift + mũi tên đổi cỡ
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      if (e.shiftKey) { b.w = lim(b.w + d[0] * 0.02, MIN, 1 - b.x); b.h = lim(b.h + d[1] * 0.02, MIN, 1 - b.y); } else { b.x = lim(b.x + d[0] * 0.02, 0, 1 - b.w); b.y = lim(b.y + d[1] * 0.02, 0, 1 - b.h); }
      draw();
    };
    on('back', () => capture());
    on('turn', () => {
      const t = document.createElement('canvas');
      t.width = canvas.height; t.height = canvas.width;
      const g = t.getContext('2d');
      g.translate(t.width, 0); g.rotate(Math.PI / 2); g.drawImage(canvas, 0, 0);
      crop(t);
    });
    on('read', () => read(canvas, { ...b }));
  }

  // Vẽ vùng cắt ra canvas mới, cạnh dài nhất không quá max.
  function slice(canvas, b, max) {
    const w = b.w * canvas.width, h = b.h * canvas.height, k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(canvas, b.x * canvas.width, b.y * canvas.height, w, h, 0, 0, c.width, c.height);
    return c;
  }
  function tiny(canvas, b) { // ảnh nhỏ để lưu vào Sổ từ
    const c = slice(canvas, b, 520);
    for (const q of [0.72, 0.55, 0.35]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 90000) return u; }
    return slice(canvas, b, 260).toDataURL('image/jpeg', 0.5);
  }

  /* ---------- Đọc ảnh ---------- */
  // Đọc chạy ngầm được: người dùng sang mục khác thì khi xong chỉ hiện chấm báo ở mục Chụp.
  async function read(canvas, b) {
    const ctl = new AbortController(), img = tiny(canvas, b);
    let note = 'Thường mất từ 10 giây đến 1 phút. Bạn có thể sang mục khác trong lúc chờ.', at = 0;
    const waiting = () => {
      show(`<div class="lesson wrap"><div class="done reading"><div class="scanned">${thumb(img)}<i></i></div><h2>Claude đang đọc ảnh</h2>
        <p class="soft" id="say" aria-live="polite">${note}</p></div><div class="foot row"><button id="stop">Dừng</button></div></div>`);
      at = stamp();
      on('stop', () => { ctl.abort(); crop(canvas, b); });
    };
    const finish = (open) => { if (stamp() === at) open(); else keep(open, true); };
    keep(waiting);
    waiting();
    try {
      const sample = await canRead;
      if (!sample) throw { code: 'images_unavailable' };
      const blob = await new Promise((r) => slice(canvas, b, 1568).toBlob(r, 'image/jpeg', 0.9));
      const raw = await sample.json(PROMPT, { images: [blob], signal: ctl.signal,
        onText: ({ text }) => {
          const n = (text.match(/"w"\s*:/g) || []).length;
          if (!n) return;
          note = `Đã thấy ${n} từ, đang giải nghĩa tiếp.`;
          if (stamp() === at) $('say').textContent = note;
        } });
      if (ctl.signal.aborted) return;
      const scan = parseScan(raw);
      if (!scan.words.length && !scan.text) return finish(() => crop(canvas, b, 'Không thấy chữ Nhật nào trong vùng này. Thử cắt lại hoặc chụp gần hơn.'));
      scan.thumb = img;
      scan.again = () => crop(canvas, b);
      await check(scan.words);
      if (!ctl.signal.aborted) finish(() => result(scan, new Set()));
    } catch (e) {
      if (e?.code === 'cancelled' || ctl.signal.aborted) return;
      finish(() => crop(canvas, b, errorText(e)));
    }
  }

  // Ghép cách đọc với âm on, kun của từng chữ. Không tải được dữ liệu thì bỏ qua, không báo nhầm.
  async function check(words) {
    await loadPitch(words.map((w) => [w.w, w.r]));
    await Promise.all(words.map(async (w) => {
      try {
        const table = {};
        for (const ch of new Set(w.w)) { const e = await lookup(ch); if (e) table[ch] = e; }
        w.table = table;
        w.parts = explain(w.w, w.r, table);
      } catch { w.parts = undefined; }
    }));
    return words;
  }
  const doubt = (w) => (w.sure === false ? 'Chữ trong ảnh không rõ, hãy so lại với ảnh.'
    : w.parts === null ? 'Cách đọc này không khớp âm thông dụng của từng chữ, nên kiểm tra lại.' : '');
  const isN5 = (w) => [...w.w].filter(isKanji).every((k) => BY[k]);

  const tones = () => loadPitch(store.words().map((w) => [w.w, w.r]));

  /* ---------- Kết quả ---------- */
  function row(w, box) {
    return `<li><label class="check">${box}</label><button class="entry word" data-w="${esc(store.wordId(w))}"><span class="what"><b class="ja" lang="ja">${esc(w.w)}</b><small lang="ja">${kanaHi(w.w, w.r)}</small><small>${rj(w.r, w.w)}</small></span>
      <span class="what"><b>${esc(w.vi)}</b>${w.hv ? `<small>Hán Việt: ${esc(w.hv)}</small>` : ''}${isN5(w) ? '<i class="tag t-n5">N5</i>' : ''}${doubt(w) ? '<i class="tag t-warn">xem lại</i>' : ''}</span></button></li>`;
  }
  function result(scan, pick, y = 0) {
    show(`<div class="result"><div class="photo">${thumb(scan.thumb, 'Ảnh bạn vừa cắt')}<button class="icon" id="back" aria-label="Quay lại cắt ảnh">${icon('back')}</button></div>
      <div class="wrap">${scan.vi ? `<p class="lead">${esc(scan.vi)}</p>` : ''}${scan.text ? `<p class="orig" lang="ja">${esc(scan.text)}</p>` : ''}
      <h2>${scan.words.length ? `Tìm thấy ${scan.words.length} từ` : 'Không có từ kanji nào để học'}</h2>
      <ul class="list" id="list">${scan.words.map((w) => row(w, store.saved(w) ? '<i class="tag t-own">đã lưu</i>'
        : `<input type="checkbox" value="${esc(store.wordId(w))}" aria-label="Chọn ${esc(w.w)}">`)).join('')}</ul></div>
      <div class="pickbar"><div class="wrap"><p class="say" id="say" aria-live="polite" hidden></p><div class="row"><button id="again">Chụp tiếp</button><button class="main" id="save"></button></div></div></div></div>`);
    keep(() => result(scan, pick, y));
    const list = $('list'), find = (id) => scan.words.find((w) => store.wordId(w) === id);
    const sync = () => {
      list.querySelectorAll('input').forEach((x) => { x.checked = pick.has(x.value); });
      $('save').textContent = pick.size ? `Lưu ${pick.size} từ` : 'Chọn từ để lưu';
      $('save').disabled = !pick.size;
    };
    list.onchange = (e) => { pick[e.target.checked ? 'add' : 'delete'](e.target.value); sync(); };
    list.onclick = (e) => { const b = e.target.closest('.word'); if (b) { y = scrollY; word(find(b.dataset.w), scan, () => result(scan, pick, y)); } };
    on('back', () => scan.again());
    on('again', () => capture());
    on('save', async () => {
      const at = stamp(), chosen = [...pick];
      $('save').disabled = true; $('save').textContent = 'Đang lưu';
      try {
        await store.save(scan, chosen.map(find));
        pick.clear();
        if (stamp() !== at) return;
        result(scan, pick, scrollY);
        const s = $('say');
        s.hidden = false;
        s.innerHTML = 'Đã lưu. <button class="link" id="tobook">Mở Sổ từ</button>';
        on('tobook', () => { B.q = ''; Y.book = 0; book(); });
      } catch (e) { if (stamp() === at) { sync(); said(saveError(e), true); } }
    });
    const said = (m, err) => { const s = $('say'); if (!s) return; s.hidden = false; s.textContent = m; s.classList.toggle('err', !!err); };
    sync();
    scrollTo(0, y);
  }
  const saveError = (e) => (e?.code === 'quota_exceeded' || e?.name === 'QuotaExceededError' ? 'Sổ từ đã đầy. Hãy xóa bớt từ cũ rồi lưu lại.' : 'Chưa lưu được. Kiểm tra mạng rồi thử lại.');

  /* ---------- Chi tiết một từ ---------- */
  // Dựng thẻ chữ dùng chung với phần tập viết; chữ N5 lấy thông tin có sẵn.
  function card(w, ch) {
    const mine = w.kanji?.find((k) => k.k === ch), e = w.table?.[ch], base = BY[ch];
    if (!base && !e) return null;
    const kind = w.parts?.find((p) => p.ch.includes(ch))?.type || '';
    const words = [[w.w, w.r, w.vi, w.hv, kind]];
    if (base) return { ...base, words, full: base };
    const c = { k: ch, hv: mine?.hv ? mine.hv[0].toUpperCase() + mine.hv.slice(1) : ch, mean: mine?.vi || '', ...display(e), words, d: e.d };
    c.p = points(c.d);
    return c;
  }
  async function word(w, scan, back) {
    line('vocab');
    const from = stamp();
    if (!w.table) await check([w]);
    if (stamp() !== from) return; // đã sang chỗ khác trong lúc tải
    const kept = store.saved(w), vi = kept?.vi || w.vi;
    const cards = [...new Set(w.w)].filter(isKanji).map((ch) => [ch, card(w, ch)]);
    const can = cards.map((x) => x[1]).filter(Boolean);
    const warn = doubt(w), pic = thumb(scan?.thumb, 'Ảnh đã chụp');
    show(`<div class="lesson wrap">${topBar('Chi tiết từ')}${pic ? `<div class="wordpic">${pic}</div>` : ''}
      <div class="headword"><div><p class="ja${w.w.length > 5 ? ' long' : ''}" lang="ja">${esc(w.w)}</p><p class="yomi" lang="ja">${kanaHi(w.w, w.r)}</p><p>${rj(w.r, w.w)}</p><p class="tone">${tell(w.w, w.r)}</p></div>${sayBtn([w.w, esc(w.r)])}</div>
      <div id="mean"><p class="mean">${esc(vi)}${kept ? ' <button class="link" id="edit">Sửa</button>' : ''}</p></div>
      ${w.hv ? `<p class="soft">Hán Việt: ${esc(w.hv)}</p>` : ''}${warn ? `<p class="tip warn">${warn}</p>` : ''}
      <h2>Từng chữ</h2><ul class="list chars2">${cards.map(([ch, c]) => {
        const part = w.parts?.find((p) => p.ch.includes(ch));
        return c ? `<li><button class="entry" data-k="${esc(ch)}"><span class="face">${small(c)}</span><span class="what"><b>${esc(c.hv)}</b> <span>${esc(c.mean)}</span>
          ${part?.type ? `<span class="r">Ở đây đọc <b lang="ja">${esc(part.part)}</b> <i class="tag ${TAG[part.type]}">${part.type === 'riêng' ? 'đọc riêng' : part.type}</i></span>` : ''}
          ${readings({ on: esc(c.on), kun: esc(c.kun) })}</span></button></li>` : `<li class="empty"><span lang="ja">${esc(ch)}</span>: chưa tải được nét viết.</li>`;
      }).join('')}</ul>
      ${w.ex ? `<h2>Câu mẫu</h2><div class="sent"><p lang="ja">${esc(w.ex.ja)}</p><p class="soft" lang="ja">${esc(w.ex.r)}</p><p>${rj(w.ex.r)}</p><p>${esc(w.ex.vi)}</p></div>` : ''}
      ${kept ? `<p class="soft fine">Lưu ngày ${day(kept.at)}. <button class="link" id="del">Xóa khỏi Sổ từ</button></p>` : ''}
      <p class="say" id="say" aria-live="polite"></p>
      <div class="foot row sticks">${kept ? '' : '<button id="keep">Lưu từ</button>'}<button class="main" id="write"${can.length ? '' : ' disabled'}>Tập viết</button></div></div>`);
    const again = () => word(w, scan, back);
    on('back', back);
    on('write', () => drill(can, 'trace', again));
    document.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const c = can.find((x) => x.k === b.dataset.k); detail(c, again, can); }; });
    const at = stamp(), stay = (fn) => { if (stamp() === at) fn(); };
    const fail = (e) => { if (stamp() !== at) return; $('say').textContent = saveError(e); $('say').classList.add('err'); };
    if ($('keep')) on('keep', async () => { $('keep').disabled = true; try { await store.save(scan, [w]); stay(again); } catch (e) { stay(() => { $('keep').disabled = false; }); fail(e); } });
    if ($('del')) on('del', () => {
      $('del').outerHTML = '<button class="link" id="yes">Xóa thật</button><button class="link" id="no">Giữ lại</button>';
      on('no', again);
      on('yes', async () => { try { await store.remove(w); stay(back); } catch (e) { fail(e); } });
    });
    if ($('edit')) on('edit', () => {
      $('mean').innerHTML = '<label for="newmean">Nghĩa của bạn</label><div class="row"><input id="newmean" type="text" maxlength="120"><button class="main" id="ok">Lưu</button></div>';
      const i = $('newmean');
      i.value = vi; i.focus();
      on('ok', async () => { const v = i.value.trim(); if (!v) return i.focus(); try { await store.editMeaning(w, v); stay(again); } catch (e) { fail(e); } });
    });
  }

  /* ---------- Sổ từ ---------- */
  const B = { q: '' };
  function book() {
    line('vocab');
    show(`<div class="table"><div class="sticky"><div class="wrap"><div class="row top solo"><h1>Sổ từ</h1></div>
      <div class="searchbox">${icon('search')}<input id="q" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Tìm trong từ đã lưu" aria-label="Tìm trong từ đã lưu"></div></div></div>
      <ul class="list wrap" id="list"></ul></div>`, 'book');
    const input = $('q');
    input.value = B.q;
    const draw = () => {
      const all = store.words(), q = B.q.trim(), k = readingKey(q), v = plain(q);
      const hit = all.filter((w) => !q || w.w.includes(q) || (k && readingKey(w.r).startsWith(k)) || (v && ` ${plain(w.vi)} ${plain(w.hv || '')}`.includes(' ' + v)));
      const st = store.status();
      $('list').innerHTML = hit.map((w) => `<li class="one"><button class="entry word" data-w="${esc(w.id)}"><span class="face pic">${thumb(store.scanOf(w)?.thumb) || `<span lang="ja">${esc(w.w[0])}</span>`}</span>
        <span class="what"><b class="ja" lang="ja">${esc(w.w)}</b> <small lang="ja">${kanaHi(w.w, w.r)}</small> <small class="rj">${rj(w.r, w.w)}</small><span class="r">${esc(w.vi)}</span><small>${day(w.at)}</small></span></button></li>`).join('')
        || `<li class="empty">${st === 'loading' ? 'Đang mở Sổ từ.' : st === 'slow' ? 'Chưa mở được Sổ từ. Kiểm tra mạng, app sẽ tự thử lại.' : all.length ? 'Không thấy từ nào.' : 'Chưa có từ nào. Chụp một tấm biển rồi lưu từ đầu tiên.'}</li>`;
      if (st === 'local' && all.length) $('list').insertAdjacentHTML('beforeend', '<li class="empty fine">Từ đang được lưu trong máy này.</li>');
    };
    input.oninput = () => { B.q = input.value; draw(); };
    $('list').onclick = (e) => {
      const b = e.target.closest('.word');
      if (!b) return;
      const w = store.words().find((x) => x.id === b.dataset.w);
      if (w) word({ ...w }, { ...store.scanOf(w) }, book);
    };
    draw();
    scrollTo(0, Y.book || 0);
    const again = () => { const here = $('list') && document.querySelector('.solo'); if (here) draw(); return here; };
    const late = () => tones().then((more) => more && again());
    late();
    const off = store.onChange(() => { if (again()) late(); else off(); });
  }

  /** Dải ảnh chụp gần đây trên trang chính. */
  function recent() {
    const ws = store.words().filter((w) => store.scanOf(w)).slice(0, 3);
    return ws.length ? `<h2 class="sec">Chụp gần đây</h2><div class="recent">${ws.map((w) => `<button data-recent="${esc(w.id)}">${thumb(store.scanOf(w).thumb)}<b lang="ja">${esc(w.w)}</b><small>${esc(w.vi)}</small></button>`).join('')}</div>` : '';
  }
  function openRecent(id) { const w = store.words().find((x) => x.id === id); if (w) word({ ...w }, { ...store.scanOf(w) }, home); }

  return { capture, resume, book, recent, openRecent, onWords: (f) => { const late = () => tones().then((more) => more && f()); late(); return store.onChange(() => { f(); late(); }); } };
}
