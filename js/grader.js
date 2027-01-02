// Chấm một nét viết tay. Câu hỏi duy nhất: người khác nhìn vào có đọc ra đúng chữ này không?
// Theo hướng dẫn của Cục Văn hóa Nhật (常用漢字表の字体・字形に関する指針, 2016): đọc ra đủ bộ khung của chữ thì không tính là sai;
// dài ngắn, nghiêng, chạm hay hở, có móc hay không đều được. Bộ khung là số nét và cách các nét nằm, cắt nhau.
// Vì vậy KHÔNG so nét với vị trí của mẫu, mà so với chính các nét người học đã viết:
//   1. hướng kéo và dáng nét (ngang, sổ, phẩy, gập)   2. nằm đúng phía so với các nét trước
//   3. cắt qua hay không cắt qua                       4. dài ngắn, chỉ với cặp chữ phân biệt bằng độ dài (土 士, 未 末)
// Hệ tọa độ: ô vuông 109 x 109 của KanjiVG. Hàm thuần, test được bằng Node. Số đo trên chữ viết tay thật: tests/hand.test.js.

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function pathLength(p) {
  let s = 0;
  for (let i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]);
  return s;
}

/** Lấy n điểm cách đều nhau dọc theo nét. */
export function resample(p, n) {
  const total = pathLength(p);
  if (p.length < 2 || total === 0) return Array.from({ length: n }, () => [...p[0]]);
  const out = [[...p[0]]];
  const step = total / (n - 1);
  let acc = 0;
  for (let i = 1; i < p.length; i++) {
    const seg = dist(p[i - 1], p[i]);
    while (out.length < n - 1 && acc + seg >= step * out.length) {
      const t = (step * out.length - acc) / seg;
      out.push([
        p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t,
        p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t,
      ]);
    }
    acc += seg;
  }
  while (out.length < n) out.push([...p[p.length - 1]]);
  return out;
}

const N = 24;
const center = (p) => [
  p.reduce((s, q) => s + q[0], 0) / p.length,
  p.reduce((s, q) => s + q[1], 0) / p.length,
];
const straight = (p) => dist(p[0], p[p.length - 1]) / (pathLength(p) || 1); // 1 là thẳng tắp

/** Mức chấm: số càng lớn càng dễ. */
export const LEVELS = { easy: 1.35, normal: 1, strict: 0.6 };

/* ---------- 1. Hướng và dáng ---------- */
// Độ lệch dáng sau khi bỏ vị trí và kích thước. 0 là trùng khít.
function shapeError(u, r) {
  const cu = center(u), cr = center(r), lu = pathLength(u) || 1, lr = pathLength(r) || 1;
  let s = 0;
  for (let i = 0; i < u.length; i++) s += Math.hypot((u[i][0] - cu[0]) / lu - (r[i][0] - cr[0]) / lr, (u[i][1] - cu[1]) / lu - (r[i][1] - cr[1]) / lr);
  return s / u.length;
}
// Bỏ cái móc ở cuối nét (はね): có móc hay không đều đọc được
function unhook(p) {
  const q = resample(p, N), ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = Math.round(N * 0.8); i < N - 1; i++) {
    let d = Math.abs(ang(q[i - 3], q[i]) - ang(q[i], q[N - 1]));
    if (d > Math.PI) d = 2 * Math.PI - d;
    if (d > 1.05) return resample(q.slice(0, i + 1), N);
  }
  return null;
}
const forms = (p) => [resample(p, N), unhook(p)].filter(Boolean);
const shapeDist = (us, rs) => Math.min(...us.flatMap((u) => rs.map((r) => shapeError(u, r))));

