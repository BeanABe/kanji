// Dựng người từ bộ nét: tọa độ riêng, gốc ở giữa mặt; vai (±40, 84), gấu áo y = 52 + h, chân chạm đất y = 338
import { INK, SKIN, SKL, P, L, R, E, T, G, reach, hold, BODY, head, neck, torso, shade, dark, pale } from './kit.mjs';
export const shoes = (f) => P('M-38 6C-40 -9 -24 -13 -5 -9V6ZM5 6V-9C24 -13 40 -9 38 6Z', f, 1);
export const legs = (c, top, shoe = '#6b5146') => G(0, 334, shoes(shoe)) + P(`M-37 ${top}L-35 328H-6L0 ${top + 24}L6 328H35L37 ${top}Z`, c, 1);
const hem = (h, c) => L(`M-40 ${h - 10}C-16 ${h - 4} 16 ${h - 4} 40 ${h - 10}`, dark(c), 2);
export const TOP = {
  crew: (c, h = 160, col = '#fff') => torso(h, c) + P('M-16 -1C-10 12 10 12 16 -1L22 6C14 23 -14 23 -22 6Z', col, dark(col, .2)) + hem(h, c),
  shirt: (c, h = 160, col = '#fff') => torso(h, c) + P('M-17 0L0 16L17 0L25 7L11 28L0 17L-11 28L-25 7Z', col, dark(col, .22)) + L(`M0 18V${h - 2}`, dark(c, .2), 1.800) + [44, 72, 100].map((y) => E(4, y, 2, 2, dark(c, .35))).join(''),
  suit: (c, h = 160, tie = '#c8594a') => torso(h, c) + P('M-17 -1L0 74L17 -1L9 -3C4 5 -4 5 -9 -3Z', '#fff', '#c5cbd6') + P('M-6 10H6L4 20L8 56L0 66L-8 56L-4 20Z', tie, 1, 1.600) + P('M-17 -2L-28 8L-26 34L-16 38L0 78ZM17 -2L28 8L26 34L16 38L0 78Z', pale(c, .1), 1, 1.800) + L(`M0 78V${h - 2}`, dark(c), 2) + E(5, 96, 2.600, 2.600, dark(c, .5)),
  coat: (h = 196, inner = '#a9c8ea') => torso(h, '#fffdf8', { b: 50 }) + P('M-17 -1L0 60L17 -1L9 -3C4 5 -4 5 -9 -3Z', inner, 1) + P('M-17 -2L-29 8L-24 34L0 66ZM17 -2L29 8L24 34L0 66Z', '#fffdf8', '#b9b0a6') + L(`M0 66V${h - 2}`, '#b9b0a6', 2) + R(12, 78, 24, 24, 3, '#fffdf8', '#b9b0a6') + L('M18 74V86', '#5f8fd0', 4),
};
export const vest = (c, h = 156) => P(`M-15 2C-26 4 -36 8 -40 16C-34 40 -40 60 -46 72L-45 ${h}H45L46 72C40 60 34 40 40 16C36 8 26 4 15 2L0 48Z`, c, 1) + L(`M0 48V${h - 2}`, dark(c), 2) + [66, 92, 118].map((y) => E(6, y, 2.600, 2.600, dark(c, .45))).join('');
export const apron = (c, h = 156) => P(`M-27 20C-25 40 -28 48 -40 60L-46 ${h}C-16 ${h + 6} 16 ${h + 6} 46 ${h}L40 60C28 48 25 40 27 20L17 16L13 44H-13L-17 16Z`, c, 1) + P(`M-22 98H22V118C14 130 -14 130 -22 118Z`, dark(c, .1), 1);
export const cap = (c, b = dark(c, .3), badge = '') => P('M-50 -24C-60 -50 -50 -70 -28 -74C-10 -78 10 -78 28 -74C50 -70 60 -50 50 -24C28 -36 -28 -36 -50 -24Z', c, 1) + P('M-50 -22C-28 -35 28 -35 50 -22L50 -34C28 -46 -28 -46 -50 -34Z', b) + P('M-50 -22C-40 -12 40 -12 50 -22C28 -35 -28 -35 -50 -22Z', dark(c, .55), 1) + (badge ? E(0, -54, 8, 8, badge, 1) : '');
export const softCap = (c) => P('M-52 -18C-60 -80 60 -80 52 -18C26 -33 -26 -33 -52 -18Z', c, 1) + P('M-54 -15C-34 -35 34 -35 54 -15C38 -5 20 -13 0 -13C-20 -13 -38 -5 -54 -15Z', dark(c, .16), 1);
/** Người. o: {top, over, h, legs, shoe, arms, rest, col, kid, back, rot, ...đầu}
    Thân ngắn lại và hẹp hơn áo gốc để thân : chân xấp xỉ 1 : 1 và vai rộng bằng đầu. kid: tỷ lệ thân so với đầu (trẻ nhỏ .64, tiểu học .74). */
