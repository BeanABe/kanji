// Bảng tính từ trong mục Tra cứu: lưới từ theo nhóm nghĩa, chạm vào thì hiện nghĩa, định nghĩa và các thể.
import { ADJ } from './adjdata.js';
import { ruby } from './formula.js';
import { rows } from './formview.js';
import { romajiWord } from './text.js';
import { hanviet } from './hanviet.js';
import { ADJS, wordMatch } from './tracks.js';

const BY = new Map(ADJS.map((w) => [w[0], w])), DEF = new Map(ADJ.flatMap(([, , d]) => Object.entries(d)));
const WAYS = { p: ['p+', 'p-', 'pp+', 'pp-'], s: ['s+', 's-', 'sp+', 'sp-'] };
const KIND = { i: 'い', na: 'な' }, S = { kind: '', way: 'p' };
/** Chữ Nhật nằm trong câu tiếng Việt, có kana trên chữ Hán: 背[せ]が高[たか]い */
export const note = (s) => s.replace(/(?:[一-龯々]+\[[^\]]+\]|[ぁ-んァ-ヶー])+/g, (x) => `<span lang="ja">${x.replace(/([一-龯々]+)\[(.+?)\]/g, '<ruby>$1<rt>$2</rt></ruby>')}</span>`);
/** Mở bảng ở nhóm nào: '' tất cả, 'i' đuôi い, 'na' đuôi な. */
export const setKind = (k) => { S.kind = k; };
export const findAdj = (q) => ADJS.filter((w) => wordMatch(w, q));
const tail = (w) => (w[3] === 'na' ? '<span class="f-end">(な)</span>' : '');

/** Vẽ bảng vào root. found: các từ khớp ô tìm. */
export function adjTable(root, found, { esc, icon, speakBtn, keepBtn, drill }) {
  const shown = () => ADJ.filter(([k]) => !S.kind || k === S.kind).map(([k, n, d]) => [k, n, Object.keys(d).map((x) => BY.get(x)).filter((w) => found.includes(w))]).filter(([, , l]) => l.length);
  const draw = () => {
    const gs = shown(); let last = '';
    root.innerHTML = `<li class="gl adjs"><div class="seg" role="group" aria-label="Loại tính từ">${[['', 'Tất cả'], ['i', 'Đuôi い'], ['na', 'Đuôi な']].map(([k, t]) => `<button data-adj="${k}" aria-pressed="${k === S.kind}">${t}</button>`).join('')}</div>
      <button class="tolib" id="drill">${icon('ok')}<span><b>Luyện chia 10 câu</b><small>${S.kind ? `Chỉ đuôi ${KIND[S.kind]}` : 'Trộn cả đuôi い và đuôi な'}</small></span></button>
      ${gs.map(([k, n, l]) => { const top = k !== last ? `<h2>Đuôi <span lang="ja">${KIND[k]}</span> <small>${gs.filter((g) => g[0] === k).reduce((a, g) => a + g[2].length, 0)} từ</small></h2>` : ''; last = k;
    return `${top}<h3>${n}</h3><ul class="adj">${l.map((w) => `<li><button data-w="${w[0]}"><span class="rb" lang="ja">${ruby(w[0], w[1])}${tail(w)}</span><span>${esc(w[2])}</span></button></li>`).join('')}</ul>`; }).join('') || '<p class="empty">Không thấy tính từ nào. Thử gõ cách đọc (takai, たかい) hoặc nghĩa (cao).</p>'}</li>`;
    root.querySelectorAll('[data-adj]').forEach((b) => { b.onclick = () => { S.kind = b.dataset.adj; draw(); }; });
    root.querySelector('#drill').onclick = () => drill(S.kind);
    root.querySelectorAll('.adj [data-w]').forEach((b) => { b.onclick = () => open(BY.get(b.dataset.w)); });
  };
  const open = (w) => {
    const l = shown().flatMap((g) => g[2]), i = l.indexOf(w), hv = hanviet(w[0]);
    let d = document.getElementById('adj');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'adj'; d.className = 'gl'; d.setAttribute('aria-labelledby', 'adj-w');
      document.getElementById('app').append(d);
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    }
    d.innerHTML = `<div class="bar2"><button class="icon" id="a-prev" aria-label="Từ trước"${i ? '' : ' disabled'}>${icon('back')}</button><span>${i + 1}/${l.length}</span><button class="icon flip" id="a-next" aria-label="Từ sau"${i < l.length - 1 ? '' : ' disabled'}>${icon('back')}</button><button class="icon" id="a-close" aria-label="Đóng">${icon('close')}</button></div>
      <div class="top2"><div><h2 class="rb" id="adj-w" lang="ja">${ruby(w[0], w[1])}</h2><p class="rj">${romajiWord(w[1])}</p></div><div class="row">${speakBtn(`${w[0]}|${w[1]}`)}${keepBtn(w)}</div></div>
      <p class="sense">${esc(w[2])}</p><p class="soft">Tính từ đuôi <span lang="ja">${KIND[w[3]]}</span>${hv ? `. Hán Việt: <b>${hv}</b>` : ''}</p>
      <p class="def">${note(DEF.get(w[0]))}</p>
      <div class="seg two" role="group" aria-label="Cách nói"><button data-way="p">Lịch sự</button><button data-way="s">Với bạn bè</button></div><div class="made"><dl id="a-forms"></dl></div>`;
    const $ = (id) => document.getElementById(id);
    const forms = () => { $('a-forms').innerHTML = rows({ f: WAYS[S.way] }, w); d.querySelectorAll('[data-way]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.way === S.way)); };
    forms();
    d.querySelectorAll('[data-way]').forEach((b) => { b.onclick = () => { S.way = b.dataset.way; forms(); }; });
    $('a-prev').onclick = () => open(l[i - 1]); $('a-next').onclick = () => open(l[i + 1]); $('a-close').onclick = () => d.close();
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  };
  draw();
}