function looksLike(user, ref, tol) {
  const lr = pathLength(ref), short = lr < 24; // nét chấm: ngón tay khó viết chuẩn, nên nới hơn
  const us = forms(user), rs = forms(ref), max = Math.min(short ? 0.28 : 0.23, (short ? 0.25 : 0.165) * tol);
  const fwd = shapeDist(us, rs), rev = shapeDist(us.map((u) => [...u].reverse()), rs);
  // nét gập mà kéo thẳng một đường, hay ngược lại, thì thành nét khác
  const bend = !short && Math.min(...rs.map(straight)) < 0.8 && Math.min(...us.map(straight)) > 0.94;
  const kink = straight(rs[0]) > 0.95 && Math.max(...us.map(straight)) < (short ? 0.6 : 0.8); // nét chấm run tay trông như gập
  return { fwd, rev, max, bend, kink, ok: fwd <= max && !bend && !kink };
}

/* ---------- 2. Nằm đúng phía ---------- */
/** Chữ người học đang viết to nhỏ, lệch thế nào so với mẫu: [cỡ, dx, dy]. Chưa viết nét nào thì coi như trùng mẫu. */
export function fit(refs, drawn) {
  const k = drawn.length;
  if (!k) return [1, 0, 0];
  const a = [], b = [];
  for (let j = 0; j < k; j++) { a.push(...resample(drawn[j], 8)); b.push(...resample(refs[j], 8)); }
  const ca = center(a), cb = center(b), size = (p, c) => Math.sqrt(p.reduce((s, q) => s + dist(q, c) ** 2, 0) / p.length) || 1;
  const s = Math.min(1.7, Math.max(0.45, size(a, ca) / size(b, cb)));
  return [s, ca[0] - cb[0] * s, ca[1] - cb[1] * s];
}
const KEY = [(p) => p[0], center, (p) => p[p.length - 1]]; // đầu nét, giữa nét, cuối nét
const SIDE = [['sang phải', 'sang trái'], ['xuống dưới', 'lên trên']];

// So nét i với từng nét đã viết: trong mẫu nó ở hẳn một phía thì bản viết cũng phải ở phía đó.
// Chỉ cần đúng phía, không cần đúng khoảng cách. Trả về [trục, chiều cần dời] hoặc null.
function wrongSide(u, refs, i, drawn, s, tol) {
  const r = resample(refs[i], N);
  let worst = null;
  for (let j = 0; j < i; j++) {
    const uj = resample(drawn[j], N), rj = resample(refs[j], N);
    if (pathLength(r) < 24 && pathLength(rj) < 24 && dist(center(r), center(rj)) < 18) continue; // hàng chấm sát nhau
    for (let m = 0; m < 3; m++) for (let ax = 0; ax < 2; ax++) {
      const want = (KEY[m](r)[ax] - KEY[m](rj)[ax]) * s, got = KEY[m](u)[ax] - KEY[m](uj)[ax], far = Math.abs(want);
      if (far < (m === 1 ? 9 : 16)) continue; // trong mẫu gần như ngang hàng thì bên nào cũng được
      const miss = (m === 1 ? 0.12 : -0.05) * far / tol - got * Math.sign(want); // đầu và cuối nét được lấn sang một chút
      if (miss > 2 * tol && (!worst || miss > worst.miss)) worst = { miss, ax, to: want > 0 ? 0 : 1, j };
    }
  }
  return worst;
}