export const person = (x, y, s, o) => {
  const k = o.kid || 1, h = (o.h || 160) * .87, body = (t) => `<g transform="translate(0 ${42 * (1 - k)}) scale(${k})">${t}</g>`, wear = (t) => `<g transform="scale(.9 .87)">${t}</g>`;
  return G(x, y, body((o.legs ? shade(0, 342, 58) + `<g transform="scale(.92 1)">${legs(o.legs, 52 + h - 12, o.shoe)}</g>` : '') + (o.behind || '') + G(0, 52, neck + wear(o.top + (o.over || ''))))
    + [...(o.rest || '')].map((c) => (c === 'L' ? restArm(-1, o.col, o) : restArm(1, o.col, o))).join('') + head(o) + (o.arms || ''), s, o.rot || 0);
};
// tay trong tọa độ của người; side -1 trái màn hình, 1 phải; to = lòng bàn tay
export const arm = (side, to, col, hand = 'grip', o = {}) => reach([0, 0, 1, o.k || 1], side, to, col, hand, o);
const local = (side, dx, dy, k = 1) => [side * (35 + dx) * k, 42 + (34 + dy) * k];
export const restArm = (side, col, { kid: k = 1, hold = 'rest', out = 0 } = {}) => reach([0, 0, 1, k], side, local(side, 12 + out, 129, k), col, hold, { ha: side * 4 });
export const waveArm = (side, col, k = 1) => reach([0, 0, 1, k], side, local(side, 62, -34, k), col, 'wave', { f1: 1, f2: 1 });
/** vị trí bàn tay buông, theo tọa độ cảnh, để treo túi hay giỏ vào đúng chỗ */
export const restAt = ([x, y, s], side, out = 0) => [x + side * (47 + out) * s, y + 205 * s];
// điện thoại áp tai: vẽ sau đầu; khuỷu hơi đưa về phía trước
export const phoneArm = (side, col, kind = 'smart') => hold([0, 0, 1], side, [side * 60, 24], col, 'ear', (h) => h.g(kind === 'smart' ? R(-10, -9, 47, 15, 4.5, '#4b5563', 1) : P('M-15 -14C-15 -18 -2 -18 -1 -13L1 -7C9 -5 19 -5 27 -7L29 -13C30 -18 43 -18 43 -14C44 -2 42 6 36 7C22 9 6 9 -8 7C-14 6 -16 -2 -15 -14Z', '#59636f', 1)), { at: -90 + side * 9, thumb: side, f1: .64, f2: 1 });
/** tay cầm bút: cán bút xuyên qua sau bàn tay, đầu bút ở (41, 14) */
export const PEN = (c, tip = INK) => (h) => h.g(L('M41 14L37 10.800', tip, 3.600) + L('M37 10.800L-5 -23', dark(c, .25), 6) + L('M37 10.800L-5 -23', c, 4));
/** tay cầm điện thoại dựng đứng, màn hình quay về người xem; w = bề ngang máy */
export const phoneHand = (rig, side, to, at, col, screen, w = 29, o = {}) => hold(rig, side, to, col, 'phone', (h) => { const [x, y] = h.p(16 + w / 2, -4); return G(x, y, R(-w / 2, -w * .95, w, w * 1.9, 5, '#4b5563', 1) + R(-w / 2 + 4, -w * .95 + 5, w - 8, w * 1.9 - 12, 2.500, '#e9f4f2') + screen, h.k, Math.abs(at) > 90 ? at - 180 : at); }, { at, w, ...o });
/** vật xách tay: điểm giữa quai đặt đúng vào nắm tay; thing vẽ với gốc ở giữa quai */
export const carry = (rig, side, to, col, thing, at = 92, s = 1, o = {}) => hold(rig, side, to, col, 'fist', (h) => G(...h.p(17, 1), thing, s), { at, ...o });
// hai tay chắp trước bụng khi cúi chào
/** cắt phần dưới y (chân khuất sau chăn, sau giường) */
let cid = 0;
export const above = (y, t) => { const id = 'y' + cid++; return `<clipPath id="${id}"><path d="M-99 -99H900V${y}H-99Z"/></clipPath><g clip-path="url(#${id})">${t}</g>`; };
export const bowArms = (col) => arm(-1, [-4, 160], col, 'grip', { f1: .95, f2: .95 }) + arm(1, [5, 166], col, 'grip', { f1: .95, f2: .95 });

