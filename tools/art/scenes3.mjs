import { INK, SKIN, SKL, P, L, R, E, T, G, wash, limb, HAND, head, neck, torso, shade, frame, paint, dark, pale } from './kit.mjs';
import { person, arm, phoneArm, TOP, vest, apron, cap, softCap, hang, counter, plant, clock, paper, laptop, mug, books, floor, WASH } from './people.mjs';
const BG = '#fffdf8', BLUE = '#86b2df', JEAN = '#60759c';
const scene = (bg, body, label, extra = '') => frame(BG, wash(WASH, bg) + extra + paint(body), label);
const learner = { hair: 'spiky', c: 'black' };
const pants = (x, y, c = JEAN) => P(`M${x - 42} ${y}L${x - 40} 446H${x + 40}L${x + 42} ${y}Z`, c, 1);
const bubble = (x, y, w, h, t, tail, fs = 24, f = '#fffefa') => P(`M${x + 16} ${y}H${x + w - 16}C${x + w - 4} ${y} ${x + w} ${y + 6} ${x + w} ${y + 16}V${y + h - 16}C${x + w} ${y + h - 4} ${x + w - 6} ${y + h} ${x + w - 16} ${y + h}H${tail + 14}L${tail - 2} ${y + h + 18}L${tail - 6} ${y + h}H${x + 16}C${x + 4} ${y + h} ${x} ${y + h - 6} ${x} ${y + h - 16}V${y + 16}C${x} ${y + 4} ${x + 6} ${y} ${x + 16} ${y}Z`, f, '#c9b8a4') + T(x + w / 2, y + h / 2 + fs * .36, fs, t, '#5a4636');
const flower5 = (x, y, c, r = 7) => [0, 72, 144, 216, 288].map((a) => E(x + r * Math.cos(a * Math.PI / 180 - 1.57), y + r * Math.sin(a * Math.PI / 180 - 1.57), r * .72, r * .72, c, 1)).join('') + E(x, y, r * .6, r * .6, '#fff6cf', '#e3c476');
const leek = (x, y, s = 1, r = 0) => G(x, y, P('M-8 0C-10 -22 -6 -40 0 -46C8 -40 10 -22 8 0Z', '#f6f8ea', '#b9c9a0') + P('M-7 -34C-22 -54 -28 -72 -24 -80C-12 -74 -4 -60 0 -46C2 -62 10 -76 20 -82C24 -70 16 -50 8 -34Z', '#6fae6b', 1), s, r);
const sun = (x, y, r = 24) => E(x, y, r, r, '#fbd66d', 1) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const c = Math.cos(a * Math.PI / 180), q = Math.sin(a * Math.PI / 180); return L(`M${x + c * (r + 8)} ${y + q * (r + 8)}L${x + c * (r + 17)} ${y + q * (r + 17)}`, '#f0b944', 4); }).join('');