/* ---------- 3. Cắt nhau ---------- */
// Hai nét cắt nhau chữ X: trả về độ dài cánh ngắn nhất trong bốn cánh; 0 nếu không cắt.
function crossing(p, q) {
  let best = 0, lp = 0;
  const tp = pathLength(p), tq = pathLength(q);
  for (let i = 1; i < p.length; i++) {
    const [x1, y1] = p[i - 1], dx = p[i][0] - x1, dy = p[i][1] - y1, l1 = Math.hypot(dx, dy); let lq = 0;
    for (let j = 1; j < q.length; j++) {
      const [x3, y3] = q[j - 1], ex = q[j][0] - x3, ey = q[j][1] - y3, l2 = Math.hypot(ex, ey), d = dx * ey - dy * ex;
      if (Math.abs(d) > 1e-9) {
        const t = ((x3 - x1) * ey - (y3 - y1) * ex) / d, v = ((x3 - x1) * dy - (y3 - y1) * dx) / d;
        if (t >= 0 && t <= 1 && v >= 0 && v <= 1) { const a = lp + t * l1, b = lq + v * l2; best = Math.max(best, Math.min(a, tp - a, b, tq - b)); }
      }
      lq += l2;
    }
    lp += l1;
  }
  return best;
}
const gapOf = (p, q) => Math.min(...resample(p, 40).flatMap((a) => resample(q, 40).map((b) => dist(a, b))));
// 牛 khác 午, 田 khác 由, 力 khác 刀 ở chỗ nét có nhô qua nhau không.
function wrongCross(user, refs, i, drawn, s, tol) {
  for (let j = 0; j < i; j++) {
    const want = crossing(refs[i], refs[j]) * s, got = crossing(user, drawn[j]);
    if (want >= 5.5 * s && got < 1.5 / tol) return `Nét ${i + 1} phải cắt qua nét ${j + 1}.`;
    if (want <= 3 * s && got > Math.max(9, 12 * s) * tol) return `Nét ${i + 1} không được cắt qua nét ${j + 1}.`;
    if (refs.length > 2) continue; // chữ hai nét: cách nhau hay chạm nhau đổi cả chữ (八 入 人)
    const gap = gapOf(refs[i], refs[j]) * s, mine = gapOf(user, drawn[j]);
    if (gap > 11 * s && mine < 1.5 / tol) return `Nét ${i + 1} phải cách nét ${j + 1} ra.`; // 八 khác 入
    if (gap < 2 && mine > 15 * s * tol && pathLength(refs[i]) > 24) return `Nét ${i + 1} phải chạm gần tới nét ${j + 1}.`;
  }
  return '';
}

/* ---------- 4. Dài ngắn ---------- */
// Chỉ bốn chữ này phải giữ đúng nét nào dài hơn, vì đổi lại là thành chữ khác.
const BY_LENGTH = { 土: [0, 2], 士: [0, 2], 未: [0, 1], 末: [0, 1] };
function wrongLength(user, refs, i, drawn, k) {
  const pair = BY_LENGTH[k];
  if (!pair || pair[1] !== i) return '';
  const j = pair[0], longer = pathLength(refs[i]) > pathLength(refs[j]), got = pathLength(user) / pathLength(drawn[j]);
  if (longer && got < 1.05) return `Nét ${i + 1} phải dài hơn nét ${j + 1}.`;
  if (!longer && got > 0.95) return `Nét ${i + 1} phải ngắn hơn nét ${j + 1}.`;
  return '';
}

const near = (u, q) => q.reduce((t, a, n) => t + dist(a, u[n]), 0) / q.length;
/* ---------- Nhầm sang nét khác ---------- */
// Nét vừa viết có hợp với một nét sau hơn hẳn nét đang cần không. Tính theo khung chữ của chính người viết.
function otherStroke(user, refs, i, tol, [s, dx, dy], mineOk) {
  const u = resample(user, N), lu = pathLength(user), cost = (r) => {
    const q = resample(r, N).map(([x, y]) => [x * s + dx, y * s + dy]);
    return q.reduce((t, a, n) => t + dist(a, u[n]), 0) / N + 0.35 * Math.abs(pathLength(r) * s - lu);
  };
  const mine = cost(refs[i]);
  // Nét đầu tiên viết ở đâu cũng được, nên chỉ coi là nhầm khi gần như trùng hẳn một nét khác ở xa
  let best = -1, low = !mineOk ? 16 * s : i ? Math.min(0.4 * mine, mine - 9) : mine > 20 ? 0.25 * mine : 0;
  for (let j = i + 1; j < refs.length; j++) {
    const c = cost(refs[j]);
    if (c < low && looksLike(user, refs[j], tol).ok) { low = c; best = j; }
  }
  return best;
}

