import { INK, SKIN, SKL, P, L, R, E, T, G, wash, limb, HAND, head, neck, torso, shade, frame, paint, dark, pale } from './kit.mjs';
import { person, arm, phoneArm, TOP, vest, apron, cap, softCap, hang, counter, plant, clock, paper, laptop, mug, books, floor, WASH, shoes, legs } from './people.mjs';
const BG = '#fffdf8', BLUE = '#86b2df', JEAN = '#60759c';
const scene = (bg, body, label, extra = '') => frame(BG, wash(WASH, bg) + extra + paint(body), label);
const learner = { hair: 'spiky', c: 'black' };                     // người học, xuất hiện xuyên suốt
const prof = { hair: 'part', c: 'gray', glasses: true };           // thầy hướng dẫn
const flower5 = (x, y, c, r = 7) => [0, 72, 144, 216, 288].map((a) => E(x + r * Math.cos(a * Math.PI / 180 - 1.57), y + r * Math.sin(a * Math.PI / 180 - 1.57), r * .72, r * .72, c, 1)).join('') + E(x, y, r * .6, r * .6, '#fff6cf', '#e3c476');
const PHONE = (x, y, map) => G(x, y, R(-17, -32, 34, 58, 6, '#4b5563', 1) + R(-12, -26, 24, 44, 3, map ? '#e4f2e0' : '#dff0f6') + (map ? L('M-7 12L0 0L-2 -10L8 -20', '#e0604f', 3) + E(8, -20, 3, 3, '#e0604f') : L('M-7 -16H7M-7 -7H7M-7 2H3', '#8fb4c6', 2.600)), 1, 6);
const sweat = (x, y) => P(`M${x} ${y}C${x - 9} ${y + 14} ${x - 7} ${y + 22} ${x} ${y + 22}C${x + 7} ${y + 22} ${x + 9} ${y + 14} ${x} ${y}Z`, '#a9d6ee', 1, 1.800);