/* đồ vật dùng chung */
export const hang = (x, w, t, c, fs = 28, h = 50) => L(`M${x + 18} -4V22M${x + w - 18} -4V22`, '#b9a58c', 3) + R(x, 20, w, h, 10, c, 1) + T(x + w / 2, 20 + h / 2 + fs * .36, fs, t, '#fff');
export const counter = (x, band = '#8cc3a5', wood = '#d8a873') => P(`M${x + 24} 284H724V318H${x}Z`, wood, 1) + L(`M${x + 70} 294H${x + 190}M${x + 250} 300H690`, dark(wood, .18), 2, 'opacity=".6"') + P(`M${x} 318H724V444H${x}Z`, '#fdf6e6', 1) + P(`M${x} 346H724V366H${x}Z`, band);
export const plant = (x, y, s = 1) => G(x, y, L('M0 -34C-4 -60 -14 -74 -24 -84M0 -34C2 -66 4 -82 2 -98M0 -34C8 -56 18 -70 28 -78', '#6fa06a', 4) + P('M-24 -84C-46 -82 -48 -62 -40 -56C-28 -58 -20 -68 -24 -84ZM2 -98C-14 -108 -12 -130 2 -136C16 -130 18 -108 2 -98ZM28 -78C32 -98 50 -98 56 -90C54 -74 42 -68 28 -78ZM-6 -56C-26 -52 -34 -38 -28 -30C-14 -28 -4 -40 -6 -56ZM6 -54C24 -54 34 -40 30 -32C16 -30 6 -38 6 -54Z', '#8fc49a', 1) + P('M-26 -36H26L20 0H-20Z', '#d98a66', 1) + R(-30, -42, 60, 12, 4, '#e59c78', 1), s);
export const clock = (x, y) => E(x, y, 30, 30, '#fffdf6', '#a8784e') + E(x, y, 26, 26, 'none', '#e6d6bb') + L(`M${x} ${y}V${y - 17}M${x} ${y}L${x + 11} ${y + 6}`, INK, 3.200) + E(x, y, 2.600, 2.600, INK);
export const paper = (x, y, r = 0, w = 64, h = 80, lines = 5) => G(x, y, R(-w / 2, -h / 2, w, h, 3, '#fffdf8', '#cbbfae') + Array.from({ length: lines }, (_, i) => L(`M${-w / 2 + 9} ${-h / 2 + 16 + i * 13}H${w / 2 - (i === lines - 1 ? 24 : 9)}`, '#a9b3bd', 2.600)).join(''), 1, r);
export const laptop = (x, y, s = 1) => G(x, y, P('M-44 -56C-44 -60 -42 -62 -38 -62H38C42 -62 44 -60 44 -56V-4H-44Z', '#c9d2da', 1) + E(0, -32, 6, 6, '#eef3f6') + P('M-54 -4H54L58 4H-58Z', '#b4bec8', 1), s);
export const mug = (x, y, c) => G(x, y, L('M14 -20C28 -20 28 -4 13 -5', dark(c, .1), 5) + P('M-15 -28H15L13 0C6 3 -6 3 -13 0Z', c, 1));
export const books = (x, y, list) => { let q = x; return list.map(([w, h, c, t]) => { const o = G(q, y, R(0, -h, w, h, 2, c, 1, 1.600) + L(`M${w * .25} ${-h + 10}H${w * .75}M${w * .25} -12H${w * .75}`, pale(c, .5), 2.400), 1, t || 0); q += w + 1; return o; }).join(''); };
export const floor = (c = '#f1dfbd') => `<path d="M14 352C200 336 520 340 708 350C712 382 708 402 700 416C480 432 220 430 22 418C10 398 10 376 14 352Z" fill="${c}" filter="url(#wash)"/>`;
export const WASH = 'M36 32C210 8 510 12 690 38C712 140 710 300 692 384C480 422 210 414 34 394C12 290 14 130 36 32Z';
