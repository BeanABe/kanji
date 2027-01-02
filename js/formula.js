// Công thức ngữ pháp bằng ký hiệu, và chữ kana nhỏ trên đầu chữ Hán.
// Công thức là các mảnh cách nhau bằng dấu cách:
//   A N V loại từ (N1, N2 khi có hai), V:て V đã ở thể て (V:từ_điển: gạch dưới là dấu cách) · (い) đuôi giữ lại, (-い) đuôi bỏ đi, -です bỏ cả mảnh
//   *くない phần thêm vào (nền vàng) · =です phần nói lịch sự (nền xanh) · {lời} chữ tiếng Việt, *{lời} thì tô vàng
//   > thành · + cộng · / hoặc · = bằng · 何[なん] chữ Hán kèm cách đọc
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ARROW = '<svg class="f-to" viewBox="0 0 26 16" role="img" aria-label="thành"><path d="M2 8h20M16 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const small = (s) => esc(s).replace(/([一-龯々]+)\[(.+?)\]/g, '<ruby>$1<rt>$2</rt></ruby>');
const cut = (s) => `<del aria-label="bỏ ${esc(s)}">${small(s)}</del>`;
const SIGN = /^([ANV])(\d?)(?::(.+))?$/;
const isMark = (t) => t.length > 1 && /^[*=]/.test(t);
function piece(t) {
  if (t === '>') return ARROW;
  if (t === '+' || t === '/' || t === '=') return `<span class="f-plus">${t}</span>`;
  if (isMark(t)) { const b = t.slice(1); return `<mark${t[0] === '=' ? ' class="de"' : ''}>${b[0] === '{' ? esc(b.slice(1, -1)) : small(b)}</mark>`; }
  if (t[0] === '{') return `<span class="f-say">${esc(t.slice(1, -1))}</span>`;
  if (t[0] === '-') return cut(t.slice(1));
  const s = SIGN.exec(t);
  if (s) return `<span class="f-word"><b class="f-sign">${s[1]}${s[2] ? `<sub>${s[2]}</sub>` : ''}</b>${s[3] ? `<span class="f-form">${s[3].replace("_", " ")}</span>` : ''}</span>`;
  const m = /^([^()]*)\((-?)(.+)\)$/.exec(t);
  if (!m) return `<span class="f-stem">${small(t)}</span>`;
  return `<span class="f-word">${/^[ANV]$/.test(m[1]) ? `<b class="f-sign">${m[1]}</b>` : `<span class="f-stem">${small(m[1])}</span>`}<span class="f-end">(${m[2] ? cut(m[3]) : small(m[3])})</span></span>`;
}
export const pieces = (f) => f.match(/\*?\{[^}]*\}|\S+/g) || [];
/** Một dòng công thức. Dấu + và các phần thêm vào liền sau nó luôn nằm cùng dòng. */
export function formula(f) {
  const ps = pieces(f); let out = '';
  for (let i = 0; i < ps.length; i++) {
    let j = i + 1;
    if (ps[i] === '+' || isMark(ps[i])) while (j < ps.length && isMark(ps[j])) j++;
    out += j > i + 1 ? `<span class="f-add">${ps.slice(i, j).map(piece).join('')}</span>` : piece(ps[i]);
    i = j - 1;
  }
  return `<p class="f-line" lang="ja">${out}</p>`;
}

/* Kana nhỏ trên chữ Hán. jp: *...* phần thêm vào, =...= phần lịch sự, ^...^ phần giữ nguyên cần chú ý.
   Cách đọc tự khớp: kana trong câu đứng yên, phần còn lại thuộc về cụm chữ Hán. Cụm nào khó thì ghi rõ: 一番[いちばん]. */
const PART = /(\*[^*]+\*|=[^=]+=|\^[^^]+\^)/, RUN = /([一-龯々〆]+(?:\[[^\]]+\])?)/;
export const plainJp = (jp) => jp.replace(/\[[^\]]+\]/g, '').replace(/[*=^]/g, '');
export function align(jp, yomi) {
  const parts = jp.split(PART).filter(Boolean).map((p) => { const k = /^[*=^]./.test(p) ? p[0] : ''; return { k, runs: (k ? p.slice(1, -1) : p).split(RUN) }; });
  const re = parts.map((p) => p.runs.map((r, i) => (i % 2 ? (/\[(.+)\]/.exec(r) ? `(${/\[(.+)\]/.exec(r)[1]})` : '(.+?)') : r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('')).join('');
  const m = new RegExp(`^${re}$`).exec(yomi.replace(/[\s~*]/g, ''));
  let n = 0;
  return m && parts.map((p) => ({ k: p.k, t: p.runs.map((r, i) => (i % 2 ? [r.replace(/\[.*\]/, ''), m[++n]] : [r])) }));
}
export function ruby(jp, yomi) {
  const a = align(jp, yomi);
  if (!a) return esc(plainJp(jp));
  return a.map(({ k, t }) => {
    const h = t.map(([w, r]) => (r ? `<ruby>${w}<rt>${r}</rt></ruby>` : esc(w))).join('');
    return k === '^' ? `<b class="kept">${h}</b>` : k ? `<mark${k === '=' ? ' class="de"' : ''}>${h}</mark>` : h;
  }).join('');
}