/**
 * @param user  dãy điểm [[x, y], ...] người dùng vừa viết
 * @param refs  toàn bộ nét mẫu của chữ
 * @param i     nét đang cần viết (từ 0)
 * @param drawn các nét người dùng đã viết đúng trước đó; thiếu thì lấy nét mẫu
 * @param k     chữ đang viết, để biết chữ nào phân biệt bằng độ dài
 * @returns {{ok: boolean, why?: string, msg?: string}}
 */
export function gradeStroke(user, refs, i, tol = LEVELS.normal, drawn = [], k = '') {
  if (user.length < 2 || pathLength(user) < 3) return { ok: false, why: 'tap', msg: 'Nét quá ngắn, hãy kéo ngón tay.' };
  const no = (why, msg) => ({ ok: false, why, msg });
  const done = refs.slice(0, i).map((r, j) => drawn[j] || r), frame = fit(refs, done), s = frame[0];
  const look = looksLike(user, refs[i], tol), swap = (j) => no('order', `Sai thứ tự: đây là nét ${j + 1}, cần viết nét ${i + 1} trước.`);

  if (!look.ok) {
    if (look.rev <= look.max && look.rev < look.fwd) return no('reverse', 'Ngược chiều: hãy kéo từ đầu bên kia.');
    const j = otherStroke(user, refs, i, tol, frame, false);
    if (j > 0) return swap(j);
    return no('shape', look.bend ? 'Nét này có chỗ gập, chưa phải nét thẳng.' : look.kink ? 'Nét này đi thẳng, không gập.' : 'Hình nét chưa đúng.');
  }
  const len = wrongLength(user, refs, i, done, k);
  if (len) return no('ratio', len);
  const u = resample(user, N), side = wrongSide(u, refs, i, done, s, tol), cross = wrongCross(user, refs, i, done, s, tol);
  const j = otherStroke(user, refs, i, tol, frame, true);
  if (j > 0) return swap(j);
  const again = done.findIndex((q) => near(u, resample(q, N)) < 5 * s);
  if (again >= 0 && near(u, resample(refs[i], N).map(([x, y]) => [x * s + frame[1], y * s + frame[2]])) > near(u, resample(done[again], N)) + 5 * s) return no('order', `Nét ${again + 1} viết rồi, giờ đến nét ${i + 1}.`);
  if (side) return no('place', `Nét ${i + 1} cần dời ${SIDE[side.ax][side.to]}, so với nét ${side.j + 1}.`);
  if (cross) return no('cross', cross);

  const ratio = pathLength(user) / pathLength(refs[i]) / (i ? s : 1), small = pathLength(refs[i]) < 24;
  if (ratio < (small ? 0.22 : 0.36) / tol) return no('short', 'Nét này cần dài hơn.');
  if (ratio > (small ? 3.4 : 2.1) * tol) return no('long', 'Nét này cần ngắn hơn.');
  if (tol < 0.9) { // mức khắt khe: luyện chữ cân đối, nét phải gần vị trí mẫu
    const c = center(u), r = center(resample(refs[i], N));
    if (Math.hypot(c[0] - r[0] * s - frame[1], c[1] - r[1] * s - frame[2]) > 20 * tol) return no('place', 'Đọc được, nhưng nét lệch chỗ so với chữ mẫu.');
  }
  return { ok: true };
}

/** Quy số lỗi của cả chữ ra mức nhớ 0..3 cho lịch ôn. */
export function scoreWriting({ strokes, misses, hints }) {
  if (hints >= 2 || (hints === 1 && strokes <= 2)) return 0;
  if (hints === 1) return 1;
  if (misses === 0) return 3;
  return misses <= Math.max(1, Math.round(strokes * 0.3)) ? 2 : 1;
}
