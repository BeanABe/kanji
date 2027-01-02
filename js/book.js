// Sổ từ: danh sách từ đã lưu và trang chi tiết một từ.
import { explain } from './reading.js';
import { lookup, display, points, isKanji } from './kanji.js';
import { readingKey } from './search.js';
import { kanaHi, tell, load as loadPitch } from './pitch.js';
import * as store from './store.js';

export function bookScreens({ show, stamp, Y, on, esc, icon, small, BY, TAG, readings, sayBtn, rj, drill, detail, home, topBar, plain, line, about, walker }) {
  const $ = (id) => document.getElementById(id);
  const day = (t) => new Intl.DateTimeFormat('vi', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(t);
  const thumb = (src, alt = '') => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src || '') ? `<img src="${src}" alt="${esc(alt)}">` : '');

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
  const doubt = (w) => (w.parts === null ? 'Cách đọc này không khớp âm thông dụng của từng chữ, nên kiểm tra lại.' : '');
  const tones = () => loadPitch(store.words().map((w) => [w.w, w.r]));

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
  async function word(w, scan, back, track = 'vocab') {
    line(track);
    const from = stamp();
    if (!w.table) await check([w]);
    if (stamp() !== from) return; // đã sang chỗ khác trong lúc tải
    const kept = store.saved(w), vi = kept?.vi || w.vi;
    const more = about(w.w, w.r, sayBtn); // tên tỉnh, vùng: có bản đồ và tỉnh lỵ
    if (more) { w.hv ||= more.hv; w.kanji = [...w.w].filter((k) => more.chars[k]).map((k) => ({ k, hv: more.chars[k][0], vi: more.chars[k][1] })); }
    const cards = [...new Set(w.w)].filter(isKanji).map((ch) => [ch, card(w, ch)]);
    const can = cards.map((x) => x[1]).filter(Boolean);
    const warn = more ? w.parts === null && 'Tên riêng: các chữ này không đọc theo âm on, kun thông thường, nên nhớ cả tên.' : doubt(w), pic = thumb(scan?.thumb, 'Ảnh lưu cùng từ này');
    show(`<div class="lesson wrap">${topBar('Chi tiết từ')}${pic ? `<div class="wordpic">${pic}</div>` : ''}
      <div class="headword"><div><p class="ja${w.w.length > 5 ? ' long' : ''}" lang="ja">${w.w === w.r ? kanaHi(w.w, w.r) : esc(w.w)}</p>${w.w === w.r ? '' : `<p class="yomi" lang="ja">${kanaHi(w.w, w.r)}</p>`}<p>${rj(w.r, w.w)}</p><p class="tone">${tell(w.w, w.r)}</p></div>${sayBtn([w.w, esc(w.r)])}</div>
      <div id="mean"><p class="mean">${esc(vi)}${kept ? ' <button class="link" id="edit">Sửa</button>' : ''}</p></div>
      ${w.hv ? `<p class="soft">Hán Việt: ${esc(w.hv)}</p>` : ''}${more ? more.html : ''}${warn ? `<p class="tip warn">${warn}</p>` : ''}
      ${cards.length ? `<h2>Từng chữ</h2><ul class="list chars2">${cards.map(([ch, c]) => {
        const part = w.parts?.find((p) => p.ch.includes(ch));
        return c ? `<li><button class="entry" data-k="${esc(ch)}"><span class="face">${small(c)}</span><span class="what"><b>${esc(c.hv)}</b> <span>${esc(c.mean)}</span>
          ${part?.type ? `<span class="r">Ở đây đọc <b lang="ja">${esc(part.part)}</b> <i class="tag ${TAG[part.type]}">${part.type === 'riêng' ? 'đọc riêng' : part.type}</i></span>` : ''}
          ${readings({ on: esc(c.on), kun: esc(c.kun) })}</span></button></li>` : `<li class="empty"><span lang="ja">${esc(ch)}</span>: chưa tải được nét viết.</li>`;
      }).join('')}</ul>` : ''}
      ${w.ex ? `<h2>Câu mẫu</h2><div class="sent"><p lang="ja">${esc(w.ex.ja)}</p><p class="soft" lang="ja">${esc(w.ex.r)}</p><p>${rj(w.ex.r)}</p><p>${esc(w.ex.vi)}</p></div>` : ''}
      ${kept ? `<p class="soft fine">Lưu ngày ${day(kept.at)}. <button class="link" id="del">Xóa khỏi Sổ từ</button></p>` : ''}
      <p class="say" id="say" aria-live="polite"></p>
      <div class="foot row sticks">${kept ? '' : '<button id="keep">Lưu từ</button>'}${can.length ? '<button class="main" id="write">Tập viết</button>' : ''}</div></div>`);
    const again = () => word(w, scan, back, track);
    on('back', back);
    if (can.length) on('write', () => drill(can, 'trace', again));
    document.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const c = can.find((x) => x.k === b.dataset.k); detail(c, again, can); }; });
    const at = stamp(), stay = (fn) => { if (stamp() === at) fn(); };
    const fail = (e) => { if (stamp() !== at) return; $('say').textContent = saveError(e); $('say').classList.add('err'); };
    if ($('keep')) on('keep', async () => { $('keep').disabled = true; try { await store.save([w]); stay(again); } catch (e) { stay(() => { $('keep').disabled = false; }); fail(e); } });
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
        <span class="what"><b class="ja" lang="ja">${w.w === w.r ? kanaHi(w.w, w.r) : esc(w.w)}</b> ${w.w === w.r ? '' : `<small lang="ja">${kanaHi(w.w, w.r)}</small> `}<small class="rj">${rj(w.r, w.w)}</small><span class="r">${esc(w.vi)}</span><small>${day(w.at)}</small></span></button></li>`).join('')
        || `<li class="empty">${st === 'loading' ? `${walker}Đang mở Sổ từ.` : st === 'slow' ? 'Chưa mở được Sổ từ. Kiểm tra mạng, app sẽ tự thử lại.' : all.length ? 'Không thấy từ nào.' : '<img src="img/cat/hi.webp" alt="" width="150" height="167"><b>Sổ từ còn trống</b>Gặp từ muốn nhớ, chạm ngôi sao cạnh từ đó. Mèo sẽ cất vào đây và nhắc bạn ôn.'}</li>`;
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

  return { book, word, onWords: (f) => { const late = () => tones().then((more) => more && f()); late(); return store.onChange(() => { f(); late(); }); } };
}
