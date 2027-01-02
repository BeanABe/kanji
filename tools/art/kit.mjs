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

/* ---------- Cánh tay có xương ----------
   Số đo theo cơ thể (đơn vị của nhân vật cỡ 1, đầu cao 108):
   bắp tay : cẳng tay : bàn tay = 5 : 4 : 3 (clipstudio.net/oekaki/archives/164836).
   Buông thẳng: cổ tay ngang khớp hông, đầu ngón tay tới giữa đùi. Hình chiếu có thể ngắn hơn (tay đưa về phía người xem), không bao giờ dài hơn. */
export const BODY = { shoulder: [35, 76], upper: 66, fore: 53, hand: 40, palm: 13 };
export const LOG = []; // mỗi cánh tay đã vẽ, để kiểm tra tự động
/** rig = [x, y, cỡ, k]: gốc ở giữa mặt; k < 1 là thân trẻ em (đầu to hơn so với thân). to = tâm lòng bàn tay. */
export function reach([x, y, s = 1, k = 1], side, to, f, hand = 'grip', { f1, f2, e = 0, ha = 0, cuff = null, hs = 1, thumb = 0, part = '', at = null, w = 0, frame = null } = {}) {
  const q = s * k, S = [x + side * BODY.shoulder[0] * q, y + s * 42 + (BODY.shoulder[1] - 42) * q];
  if (at !== null) to = [to[0] - BODY.palm * q * hs * Math.cos(at * Math.PI / 180), to[1] - BODY.palm * q * hs * Math.sin(at * Math.PI / 180)]; // biết góc bàn tay: nhắm cổ tay
  let dx = to[0] - S[0], dy = to[1] - S[1], D = Math.hypot(dx, dy) || 1;
  const near = Math.max(.6, Math.min(1, .6 + (D / q - 36) / 62 * .4)); // tay gập trước người: rút ngắn theo phối cảnh
  if (at !== null && !f1) { // chọn độ gập khuỷu sao cho cẳng tay thẳng hướng với bàn tay nhất, khuỷu vẫn rơi xuống và ra ngoài
    let low = 1e9;
    for (let a1 = .5; a1 <= 1.001; a1 += .05) for (let b1 = .36; b1 <= 1.001; b1 += .05) for (const g of [1, -1]) {
      const a = BODY.upper * q * a1, b = BODY.fore * q * b1; if (D > (a + b) * .985 || D < Math.abs(a - b) * 1.05) continue;
      const m = (a * a - b * b + D * D) / (2 * D), h = g * Math.sqrt(Math.max(0, a * a - m * m)), kx = S[0] + dx / D * m - dy / D * h, ky = S[1] + dy / D * m + dx / D * h;
      let bend = at - Math.atan2(S[1] + dy - ky, S[0] + dx - kx) * 180 / Math.PI; bend = Math.abs(bend - 360 * Math.round(bend / 360));
      const up = Math.max(0, S[1] + 14 * q - ky) / q, inn = Math.max(0, -side * (kx - S[0]) - 4 * q) / q; // khuỷu không nhô lên vai, không đâm vào bụng
      const c = Math.max(0, bend - 12) * 1.1 + up * 1.6 + inn * 1.1 + (1 - a1) * 26 + (1 - b1) * 26;
      if (c < low) { low = c; f1 = a1; f2 = b1; e = [1, -1].map((z) => [z, (S[1] + dy / D * m + dx / D * h * z) + side * (S[0] + dx / D * m - dy / D * h * z) * .5]).sort((u, v) => v[1] - u[1])[0][0] === 1 ? 0 : 1; }
    }
  }
  const A = BODY.upper * q * (f1 || near), B = (BODY.fore + (at === null ? BODY.palm : 0)) * q * (f2 || near), max = (A + B) * .985;
  const need = D / ((BODY.upper + BODY.fore + (at === null ? BODY.palm : 0)) * q);
  if (D > max) { dx *= max / D; dy *= max / D; D = max; }
  const u = [dx / D, dy / D], a = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - a * a));
  const opt = [1, -1].map((g) => [S[0] + u[0] * a - u[1] * h * g, S[1] + u[1] * a + u[0] * h * g]);
  const score = (p) => p[1] + side * p[0] * .5; // khuỷu rơi xuống dưới và ra ngoài
  opt.sort((m, n) => score(n) - score(m));
  const K = opt[e ? 1 : 0], t = at === null ? BODY.fore / (BODY.fore + BODY.palm) : 1, W = [K[0] + (S[0] + dx - K[0]) * t, K[1] + (S[1] + dy - K[1]) * t];
  if (at !== null) { ha = at - Math.atan2(W[1] - K[1], W[0] - K[0]) * 180 / Math.PI; ha -= 360 * Math.round(ha / 360); }
  if (part !== 'hand') LOG.push({ need, ha, hand });
  return sleeve(S, K, W, q, f, { cuff, hand, ha, hs, side, thumb, part, w, frame });
}
// part: 'arm' chỉ vẽ tay áo, 'hand' chỉ vẽ bàn tay (để kẹp đồ vật vào giữa)
function sleeve(S, K, W, q, f, { cuff, hand, ha, hs, side, thumb, part, w, frame }) {
  const mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], pts = [], c = dark(f);
  const a = mixp(S, K, .7), b = mixp(K, W, .3);
  for (let i = 0; i < 14; i++) pts.push(mixp(S, a, i / 14));
  for (let i = 0; i < 14; i++) { const t = i / 14; pts.push(mixp(mixp(a, K, t), mixp(K, b, t), t)); }
  for (let i = 0; i <= 14; i++) pts.push(mixp(b, W, i / 14));
  const N = pts.length - 1, rad = (i) => (15.5 - 4.7 * (i / N) ** .85) * q;
  const disc = (i, r, col) => `<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="${r.toFixed(2)}" fill="${col}"/>`;
  const top = Math.round(N * .55), cutAt = (f) => pts.map((_, i) => i).filter(f); // chỉ cẳng tay bị cắt ở cổ tay; bắp tay gập lại phía sau vẫn vẽ đủ
  const line = (ok) => cutAt(ok).map((i) => { const g = Math.max(0, Math.min(1, (i / N - .07) / .1)); return g ? disc(i, rad(i) + 2.1 * g - 1, c) : ''; }).join('');
  const ang = Math.atan2(W[1] - K[1], W[0] - K[0]), g = ang * 180 / Math.PI + ha, rd = g * Math.PI / 180;
  const up = [Math.sin(rd), -Math.cos(rd)]; // hướng ngón cái khi không lật
  const flip = thumb ? thumb < 0 : up[0] * -side * .8 + up[1] * -.7 < 0; // ngón cái hướng lên và về phía thân
  const n = [Math.cos(ang), Math.sin(ang)], r = rad(N), ends = `M${W[0] - n[1] * r} ${W[1] + n[0] * r}L${W[0] + n[1] * r} ${W[1] - n[0] * r}`;
  const clip = 'a' + uid++, far = 400; // cắt phẳng ở cổ tay
  const cut = `<clipPath id="${clip}"><path d="M${W[0] + n[0] * 1.2 - n[1] * far} ${W[1] + n[1] * 1.2 + n[0] * far}L${W[0] + n[0] * 1.2 + n[1] * far} ${W[1] + n[1] * 1.2 - n[0] * far}L${W[0] - n[0] * far + n[1] * far} ${W[1] - n[1] * far - n[0] * far}L${W[0] - n[0] * far - n[1] * far} ${W[1] - n[1] * far + n[0] * far}Z"/></clipPath>`;
  const put = `translate(${W[0].toFixed(1)} ${W[1].toFixed(1)}) rotate(${g.toFixed(1)}) scale(${(q * hs).toFixed(3)} ${(flip ? -q * hs : q * hs).toFixed(3)})`, m = q * hs, v = flip ? -m : m;
  if (frame) Object.assign(frame, { deg: g, flip, k: m, g: (t) => `<g transform="${put}">${t}</g>`, p: (a, b) => [W[0] + Math.cos(rd) * a * m - Math.sin(rd) * b * v, W[1] + Math.sin(rd) * a * m + Math.cos(rd) * b * v] });
  const art = HAND[hand] || (HOLD[hand.slice(0, -2)] || {})[hand.slice(-1)], palm = art ? `<g transform="${put}">${typeof art === 'function' ? art(w) : art}</g>` : '';
  if (part === 'hand') { // lớp trước chỉ hiện từ cổ tay trở ra, không đè lên tay áo
    const c2 = 'c' + uid++, ax = W[0] + n[0] * 1.5, ay = W[1] + n[1] * 1.5;
    return `<clipPath id="${c2}"><path d="M${ax - n[1] * far} ${ay + n[0] * far}L${ax + n[1] * far} ${ay - n[0] * far}L${ax + n[1] * far + n[0] * far} ${ay - n[0] * far + n[1] * far}L${ax - n[1] * far + n[0] * far} ${ay + n[0] * far + n[1] * far}Z"/></clipPath><g clip-path="url(#${c2})">${palm}</g>`;
  }
  return `${part === 'arm' ? '' : palm}${cut}${line((i) => i < top)}<g clip-path="url(#${clip})">${line((i) => i >= top)}</g>${cutAt((i) => i < top).map((i) => disc(i, rad(i) - 1, f)).join('')}<g clip-path="url(#${clip})">${cutAt((i) => i >= top).map((i) => disc(i, rad(i) - 1, f)).join('')}</g>${L(ends, cuff || c, cuff ? 5 : 2)}`;
}
/* bàn tay: cổ tay ở gốc, ngón hướng +x, ngón cái phía -y; dài 40 khi xòe, 29 khi nắm */
const sk = (d) => P(d, SKIN, SKL, 2), fl = (d, w = 1.7) => L(d, SKL, w);
export const HAND = {
  rest: sk('M-7 -9C2 -11 12 -12 20 -10C30 -8 38 -3 39 2C40 7 35 9 30 9C22 12 8 12 -7 9Z') + fl('M24 3C29 3 33 4 37 5M22 -3C28 -3 33 -2 38 0') + sk('M1 -9C7 -16 17 -17 23 -12C26 -9 24 -5 20 -5C15 -6 10 -5 6 -2'),
  grip: sk('M-7 -9C-1 -14 10 -15 18 -13C26 -12 30 -6 29 1C29 9 24 14 15 14C7 14 -1 13 -7 9Z') + fl('M28 -4C23 -5 19 -4 16 -3M29 3C24 2 20 3 17 4M26 9C22 8 19 9 17 10') + sk('M1 -10C5 -17 15 -18 20 -13C23 -9 20 -5 15 -5C11 -6 8 -5 5 -3'),
  flat: sk('M-7 -9C4 -12 14 -11 24 -8L38 -4C43 -2 42 4 37 4L24 5C17 10 4 12 -7 9Z') + fl('M38 0C32 -2 27 -2 23 -1') + sk('M3 -9C8 -16 15 -21 21 -21C26 -20 25 -14 21 -12C17 -10 14 -7 12 -3'),
  point: sk('M10 -10L36 -11C42 -11 42 -3 36 -3L18 -1Z') + sk('M-7 -9C0 -13 12 -14 18 -8C22 -4 24 2 22 8C19 14 4 13 -7 9Z') + fl('M22 0C18 -1 14 0 12 1M22 6C18 5 15 6 13 7') + sk('M1 -9C6 -14 14 -14 17 -9C19 -5 15 -3 11 -3'),
  wave: (() => { const fg = ['M10 -7L28 -17', 'M14 -3L36 -7', 'M14 3L36 4', 'M11 8L30 14'], th = 'M3 -7L9 -23'; return [...fg, th].map((d) => L(d, SKL, 11.6)).join('') + P('M-7 -9C0 -14 14 -14 19 -6C22 2 18 13 8 13C2 13 -3 11 -7 9Z', SKIN, SKL, 2) + [...fg, th].map((d) => L(d, SKIN, 8.2)).join('') + P('M-5 -8C1 -12 13 -12 17 -5C20 2 16 11 8 11C2 11 -2 10 -5 8Z', SKIN) + fl('M4 4C8 6 13 5 15 1', 1.4); })(),
};

