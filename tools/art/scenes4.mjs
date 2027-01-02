// Bảy tranh của nhóm "Trước và sau ngày bay".
import { INK, P, L, R, E, T, G, wash, reach, hold, torso, frame, paint, dark, pale } from './kit.mjs';
import { person, PEN, arm, waveArm, TOP, vest, cap, counter, plant, clock, paper, floor, carry, WASH } from './people.mjs';
const BG = '#fffdf8', BLUE = '#86b2df', JEAN = '#60759c';
const scene = (bg, body, label, extra = '') => frame(BG, wash(WASH, bg) + extra + paint(body), label);
const learner = { hair: 'spiky', c: 'black' };
const bubble = (x, y, w, h, t, tail, fs = 24, f = '#fffefa') => P(`M${x + 16} ${y}H${x + w - 16}C${x + w - 4} ${y} ${x + w} ${y + 6} ${x + w} ${y + 16}V${y + h - 16}C${x + w} ${y + h - 4} ${x + w - 6} ${y + h} ${x + w - 16} ${y + h}H${tail + 14}L${tail - 2} ${y + h + 18}L${tail - 6} ${y + h}H${x + 16}C${x + 4} ${y + h} ${x} ${y + h - 6} ${x} ${y + h - 16}V${y + 16}C${x} ${y + 4} ${x + 6} ${y} ${x + 16} ${y}Z`, f, '#c9b8a4') + T(x + w / 2, y + h / 2 + fs * .36, fs, t, '#5a4636');
const helmet = (c) => P('M-54 -16C-60 -60 -34 -78 0 -78C34 -78 60 -60 54 -16Z', c, 1) + P('M-10 -78C-14 -60 -14 -38 -12 -18H12C14 -38 14 -60 10 -78Z', pale(c, .35), 1, 1.600) + P('M-62 -14C-40 -28 40 -28 62 -14C40 -6 -40 -6 -62 -14Z', dark(c, .1), 1);