function station() {
  const gate = (x, c) => G(x, 400, shade(0, 2, 40) + P('M-30 -128C-30 -140 -22 -146 0 -146C22 -146 30 -140 30 -128V0H-30Z', '#cdd6de', 1) + P('M-36 -146H36V-132C20 -126 -20 -126 -36 -132Z', '#e8edf1', 1) + E(0, -140, 17, 5, '#5f8fd0', 1) + R(-18, -112, 36, 32, 6, c, 1) + L('M0 -104V-88M-7 -95L0 -88L7 -95', '#fff', 4));
  const sign = L('M200 -4V20M500 -4V20', '#9aa3ad', 4) + R(160, 18, 400, 70, 8, '#4a5a78', 1) + E(206, 53, 23, 23, '#fff', '#7ba58f') + T(206, 63, 28, '3', '#3f7d6a') + T(330, 50, 27, '上野 方面', '#fff') + T(330, 76, 17, '10:15 発', '#f6d488') + L('M470 53H526M510 37L526 53L510 69', '#fff', 6);
  return scene('#e4eef6', sign + R(600, 96, 100, 130, 6, '#fffdf6', '#9aa3ad') + T(650, 120, 15, '路線図', '#4a5a78') + L('M614 146H686M640 146V204M640 176L680 196', '#e58a6a', 4) + L('M614 204C640 180 660 170 686 166', '#6fae8a', 4) + [[614, 146], [664, 146], [640, 176], [640, 204]].map(([x, y]) => E(x, y, 5, 5, '#fff', '#59636f')).join('')
    + gate(560, '#6fae8a') + gate(662, '#6fae8a')
    + person(206, 176, .76, { ...learner, look: .9, mouth: 'open', brow: 2, legs: JEAN, top: TOP.crew(BLUE, 160), behind: P('M-62 84C-72 70 -56 58 -40 62V176C-58 178 -70 168 -66 150Z', '#e0a15f', 1),
      arms: L('M-25 57C-27 80 -27 110 -24 140M25 57C27 80 27 110 24 140', '#c98848', 7) + arm(-1, [-64, 120], [-62, 150], [-46, 172], BLUE) + PHONE(72, 88) + arm(1, [52, 132], [66, 156], [72, 124], BLUE, 'grip') })
    + person(414, 166, .79, { hair: 'low', look: -.9, mouth: 'open', hat: cap('#4a5a78', '#c8594a', '#f6d266'), legs: '#4a5a78', shoe: '#3b3634', top: TOP.suit('#566891', 166, '#3f4d6b'),
      arms: [70, 96, 122].map((y) => E(-9, y + 62, 3.400, 3.400, '#f6d266', 1)).join('') + arm(1, [62, 118], [84, 110], [104, 84], '#566891', 'point') + arm(-1, [-62, 124], [-60, 150], [-44, 168], '#566891') }),
  'Hỏi nhân viên nhà ga xem tàu ở đường số mấy', floor('#dfe3e6'));
}
function hospital() {
  const reader = G(676, 306, P('M-30 -6L-24 -62C-22 -70 22 -70 24 -62L30 -6C16 2 -16 2 -30 -6Z', '#eef2f5', 1) + R(-18, -58, 36, 28, 4, '#9fd0dd', 1) + E(0, -46, 5, 6, '#fff') + L('M-8 -35C-5 -40 5 -40 8 -35', '#fff', 3) + R(-20, -22, 40, 8, 3, '#59636f'));
  const poster = R(38, 54, 92, 122, 4, '#fffdf6', '#d9c6a8') + P('M84 104C74 84 50 92 56 112C60 126 74 134 84 144C94 134 108 126 112 112C118 92 94 84 84 104Z', '#ef8f86', 1) + L('M52 158H116', '#a9b3bd', 3);
  return scene('#fbe6e4', poster + clock(300, 84) + plant(72, 400, 1.100) + hang(420, 170, '受付', '#e08a8a', 30)
    + person(520, 158, 1, { hair: 'bob', c: 'black', look: -.9, mouth: 'open', top: TOP.shirt('#f7bcc0', 130, '#fff'), over: R(12, 54, 26, 15, 2, '#fff', '#b9a8a8') })
    + counter(330, '#f2b6b4') + reader + paper(592, 300, -8, 70, 46, 3)
    + person(200, 152, 1, { ...learner, look: .9, worry: true, mask: true, top: TOP.crew(BLUE, 176), over: P('M-38 150L-36 260H36L38 150Z', 'none') })
    + P('M158 380L160 444H240L242 380Z', JEAN, 1)
    + G(332, 222, R(-28, -18, 56, 36, 5, '#f3cfd6', 1) + E(-13, -2, 8, 9, '#fff', '#c9a0a8') + L('M2 -7H20M2 2H20M-20 12H20', '#b5707c', 2.600), 1, -8)
    + limb([[240, 236], [260, 282], [280, 272], [302, 238]], 34, 23, BLUE, { hand: HAND.grip, ha: 10 }) + limb([[162, 236], [122, 250], [116, 200], [146, 176]], 34, 23, BLUE, { hand: HAND.flat, hs: .9, ha: -6 })
    + limb([[480, 240], [462, 278], [440, 280], [398, 246]], 30, 22, '#f7bcc0', { hand: HAND.flat, ha: -6 }) + limb([[560, 240], [584, 268], [590, 284], [610, 288]], 30, 22, '#f7bcc0', { hand: HAND.grip }),
  'Người bệnh đeo khẩu trang đưa thẻ ở quầy tiếp nhận');
}
const shelfBooks = (x, y, w) => R(x, y, w, 9, 3, '#c98f5c', 1);
function lab() {
  const C = ['#7fb0de', '#ef9aa5', '#f6d488', '#8fc49a', '#e58f6b', '#a99bd0'];
  const row = (x, y, n, k) => books(x, y, Array.from({ length: n }, (_, i) => [15 + (i * 7 + k) % 9, 50 + (i * 13 + k * 5) % 20, C[(i * 2 + k) % 6]]));
  const flask = G(118, 104, P('M-7 -44H7V-24L22 -2C24 4 20 6 16 6H-16C-20 6 -24 4 -22 -2L-7 -24Z', '#eef8fb', '#9dbccb') + P('M-15 -12H15L21 -2C22 3 19 5 16 5H-16C-19 5 -22 3 -21 -2Z', '#8fcfc4'));
  return scene('#eef0e2', P('M28 24H316V340H28Z', '#e3bd8f', 1) + P('M40 36H304V112H40ZM40 126H304V206H40ZM40 220H304V328H40Z', '#c99f6e') + row(44, 112, 3, 1) + flask + row(160, 112, 7, 2) + row(44, 206, 7, 4) + row(200, 206, 5, 1) + row(44, 328, 12, 3)
    + R(430, 36, 250, 130, 6, '#fffefa', '#b4bec8', 4) + L('M456 140V62M456 140H580', '#8d98a3', 3) + L('M462 132C490 128 500 84 530 86S566 74 578 66', '#5f8fd0', 4) + L('M604 70H656M604 90H640M604 110H650', '#e58a6a', 3)
    + person(528, 190, .96, { ...prof, look: -.9, mouth: 'smile', top: TOP.shirt('#fff6e6', 112, '#fffdf8'), over: vest('#a67a58', 116) })
    + P('M360 318H708V344H344Z', '#c98f5c', 1) + P('M344 344H708V366H344Z', '#b0764a', 1) + P('M368 366H392V444H368ZM664 366H688V444H664Z', '#a86f44', 1) + laptop(650, 334, .95) + mug(588, 334, '#e58f6b')
    + person(226, 148, 1, { ...learner, look: .9, mouth: 'open', top: TOP.crew(BLUE, 176), behind: '' }) + P('M184 376L186 444H266L268 376Z', JEAN, 1)
    + paper(372, 252, -10, 70, 90, 6)
    + limb([[190, 234], [214, 300], [280, 314], [336, 280]], 34, 23, BLUE, { hand: HAND.grip, ha: -6 }) + limb([[266, 234], [278, 268], [306, 262], [338, 236]], 34, 23, BLUE, { hand: HAND.grip, ha: 4 })
    + limb([[492, 272], [470, 306], [446, 306], [412, 276]], 31, 22, '#fff6e6', { hand: HAND.flat, hs: .96, ha: -6 }) + limb([[566, 272], [590, 300], [580, 318], [548, 322]], 31, 22, '#fff6e6', { hand: HAND.grip, hs: .96 }),
  'Nhờ thầy xem giúp bản thảo trong phòng nghiên cứu');
}
function find() {
  const milk = (x, y) => G(x, y, P('M-15 -38L-9 -52H9L15 -38V0H-15Z', '#fffefa', '#a9b8c6') + R(-15, -28, 30, 18, 0, '#7fb0de') + L('M-9 -52H9', '#a9b8c6', 4));
  const egg = (x, y) => G(x, y, R(-28, -22, 56, 22, 5, '#f6e2c4', 1) + [-17, 0, 17].map((q) => E(q, -20, 8, 9, '#fff3e2', '#d9b894')).join(''));
  const yog = (x, y, c) => G(x, y, P('M-13 -24H13L10 0H-10Z', '#fffefa', '#b9c0c6') + R(-15, -29, 30, 7, 3, c, 1));
  const fridge = R(410, 40, 288, 344, 8, '#dfe8ee', 1) + R(422, 52, 264, 34, 5, '#5f8fd0', 1) + T(554, 77, 22, '牛乳・たまご', '#fff') + R(422, 94, 264, 278, 4, '#f4f9fb', '#b4c3ce') + [176, 262, 348].map((y) => R(422, y, 264, 10, 2, '#b4c3ce', 1)).join('')
    + R(446, 118, 168, 48, 6, '#fff3dc', '#e0a15f') + T(530, 151, 25, '売り切れ', '#c8594a') + [450, 500, 550, 600, 650].map((x) => R(x - 12, 178, 26, 8, 1, '#fffefa', '#b4c3ce')).join('') + [462, 530, 598, 658].map((x, i) => (i < 3 ? egg(x, 262) : yog(x, 262, '#ef9aa5'))).join('') + ['#ef9aa5', '#8fc49a', '#f6d488', '#a99bd0', '#ef9aa5', '#8fc49a', '#f6d488'].map((c, i) => yog(446 + i * 36, 348, c)).join('');
  return scene('#e4f1e4', fridge
    + person(318, 166, .8, { hair: 'pony', c: 'brown', look: -.6, mouth: 'open', legs: '#6b7793', shoe: '#fffdf6', top: TOP.shirt('#fffaf2', 160), over: apron('#6fae8a', 150) + R(6, 56, 24, 13, 2, '#fff', '#a9b8ae'), arms: arm(1, [66, 116], [88, 100], [112, 66], '#fffaf2', 'point') + arm(-1, [-64, 118], [-62, 146], [-34, 156], '#fffaf2') })
    + person(138, 158, .82, { ...learner, look: .9, mouth: 'talk', brow: 3, legs: JEAN, top: TOP.crew(BLUE, 160), arms: arm(1, [60, 120], [76, 126], [86, 96], BLUE, 'flat', { ha: 10 }) })
    + G(92, 350, L('M-42 -36C-40 -86 40 -86 42 -36', '#c9685a', 6) + E(-14, -44, 13, 13, '#f3a95f', 1) + E(14, -46, 14, 13, '#8fc49a', 1) + P('M-48 -40H48L40 8H-40Z', '#ea7f6b', 1) + R(-52, -46, 104, 12, 6, '#f0917c', 1) + [-24, -8, 8, 24].map((x) => L(`M${x} -24V-8`, dark('#ea7f6b', .22), 5)).join(''))
    + G(138, 158, arm(-1, [-66, 118], [-70, 146], [-58, 160], BLUE, 'grip', { ha: 30 }), .82),
  'Hỏi nhân viên siêu thị chỗ để sữa', floor('#e9e4d6'));
}
function meeting() {
  const screen = R(30, 30, 300, 210, 6, '#fffefa', '#9aa3ad', 5) + T(180, 66, 21, '進み具合', '#4a5a78') + L('M62 210V90M62 210H300', '#8d98a3', 3.400) + [[86, 40, '#a9c8ea'], [126, 62, '#a9c8ea'], [166, 84, '#a9c8ea'], [206, 74, '#f3b08b'], [246, 96, '#a9c8ea']].map(([x, h, c]) => R(x, 208 - h, 26, h, 2, c, 1)).join('') + L('M99 158L139 138L179 116L219 124L259 98', '#e0604f', 4) + [[99, 158], [139, 138], [179, 116], [219, 124], [259, 98]].map(([x, y]) => E(x, y, 5, 5, '#e0604f', 1)).join('');
  return scene('#eceaf5', screen + clock(420, 74)
    + person(352, 172, .78, { ...learner, look: .8, mouth: 'open', worry: true, legs: '#4f5f80', top: TOP.shirt(BLUE, 160), arms: L('M-62 78L-108 36', '#a8784e', 5) + arm(-1, [-56, 122], [-76, 122], [-76, 92], BLUE, 'grip', { ha: 10 }) + R(38, 118, 34, 44, 3, '#fffdf8', '#cbbfae') + arm(1, [62, 120], [66, 152], [46, 154], BLUE) })
    + person(520, 180, .86, { ...prof, look: -.9, mouth: 'talk', top: TOP.shirt('#fff6e6', 140), over: vest('#a67a58', 150) })
    + person(646, 190, .82, { hair: 'bun', c: 'chest', look: -.9, mouth: 'smile', top: TOP.crew('#a99bd0', 150) })
    + P('M436 330H724V354H416Z', '#c98f5c', 1) + P('M416 354H724V376H416Z', '#b0764a', 1) + P('M444 376H468V444H444Z', '#a86f44', 1)
    + limb([[488, 254], [470, 290], [470, 318], [500, 326]], 27, 19, '#fff6e6', { hand: HAND.grip, hs: .84 }) + limb([[552, 254], [572, 290], [566, 318], [536, 328]], 27, 19, '#fff6e6', { hand: HAND.grip, hs: .84 })
    + laptop(640, 344, .9) + mug(464, 350, '#8fc49a') + paper(574, 346, 84, 24, 54, 0),
  'Báo cáo tiến độ trong buổi họp', floor('#e6dccb'));
}
/* gọi điện: hai nơi, hai mảng màu, đường lượn ở giữa */
const duo = (a, b, body, label) => frame(BG, wash('M30 34C140 12 260 14 352 30C338 120 366 260 346 396C240 418 120 412 28 394C12 290 12 130 30 34Z', a) + wash('M378 30C480 14 600 14 692 36C710 140 708 290 690 388C590 414 470 416 372 396C392 270 364 130 378 30Z', b) + paint(body), label);
const waves = (x, y, f = 1) => L(`M${x} ${y}c${8 * f} 6 ${8 * f} 20 0 26M${x + 13 * f} ${y - 8}c${13 * f} 12 ${13 * f} 30 0 42`, '#e58a6a', 4);
const futon = (x, y, face, c, c2, s = 1) => G(x, y, P('M-96 -6C-98 -22 -80 -28 -60 -26H84C98 -26 104 -14 102 4V30H-96Z', '#fffdf8', '#cfc4b8') + P('M-92 -24C-96 -44 -76 -50 -58 -48C-36 -50 -14 -46 -16 -26C-18 -10 -84 -8 -92 -24Z', '#f5f8fb', '#b9c6d0') + G(-52, -44, face, .62, -8) + P('M-34 -30C-10 -50 60 -50 100 -34C112 -10 110 16 104 34H-44C-50 10 -46 -14 -34 -30Z', c, 1) + P('M-36 -28C-10 -48 60 -48 100 -33L103 -16C62 -30 -12 -30 -42 -10Z', c2, 1) + [[0, 6], [40, 0], [76, 10], [20, 24], [60, 24]].map(([q, w]) => E(q, w, 5, 5, pale(c, .55))).join(''), s);
const thermo = (x, y, r, t) => G(x, y, R(-34, -10, 62, 20, 9, '#fffefa', '#9dbccb') + R(-26, -6, 30, 12, 3, '#dff0e6', '#9dbccb', 1.500) + T(-11, 4, 11, t, '#c8594a') + P('M28 -5L46 -2V2L28 5Z', '#b4bec8', 1), 1, r);
function phoneOff() {
  const win = R(44, 52, 92, 96, 5, '#cfe8f3', '#d9a873', 6) + L('M90 54V146M46 100H134', '#d9a873', 5);
  return duo('#fdebd3', '#e2ecf6', win
    + person(206, 138, .9, { ...learner, look: -.3, worry: true, mouth: 'talk', top: TOP.crew(BLUE, 176), arms: arm(-1, [-62, 122], [-62, 150], [-40, 168], BLUE) + phoneArm(1, BLUE) }) + P('M166 340L168 404H246L248 340Z', JEAN, 1)
    + futon(146, 378, head({ hair: 'kid', look: .3, eyes: 'sleep', mouth: 'sad' }), '#8fc49a', '#fffdf8', 1.040) + thermo(276, 392, -14, '38.5')
    + waves(330, 84) + waves(396, 84, -1)
    + person(566, 150, .96, { hair: 'part', c: 'black', look: -.8, mouth: 'talk', worry: true, top: TOP.suit('#7c8794', 150, '#5f8fd0'), arms: phoneArm(-1, '#7c8794', 'desk') })
    + P('M424 318H704V344H404Z', '#c98f5c', 1) + P('M404 344H704V366H404ZM430 366H454V408H430ZM656 366H680V408H656Z', '#b0764a', 1) + G(446, 330, P('M-32 0L-24 -28H24L32 0Z', '#59636f', 1) + [-10, 0, 10].map((x) => [-20, -12, -5].map((y) => E(x, y, 2.600, 2.200, '#dfe6ec')).join('')).join('')) + laptop(648, 334, .9)
    + limb([[602, 232], [624, 276], [610, 306], [574, 322]], 31, 22, '#7c8794', { hand: HAND.grip, hs: .94 }),
  'Gọi điện xin nghỉ làm vì con ốm');
}
function kdSick() {
  const draw1 = R(40, 46, 78, 62, 3, '#fffdf6', '#e0a15f') + E(64, 72, 11, 11, '#fbd66d', 1) + L('M52 96C66 82 84 82 106 96', '#8fc49a', 5), draw2 = G(300, 70, flower5(0, 0, '#ef9aa5', 11) + L('M0 18V40', '#6fa06a', 4));
  return duo('#fdeadf', '#e6efe2', draw1 + draw2
    + person(206, 142, .9, { hair: 'pony', c: 'chest', look: -.2, worry: true, mouth: 'talk', top: TOP.crew('#f4b3b8', 180, '#fff6f2'), over: apron('#f6cb6a', 186) + flower5(0, 74, '#ef8f86', 8), arms: arm(-1, [-62, 122], [-62, 150], [-38, 166], '#f4b3b8') + phoneArm(1, '#f4b3b8') }) 
    + futon(142, 378, head({ hair: 'kid', look: .3, eyes: 'sleep', mouth: 'sad' }), '#a9c8ea', '#fffdf8', 1.040) + thermo(276, 392, -14, '38.5')
    + waves(330, 84) + waves(396, 84, -1)
    + books(620, 120, [[18, 52, '#7fb0de'], [15, 60, '#f3b08b'], [20, 48, '#8fc49a'], [16, 56, '#a99bd0']]) + R(606, 120, 92, 9, 3, '#c98f5c', 1)
    + person(540, 156, .96, { ...learner, look: -.8, eyes: 'wide', mouth: 'talk', worry: true, top: TOP.crew(BLUE, 150), arms: phoneArm(-1, BLUE) }) + sweat(604, 120) + sweat(620, 148)
    + P('M424 318H704V344H404Z', '#c98f5c', 1) + P('M404 344H704V366H404ZM430 366H454V408H430ZM656 366H680V408H656Z', '#b0764a', 1) + laptop(640, 334, .95) + mug(448, 336, '#e58f6b')
    + limb([[576, 240], [600, 282], [590, 308], [556, 324]], 31, 22, BLUE, { hand: HAND.grip, hs: .94 }),
  'Kodomoen gọi điện báo con bị sốt');
}
function esSchool() {
  const bag = G(70, 130, L('M0 -56V-40', '#b9a58c', 4) + P('M-34 -24C-34 -44 34 -44 34 -24V34H-34Z', '#d9594f', 1) + P('M-37 -26C-37 -48 37 -48 37 -26V6C20 14 -20 14 -37 6Z', '#e36b60', 1) + R(-7, 2, 14, 16, 3, '#f6d488', 1));
  const girl = person(104, 268, .7, { hair: 'bob', c: 'black', look: .4, worry: true, mask: true, top: TOP.crew('#f6cb8a', 120, '#fff6e6') });
  return duo('#e9effa', '#f3ecd9', bag
    + person(234, 138, .9, { ...learner, look: -.1, mouth: 'talk', worry: true, top: TOP.crew(BLUE, 176), arms: phoneArm(1, BLUE) }) + P('M194 340L196 446H274L276 340Z', JEAN, 1)
    + girl + P('M30 404C24 340 50 322 104 324C160 322 184 342 180 404Z', '#a99bd0', 1) + L('M50 352C80 340 128 340 160 352M44 378C80 366 130 366 168 378', dark('#a99bd0', .14), 2.400) + G(234, 138, arm(-1, [-66, 124], [-74, 150], [-92, 166], BLUE, 'flat', { ha: -20 }), .9)
    + waves(338, 84) + waves(402, 84, -1)
    + R(500, 40, 196, 110, 5, '#5f8f7a', '#a8784e', 6) + T(632, 90, 25, '三年二組', '#fdfcf0') + L('M584 112H680', '#f6e2a8', 3)
    + person(540, 156, .96, { hair: 'low', c: 'chest', look: -.8, mouth: 'smile', top: TOP.shirt('#a6d0b4', 150), arms: phoneArm(-1, '#a6d0b4', 'desk') })
    + P('M424 318H704V344H404Z', '#c98f5c', 1) + P('M404 344H704V366H404ZM430 366H454V408H430ZM656 366H680V408H656Z', '#b0764a', 1) + books(620, 332, [[18, 46, '#ef9aa5'], [16, 52, '#7fb0de'], [18, 44, '#f6d488']]) + paper(466, 332, 82, 26, 60, 0)
    + limb([[576, 240], [600, 282], [590, 308], [546, 322]], 31, 22, '#a6d0b4', { hand: HAND.grip, hs: .94 }) + L('M544 330L530 306', '#e0604f', 5),
  'Bố gọi điện báo trường tiểu học cho con nghỉ');
}
function newYear() {
  const bamboo = (x, h) => P(`M${x - 11} 0V${-h + 20}L${x + 11} ${-h}V0Z`, '#9ccb7d', 1) + E(x, -h + 11, 11, 7, '#eaf3c9', '#7ba55f', `transform="rotate(-42 ${x} ${-h + 11})"`) + L(`M${x - 11} ${-h * .42}H${x + 11}`, '#7ba55f', 2.400);
  const pine = (x, y, r) => G(x, y, [-50, -25, 0, 25, 50].map((a) => G(0, 0, L('M0 0V-44M0 -14L-8 -24M0 -14L8 -24M0 -28L-7 -38M0 -28L7 -38', '#5f9a63', 3.600), 1, a)).join(''), 1, r);
  const kado = (x) => G(x, 388, shade(0, 2, 50) + bamboo(-22, 128) + bamboo(22, 146) + bamboo(0, 176) + pine(-26, -56, -18) + pine(26, -56, 18) + E(-16, -62, 6, 6, '#e0604f', 1) + E(14, -70, 6, 6, '#e0604f', 1) + P('M-38 -56C-20 -48 20 -48 38 -56L34 0C18 6 -18 6 -34 0Z', '#e6c98f', 1) + [-44, -26, -10].map((y) => L(`M-37 ${y}C-18 ${y + 7} 18 ${y + 7} 37 ${y}`, '#b08a4f', 4)).join(''));
  const door = R(262, 52, 196, 332, 4, '#c98f5c', 1) + R(274, 64, 84, 320, 3, '#fdf6e6', '#a8784e') + R(362, 64, 84, 320, 3, '#fdf6e6', '#a8784e') + L('M316 64V384M404 64V384M274 144H358M362 144H446M274 224H358M362 224H446M274 304H358M362 304H446', '#c9a77c', 2.600)
    + L('M300 92C330 112 390 112 420 92', '#d9b66f', 14) + L('M300 92C330 112 390 112 420 92', '#b08a4f', 3, 'stroke-dasharray="5 9"') + [330, 360, 390].map((x) => P(`M${x - 7} 106L${x + 7} 106L${x + 2} 122L${x + 10} 122L${x + 4} 144L${x - 8} 144L${x - 3} 126L${x - 10} 126Z`, '#fffefa', '#d6cdbf', 1.600)).join('') + E(360, 98, 13, 12, '#f3a13f', 1) + L('M360 86C364 78 372 78 376 80', '#5f9a63', 5);
  return scene('#fdeae0', R(206, 34, 308, 16, 4, '#a86f44', 1) + door + kado(226) + kado(494)
    + person(122, 166, .8, { ...learner, look: .9, eyes: 'happy', mouth: 'open', rot: 7, legs: '#4f5f80', top: TOP.crew(BLUE, 168), over: P('M-30 4C-14 22 14 22 30 4L36 18C16 36 -16 36 -36 18ZM10 22L30 20L34 74H16Z', '#e0604f', 1), arms: arm(-1, [-54, 126], [-44, 158], [-10, 156], BLUE, 'grip') + arm(1, [54, 126], [44, 160], [12, 162], BLUE, 'grip') })
    + person(600, 160, .82, { ...prof, look: -.9, eyes: 'happy', mouth: 'open', rot: -4, legs: '#6f665f', top: TOP.suit('#a67a58', 176, '#5f8f7a'), arms: arm(-1, [-54, 126], [-44, 158], [-10, 156], '#a67a58', 'grip') + arm(1, [54, 126], [44, 160], [12, 162], '#a67a58', 'grip') })
    + [[60, 70, '#ef9aa5'], [650, 66, '#ef9aa5'], [40, 128, '#f6d488'], [678, 108, '#f6d488'], [184, 64, '#f6d488'], [548, 72, '#ef9aa5']].map(([x, y, c]) => flower5(x, y, c, 9)).join(''),
  'Chúc mừng năm mới thầy', floor());
}
function konbini() {
  const stripe = (c) => [-34, -12, 12, 34].map((x) => L(`M${x} 30C${x * 1.040} 70 ${x * 1.040} 100 ${x} 126`, c, 7, 'opacity=".9"')).join('');
  const micro = R(584, 212, 128, 12, 3, '#c98f5c', 1) + R(592, 132, 114, 80, 7, '#e9edf0', 1) + R(602, 142, 70, 58, 5, '#6b7480', 1) + R(610, 150, 54, 42, 4, '#f6d9a0') + P('M618 184L622 172H652L656 184Z', '#4b3f3b', 1) + E(689, 156, 7, 7, '#e0604f', 1) + L('M682 176H696M682 188H696', '#8d98a3', 3);
  const hot = G(646, 306, R(-58, -74, 116, 74, 5, '#eef6f8', '#9aa3ad') + R(-58, -78, 116, 14, 4, '#e0604f', 1) + [-34, 0, 34].map((x) => P(`M${x - 14} -12C${x - 18} -30 ${x - 4} -38 ${x + 4} -34C${x + 18} -32 ${x + 18} -14 ${x + 10} -10Z`, '#d9924f', 1)).join('') + R(-58, -10, 116, 10, 3, '#9aa3ad', 1));
  const bento = G(440, 262, R(-50, -24, 100, 32, 6, '#4b3f3b', 1) + P('M-44 -20H-4V2H-44Z', '#fffefa', '#cfc4b8') + E(-24, -10, 5, 5, '#d9594f', 1) + P('M2 -20H44V-10H2Z', '#f3a95f', 1) + P('M2 -6H22V3H2Z', '#8fc49a', 1) + P('M26 -6H44V3H26Z', '#f6d266', 1));
  return scene('#e2f0f2', R(30, 60, 128, 9, 3, '#d9a873', 1) + [[40, '#ef9aa5'], [64, '#f6d488'], [88, '#8fc49a'], [112, '#7fb0de'], [134, '#f3b08b']].map(([x, c]) => R(x - 8, 24, 18, 36, 6, c, 1)).join('') + hang(300, 170, 'いらっしゃいませ', '#4f9e94', 18, 40) + micro
    + person(500, 154, 1, { hair: 'pony', c: 'black', look: -.9, mouth: 'open', top: TOP.shirt('#fdf6e6', 130), over: stripe('#f3b04f') + R(8, 58, 26, 14, 2, '#fff', '#b9a8a8') })
    + counter(318, '#f3c06f') + hot + G(560, 308, P('M-15 -42H15L11 0H-11Z', '#fffefa', '#c9b8a4') + R(-18, -50, 36, 10, 4, '#a67a58', 1) + R(-13, -30, 26, 15, 2, '#c98f5c'))
    + person(190, 152, 1, { hair: 'bob', c: 'chest', look: .9, mouth: 'smile', top: TOP.crew('#f0b64e', 180) }) + P('M146 380L148 444H232L234 380Z', '#7f93b8', 1)
    + limb([[230, 236], [250, 282], [280, 284], [300, 254]], 34, 23, '#f0b64e', { hand: HAND.flat, ha: 24 }) + limb([[152, 236], [128, 282], [132, 314], [156, 330]], 34, 23, '#f0b64e', { hand: HAND.grip })
    + limb([[462, 236], [434, 262], [396, 286], [384, 274]], 30, 22, '#fdf6e6', {}) + limb([[538, 236], [556, 278], [532, 300], [500, 282]], 30, 22, '#fdf6e6', {}) + bento + G(386, 268, HAND.grip, .92, -34) + G(498, 274, HAND.grip, .92, 200)
    + L('M404 226c-8 -9 8 -15 0 -25M426 226c-8 -9 8 -15 0 -25', '#e9a48a', 4),
  'Nhân viên cửa hàng tiện lợi hỏi có hâm nóng hộp cơm không');
}
function clothes() {
  const dress = (c) => P('M-22 -44C-14 -34 14 -34 22 -44L34 -22L22 -14L42 62C14 72 -14 72 -42 62L-22 -14L-34 -22Z', c, 1) + L('M-22 -14C-8 -8 8 -8 22 -14', dark(c, .2), 2.400) + flower5(0, 20, '#fffdf6', 6);
  const top = (c) => P('M-16 -30C-8 -22 8 -22 16 -30L44 -16L36 8L24 2V48H-24V2L-36 8L-44 -16Z', c, 1);
  const hanger = L('M0 -46C0 -58 12 -56 8 -48M0 -46L-20 -32H20Z', '#8d98a3', 3);
  const rack = L('M40 96H228M52 96V392M216 96V392M34 392H72M198 392H236', '#9aa3ad', 6) + [[76, '#ef9aa5'], [108, '#f6d488'], [140, '#8fc49a'], [172, '#a99bd0']].map(([x, c]) => G(x, 146, hanger + top(c), .9)).join('');
  const room = R(590, 62, 120, 322, 5, '#fff3d6', 1) + R(584, 52, 130, 40, 6, '#a99bd0', 1) + T(649, 80, 22, '試着室', '#fff') + P('M598 96H702C696 200 706 300 700 380H604C596 300 606 200 598 96Z', '#c6bbe2', 1) + L('M622 98C618 200 628 290 620 378M650 98C654 200 644 290 652 378M678 98C676 200 684 290 676 378', dark('#c6bbe2', .14), 2.600);
  return scene('#f5e8f0', rack + room
    + person(300, 162, .8, { hair: 'bob', c: 'chest', look: .7, eyes: 'happy', mouth: 'open', legs: '#7f93b8', shoe: '#d98a66', top: TOP.crew('#f0b64e', 160) })
    + G(300, 268, L('M0 -50C0 -62 12 -60 8 -52M0 -50L-22 -36H22Z', '#8d98a3', 3) + dress('#7fb0de'), 1.080) + G(300, 162, arm(-1, [-70, 110], [-68, 150], [-40, 150], '#f0b64e', 'grip') + arm(1, [68, 124], [70, 168], [42, 168], '#f0b64e', 'grip'), .8)
    + person(478, 158, .81, { hair: 'bun', c: 'brown', look: -.9, mouth: 'open', legs: '#4f5f80', shoe: '#3b3634', top: TOP.shirt('#fffaf2', 164), over: L('M-20 8L0 66L20 8', '#5f8fd0', 3) + R(-11, 64, 22, 28, 3, '#fff', '#9dbccb') })
    + G(412, 196, L('M0 -50C0 -62 12 -60 8 -52M0 -50L-22 -36H22Z', '#8d98a3', 3) + dress('#ef9aa5'), .74)
    + G(478, 158, arm(-1, [-62, 112], [-78, 100], [-82, 50], '#fffaf2', 'grip', { ha: 0 }) + arm(1, [66, 112], [90, 116], [106, 96], '#fffaf2', 'flat'), .81),
  'Chọn váy ở cửa hàng quần áo', floor('#eadccb'));
}
function drug() {
  const C = ['#a9c8ea', '#f6d488', '#a6d0b4', '#f3b6a0', '#c6bbe2', '#f7bcc0'];
  const shelf = [[92, 0], [166, 2], [240, 4]].map(([y, k]) => R(396, y, 300, 9, 3, '#d9a873', 1) + Array.from({ length: 9 }, (_, i) => { const w = 22 + (i * 5 + k) % 10, h = 30 + (i * 11 + k * 3) % 22; return R(404 + i * 32, y - h, w, h, 2, C[(i + k) % 6], 1, 1.600) + L(`M${409 + i * 32} ${y - h * .5}H${399 + i * 32 + w}`, '#fff', 4); }).join('')).join('');
  const bagW = G(366, 232, P('M-32 -44H32V40H-32Z', '#fffefa', '#b9c6ce') + P('M-32 -44H32V-30H-32Z', '#8fc49a', 1) + T(0, 2, 24, 'お薬', '#3f7d6a') + L('M-20 16H20M-20 27H10', '#a9b3bd', 2.600), 1, -5);
  return scene('#e6f2e8', shelf + R(24, 20, 150, 66, 8, '#fffdf6', '#8fc49a', 4) + P('M40 45H52V33H66V45H78V60H66V72H52V60H40Z', '#6fae8a', 1) + T(124, 64, 30, '薬局', '#3f7d6a')
    + person(530, 156, 1, { hair: 'low', c: 'black', look: -.9, mouth: 'smile', glasses: true, top: TOP.coat(130) })
    + counter(340, '#a6d0b4') + G(656, 308, R(-34, -44, 68, 46, 4, '#f7bcc0', 1) + T(0, -16, 15, 'お薬手帳', '#a5505e')) + G(440, 304, E(0, 0, 26, 7, '#e9edf0', 1) + R(-14, -24, 28, 22, 5, '#f3b06a', 1) + R(-16, -32, 32, 10, 3, '#fffefa', '#c9b8a4'))
    + person(196, 154, 1, { hair: 'pony', c: 'brown', look: .9, mouth: 'talk', top: TOP.crew('#e58f8a', 180, '#fff3ee') }) + P('M152 382L154 444H238L240 382Z', JEAN, 1)
    + bagW + limb([[236, 238], [252, 288], [290, 292], [326, 262]], 34, 23, '#e58f8a', { hand: HAND.grip, ha: 0 }) + limb([[158, 238], [176, 310], [260, 318], [330, 284]], 34, 23, '#e58f8a', { hand: HAND.flat, hs: .95, ha: -20 })
    + limb([[492, 238], [470, 268], [440, 268], [408, 244]], 31, 22, '#fffdf8', { hand: HAND.grip, ha: 0 }) + limb([[570, 238], [590, 270], [592, 284], [574, 292]], 31, 22, '#fffdf8', { hand: HAND.grip, hs: .94 }),
  'Dược sĩ đưa túi thuốc và dặn cách uống');
}
function office() {
  const board = R(420, 10, 270, 70, 8, '#3f4b5c', 1) + T(494, 54, 24, '住民課', '#dfe9f2') + R(570, 18, 108, 54, 5, '#2b3340', 1) + T(624, 60, 42, '15', '#f6a04f');
  const machine = G(72, 396, shade(0, 2, 42) + R(-32, -150, 64, 150, 6, '#dfe6ec', 1) + R(-24, -140, 48, 40, 4, '#9fd0dd', 1) + T(0, -114, 14, '番号札', '#2f5f6e') + R(-18, -88, 36, 8, 3, '#59636f') + P('M-13 -82H13V-52L8 -56L4 -52L0 -56L-4 -52L-8 -56L-13 -52Z', '#fffefa', '#b9c0c6') + T(0, -62, 15, '16', INK));
  return scene('#eaf0e6', board + machine + ''
    + person(540, 166, 1, { hair: 'part', c: 'chest', look: -.9, mouth: 'open', top: TOP.shirt('#cfe0f2', 130), over: L('M-20 8L0 62L20 8', '#6fae8a', 3.400) + R(-13, 60, 26, 32, 3, '#fff', '#9dbccb') + E(0, 72, 5, 6, '#f6d9c0', '#c9a08a') })
    + counter(330, '#b9d0a6') + paper(446, 300, 84, 30, 96, 0) + L('M412 296H476M418 303H470', '#a9b3bd', 2.600) + G(636, 306, R(-34, -40, 68, 40, 4, '#fffefa', '#b9c6ce') + T(0, -14, 15, '転入届', '#4a5a78')) + plant(694, 300, .62)
    + person(214, 156, 1, { ...learner, look: .9, mouth: 'smile', top: TOP.crew(BLUE, 180) }) + P('M172 384L174 444H254L256 384Z', JEAN, 1)
    + L('M408 292L392 250', '#e0604f', 6) + limb([[252, 240], [274, 300], [330, 318], [386, 280]], 34, 23, BLUE, { hand: HAND.grip, ha: 6 })
    + G(140, 318, R(-16, -24, 32, 42, 2, '#fffefa', '#b9c0c6') + T(0, 2, 19, '15', INK), 1, -10) + limb([[176, 240], [142, 268], [132, 300], [142, 324]], 34, 23, BLUE, { hand: HAND.grip, hs: .96, ha: -10 })
    + limb([[502, 246], [492, 270], [500, 284], [492, 288]], 30, 22, '#cfe0f2', { hand: HAND.flat, ha: 4, hs: .9 }) + limb([[578, 242], [600, 276], [590, 292], [566, 294]], 30, 22, '#cfe0f2', { hand: HAND.grip, hs: .95 }),
  'Điền giấy tờ ở quầy ủy ban');
}
function delivery() {
  const truck = G(96, 318, E(0, 46, 96, 7, '#6b4a3a', 0, 'opacity=".16"') + R(-84, -78, 112, 112, 5, '#fffdf6', '#8d98a3') + R(-84, -30, 112, 18, 0, '#8fc49a') + P('M28 -46H62C72 -46 78 -20 82 -6V34H28Z', '#8fc49a', 1) + P('M38 -36H58C64 -36 68 -20 70 -8H38Z', '#dff0f6', '#7ba58f') + [-52, 52].map((x) => E(x, 36, 18, 18, '#4b4643', 1) + E(x, 36, 8, 8, '#c9d2da')).join('') + T(-28, -44, 21, '宅配便', '#4a7d5c'), .96);
  const house = P('M474 40H724V392H474Z', '#fff3d6', 1) + R(508, 84, 168, 308, 4, '#a86f44', 1) + R(520, 96, 144, 296, 3, '#fbe7c4') + P('M664 96H700V392L664 384Z', '#c98f5c', 1) + E(676, 250, 5, 5, '#f6d266', 1) + R(479, 150, 24, 46, 4, '#e9edf0', '#8d98a3') + E(491, 164, 6, 6, '#59636f', 1) + E(491, 184, 5, 5, '#f3a95f', 1) + L('M540 130H640M540 130V150M590 130V150M640 130V150', '#c9a77c', 4);
  const box = G(390, 262, P('M-54 -40H54V42H-54Z', '#dcae78', 1) + P('M-10 -40H10V42H-10Z', '#eed2a4') + R(16, -28, 32, 24, 2, '#fffefa', '#b9a58c') + L('M21 -21H43M21 -14H36', '#a9b3bd', 2.400));
  return scene('#e3f0f5', truck + house
    + person(588, 156, .82, { hair: 'bob', c: 'chest', look: -.9, eyes: 'happy', mouth: 'open', legs: '#7f93b8', shoe: '#d98a66', top: TOP.crew('#ef9aa5', 166), arms: arm(1, [62, 120], [62, 146], [42, 160], '#ef9aa5') })
    + person(290, 148, .84, { hair: 'kid', look: .9, mouth: 'open', hat: softCap('#8fc49a'), legs: '#59636f', shoe: '#3b3634', top: TOP.shirt('#a6d0b4', 166, '#fffdf6'), over: R(10, 50, 26, 15, 2, '#fff', '#9dbccb') })
    + box + limb([[322, 218], [338, 254], [350, 300], [372, 304]], 28, 20, '#a6d0b4', { hand: HAND.grip, hs: .84 }) + limb([[258, 218], [266, 290], [310, 312], [344, 300]], 28, 20, '#a6d0b4', { hand: HAND.grip, hs: .84 })
    + L('M436 262L448 236', '#5f8fd0', 5) + limb([[556, 224], [532, 262], [494, 276], [462, 258]], 27, 19, '#ef9aa5', { hand: HAND.grip, hs: .84 }),
  'Nhận hàng giao tận nhà', floor('#e6dccb'));
}
function way() {
  const bld = (x, w, h, c, r) => R(x, 300 - h, w, h, 3, c, 1) + Array.from({ length: Math.floor(h / 44) }, (_, j) => Array.from({ length: r }, (_, i) => R(x + 14 + i * ((w - 28) / r), 314 - h + j * 42, (w - 28) / r - 8, 24, 2, '#dff0f6', dark(c, .2), 1.500)).join('')).join('');
  const shop = R(38, 176, 150, 176, 4, '#fffdf6', 1) + R(32, 160, 162, 38, 5, '#6fae8a', 1) + T(113, 187, 20, 'コンビニ', '#fff') + R(50, 214, 54, 138, 3, '#cfe8f3', '#9dbccb') + R(114, 214, 62, 90, 3, '#cfe8f3', '#9dbccb') + [0, 1, 2, 3].map((i) => R(120 + i * 14, 278, 10, 22, 2, ['#ef9aa5', '#f6d488', '#8fc49a', '#a99bd0'][i], 1, 1.200)).join('');
  const post = G(648, 392, R(-5, -290, 10, 290, 3, '#8d98a3', 1) + P('M-70 -280H46L68 -258L46 -236H-70Z', '#5f8fd0', 1) + T(-10, -248, 26, '駅', '#fff') + P('M70 -222H-46L-68 -200L-46 -178H70Z', '#8fc49a', 1) + T(6, -191, 20, '病院', '#fff'));
  const light = G(232, 356, R(-4, -170, 8, 170, 3, '#8d98a3', 1) + R(-18, -226, 36, 62, 8, '#4b5563', 1) + E(0, -210, 10, 10, '#7c5552') + E(0, -182, 11, 11, '#7fd0a0', 1));
  return scene('#e0eff7', bld(196, 96, 210, '#f3d9c0', 3) + bld(300, 120, 160, '#d9d4ea', 3) + bld(428, 90, 220, '#f7e3b4', 2) + bld(524, 86, 150, '#cfe3d4', 2) + shop + light + [0, 1, 2, 3, 4].map((i) => P(`M${250 + i * 46} 372H${278 + i * 46}L${262 + i * 46} 418H${230 + i * 46}Z`, '#fffdf6', '#d9d0c0', 1.400)).join('') + post
    + person(338, 166, .8, { ...learner, look: .9, mouth: 'talk', worry: true, legs: JEAN, top: TOP.crew(BLUE, 160), behind: P('M-62 84C-72 70 -56 58 -40 62V176C-58 178 -70 168 -66 150Z', '#e0a15f', 1), arms: L('M-25 57C-27 80 -27 110 -24 140M25 57C27 80 27 110 24 140', '#c98848', 7) + PHONE(70, 90, 1) + arm(1, [52, 132], [62, 156], [70, 126], BLUE) + arm(-1, [-62, 122], [-62, 150], [-40, 164], BLUE) })
    + person(506, 178, .77, { hair: 'perm', c: 'gray', look: -.5, mouth: 'open', eyes: 'happy', legs: '#8a7f9c', shoe: '#6b5146', top: TOP.crew('#b79bc8', 166, '#f6ecf6'), arms: arm(1, [62, 120], [80, 116], [92, 88], '#b79bc8', 'point') + arm(-1, [-62, 124], [-60, 152], [-36, 164], '#b79bc8') }),
  'Hỏi bà cụ đường ra ga', floor('#dcd8cf'));
}
function bus() {
  const win = (x, w) => R(x, 128, w, 84, 6, '#d5ecf5', '#6f93a8', 2.400) + L(`M${x + 12} 196L${x + 34} 142`, '#fff', 5, 'opacity=".7"');
  const passenger = (x, h, c, col) => G(x, 176, G(0, 30, torso(40, col), .9) + head({ hair: h, c, look: -.5 }), .56);
  const body = E(520, 398, 230, 9, '#6b4a3a', 0, 'opacity=".16"') + P('M300 108C300 82 316 70 342 70H740V380H300Z', '#f7e9c8', 1) + P('M300 262H740V318H300Z', '#7fb58f') + P('M300 318H740V328H300Z', '#e58a6a') + R(322, 82, 260, 34, 5, '#3f4b5c', 1) + T(452, 107, 23, '12 市民病院', '#f6b45f')
    + win(454, 78) + win(540, 78) + R(628, 124, 84, 234, 5, '#d5ecf5', '#6f93a8', 2.400) + L('M670 126V356', '#6f93a8', 3) + T(670, 250, 17, '入口', '#4a7d5c')
    + R(326, 124, 112, 234, 6, '#8b7f78', 1) + P('M332 358H432V340H332ZM344 340H432V322H344Z', '#a89b92', 1) + [378, 660].map((x) => '').join('') + E(486, 372, 34, 34, '#4b4643', 1) + E(486, 372, 15, 15, '#c9d2da', 1) + E(728, 372, 34, 34, '#4b4643', 1) + P('M298 96C280 94 272 104 274 138H286C286 118 290 112 300 112Z', '#4b5563', 1) + E(306, 300, 8, 11, '#fbe08a', 1);
  const driver = G(396, 190, G(0, 42, neck + TOP.suit('#566891', 100, '#3f4d6b')) + head({ hair: 'low', look: -.9, mouth: 'open', hat: cap('#4a5a78', '#e58a6a', '#f6d266') }), .74) + `` + G(348, 292, E(0, 0, 9, 27, 'none') + `<ellipse rx="9" ry="27" fill="none" stroke="#3f3a38" stroke-width="6"/>`, 1, 24) + limb([[376, 250], [380, 282], [370, 292], [358, 286]], 22, 16, '#566891', { hand: HAND.grip, hs: .7 });
  const stop = G(74, 396, E(0, 2, 32, 7, '#8d98a3', 1) + R(-4, -250, 8, 250, 3, '#8d98a3', 1) + E(0, -270, 38, 38, '#5f8fd0', 1) + T(0, -262, 22, 'バス', '#fff') + R(-28, -214, 56, 82, 4, '#fffefa', '#8d98a3') + [0, 1, 2, 3].map((i) => L(`M-18 ${-198 + i * 16}H18`, '#a9b3bd', 2.800)).join(''));
  return scene('#dfeef8', body + passenger(494, 'bob', 'chest', '#ef9aa5') + passenger(580, 'perm', 'gray', '#b79bc8') + L('M454 190H532M540 190H618', 'none', 0) + driver + R(326, 124, 112, 234, 6, 'none', dark('#f7e9c8'), 3) + stop
    + person(206, 166, .8, { ...learner, look: .9, mouth: 'open', legs: JEAN, top: TOP.crew(BLUE, 160), behind: P('M-62 84C-72 70 -56 58 -40 62V176C-58 178 -70 168 -66 150Z', '#e0a15f', 1), arms: L('M-25 57C-27 80 -27 110 -24 140M25 57C27 80 27 110 24 140', '#c98848', 7) + arm(1, [58, 118], [72, 112], [82, 82], BLUE, 'wave') + arm(-1, [-62, 122], [-62, 150], [-40, 164], BLUE) }),
  'Hỏi bác tài xe buýt có đi bệnh viện không', floor('#dcd8cf'));
}
function neighbor() {
  const house = (x, c, r) => G(x, 300, R(-86, -130, 172, 130, 3, c, 1) + P('M-104 -126L0 -214L104 -126Z', r, 1) + R(-58, -96, 50, 44, 3, '#dff0f6', '#a8784e', 3) + L('M-33 -96V-52M-58 -74H-8', '#a8784e', 3) + R(18, -94, 44, 94, 3, '#b98355', 1) + E(54, -46, 3, 3, '#f6d266', 1));
  const hedge = P('M320 392C310 360 316 320 326 306C336 288 356 292 366 300C380 286 404 290 408 306C422 320 424 360 416 392Z', '#8fc49a', 1) + [[346, 330], [384, 322], [360, 360], [398, 356]].map(([x, y]) => flower5(x, y, '#ef9aa5', 6)).join('');
  const can = G(498, 300, P('M-30 -26H22V20H-30Z', '#7fb0de', 1) + L('M-30 -4L-66 -30', '#7fb0de', 10) + P('M-74 -40L-58 -24L-66 -18L-80 -34Z', '#6a9ccb', 1) + L('M-18 -26C-16 -50 12 -50 14 -26', '#6a9ccb', 7)) + L('M418 274C410 286 406 296 406 306M426 282C420 292 418 300 418 310', '#8fc8e4', 4);
  return scene('#e2f1f5', E(364, 70, 26, 26, '#fbd66d', 1) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const c = Math.cos(a * Math.PI / 180), q = Math.sin(a * Math.PI / 180); return L(`M${364 + c * 35} ${70 + q * 35}L${364 + c * 45} ${70 + q * 45}`, '#f0b944', 4); }).join('') + house(140, '#fff3d6', '#e58f6b') + house(600, '#e9e4f2', '#7c93b8') + hedge
    + person(210, 166, .8, { ...learner, look: .9, eyes: 'happy', mouth: 'open', legs: JEAN, top: TOP.crew(BLUE, 160), arms: arm(1, [66, 112], [84, 92], [82, 52], BLUE, 'wave') })
    + person(112, 270, .56, { hair: 'bob', c: 'black', look: .7, eyes: 'happy', mouth: 'open', legs: '#e58f8a', shoe: '#fffdf6', top: TOP.crew('#f6cb8a', 150, '#fff6e6'), h: 150, arms: arm(-1, [-64, 110], [-82, 90], [-80, 50], '#f6cb8a', 'wave') + arm(1, [58, 104], [84, 92], [104, 62], '#f6cb8a', 'grip') }) + G(210, 166, arm(-1, [-58, 122], [-62, 152], [-58, 176], BLUE, 'grip', { ha: 10 }), .8)
    + person(584, 168, .8, { hair: 'low', c: 'gray', look: -.9, eyes: 'happy', mouth: 'open', legs: '#8a7f78', top: TOP.shirt('#a6c79a', 164, '#fffdf6'), over: '', hat: P('M-82 -24C-60 -40 60 -40 82 -24C60 -10 -60 -10 -82 -24ZM-44 -30C-46 -74 46 -74 44 -30C20 -22 -20 -22 -44 -30Z', '#ecd398', 1) + P('M-45 -38C-20 -28 20 -28 45 -38L44 -28C20 -18 -20 -18 -44 -28Z', '#c8594a', 1), arms: arm(1, [62, 120], [62, 148], [42, 162], '#a6c79a') }) + can + G(584, 168, arm(-1, [-62, 116], [-84, 128], [-102, 112], '#a6c79a', 'grip'), .8),
  'Chào hỏi bác hàng xóm', floor('#dbe6c4'));
}
export const MORE = { station, hospital, lab, find, meeting, phoneOff, kdSick, esSchool, newYear, konbini, clothes, drug, office, delivery, way, bus, neighbor };