/* ---------- Tay cầm đồ vật: hai lớp, đồ vật kẹp ở giữa ----------
   b = phần nằm sau đồ vật, f = phần nằm trước. Ngón tay vẽ từng ngón, bề ngang 4 ngón bằng lòng bàn tay.
   Nguyên tắc: ngón cái và bốn ngón kia luôn ở hai phía của đồ vật (tips.clip-studio.com/en-us/articles/6887, 6941; animeoutline.com, 6 kiểu cầm).
   Tọa độ như HAND: cổ tay ở gốc, +x theo bàn tay, ngón cái phía -y. w = bề ngang đồ vật. */
const fin = (pts, r = 2.9) => { const d = 'M' + pts.map((p) => p.join(' ')).join('L'); return L(d, SKL, 2 * r + 3.6) + L(d, SKIN, 2 * r); };
const skin = (d) => P(d, SKIN); // mảng da không viền, để nối ngón vào bàn tay
const PALM = sk('M-7 -9C-2 -12 8 -13 15 -11C19 -8 19 9 15 12C8 14 -2 12 -7 9Z');
const row = (f) => [0, 1, 2, 3].map((i) => f(i, -8 + 5.5 * i)).join('');
const thumbOn = (pts, r = 3.7) => fin(pts, r) + skin(`M${pts[0][0] - 4} ${pts[0][1] - 3}L${pts[0][0] + 3} ${pts[0][1] - 3.4}L${pts[0][0] + 5} ${pts[0][1] + 5}L${pts[0][0] - 4} ${pts[0][1] + 6}Z`);
export const HOLD = {
  // kẹp vật phẳng (thẻ, giấy, hộp): bốn ngón đỡ phía sau, ngón cái đè phía trước
  pinch: { b: row((i, y) => fin([[12, y], [[33, 36, 34, 29][i], y * .92]])) + PALM, f: thumbOn([[1, -6], [10, -8], [23, -4]]) },
  // nắm quanh một thanh (quai túi, cán, vô lăng): thanh nằm dọc theo y ở x = 17; bốn ngón vòng ra trước, đầu ngón chạm lòng bàn tay, ngón cái khóa lại
  fist: { b: PALM, f: row((i, y) => fin([[24, y + .4], [11.5, y + .2]])) + thumbOn([[0, -7], [6, -12.5], [16, -11]]) },
  // cầm bút: ngón cái và ngón trỏ kẹp thân bút, ngón giữa đỡ dưới, hai ngón còn lại co vào
  pen: { b: PALM + fin([[13, 9], [19, 10.5]]) + fin([[14, 5], [24, 7]]) + fin([[14, 1], [28, 4]]), f: fin([[11, -8], [22, -8.5], [32, 1]]) + skin('M4 -10L13 -10.4L14 -5L6 0Z') + thumbOn([[2, -1], [13, 1.5], [26, 1]], 3.4) },
  // ôm vật đứng (ly, hộp sữa): lòng bàn tay áp một bên, bốn ngón vòng qua mặt trước, ngón cái ở mặt sau
  wrap: { b: fin([[3, -8], [14, -13], [22, -12]], 3.5), f: PALM + row((i, y) => fin([[10, y], [[31, 33, 32, 28][i], y * .95]])) + skin('M-5 -7.5L9 -9.5C13 -4 13 5 9 10.5L-5 8Z') },
  // tay ở sau vật, bốn ngón vòng qua mép ra mặt trước (bưng thùng): mép vật ở x = 20
  edge: { b: PALM, f: row((i, y) => fin([[19, y], [[8, 6, 7, 9][i], y]])) },
  // điện thoại nằm trong lòng bàn tay: bốn ngón ở lưng máy, đầu ngón ló ra mép kia, ngón cái ở mép này
  phone: { b: row((i, y) => fin([[10, y], [30, y]])) + PALM, f: (w) => row((i, y) => fin([[9 + w + 2.4 - [0, 0, .6, 2][i], y * .95], [9 + w - 1.5, y * .95]], 2.6)) + thumbOn([[0, -6], [8, -10], [19, -9]]) },
  // điện thoại áp tai: lưng máy tựa vào lòng bàn tay, ngón cái dọc theo mép máy về phía mặt, khớp bốn ngón lộ phía ngoài
  ear: { b: row((i, y) => fin([[9 + 5.3 * i, 3], [10 + 5.3 * i, 10 - i * .7]], 2.7)) + PALM, f: fin([[3, -10.5], [9, -8], [21, -4.5]], 3.6) + skin('M-5 -11L4 -13.5L7 -8L1 -7.5L-4 -8Z') },
};
/** Vẽ tay cầm đồ vật. thing: chuỗi SVG, hoặc hàm nhận khung bàn tay {g, p, deg, flip, k} để đặt đồ vật đúng chỗ. o.at = góc bàn tay (độ). */
export function hold(rig, side, to, f, type, thing, o = {}) {
  const h = {}, back = reach(rig, side, to, f, type + '.b', { ...o, frame: h }), front = reach(rig, side, to, f, type + '.f', { ...o, part: 'hand' });
  return back + (typeof thing === 'function' ? thing(h) : thing) + front;
}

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
  ${ey}${worry ? L(`M${d - 27} -8C${d - 22} -13 ${d - 17} -16 ${d - 11} -17M${d + 11} -17C${d + 17} -16 ${d + 22} -13 ${d + 27} -8`, K[0], 2.600) : L(`M${d - 25} ${-12 - brow * .4}C${d - 21} ${-15.5 - brow} ${d - 16} ${-16 - brow} ${d - 12} ${-14 - brow}M${d + 12} ${-14 - brow}C${d + 16} ${-16 - brow} ${d + 21} ${-15.5 - brow} ${d + 25} ${-12 - brow * .4}`, K[0], 2.600)}${L(`M${d + look * 3 - 3} 11C${d + look * 3 - 1} 13 ${d + look * 3 + 2} 13 ${d + look * 3 + 3} 11`, SKL, 2)}${mask ? L(`M${d - 36} 12L-48 4M${d + 36} 12L48 4`, '#d5dbe0', 2.400) + P(`M${d - 36} 10C${d - 18} 5 ${d + 18} 5 ${d + 36} 10C${d + 36} 30 ${d + 20} 42 ${d} 43C${d - 20} 42 ${d - 36} 30 ${d - 36} 10Z`, '#fdfefe', '#b9c6ce') + L(`M${d - 28} 19C${d - 10} 16 ${d + 10} 16 ${d + 28} 19M${d - 24} 28C${d - 10} 26 ${d + 10} 26 ${d + 24} 28`, '#cfd9df', 1.800) : mo}${glasses ? `<g fill="#ffffff" fill-opacity=".25" stroke="#5a5350" stroke-width="2.600"><rect x="${d - 31}" y="-9" width="25" height="21" rx="9"/><rect x="${d + 6}" y="-9" width="25" height="21" rx="9"/><path d="M${d - 6} 0C${d - 3} -3 ${d + 3} -3 ${d + 6} 0" fill="none"/></g>` : ''}${strands(fr, K)}${hat}`;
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
