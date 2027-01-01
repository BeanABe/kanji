// Bộ nét vẽ kiểu sách tranh: mảng màu dịu có vân giấy, viền mảnh cùng tông, má hồng loang. Khung 720x440.
export const INK = '#2b2625', SKIN = '#fbd5b3', SKL = '#dd9468';
export const H = { black: ['#2c2a2c', '#403c3e'], brown: ['#6b4530', '#80563d'], chest: ['#8a5533', '#a06a44'], gray: ['#a9a5a2', '#c2bfbc'] };
let uid = 0;
const six = (c) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c);
const mix = (p, q, t) => ((a, b) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join(''))(six(p), six(q));
export const dark = (c, t = .28) => mix(c, '#3a1f1a', t), pale = (c, t = .3) => mix(c, '#ffffff', t);
export const P = (d, f, s, w = 2) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s === 1 ? dark(f) : s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`;
export const L = (d, c, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
export const R = (x, y, w, h, r, f, s, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ` stroke="${s === 1 ? dark(f) : s}" stroke-width="${sw}"` : ''}/>`;
export const E = (x, y, rx, ry, f, s, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${s ? ` stroke="${s === 1 ? dark(f) : s}" stroke-width="2"` : ''} ${e}/>`;
export const T = (x, y, s, t, f = INK, e = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" font-weight="700" text-anchor="middle" font-family="'Zen Maru Gothic','Noto Sans CJK JP',sans-serif" ${e}>${t}</text>`;
export const G = (x, y, inner, s = 1, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;
// loang màu nước phía sau
export const wash = (d, f) => `<path d="${d}" fill="${f}" filter="url(#wash)"/>`;

/* tay thuôn: p = 4 điểm bezier vai → cổ tay */
export function limb(p, w0, w1, f, { cuff = null, hand = '', ha = 0, hs = 1, long = 1 } = {}) {
  const B = (t) => [0, 1].map((i) => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]);
  const D = (t) => [0, 1].map((i) => 3 * (1 - t) ** 2 * (p[1][i] - p[0][i]) + 6 * (1 - t) * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]));
  const a = [], b = [], N = 22;
  for (let i = 0; i <= N; i++) { const t = i / N, q = B(t), d = D(t), n = Math.hypot(...d) || 1, w = (w0 + (w1 - w0) * t) / 2; a.push([q[0] - d[1] / n * w, q[1] + d[0] / n * w]); b.push([q[0] + d[1] / n * w, q[1] - d[0] / n * w]); }
  const s = (x) => x.map((v) => v.toFixed(1)).join(' '), c = dark(f), r = (w0 / 2).toFixed(1);
  const side = (q) => 'M' + q.map(s).join('L');
  const e = p[3], d = D(1), ang = Math.atan2(d[1], d[0]) * 180 / Math.PI;
  return `${G(e[0], e[1], hand, hs, ang + ha)}<path d="M${s(a[0])}L${a.slice(1).map(s).join('L')}L${b.reverse().map(s).join('L')}A${r} ${r} 0 0 0 ${s(a[0])}Z" fill="${f}"/>
  ${L(side(a.slice(5)), c, 2)}${L(side(b.slice(0, -5)), c, 2)}${cuff ? L(`M${s(a[N])}L${s(b[0])}`, cuff, 5) : L(`M${s(a[N])}L${s(b[0])}`, c, 2)}`;
}
/* bàn tay, cổ tay ở gốc, ngón hướng +x */
const sk = (d) => P(d, SKIN, SKL, 2);
export const HAND = {
  point: sk('M-6 -9C4 -13 14 -13 20 -8C22 -2 18 9 6 11L-6 9Z') + sk('M10 -12C22 -14 34 -15 38 -12C40 -9 38 -6 34 -6L14 -4') + L('M18 0C15 0 12 1 10 1M17 5C14 5 12 6 10 6', SKL, 1.600),
  grip: sk('M-6 -9C4 -13 18 -13 21 -4C23 5 17 12 6 12L-6 9Z') + sk('M4 -8C6 -17 16 -19 18 -13C19 -8 13 -5 8 -4') + L('M20 -2C16 -1 13 0 11 0M20 4C16 4 13 5 11 5', SKL, 1.600),
  flat: sk('M-6 -8C6 -12 22 -10 34 -5C39 -3 38 2 33 2C28 2 24 2 21 3C17 9 6 11 -6 9Z') + L('M8 -5C13 -10 20 -14 24 -12C27 -10 22 -6 17 -4', SKL, 2) + L('M33 -1C28 -2 24 -2 21 -2', SKL, 1.500),
  wave: (() => { const f = ['M10 -9L23 -20', 'M13 -4L32 -10', 'M14 2L34 2', 'M12 7L29 13'], th = 'M2 -8L6 -24'; return [...f, th].map((d) => L(d, SKL, 11.500)).join('') + E(5, 0, 13, 13, SKIN, SKL) + [...f, th].map((d) => L(d, SKIN, 8)).join('') + E(5, 0, 11.500, 11.500, SKIN); })(),
};