function pay() {
  const term = G(372, 298, P('M-34 4L-28 -58C-26 -66 26 -66 28 -58L34 4C16 10 -16 10 -34 4Z', '#4b5563', 1) + R(-20, -54, 40, 26, 4, '#dff0e6', 1) + T(0, -36, 13, 'タッチ', '#3f7d6a') + [-12, 0, 12].map((x) => [-18, -9, 0].map((y) => R(x - 4, y - 2, 8, 6, 2, '#aeb8c4')).join('')).join(''));
  const reg = P('M640 292V236H654V292Z', '#7d8794', 1) + R(582, 156, 130, 88, 9, '#59636f', 1) + R(592, 166, 110, 68, 5, '#eaf6f4', '#aebfc0') + T(647, 190, 16, 'お会計', '#4a5560') + T(647, 219, 24, '¥3,200', '#c8503f') + R(600, 286, 96, 14, 4, '#7d8794', 1);
  return scene('#e7f0f8', hang(262, 156, 'レジ 1', '#5f8fd0', 27)
    + R(28, 96, 118, 9, 3, '#d9a873', 1) + [[40, 26, 44, '#f3b08b'], [72, 26, 44, '#f6d488'], [106, 30, 36, '#a9c8ea']].map(([x, w, h, c]) => R(x, 96 - h, w, h, 4, c, 1)).join('')
    + person(508, 152, 1, { hair: 'low', c: 'chest', look: -.9, mouth: 'open', top: TOP.shirt('#fffaf2', 130), over: apron('#5f8fd0', 130) + R(8, 62, 26, 14, 2, '#fff', '#a9b8ae') })
    + counter(300, '#a9c8ea') + term + reg
    + person(192, 150, 1, { ...learner, look: .9, mouth: 'smile', top: TOP.crew(BLUE, 180) }) + pants(192, 378)
    + G(344, 214, R(-27, -17, 54, 34, 5, '#f0b64e', 1) + R(-18, -8, 11, 9, 2, '#fff3c9', '#a8731f', 1.400) + L('M-16 8H16', '#fffefa', 3), 1, 16)
    + L('M372 218C379 212 379 204 374 198M382 226C393 216 393 200 384 190', '#e58a6a', 4)
    + limb([[230, 234], [252, 276], [288, 264], [316, 222]], 34, 23, BLUE, { hand: HAND.grip, ha: 20 }) + limb([[154, 234], [126, 280], [128, 314], [154, 326]], 34, 23, BLUE, { hand: HAND.grip })
    + limb([[470, 234], [452, 274], [446, 290], [432, 292]], 30, 22, '#fffaf2', { hand: HAND.flat, hs: .9 }) + limb([[546, 234], [570, 270], [574, 290], [556, 296]], 30, 22, '#fffaf2', { hand: HAND.grip, hs: .94 }),
  'Chạm thẻ để trả tiền ở quầy thu ngân');
}
function bag() {
  const bagW = G(446, 264, P('M-52 -42L-44 48H44L52 -42Z', '#fffefa', '#b9c0c6') + P('M-52 -42C-46 -84 -24 -84 -22 -42M22 -42C24 -84 46 -84 52 -42', 'none', '#b9c0c6', 7) + T(0, 14, 17, 'レジ袋', '#5f8fd0') + L('M-30 30H30', '#a9c8ea', 4), .84);
  const sign = G(640, 300, P('M-46 -62H46V0H-46Z', '#fff3dc', '#e0a15f') + T(0, -38, 17, 'レジ袋', '#5a4636') + T(0, -12, 24, '5円', '#c8594a'));
  const sticks = G(552, 306, [-14, 0, 14].map((x) => R(x - 5, -46, 10, 46, 3, '#fffefa', '#d3c4ae') + L(`M${x} -38V-22`, '#d9594f', 3)).join('') + R(-24, -22, 48, 24, 4, '#8fc49a', 1) + T(0, -5, 13, 'お箸', '#2f5f46'));
  return scene('#fdf0dc', hang(560, 130, 'レジ 2', '#e0955a', 27) + R(28, 92, 110, 9, 3, '#d9a873', 1) + [[38, '#8fc49a'], [64, '#ef9aa5'], [90, '#f6d488'], [114, '#a99bd0']].map(([x, c]) => R(x, 50, 18, 42, 7, c, 1)).join('')
    + person(470, 148, 1, { hair: 'pony', c: 'black', look: -.9, mouth: 'open', top: TOP.shirt('#fffaf2', 130), over: apron('#e0955a', 130) + R(8, 62, 26, 14, 2, '#fff', '#a9b8ae') })
    + counter(300, '#f3c08f') + sticks + sign
    + limb([[432, 226], [392, 222], [356, 262], [384, 274]], 30, 22, '#fffaf2', {}) + limb([[508, 232], [536, 264], [508, 284], [490, 270]], 30, 22, '#fffaf2', {})
    + leek(450, 240, .62, 8) + R(418, 212, 20, 34, 4, '#f6d488', 1) + bagW + G(392, 270, HAND.grip, .9, 0) + G(496, 264, HAND.grip, .9, 196)
    + person(186, 152, 1, { hair: 'bob', c: 'chest', look: .9, eyes: 'happy', mouth: 'open', top: TOP.crew('#8cbf9f', 180) }) + pants(186, 380, '#7f93b8')
    + P('M248 278L322 274L330 366L244 370Z', '#f4b3b8', 1) + L('M264 278C262 238 302 234 306 276', '#c9717a', 5) + flower5(287, 324, '#fffdf6', 10)
    + limb([[224, 236], [248, 272], [262, 266], [276, 246]], 34, 23, '#8cbf9f', { hand: HAND.grip, ha: 20 }) + limb([[148, 236], [122, 250], [112, 214], [128, 186]], 34, 23, '#8cbf9f', { hand: HAND.wave, hs: .95, ha: -8 }),
  'Nhân viên hỏi lấy túi, khách có túi riêng');
}
function self() {
  const kiosk = P('M392 392V238H624V392Z', '#e9edf0', 1) + R(392, 226, 232, 18, 5, '#c3ccd4', 1) + R(470, 224, 62, 10, 3, '#59636f') + P('M482 226V176H514V226Z', '#b4bec8', 1) + R(424, 60, 148, 122, 9, '#59636f', 1) + R(434, 70, 128, 102, 5, '#eaf6f4', '#aebfc0') + T(498, 92, 15, 'スキャンして', '#3f5560') + T(498, 111, 15, 'ください', '#3f5560')
    + [454, 460, 468, 473, 482, 488, 497, 503, 512, 520, 527, 536].map((x, i) => L(`M${x} 124V150`, INK, i % 3 ? 2.400 : 4.500)).join('') + L('M446 137H552', '#e0604f', 3) + R(590, 100, 22, 128, 4, '#c3ccd4', 1) + E(601, 92, 14, 14, '#7fd0a0', 1) + R(408, 262, 90, 50, 4, '#59636f', 1) + L('M420 286H486', '#e0604f', 4) + R(516, 268, 92, 12, 4, '#59636f') + T(562, 302, 16, 'おつり', '#59636f') + R(534, 312, 56, 16, 4, '#8d98a3', 1);
  const basket = G(344, 268, leek(-20, -20, .7, -10) + E(16, -24, 15, 14, '#e0584a', 1) + P('M-46 -20H46L38 34H-38Z', '#ea7f6b', 1) + R(-51, -28, 102, 13, 6, '#f0917c', 1) + [-22, -7, 8, 23].map((x) => L(`M${x} -6V14`, dark('#ea7f6b', .22), 5)).join('')) + P('M300 304H392V318H300ZM312 318H328V392H312ZM366 318H382V392H366Z', '#c3ccd4', 1);
  const milk = G(440, 224, P('M-15 -30L-9 -44H9L15 -30V10H-15Z', '#fffefa', '#a9b8c6') + R(-15, -20, 30, 16, 0, '#7fb0de'), 1, 14);
  return scene('#eaf3ea', kiosk + basket
    + person(220, 160, .82, { ...learner, look: .9, mouth: 'talk', brow: 3, legs: JEAN, top: TOP.crew(BLUE, 160), arms: arm(-1, [-66, 120], [-66, 150], [-44, 168], BLUE) })
    + milk + limb([[252, 230], [290, 262], [364, 262], [420, 232]], 28, 20, BLUE, { hand: HAND.grip, hs: .86 })
    + person(662, 164, .8, { hair: 'bun', c: 'brown', look: -.9, mouth: 'open', legs: '#59636f', shoe: '#3b3634', top: TOP.shirt('#fffaf2', 160), over: apron('#6fae8a', 150), arms: arm(-1, [-58, 112], [-78, 104], [-92, 78], '#fffaf2', 'point') }),
  'Nhân viên chỉ cách dùng máy tự tính tiền', floor('#e3e0d6'));
}
function greet() {
  const door = R(462, 66, 210, 322, 5, '#b4c3ce', 1) + R(474, 78, 90, 310, 3, '#dcecf3', '#8fa6b4') + R(570, 78, 90, 310, 3, '#dcecf3', '#8fa6b4') + L('M488 190L528 130M588 210L632 142', '#fff', 6, 'opacity=".8"') + R(554, 216, 7, 54, 3, '#7d8794') + R(573, 216, 7, 54, 3, '#7d8794') + R(482, 22, 170, 36, 6, '#4a5a78', 1) + T(567, 47, 20, '研究棟', '#fff');
  const tree = (x) => G(x, 388, P('M-8 0C-6 -40 -6 -70 -8 -100H8C6 -70 6 -40 8 0Z', '#b98355', 1) + P('M0 -196C26 -204 44 -184 42 -162C60 -154 60 -122 42 -114C36 -92 8 -88 0 -98C-10 -88 -38 -92 -42 -114C-60 -122 -58 -154 -42 -162C-44 -184 -24 -204 0 -196Z', '#a5cf9a', 1));
  return scene('#e3f1f8', sun(98, 74) + tree(58) + tree(414) + door + bubble(128, 40, 208, 46, 'おはようございます', 206, 20)
    + person(206, 176, .78, { ...learner, look: .9, eyes: 'happy', mouth: 'open', legs: JEAN, top: TOP.crew(BLUE, 160), behind: P('M-62 84C-72 70 -56 58 -40 62V176C-58 178 -70 168 -66 150Z', '#e0a15f', 1), arms: L('M-25 57C-27 80 -27 110 -24 140M25 57C27 80 27 110 24 140', '#c98848', 7) + arm(1, [64, 112], [84, 92], [84, 50], BLUE, 'wave') + arm(-1, [-62, 122], [-62, 150], [-40, 164], BLUE) })
    + person(510, 172, .79, { hair: 'bun', c: 'chest', look: -.9, eyes: 'happy', mouth: 'open', legs: '#4f5f80', shoe: '#3b3634', top: TOP.shirt('#f6cb8a', 160), over: L('M-20 8L0 62L20 8', '#5f8fd0', 3.400) + R(-12, 60, 24, 30, 3, '#fff', '#9dbccb'), arms: arm(-1, [-64, 112], [-84, 96], [-82, 54], '#f6cb8a', 'wave') + arm(1, [60, 122], [62, 150], [40, 166], '#f6cb8a') }),
  'Chào buổi sáng ở cửa tòa nhà', floor('#e4dfd2'));
}
function officePhone() {
  return scene('#eef0e6', R(40, 30, 156, 108, 5, '#fffefa', '#b4bec8', 4) + T(118, 58, 17, '今日の予定', '#4a5a78') + T(118, 86, 17, '3:00 来客', '#c8594a') + L('M62 104H174M62 120H146', '#a9b3bd', 3) + clock(284, 76)
    + person(214, 176, .96, { ...learner, look: .5, mouth: 'talk', top: TOP.shirt(BLUE, 130), arms: phoneArm(1, BLUE, 'desk') })
    + P('M64 318H406L424 344H44Z', '#c98f5c', 1) + P('M44 344H424V366H44ZM70 366H94V444H70ZM374 366H398V444H374Z', '#b0764a', 1) + G(352, 334, P('M-34 0L-26 -26H26L34 0Z', '#59636f', 1) + [-12, 0, 12].map((x) => [-19, -11, -4].map((y) => E(x, y, 2.800, 2.200, '#dfe6ec')).join('')).join('')) + paper(216, 332, 86, 26, 72, 0) + L('M186 326H244M186 334H226', '#8d98a3', 2.400) + mug(112, 336, '#8fc49a')
    + limb([[178, 258], [148, 300], [158, 326], [196, 322]], 31, 22, BLUE, { hand: HAND.grip, hs: .94 }) + L('M206 332L194 302', '#e0604f', 5)
    + person(566, 168, .8, { hair: 'part', c: 'black', look: -.9, mouth: 'smile', legs: '#5d6675', shoe: '#3b3634', top: TOP.suit('#7c8794', 166, '#5f8f7a'), rot: -3, arms: arm(-1, [-58, 124], [-46, 156], [-14, 152], '#7c8794') }) + G(624, 322, R(-34, -22, 68, 48, 6, '#8a5f43', 1) + L('M-14 -22C-14 -38 14 -38 14 -22', '#6b4530', 5) + R(-6, -2, 12, 9, 2, '#f6d266', 1)) + G(566, 168, arm(1, [62, 120], [66, 150], [64, 168], '#7c8794', 'grip', { ha: 10 }), .8) + plant(686, 392, .8),
  'Nghe điện thoại ở văn phòng, có khách đến', floor('#e6dccb'));
}
function chat() {
  const beer = (x, y, r = 0) => G(x, y, L('M15 -26C32 -26 32 2 14 0', '#d6e3ea', 7) + P('M-18 -36H18L15 12H-15Z', '#f6c453', 1) + P('M-20 -38C-22 -50 -10 -54 -4 -49C2 -56 14 -54 16 -48C24 -48 22 -36 18 -34H-18Z', '#fffefa', '#d8cdb8') + L('M-8 -22V2M4 -22V2', '#fbe3a0', 4), 1, r);
  const juice = (x, y, r) => G(x, y, P('M-15 -38H15L12 12H-12Z', '#f59a4c', 1) + L('M6 -38L14 -60', '#e0604f', 4) + R(-7, -28, 11, 10, 2, '#ffe1c2'), 1, r);
  const plate = (x, y, inner) => E(x, y, 46, 12, '#fffefa', '#c9b8a4') + inner;
  return scene('#fce8d3', G(360, 60, R(-170, -38, 340, 9, 4, '#a8784e', 1) + [-126, -42, 42, 126].map((x, i) => P(`M${x - 40} -30H${x + 40}C${x + 42} -8 ${x + 39} 14 ${x + 41} 34C${x + 14} 40 ${x - 14} 30 ${x - 41} 36C${x - 39} 14 ${x - 42} -8 ${x - 40} -30Z`, '#c8594a', 1) + T(x, 14, 30, 'いざかや'[i], '#fffaf0')).join(''))
    + person(150, 196, .94, { ...learner, look: .9, eyes: 'happy', mouth: 'open', top: TOP.crew(BLUE, 130) })
    + person(360, 184, .94, { hair: 'bun', c: 'chest', look: 0, eyes: 'happy', mouth: 'open', top: TOP.crew('#a99bd0', 130) })
    + person(570, 196, .94, { hair: 'low', c: 'black', look: -.9, eyes: 'happy', mouth: 'open', top: TOP.shirt('#a6d0b4', 130) })
    + P('M60 344H660L696 380H24Z', '#c98f5c', 1) + P('M24 380H696V444H24Z', '#b0764a', 1)
    + plate(232, 364, [210, 230, 252].map((x) => E(x, 354, 13, 10, '#d9924f', 1)).join('') + E(262, 360, 7, 5, '#8fc49a', 1)) + plate(486, 364, [0, 1, 2].map((i) => L(`M${456 + i * 20} 368L${476 + i * 20} 346`, '#d9a066', 3) + E(470 + i * 20, 352, 8, 6, '#a86238', 1)).join('')) + plate(360, 364, [342, 360, 378].map((x) => P(`M${x - 9} 360C${x - 10} 346 ${x + 10} 346 ${x + 9} 360Z`, '#9ccb7d', 1)).join(''))
    + juice(286, 300, 12) + beer(362, 300, 0) + beer(418, 304, -10)
    + limb([[186, 276], [214, 324], [246, 340], [272, 312]], 31, 22, BLUE, { hand: HAND.grip, hs: .94 }) + limb([[324, 264], [306, 306], [322, 330], [346, 312]], 30, 21, '#a99bd0', { hand: HAND.grip, hs: .92 }) + limb([[534, 276], [506, 324], [456, 342], [432, 316]], 31, 22, '#a6d0b4', { hand: HAND.grip, hs: .94 }),
  'Cạn ly cùng đồng nghiệp');
}
function bring() {
  const sheet = G(360, 180, R(-46, -58, 92, 116, 3, '#fffdf8', '#cbbfae') + T(0, -34, 16, 'もちもの', '#c8594a') + R(-32, -22, 18, 14, 4, '#f3b08b', 1) + R(-32, 0, 18, 14, 3, '#a9c8ea', 1) + E(-23, 30, 10, 7, '#f6cb6a', 1) + L('M-4 -14H32M-4 8H32M-4 30H24', '#a9b3bd', 3), 1, -4);
  const shelf = R(540, 60, 168, 10, 3, '#c98f5c', 1) + R(540, 138, 168, 10, 3, '#c98f5c', 1) + G(572, 60, R(-22, -30, 44, 30, 7, '#ef9aa5', 1) + L('M-22 -18H22', '#fff', 3) + R(-5, -22, 10, 8, 2, '#fff', '#c9717a')) + G(624, 60, P('M-14 -34H14L11 0H-11Z', '#f6d488', 1) + L('M14 -28C26 -28 26 -10 12 -10', '#d6b25c', 5)) + G(676, 60, P('M-22 -2C-22 -32 22 -32 22 -2Z', '#f7cf5c', 1) + P('M-28 0C-18 -10 18 -10 28 0Z', '#f0b944', 1)) + G(580, 138, R(-26, -34, 52, 34, 3, '#a9d6c4', 1) + L('M-26 -24H26M-26 -10H26', '#fff', 4) + L('M0 -34V-44', '#7ba58f', 3)) + G(652, 138, P('M-34 0V-30C-20 -36 20 -36 34 -30V0Z', '#a9c8ea', 1) + L('M-20 -34C-20 -48 20 -48 20 -34', '#6a9ccb', 4) + flower5(0, -16, '#fffdf6', 6));
  return scene('#fdf1e0', shelf + R(34, 34, 96, 74, 3, '#fffdf6', '#e0a15f') + E(62, 62, 12, 12, '#fbd66d', 1) + L('M46 94C62 78 88 78 116 94', '#8fc49a', 5)
    + person(198, 158, .83, { ...learner, look: .9, mouth: 'talk', brow: 3, legs: JEAN, top: TOP.crew(BLUE, 160) })
    + person(500, 160, .82, { hair: 'pony', c: 'chest', look: -.9, mouth: 'open', legs: '#7f93b8', shoe: '#fffdf6', top: TOP.crew('#f4b3b8', 166, '#fff6f2'), over: apron('#f6cb6a', 172) + flower5(0, 74, '#ef8f86', 7) })
    + sheet + limb([[230, 228], [256, 276], [288, 262], [316, 222]], 28, 20, BLUE, { hand: HAND.grip, hs: .86 }) + limb([[166, 228], [140, 266], [140, 290], [162, 300]], 28, 20, BLUE, { hand: HAND.grip, hs: .86 })
    + limb([[468, 230], [446, 264], [426, 246], [404, 212]], 27, 19, '#f4b3b8', { hand: HAND.grip, hs: .84 }) + limb([[532, 230], [556, 262], [552, 290], [530, 298]], 27, 19, '#f4b3b8', { hand: HAND.grip, hs: .84 })
    + person(348, 288, .45, { hair: 'kid', c: 'black', look: .2, eyes: 'happy', mouth: 'open', hat: P('M-52 -18C-62 -88 62 -88 52 -18C26 -34 -26 -34 -52 -18Z', '#f7cf5c', 1) + P('M-54 -15C-34 -37 34 -37 54 -15C38 -7 20 -15 0 -15C-20 -15 -38 -7 -54 -15Z', '#f0b944', 1), top: TOP.crew('#fffdf8', 120, '#e9eef4'), legs: '#7d9fd6', h: 120, arms: arm(-1, [-62, 112], [-54, 136], [-30, 140], '#fffdf8') + arm(1, [62, 112], [54, 136], [30, 140], '#fffdf8') }),
  'Cô giáo dặn đồ cần mang theo', floor('#eadccb'));
}
function club() {
  const ball = (x, y, r = 20) => E(x, y, r, r, '#fffefa', '#59636f') + P(`M${x} ${y - 8}L${x + 8} ${y - 2}L${x + 5} ${y + 7}H${x - 5}L${x - 8} ${y - 2}Z`, '#4b5563') + L(`M${x} ${y - 8}V${y - r}M${x + 8} ${y - 2}L${x + r - 2} ${y - 7}M${x + 5} ${y + 7}L${x + 12} ${y + 15}M${x - 5} ${y + 7}L${x - 12} ${y + 15}M${x - 8} ${y - 2}L${x - r + 2} ${y - 7}`, '#59636f', 2);
  const goal = L('M40 306V150H224V306', '#f4f7f9', 9) + L('M40 306V150H224V306', '#aab6c0', 2) + [70, 100, 130, 160, 190].map((x) => L(`M${x} 156V300`, '#c9d4dc', 2)).join('') + [180, 210, 240, 270].map((y) => L(`M46 ${y}H218`, '#c9d4dc', 2)).join('');
  const kid = (x, y, h, c, col, extra) => person(x, y, .5, { hair: h, c, look: .6, eyes: 'happy', mouth: 'open', top: TOP.crew(col, 116, '#fff'), legs: '#fffdf8', h: 116, shoe: '#e0604f', ...extra });
  return scene('#e0f0f7', sun(660, 66, 22) + E(330, 70, 40, 14, '#fff') + E(352, 58, 24, 16, '#fff') + P('M20 250C120 226 220 236 330 246S580 230 704 250V384H20Z', '#b5d9a4') + goal
    + person(470, 150, .84, { hair: 'low', c: 'black', look: -.9, mouth: 'open', hat: softCap('#e0604f'), legs: '#4a5a78', shoe: '#fffdf6', top: TOP.crew('#f6cb6a', 166), over: L('M-18 6L0 60L18 6', '#4a5a78', 3) + R(-9, 58, 18, 12, 5, '#8d98a3', 1), arms: arm(-1, [-60, 112], [-80, 104], [-96, 76], '#f6cb6a', 'point') + arm(1, [62, 120], [64, 150], [42, 164], '#f6cb6a') })
    + kid(150, 268, 'kid', 'black', '#e0604f', { arms: arm(-1, [-62, 106], [-78, 90], [-84, 62], '#e0604f', 'grip') + arm(1, [60, 106], [78, 110], [88, 92], '#e0604f', 'grip') }) + kid(290, 268, 'pony', 'brown', '#e0604f', { look: -.6, arms: arm(-1, [-60, 110], [-66, 130], [-48, 140], '#e0604f') + arm(1, [60, 110], [80, 92], [82, 54], '#e0604f', 'wave') }) + ball(222, 404)
    + person(620, 166, .8, { ...learner, look: -.9, eyes: 'happy', mouth: 'open', legs: JEAN, top: TOP.crew(BLUE, 160), arms: arm(-1, [-58, 116], [-70, 92], [-60, 62], BLUE, 'grip') + arm(1, [58, 116], [70, 92], [60, 62], BLUE, 'grip') }),
  'Con tập bóng với huấn luyện viên, bố cổ vũ', floor('#bfdea8'));
}
function bill() {
  const lantern = G(70, 96, L('M0 -96V-46', '#8a6a4d', 3) + R(-16, -48, 32, 9, 4, '#4a3b36', 1) + E(0, -2, 34, 40, '#e2604f', 1) + [-24, -10, 5, 20].map((y) => { const x = 33 * Math.sqrt(1 - ((y + 2) / 40) ** 2); return L(`M${-x} ${y}C${-x / 2} ${y + 4} ${x / 2} ${y + 4} ${x} ${y}`, '#c64a3b', 1.800); }).join('') + R(-16, 36, 32, 9, 4, '#4a3b36', 1));
  const bowls = G(0, 0, P('M30 332H246L262 360H20Z', '#c98f5c', 1) + P('M20 360H262V380H20ZM40 380H60V444H40ZM222 380H242V444H222Z', '#a86f44', 1) + P('M58 314H120C118 338 108 346 89 346C70 346 60 338 58 314Z', '#5f8fd0', 1) + E(89, 314, 31, 7, '#fff3dc', '#4a73ab') + L('M104 308L150 300M104 312L150 306', '#a86f44', 4) + E(190, 344, 32, 9, '#fffefa', '#c9b8a4') + E(184, 341, 6, 3, '#d9924f'));
  return scene('#fdecd2', lantern + G(0, 0, R(240, 14, 250, 11, 5, '#a8784e', 1) + ['お', '食', '事'].map((c, i) => P(`M${250 + i * 78} 22H${322 + i * 78}V72C${300 + i * 78} 78 ${274 + i * 78} 70 ${249 + i * 78} 74Z`, '#5a7fb4', 1) + T(286 + i * 78, 59, 31, c, '#fffaf0')).join(''))
    + person(566, 158, 1, { hair: 'kid', c: 'black', look: -.9, eyes: 'happy', mouth: 'open', hat: P('M-52 -10C-58 -48 -34 -70 0 -70C34 -70 58 -48 52 -10C30 -28 -30 -28 -52 -10Z', '#fffaf0', '#c9bfae') + P('M-53 -6C-30 -27 30 -27 53 -6L54 -22C32 -42 -32 -42 -54 -22Z', '#6d92c4', 1), top: torso(130, '#6d92c4') + P('M-17 -1L-3 44L17 -1L9 -3C4 5 -4 5 -9 -3Z', '#fffaf2', '#c5cbd6') + L('M-17 0L-3 46M17 0L-8 62', dark('#6d92c4'), 2.400) })
    + bowls + counter(380, '#9db8dc', '#b98355') + G(662, 304, R(-44, -52, 88, 46, 6, '#59636f', 1) + R(-36, -45, 72, 30, 4, '#eaf6f4', '#aebfc0') + T(0, -23, 20, '¥2,400', '#c8503f') + R(-50, -10, 100, 14, 4, '#7d8794', 1)) + G(470, 304, P('M-48 4L-42 -12H42L48 4Z', '#6b4530', 1) + P('M-30 -6H6L10 -14H-26Z', '#a9d0b0', 1) + E(24, -8, 7, 4, '#dfe3e6', '#a5adb5'))
    + person(304, 150, 1, { hair: 'bob', c: 'chest', look: .9, eyes: 'happy', mouth: 'open', top: TOP.crew('#ef9aa5', 180) }) + pants(304, 378, '#7f93b8')
    + G(430, 228, R(-19, -32, 38, 62, 3, '#fffefa', '#cbbfae') + R(-12, -38, 24, 12, 3, '#8d949c', 1) + T(0, -8, 13, '伝票', '#c8594a') + L('M-11 2H11M-11 12H11M-11 21H3', '#a9b3bd', 2.400), 1, 10)
    + limb([[342, 234], [360, 276], [384, 276], [410, 246]], 34, 23, '#ef9aa5', { hand: HAND.grip, ha: 8 }) + limb([[266, 234], [240, 276], [244, 308], [268, 318]], 34, 23, '#ef9aa5', { hand: HAND.grip })
    + limb([[528, 240], [508, 268], [486, 268], [462, 246]], 31, 22, '#6d92c4', { hand: HAND.flat, hs: .95 }) + limb([[604, 240], [622, 268], [616, 284], [596, 290]], 31, 22, '#6d92c4', { hand: HAND.grip, hs: .94 }),
  'Cầm phiếu ra quầy tính tiền ở nhà hàng');
}
function sos() {
  const amb = G(560, 300, E(0, 76, 150, 8, '#6b4a3a', 0, 'opacity=".16"') + P('M-140 -96H70C96 -96 112 -60 122 -22L140 -8V62H-140Z', '#fffefa', '#8d98a3') + R(-140, -6, 280, 16, 0, '#e0604f') + P('M70 -80H84C98 -72 106 -46 110 -26H70Z', '#d5ecf5', '#7f9dad') + R(-112, -76, 76, 46, 5, '#d5ecf5', '#7f9dad') + T(14, -42, 27, '救急', '#c8503f') + R(-40, -114, 70, 18, 7, '#e0604f', 1) + [-84, 84].map((x) => E(x, 62, 27, 27, '#4b4643', 1) + E(x, 62, 12, 12, '#c9d2da', 1)).join('') + E(132, 22, 7, 9, '#fbe08a', 1)) + L('M500 168L484 150M560 164V142M618 168L636 150', '#f0a63f', 6);
  const old = G(312, 268, P('M-50 128C-60 96 -40 82 -10 84L70 96C92 100 92 126 74 128Z', '#8a7f9c', 1) + P('M62 98C88 96 104 104 104 118C104 128 92 130 78 128Z', '#6b5146', 1) + G(-20, 40, G(0, 0, torso(74, '#a6c79a')), .92) + G(-20, 0, head({ hair: 'low', c: 'gray', look: .2, eyes: 'sleep', mouth: 'sad', worry: true }), .84) + limb([[-54, 76], [-76, 104], [-50, 118], [-22, 92]], 27, 19, '#a6c79a', { hand: HAND.grip, hs: .8 }));
  const mom = G(414, 240, P('M-44 156C-50 118 -30 104 0 104C36 104 56 122 54 156Z', '#7f93b8', 1) + G(0, 46, neck + TOP.crew('#ef9aa5', 92), .92) + G(0, 0, head({ hair: 'bob', c: 'chest', look: -.8, worry: true, mouth: 'talk' }), .86) + limb([[-34, 76], [-58, 104], [-92, 104], [-112, 86]], 28, 19, '#ef9aa5', { hand: HAND.flat, hs: .82 }));
  return scene('#fdeeea', amb
    + person(140, 158, .83, { ...learner, look: .6, worry: true, mouth: 'open', legs: JEAN, top: TOP.crew(BLUE, 160), arms: phoneArm(-1, BLUE) + arm(1, [58, 116], [70, 124], [78, 108], BLUE, 'flat') }) + bubble(150, 26, 190, 46, '救急です！', 176, 25) + G(66, 92, R(-34, -24, 68, 46, 10, '#e0604f', 1) + T(0, 9, 28, '119', '#fff'))
    + old + mom,
  'Gọi 119 xin xe cấp cứu', floor('#dcd8cf'));
}
function basic() {
  const sakura = G(360, 392, P('M-14 0C-10 -60 -10 -120 -12 -190H12C10 -120 10 -60 14 0Z', '#a8784e', 1) + P('M0 -320C40 -336 74 -310 74 -280C108 -272 118 -228 92 -206C94 -170 52 -150 26 -164C8 -144 -24 -146 -34 -162C-66 -150 -100 -172 -92 -206C-120 -228 -108 -272 -74 -280C-74 -312 -38 -336 0 -320Z', '#f9c9d3', 1) + [[-46, -270], [30, -284], [56, -224], [-60, -212], [-6, -232], [8, -184]].map(([x, y]) => flower5(x, y, '#f4a3b5', 7)).join(''));
  return scene('#e6f3e6', sakura + [[120, 330, 20], [250, 300, -30], [480, 318, 40], [620, 290, -12], [560, 366, 10], [330, 408, 30]].map(([x, y, r]) => G(x, y, P('M0 -8C7 -6 7 6 0 9C-7 6 -7 -6 0 -8Z', '#f9c9d3', 1, 1.400), 1, r)).join('')
    + bubble(58, 36, 158, 48, 'こんにちは', 150, 25) + bubble(500, 36, 168, 48, 'はじめまして', 600, 23)
    + person(176, 178, .78, { ...learner, look: .9, eyes: 'happy', mouth: 'open', rot: 7, legs: JEAN, top: TOP.crew(BLUE, 160), arms: arm(-1, [-54, 126], [-44, 156], [-10, 154], BLUE) + arm(1, [54, 126], [44, 158], [12, 160], BLUE) })
    + person(556, 178, .78, { hair: 'bob', c: 'black', look: -.9, eyes: 'happy', mouth: 'open', rot: -7, legs: '#c98f9a', shoe: '#8a5f43', top: TOP.crew('#f6e0b0', 166), over: P('M-15 2C-28 5 -40 10 -46 28L-45 166H-16L-12 40ZM15 2C28 5 40 10 46 28L45 166H16L12 40Z', '#e58f8a', 1), arms: arm(-1, [-54, 126], [-44, 158], [-12, 160], '#e58f8a') + arm(1, [54, 126], [44, 156], [10, 154], '#e58f8a') }),
  'Cúi chào làm quen', floor('#cfe6bd'));
}
function again() {
  const note = G(412, 232, R(-34, -42, 68, 84, 4, '#fffefa', '#cbbfae') + R(-34, -42, 68, 13, 3, '#f0b64e', 1) + T(0, 2, 25, '10じ', INK) + L('M-20 18H20M-20 28H8', '#a9b3bd', 2.600), 1, -7);
  const q = (x, y, s, r) => G(x, y, T(0, 0, 54, '？', '#e58a6a'), s, r);
  return scene('#f1ebf7', q(116, 90, 1, -14) + q(282, 78, .8, 12) + bubble(438, 30, 240, 50, '分かりますか。', 540, 25)
    + person(200, 164, 1, { ...learner, look: .8, mouth: 'talk', worry: true, top: TOP.crew(BLUE, 176) }) + pants(200, 388)
    + person(548, 184, 1, { hair: 'bun', c: 'brown', look: -.9, mouth: 'open', top: TOP.shirt('#a9d6c4', 180) }) + pants(548, 400, '#7f86a8')
    + note + G(300, 262, R(-27, -48, 54, 92, 8, '#4b5563', 1) + R(-21, -40, 42, 72, 3, '#fffefa') + T(0, -22, 13, '日本語', '#5f8fd0') + L('M-6 -14L0 -8L6 -14', '#8d98a3', 2.600) + T(0, 9, 15, 'Việt', '#c8594a'), 1, 8)
    + limb([[238, 248], [252, 300], [262, 316], [282, 306]], 34, 23, BLUE, { hand: HAND.grip, hs: .96 }) + limb([[162, 248], [124, 262], [124, 214], [150, 186]], 34, 23, BLUE, { hand: HAND.grip, hs: .92, ha: 10 })
    + limb([[510, 256], [490, 300], [462, 302], [436, 274]], 32, 22, '#a9d6c4', { hand: HAND.grip, hs: .95 }) + limb([[586, 256], [600, 312], [520, 322], [466, 268]], 32, 22, '#a9d6c4', { hand: HAND.grip, hs: .95 }) + L('M452 262L438 240', '#5f8fd0', 5),
  'Chưa hiểu, nhờ viết ra giấy và dùng app dịch');
}
export const REST = { pay, bag, self, greet, officePhone, chat, bring, club, bill, sos, basic, again };
