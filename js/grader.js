// Chấm một nét viết tay so với nét mẫu. Hệ tọa độ: ô vuông 109 x 109 của KanjiVG.
// Hàm thuần, không đụng tới giao diện, nên test được bằng Node.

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

const center = (p) => [
  p.reduce((s, q) => s + q[0], 0) / p.length,
  p.reduce((s, q) => s + q[1], 0) / p.length,
];

/** Độ lệch hình dạng sau khi bỏ vị trí và kích thước. 0 là trùng khít. */
function shapeError(u, r) {
  const cu = center(u), cr = center(r);
  const lu = pathLength(u) || 1, lr = pathLength(r) || 1;
  let s = 0;
  for (let i = 0; i < u.length; i++) {
    s += Math.hypot(
      (u[i][0] - cu[0]) / lu - (r[i][0] - cr[0]) / lr,
      (u[i][1] - cu[1]) / lu - (r[i][1] - cr[1]) / lr,
    );
  }
  return s / u.length;
}

/** Mức chấm: số càng lớn càng dễ. */
export const LEVELS = { easy: 1.35, normal: 1, strict: 0.72 };

function compare(user, ref, tol) {
  const u = resample(user, ref.length);
  const lr = pathLength(ref);
  const short = lr < 24; // nét chấm: ngón tay khó viết chuẩn, nên nới hơn
  const cu = center(u), cr = center(ref);
  const ratio = pathLength(user) / lr;
  const hi = (short ? 2.6 : 1.55) * (tol > 1 ? 1.1 : 1);
  const lo = (short ? 0.35 : 0.6) / (tol > 1 ? 1.1 : 1);
  const maxShape = (short ? 0.17 : 0.13) * tol;
  const fwd = shapeError(u, ref);
  const rev = shapeError([...u].reverse(), ref);
  const dx = cu[0] - cr[0], dy = cu[1] - cr[1];
  const placed = Math.hypot(dx, dy) <= 17 * tol;
  return { ratio, hi, lo, fwd, rev, maxShape, dx, dy, placed,
    ok: placed && fwd <= maxShape && ratio >= lo && ratio <= hi };
}

const heading = (p) => {
  const a = p[0], b = p[p.length - 1], l = dist(a, b) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

/**
 * So độ dài với các nét song song đã viết. Nhờ đó phân biệt được 土 với 士,
 * hoặc 三 viết ba vạch bằng nhau.
 */
function relativeLength(user, refs, i, drawn) {
  const hi = heading(refs[i]);
  for (let j = 0; j < i; j++) {
    if (!drawn[j]) continue;
    const hj = heading(refs[j]);
    if (hi[0] * hj[0] + hi[1] * hj[1] < 0.95) continue;
    const want = pathLength(refs[i]) / pathLength(refs[j]);
    const got = pathLength(user) / pathLength(drawn[j]);
    if (want >= 1.3 && got < 1.05) return { ok: false, why: 'ratio', msg: `Nét ${i + 1} phải dài hơn nét ${j + 1}.` };
    if (want <= 0.77 && got > 0.95) return { ok: false, why: 'ratio', msg: `Nét ${i + 1} phải ngắn hơn nét ${j + 1}.` };
  }
  return { ok: true };
}

/**
 * Chữ nhiều nét có các nét song song sát nhau (言, 書). Nét vừa viết hợp với nét i,
 * nhưng nếu nằm gần như trùng một nét khác thì người viết đang viết nét kia.
 * Trừ trước độ lệch chung của cả chữ, để ai viết hơi cao hay thấp không bị bắt oan.
 */
function mistaken(user, refs, i, tol, drawn) {
  let ox = 0, oy = 0, n = 0;
  for (let j = 0; j < i; j++) {
    if (!drawn[j]) continue;
    const a = center(resample(drawn[j], refs[j].length)), b = center(refs[j]);
    ox += a[0] - b[0]; oy += a[1] - b[1]; n++;
  }
  if (n) { ox /= n; oy /= n; }
  const u = center(resample(user, refs[i].length));
  const off = (k) => { const r = center(refs[k]); return Math.hypot(u[0] - ox - r[0], u[1] - oy - r[1]); };
  const mine = off(i);
  if (mine < 4) return -1;
  for (let j = 0; j < refs.length; j++) {
    if (j !== i && off(j) < 0.35 * mine && compare(user, refs[j], tol).ok) return j;
  }
  return -1;
}

/**
 * @param user  dãy điểm [[x, y], ...] người dùng vừa viết
 * @param refs  toàn bộ nét mẫu của chữ
 * @param i     nét đang cần viết (từ 0)
 * @param drawn các nét người dùng đã viết đúng trước đó (không bắt buộc)
 * @returns {{ok: boolean, why?: string, msg?: string}}
 */
export function gradeStroke(user, refs, i, tol = LEVELS.normal, drawn = []) {
  if (user.length < 2 || pathLength(user) < 3) {
    return { ok: false, why: 'tap', msg: 'Nét quá ngắn, hãy kéo ngón tay.' };
  }
  const c = compare(user, refs[i], tol);
  if (c.ok) {
    const j = mistaken(user, refs, i, tol, drawn);
    if (j > i) return { ok: false, why: 'order', msg: `Sai thứ tự: đây là nét ${j + 1}, cần viết nét ${i + 1} trước.` };
    if (j >= 0) return { ok: false, why: 'order', msg: `Nét ${j + 1} viết rồi, giờ đến nét ${i + 1}.` };
    return relativeLength(user, refs, i, drawn);
  }

  for (let j = i + 1; j < refs.length; j++) {
    if (compare(user, refs[j], tol).ok) {
      return { ok: false, why: 'order', msg: `Sai thứ tự: đây là nét ${j + 1}, cần viết nét ${i + 1} trước.` };
    }
  }
  if (c.fwd > c.maxShape && c.rev <= c.maxShape && c.placed) {
    return { ok: false, why: 'reverse', msg: 'Ngược chiều: hãy kéo từ đầu bên kia.' };
  }
  if (c.fwd > c.maxShape) return { ok: false, why: 'shape', msg: 'Hình nét chưa đúng.' };
  if (c.ratio < c.lo) return { ok: false, why: 'short', msg: 'Nét này cần dài hơn.' };
  if (c.ratio > c.hi) return { ok: false, why: 'long', msg: 'Nét này cần ngắn hơn.' };
  const side = Math.abs(c.dx) > Math.abs(c.dy)
    ? (c.dx > 0 ? 'sang phải' : 'sang trái')
    : (c.dy > 0 ? 'xuống dưới' : 'lên trên');
  return { ok: false, why: 'place', msg: `Nét đúng hình nhưng lệch ${side}.` };
}

/** Quy số lỗi của cả chữ ra mức nhớ 0..3 cho lịch ôn. */
export function scoreWriting({ strokes, misses, hints }) {
  if (hints >= 2 || (hints === 1 && strokes <= 2)) return 0;
  if (hints === 1) return 1;
  if (misses === 0) return 3;
  return misses <= Math.max(1, Math.round(strokes * 0.3)) ? 2 : 1;
}