/* đầu: mặt bè rộng 96, gốc ở giữa mặt */
const HAIR = {
  spiky: ['', 'M-50 8C-58 -14 -54 -34 -42 -46C-46 -48 -50 -50 -54 -52C-46 -56 -38 -57 -30 -56C-29 -61 -27 -65 -24 -69C-18 -64 -12 -62 -4 -63C0 -66 5 -68 11 -68C10 -65 11 -63 13 -61C32 -58 47 -46 51 -30C54 -18 54 -4 50 8C48 2 46 -4 45 -10C43 -16 40 -21 36 -25C34 -21 31 -18 27 -16C26 -20 24 -24 21 -27C17 -22 11 -18 4 -16C4 -20 2 -24 0 -27C-6 -21 -14 -17 -23 -16C-22 -19 -22 -22 -23 -25C-32 -21 -40 -14 -44 -6C-46 -1 -48 4 -50 8Z'],
  part: ['', 'M-50 10C-58 -12 -54 -34 -40 -47C-26 -60 -8 -63 6 -62C12 -64 18 -66 25 -66C24 -63 24 -61 25 -58C40 -53 50 -42 53 -28C55 -14 54 -2 50 10C48 2 47 -4 45 -10C40 -14 33 -19 27 -27C20 -17 -6 -11 -36 -14C-41 -11 -45 -4 -46 0C-47 4 -48 7 -50 10Z'],
  bob: ['M-54 -6C-60 -48 -30 -66 0 -66C30 -66 60 -48 54 -6C54 14 60 34 56 50C50 56 40 54 34 50H-34C-40 54 -50 56 -56 50C-60 34 -54 14 -54 -6Z', 'M-49 12C-56 -40 -34 -64 0 -64C34 -64 56 -40 49 12C46 2 45 -6 42 -15C36 -13 30 -12 24 -12L21 -18L17 -12C6 -11 -4 -11 -12 -12L-16 -19L-19 -12C-28 -12 -36 -13 -42 -15C-45 -6 -46 2 -49 12Z'],
  bun: ['M-20 -62C-30 -80 -18 -96 0 -96C18 -96 30 -80 20 -62ZM-50 8C-58 -44 -30 -66 0 -66C30 -66 58 -44 50 8C50 24 44 32 36 34H-36C-44 32 -50 24 -50 8Z', 'M-49 12C-58 -38 -34 -64 0 -64C34 -64 58 -38 49 12C47 4 46 -4 43 -10C33 -13 21 -21 13 -32C2 -19 -18 -11 -40 -11C-45 -5 -47 4 -49 12Z'],
  pony: ['M34 -44C62 -58 82 -36 78 -4C76 18 82 30 88 40C74 44 58 36 54 20C50 2 50 -10 38 -20Z', 'M-49 12C-56 -40 -34 -64 0 -64C34 -64 56 -40 49 12C46 2 45 -6 42 -14C30 -14 20 -17 12 -23C6 -16 -4 -12 -14 -12L-18 -19L-22 -12C-30 -12 -36 -12 -42 -14C-45 -6 -46 2 -49 12Z'],
  kid: ['', 'M-48 12C-56 -36 -34 -60 0 -60C34 -60 56 -36 48 12C46 4 45 -2 43 -8L33 -10L27 -17L20 -9L6 -9L0 -17L-7 -9L-21 -9L-27 -16L-33 -9L-43 -8C-45 -2 -46 4 -48 12Z'],
};
HAIR.perm = ['', 'M-50 6C-62 0 -62 -18 -52 -24C-58 -38 -44 -52 -32 -50C-26 -64 -6 -68 2 -60C14 -70 32 -62 34 -51C48 -52 58 -38 52 -25C62 -18 62 0 50 6C47 0 46 -6 44 -11C36 -8 28 -12 25 -19C18 -11 6 -11 1 -19C-5 -11 -18 -11 -24 -19C-28 -12 -37 -8 -44 -11C-46 -6 -47 0 -50 6Z'];
HAIR.low = ['', 'M-50 10C-57 -12 -54 -32 -42 -42C-28 -54 -10 -56 4 -56C26 -56 46 -48 52 -28C55 -14 54 -2 50 10C48 4 47 -2 45 -8C42 -16 38 -24 32 -29C14 -34 -14 -34 -32 -29C-38 -24 -42 -16 -45 -8C-47 -2 -48 4 -50 10Z'];
function strands(d, [c, l]) { // tóc có vân sáng chạy theo khối đầu
  const id = 'h' + uid++;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${id})">${[-46, -31, -16, 0, 16, 31, 46, 64, 78].map((x) => L(`M${x * .55} -100C${x * .8} -70 ${x} -40 ${x * 1.05} 70`, l, 5.500, 'opacity=".55"')).join('')}</g>`;
}
export function head({ hair = 'spiky', c = 'black', look = 0, eyes = 'dot', mouth = 'smile', brow = 0, hat = '', back = '', worry = false, mask = false, glasses = false, blush = 1 }) {
  const d = look * 9, K = H[c], [bk, fr] = HAIR[hair], id = 'b' + uid++;
  const ear = (s) => E(s * 49, 6, 9, 11, SKIN, SKL) + L(`M${s * 52} 2C${s * 46} 2 ${s * 46} 10 ${s * 50} 11`, SKL, 1.700);
  const ey = { dot: E(d - 18, 2, 3.500, 4.600, INK) + E(d + 18, 2, 3.500, 4.600, INK), sleep: L(`M${d - 26} 2C${d - 23} 8 ${d - 14} 8 ${d - 11} 2M${d + 11} 2C${d + 14} 8 ${d + 23} 8 ${d + 26} 2`, INK, 2.800), wide: E(d - 18, 1, 8, 9, '#fff', '#c9a08a') + E(d + 18, 1, 8, 9, '#fff', '#c9a08a') + E(d - 18, 2, 3.400, 4.400, INK) + E(d + 18, 2, 3.400, 4.400, INK), happy: L(`M${d - 26} 5C${d - 23} -3 ${d - 14} -3 ${d - 11} 5M${d + 11} 5C${d + 14} -3 ${d + 23} -3 ${d + 26} 5`, INK, 3.200) }[eyes];
  const mo = { sad: L(`M${d - 8} 26C${d - 4} 20 ${d + 4} 20 ${d + 8} 26`, '#8d2f26', 2.800), smile: L(`M${d - 9} 21C${d - 4} 27 ${d + 4} 27 ${d + 9} 21`, '#8d2f26', 2.800), open: P(`M${d - 11} 19C${d - 4} 21 ${d + 4} 21 ${d + 11} 19C${d + 11} 29 ${d + 6} 34 ${d} 34C${d - 6} 34 ${d - 11} 29 ${d - 11} 19Z`, '#a5322c') + P(`M${d - 6} 31C${d - 3} 27 ${d + 3} 27 ${d + 6} 31C${d + 3} 34 ${d - 3} 34 ${d - 6} 31Z`, '#ee8a7c'), talk: P(`M${d - 7} 20C${d - 3} 18 ${d + 3} 18 ${d + 7} 20C${d + 7} 27 ${d + 4} 30 ${d} 30C${d - 4} 30 ${d - 7} 27 ${d - 7} 20Z`, '#a5322c') }[mouth];
  const face = 'M-49 -6C-49 -48 49 -48 49 -6C50 8 47 20 38 29C28 39 14 42 0 42C-14 42 -28 39 -38 29C-47 20 -50 8 -49 -6Z';
  return `${back}${bk ? strands(bk, K) : ''}${look < .5 ? ear(1) : ''}${look > -.5 ? ear(-1) : ''}<clipPath id="${id}"><path d="${face}"/></clipPath>${P(face, SKIN, SKL, 1.800)}
  <g clip-path="url(#${id})"><ellipse cx="${d * 1.1 - 31}" cy="16" rx="21" ry="16" fill="url(#blush)"/><ellipse cx="${d * 1.1 + 31}" cy="16" rx="21" ry="16" fill="url(#blush)"/></g>
  ${ey}${worry ? L(`M${d - 27} -8C${d - 22} -13 ${d - 17} -16 ${d - 11} -17M${d + 11} -17C${d + 17} -16 ${d + 22} -13 ${d + 27} -8`, K[0], 2.600) : L(`M${d - 25} ${-12 - brow}C${d - 21} ${-15 - brow} ${d - 16} ${-15 - brow} ${d - 12} ${-13}M${d + 12} -13C${d + 16} ${-15 - brow} ${d + 21} ${-15 - brow} ${d + 25} ${-12 - brow}`, K[0], 2.600)}${L(`M${d + look * 3 - 3} 11C${d + look * 3 - 1} 13 ${d + look * 3 + 2} 13 ${d + look * 3 + 3} 11`, SKL, 2)}${mask ? L(`M${d - 36} 12L-48 4M${d + 36} 12L48 4`, '#d5dbe0', 2.400) + P(`M${d - 36} 10C${d - 18} 5 ${d + 18} 5 ${d + 36} 10C${d + 36} 30 ${d + 20} 42 ${d} 43C${d - 20} 42 ${d - 36} 30 ${d - 36} 10Z`, '#fdfefe', '#b9c6ce') + L(`M${d - 28} 19C${d - 10} 16 ${d + 10} 16 ${d + 28} 19M${d - 24} 28C${d - 10} 26 ${d + 10} 26 ${d + 24} 28`, '#cfd9df', 1.800) : mo}${glasses ? `<g fill="#ffffff" fill-opacity=".25" stroke="#5a5350" stroke-width="2.600"><rect x="${d - 31}" y="-9" width="25" height="21" rx="9"/><rect x="${d + 6}" y="-9" width="25" height="21" rx="9"/><path d="M${d - 6} 0C${d - 3} -3 ${d + 3} -3 ${d + 6} 0" fill="none"/></g>` : ''}${strands(fr, K)}${hat}`;
}
export const neck = P('M-13 -14V10C-13 16 13 16 13 10V-14Z', mix(SKIN, '#d98a5c', .25));
/* thân: gốc ở cổ áo; w nửa rộng vai, h dài, b nửa rộng gấu */
export const torso = (h, f, { w = 48, b = 46 } = {}) => P(`M-15 0C-28 4 -${w - 6} 8 -${w} 28C-${w + 1} 48 -${b + 1} ${h * .7} -${b} ${h}C-${b / 2} ${h + 4} ${b / 2} ${h + 4} ${b} ${h}C${b + 1} ${h * .7} ${w + 1} 48 ${w} 28C${w - 6} 8 28 4 15 0C8 7 -8 7 -15 0Z`, f, 1);
export const shade = (x, y, rx) => E(x, y, rx, 7, '#6b4a3a', 0, 'opacity=".16"');
export const frame = (bg, inner, label, scale = '') => `<svg viewBox="0 0 720 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}"><defs>
<radialGradient id="blush"><stop offset="0" stop-color="#f2735f" stop-opacity=".62"/><stop offset=".55" stop-color="#f58a72" stop-opacity=".34"/><stop offset="1" stop-color="#f7a387" stop-opacity="0"/></radialGradient>
<filter id="wash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.200" result="g"/><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.500 0 0 0 -.55"/><feComposite in2="g" operator="in" result="c"/><feMerge><feMergeNode in="g"/><feMergeNode in="c"/></feMerge></filter>
<filter id="paint" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="2" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="1.700" xChannelSelector="R" yChannelSelector="G" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="7" result="t"/><feColorMatrix in="t" values="0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .1  0 0 0 0 0" result="z"/><feColorMatrix in="t" values="0 0 0 0 .3  0 0 0 0 .18  0 0 0 0 .12  0 .34 0 0 -.14" result="k"/><feComposite in="k" in2="s" operator="in" result="ks"/><feColorMatrix in="t" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 .5 0 -.2" result="l"/><feComposite in="l" in2="s" operator="in" result="ls"/><feMerge><feMergeNode in="s"/><feMergeNode in="ks"/><feMergeNode in="ls"/></feMerge></filter></defs>
<rect width="720" height="440" fill="${bg}"/>${inner}</svg>`;
export const paint = (s) => `<g filter="url(#paint)">${s}</g>`;