function airport() {
  const window = R(40, 62, 250, 160, 10, '#cfe6f3', '#9dbccb') + P('M60 196C110 176 220 176 276 196V212H56Z', '#b9d6a8') + G(160, 138, P('M-76 4C-62 -12 46 -14 66 -2C76 4 70 12 56 12H-62C-72 12 -80 10 -76 4Z', '#fffefa', '#8d98a3') + P('M-18 8L-44 38H-28L16 10Z', '#dfe6ec', '#8d98a3') + P('M-72 2L-86 -24H-72L-52 -4Z', '#e0604f', 1) + [-40, -24, -8, 8, 24].map((x) => E(x, 0, 3.400, 3.400, '#7fb0de')).join(''), .92, -8);
  const sign = R(352, 18, 300, 46, 8, '#2f5f9e', 1) + T(470, 50, 24, '入国審査', '#fff') + T(590, 48, 17, 'Passport', '#dfe9f2');
  const officer = person(540, 166, 1, { hair: 'part', c: 'black', look: -.9, mouth: 'smile', hat: cap('#3b4f78', '#28385a', '#f6d266'), top: TOP.suit('#3f5584', 130, '#28385a') });
  const passport = G(0, 0, R(-20, -28, 40, 54, 4, '#3f7d55', 1) + E(0, -6, 9, 9, 'none', '#f6d266') + L('M-11 12H11', '#f6d266', 2.600), 1, 6);
  const bagCase = P('M108 300V268H144V300', 'none', '#7d8794', 4) + R(86, 300, 80, 92, 12, '#f0a84f', 1) + L('M106 310V382M126 310V382M146 310V382', dark('#f0a84f', .18), 3) + E(100, 396, 7, 7, '#4b4643', 1) + E(152, 396, 7, 7, '#4b4643', 1);
  return scene('#e6f0f6', window + sign + officer + counter(362, '#9db8dc', '#c9a073') + G(652, 300, R(-34, -50, 62, 44, 5, '#59636f', 1) + R(-27, -43, 48, 30, 3, '#dff0f6') + P('M-10 -6H6V2H-10Z', '#7d8794', 1)) + bagCase
    + person(262, 158, .98, { ...learner, look: .9, mouth: 'smile', legs: JEAN, top: TOP.crew(BLUE) })
    + reach([262, 158, .98], -1, [150, 272], BLUE, 'flat')
    + hold([262, 158, .98], 1, [376, 246], BLUE, 'pinch', G(396, 236, passport), { at: -10 })
    + reach([540, 166], -1, [444, 262], '#3f5584', 'flat'),
  'Đưa hộ chiếu ở quầy nhập cảnh', floor('#dfe2e6'));
}
function dorm() {
  const room = R(430, 74, 200, 316, 5, '#b98355', 1) + R(444, 88, 172, 302, 3, '#fdf1d6') + R(470, 118, 92, 74, 5, '#cfe6f3', '#9dbccb') + L('M516 118V192M470 155H562', '#9dbccb', 3) + P('M462 112H488V200C478 204 470 204 462 200ZM544 112H570V200C562 204 554 204 544 200Z', '#f6c9a8', 1, 1.600)
    + P('M452 300H604V332H452Z', '#fffefa', '#c9bfae') + P('M452 296C480 286 520 288 604 296V312H452Z', '#a9c8ea', 1) + R(452, 332, 152, 12, 3, '#b98355', 1) + R(456, 344, 9, 28, 2, '#a86f44') + R(590, 344, 9, 28, 2, '#a86f44') + R(462, 282, 42, 16, 7, '#fffefa', '#c9bfae');
  const plate = R(446, 32, 170, 32, 6, '#4a5a78', 1) + T(531, 55, 19, '203号室', '#fff');
  const key = G(0, 0, E(0, -16, 10, 10, '#f6d266', 1) + E(0, -18, 3.400, 3.400, '#fffdf8') + R(-3, -7, 6, 30, 1, '#f6d266', 1) + P('M3 12H11V17H3ZM3 19H9V23H3Z', '#f6d266', 1) + P('M-4 -25C-18 -36 -26 -32 -28 -22L-20 -6L-8 -14Z', '#e0604f', 1));
  return scene('#f3ead8', room + plate
    + person(330, 156, 1, { hair: 'perm', c: 'gray', look: -.8, eyes: 'happy', mouth: 'open', legs: '#8a7f9c', shoe: '#6b5146', top: TOP.crew('#a9d6c4', 160, '#fff'), rest: 'R', col: '#a9d6c4' })
    + person(138, 168, .95, { ...learner, look: .9, eyes: 'happy', mouth: 'open', legs: JEAN, top: TOP.crew(BLUE), behind: P('M-62 84C-72 70 -56 58 -38 62V160C-56 162 -70 152 -66 136Z', '#e0a15f', 1), rest: 'L', col: BLUE })
    + hold([330, 156], -1, [238, 254], '#a9d6c4', 'pinch', G(222, 262, key), { at: 184 })
    + reach([138, 168, .95], 1, [200, 284], BLUE, 'flat'),
  'Quản lý ký túc xá trao chìa khóa phòng', floor('#ead9b8'));
}
function trash() {
  const board = R(398, 34, 292, 150, 8, '#fffefa', '#8d98a3', 3) + R(398, 34, 292, 34, 8, '#5fa886', 1) + T(544, 59, 21, 'ゴミの出し方', '#fff')
    + [['月・木', '燃えるゴミ', '#e0604f'], ['水', 'ペットボトル', '#5f8fd0'], ['金', '缶・びん', '#d99a2f']].map(([d, t, c], i) => T(446, 97 + i * 32, 19, d, c) + T(584, 97 + i * 32, 19, t, '#4a5560') + L(`M410 ${107 + i * 32}H678`, '#dfe3e6', 1.800)).join('') + R(420, 184, 9, 208, 2, '#8d98a3', 1) + R(656, 184, 9, 208, 2, '#8d98a3', 1);
  const net = P('M468 392C460 332 486 306 530 304C578 302 622 318 626 392Z', '#8fc49a', 1) + [0, 1, 2, 3, 4, 5].map((i) => L(`M${480 + i * 27} ${326 - (i % 3) * 7}L${500 + i * 24} 388`, dark('#8fc49a', .14), 1.800)).join('') + L('M470 352C520 338 580 340 624 356', dark('#8fc49a', .14), 1.800);
  const bag = (c, t) => P('M-6 -2C-12 -10 -10 -20 0 -14C10 -20 12 -10 6 -2C36 6 46 42 40 78C24 90 -24 90 -40 78C-46 42 -36 6 -6 -2Z', c, 1) + T(0, 52, 19, t, '#4a5560');
  return scene('#e6f2e0', board + net
    + person(310, 166, .92, { hair: 'bun', c: 'brown', look: -.8, eyes: 'happy', mouth: 'open', legs: '#c98f9a', shoe: '#8a5f43', top: TOP.crew('#f6cb8a') })
    + reach([310, 166, .92], 1, [392, 178], '#f6cb8a', 'point') + reach([310, 166, .92], -1, [262, 300], '#f6cb8a', 'rest')
    + person(130, 162, .96, { ...learner, look: .9, mouth: 'talk', brow: 3, legs: JEAN, top: TOP.crew(BLUE) })
    + carry([130, 162, .96], 1, [194, 302], BLUE, G(0, 12, bag('#f4f6f2', '燃える')), 92, .9) + reach([130, 162, .96], -1, [84, 300], BLUE, 'rest'),
  'Hỏi hàng xóm cách phân loại rác', floor('#d9dccb'));
}
function sim() {
  const wall = R(300, 40, 372, 132, 8, '#fffefa', '#c9bfae') + [0, 1, 2, 3, 4].map((i) => G(346 + i * 70, 104, R(-20, -38, 40, 74, 7, ['#4b5563', '#e58f8a', '#7fb0de', '#8fc49a', '#f0b64e'][i], 1) + R(-15, -31, 30, 56, 3, '#eaf6f4'))).join('') + R(300, 172, 372, 9, 3, '#d9a873', 1);
  const card = G(0, 0, P('M-28 -19H16L28 -8V19H-28Z', '#fffefa', '#8d98a3') + R(-14, -8, 18, 17, 3, '#f6d266', 1) + L('M-14 0H4M-5 -8V9', dark('#f6d266', .3), 1.600) + L('M10 -8H19M10 0H19M10 8H19', '#a9b3bd', 2));
  return scene('#fbeedd', wall + bubble(78, 30, 186, 48, '20ギガ', 170, 25)
    + person(540, 168, 1, { hair: 'bob', c: 'chest', look: -.9, mouth: 'open', top: TOP.shirt('#f0907c', 130), over: L('M-20 8L0 58L20 8', '#fffefa', 3.400) + R(-12, 56, 24, 28, 3, '#fff', '#9dbccb') })
    + counter(352, '#f6c9a8', '#c98f5c') + G(634, 306, R(-36, -34, 72, 34, 4, '#fffefa', '#b9c6ce') + T(0, -11, 15, '¥2,000', '#c8503f')) + paper(436, 302, 86, 30, 92, 0)
    + person(228, 160, 1, { ...learner, look: .9, mouth: 'smile', legs: JEAN, top: TOP.crew(BLUE), rest: 'L', col: BLUE })
    + reach([228, 160], 1, [322, 270], BLUE, 'flat')
    + hold([540, 168], -1, [436, 250], '#f0907c', 'pinch', G(414, 246, card), { at: 184 }) + reach([540, 168], 1, [590, 284], '#f0907c', 'flat'),
  'Mua SIM ở cửa hàng điện thoại', floor('#ead9c0'));
}
function bank() {
  const atm = G(112, 0, R(-62, 120, 124, 272, 8, '#dfe6ec', 1) + R(-62, 120, 124, 34, 8, '#3f7d55', 1) + T(0, 145, 23, 'ATM', '#fff') + R(-44, 168, 88, 60, 5, '#59636f', 1) + R(-36, 176, 72, 44, 3, '#cfe8f3') + T(0, 204, 15, 'お引き出し', '#3f5560') + R(-44, 244, 40, 10, 3, '#59636f') + R(8, 242, 38, 32, 3, '#b4bec8', 1) + P('M-50 292H50L58 316H-58Z', '#c3ccd4', 1));
  const sign = R(330, 20, 330, 50, 8, '#3f7d55', 1) + T(495, 54, 26, 'ひかり銀行', '#fff');
  const book = G(0, 0, R(-27, -19, 54, 38, 3, '#8fc49a', 1) + T(0, 6, 16, '通帳', '#2f5a3e'), 1, -6);
  return scene('#e4f1e6', atm + sign + clock(296, 62)
    + person(556, 170, 1, { hair: 'low', c: 'black', look: -.9, mouth: 'open', glasses: true, top: TOP.suit('#59708c', 130, '#3f7d55') })
    + counter(376, '#a9d0b0', '#c98f5c') + plant(690, 300, .6) + paper(470, 302, 84, 30, 92, 0) + L('M436 298H500M442 305H494', '#a9b3bd', 2.600)
    + person(272, 164, 1, { ...learner, look: .9, mouth: 'smile', legs: JEAN, top: TOP.crew(BLUE), rest: 'L', col: BLUE })
    + hold([272, 164], 1, [404, 276], BLUE, 'pen', PEN('#e0604f'), { at: 16 })
    + hold([556, 170], -1, [470, 246], '#59708c', 'pinch', G(446, 236, book), { at: 190 }),
  'Mở tài khoản ở quầy ngân hàng', floor('#dfe2d4'));
}
function interview() {
  const window = R(44, 50, 190, 130, 6, '#cfe6f3', '#9dbccb') + L('M139 50V180', '#9dbccb', 3) + P('M44 150C90 132 190 136 234 154V180H44Z', '#b9d6a8');
  const poster = R(290, 34, 84, 108, 4, '#fffefa', '#c9bfae') + E(332, 72, 20, 20, '#e0604f', 1) + L('M306 108H358M306 122H344', '#a9b3bd', 3);
  const chair = P('M116 250C116 236 128 232 150 232H196C214 232 224 238 224 250V322H116Z', '#8d98a3', 1) + R(124, 318, 94, 14, 5, '#7d8794', 1) + R(132, 332, 9, 58, 2, '#59636f') + R(202, 332, 9, 58, 2, '#59636f');
  const desk = P('M388 288H708V312H388Z', '#c98f5c', 1) + P('M400 312H698V402H400Z', '#dcae78', 1) + L('M420 300H520M560 302H690', dark('#c98f5c', .18), 2, 'opacity=".6"');
  const resume = G(0, 0, R(-30, -42, 60, 82, 3, '#fffefa', '#cbbfae') + T(0, -25, 15, '履歴書', '#4a5560') + R(-21, -17, 17, 21, 2, '#a9c8ea', 1, 1.400) + L('M3 -12H21M3 -3H21M-21 13H21M-21 23H8', '#a9b3bd', 2.400), 1, 6);
  return scene('#eef0f4', window + poster + bubble(236, 176, 150, 46, 'がんばります！', 256, 19) + chair
    + person(636, 160, .94, { hair: 'bun', c: 'brown', look: -.9, mouth: 'smile', top: TOP.suit('#8a5f7f', 130, '#e5b7c6') })
    + person(500, 156, .98, { hair: 'part', c: 'gray', look: -.8, mouth: 'open', glasses: true, top: TOP.suit('#4f5f80', 130) })
    + person(170, 158, .98, { ...learner, look: .9, mouth: 'talk', legs: '#3f4b5c', shoe: '#3b3634', top: TOP.suit('#3f4b5c', 150, '#5f8fd0') })
    + reach([170, 158, .98], -1, [156, 312], '#3f4b5c', 'rest') + reach([170, 158, .98], 1, [184, 312], '#3f4b5c', 'rest')
    + desk + hold([500, 156, .98], -1, [440, 264], '#4f5f80', 'pinch', G(426, 238, resume), { at: 200 }) + hold([500, 156, .98], 1, [536, 278], '#4f5f80', 'pen', PEN('#e0604f'), { at: 150 })
    + reach([636, 160, .94], -1, [604, 284], '#8a5f7f', 'flat') + reach([636, 160, .94], 1, [674, 282], '#8a5f7f', 'flat'),
  'Phỏng vấn xin việc', floor('#dcd8cf'));
}
function factory() {
  const machine = R(398, 96, 250, 290, 10, '#a9c4b6', 1) + R(418, 118, 128, 86, 6, '#59636f', 1) + R(427, 127, 110, 68, 4, '#dff0f6') + L('M438 178L462 152L484 168L526 138', '#5fa886', 4) + R(566, 118, 64, 120, 6, '#e9edf0', 1) + E(598, 142, 12, 12, '#7fd0a0', 1) + E(598, 176, 12, 12, '#f6d266', 1) + E(598, 211, 15, 15, '#e0604f', 1) + R(418, 232, 128, 104, 6, '#8fae9f', 1) + R(434, 250, 96, 66, 4, '#3f4b5c', 1) + P('M454 316V286H474V316ZM490 316V276H510V316Z', '#c3ccd4', 1) + R(398, 352, 250, 34, 6, '#f6d266', 1) + [0, 1, 2, 3, 4, 5].map((i) => P(`M${412 + i * 42} 352H${430 + i * 42}L${414 + i * 42} 386H${398 + i * 42}Z`, '#4b4643')).join('');
  const sign = P('M374 18L402 66H346Z', '#f6d266', '#4b4643', 4) + T(374, 60, 28, '!', '#4b4643') + R(408, 30, 232, 48, 6, '#fffefa', '#e0604f', 3) + T(524, 63, 25, '触らないで！', '#c8503f');
  const grey = '#7f93b8';
  return scene('#edf1ea', machine + sign
    + person(318, 166, .96, { hair: 'low', c: 'gray', look: -.8, mouth: 'open', hat: helmet('#fffefa'), legs: '#59708c', shoe: '#3b3634', top: TOP.shirt(grey), over: vest('#f0a84f') })
    + reach([318, 166, .96], 1, [402, 232], grey, 'point') + reach([318, 166, .96], -1, [268, 300], grey, 'rest')
    + person(130, 164, .96, { ...learner, look: .9, mouth: 'smile', hat: helmet('#f6d266'), legs: JEAN, shoe: '#3b3634', top: TOP.shirt(grey), rest: 'L', col: grey })
    + hold([130, 164, .96], 1, [196, 254], grey, 'pinch', G(212, 236, R(-19, -28, 38, 54, 4, '#a8784e', 1) + R(-14, -20, 28, 42, 2, '#fffdf6', '#d8c6aa', 1.500) + L('M-9 -10H9M-9 -1H9M-9 8H3', '#a9b3bd', 2.400) + R(-8, -33, 16, 8, 3, '#8d949c', 1), 1, 6), { at: -14 }),
  'Ngày đầu ở xưởng, được nhắc không chạm vào máy', floor('#d8dad0'));
}
export const GO = { airport, dorm, trash, sim, bank, interview, factory };
void waveArm; void arm; void INK; void E; void torso;
