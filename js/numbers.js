// Tìm chỗ đặt số thứ tự nét: sát điểm đầu nét nhưng không đè lên nét nào hay số nào khác.

// Nửa chiều cao và nửa chiều rộng của số, theo cỡ k
const H = 3.1, halfW = (n) => (n > 9 ? 4.9 : 2.5);
/** Cỡ số so với bình thường: chữ trên 9 nét dùng số nhỏ hơn. */
export const numberScale = (count) => (count > 9 ? 0.86 : 1);
export const PAD = 9; // chừa lề quanh ô 109 để số có chỗ nằm ngoài chữ

const gapTo = (x, y, w, h, q) => Math.hypot(Math.max(Math.abs(q[0] - x) - w, 0), Math.max(Math.abs(q[1] - y) - h, 0));

/** Khoảng hở nhỏ nhất giữa số n đặt ở (x, y) và thân các nét. Âm là bị đè. */
export function clearance(x, y, n, ink, half, k = 1) {
  let m = Infinity;
  for (const q of ink) { const g = gapTo(x, y, halfW(n) * k, H * k, q); if (g < m) m = g; }
  return m - half;
}

/** Điểm dày đặc trên mọi nét, để đo khoảng cách. */
export function inkPoints(strokes) {
  const out = [];
  for (const s of strokes) for (let i = 1; i < s.length; i++) {
    const [a, b] = [s[i - 1], s[i]], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2));
    for (let t = 0; t <= k; t++) out.push([a[0] + ((b[0] - a[0]) * t) / k, a[1] + ((b[1] - a[1]) * t) / k]);
  }
  return out;
}

// Đường dẫn từ đầu nét a tới số có đi ngang qua nét khác không (bỏ qua chỗ sát đầu nét).
function crosses(a, x, y, ink, half) {
  const dx = x - a[0], dy = y - a[1], l2 = dx * dx + dy * dy;
  let n = 0;
  for (const q of ink) {
    const qx = q[0] - a[0], qy = q[1] - a[1];
    if (qx * qx + qy * qy < 20) continue;
    const t = (qx * dx + qy * dy) / l2;
    if (t > 0 && t < 1 && Math.hypot(qx - t * dx, qy - t * dy) < half) n++;
  }
  return n;
}

/**
 * @param strokes các nét đã lấy mẫu điểm
 * @param half    nửa bề dày nét
 * @returns tâm của từng số [{x, y}]
 */
export function placeNumbers(strokes, half) {
  const k = numberScale(strokes.length), h = H * k, ink = inkPoints(strokes), starts = strokes.map((s) => s[0]);
  const spots = strokes.map((s, i) => {
    const a = s[0], b = s[Math.min(5, s.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const back = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], n = i + 1, w = halfW(n) * k, list = [];
    for (let r = 5; r <= 26; r += 1.25) for (let t = 0; t < 24; t++) {
      const ux = Math.cos((t * Math.PI) / 12), uy = Math.sin((t * Math.PI) / 12);
      const x = a[0] + ux * r, y = a[1] + uy * r;
      if (x - w < -PAD || x + w > 109 + PAD || y - h < -PAD || y + h > 109 + PAD) continue;
      const gap = clearance(x, y, n, ink, half, k);
      let cost = r * 0.7 + (1 - (ux * back[0] + uy * back[1])) * 1.3; // gần điểm đầu, ưu tiên phía sau nét
      if (gap < 0.9) cost += 12 + (0.9 - gap) * 14;
      for (let j = 0; j < starts.length; j++) { // đừng gần đầu nét khác hơn đầu nét của mình
        if (j !== i && Math.hypot(x - starts[j][0], y - starts[j][1]) < r + 1) cost += 5;
      }
      if (r > 7 && gap >= 0 && crosses(a, x, y, ink, half)) cost += 7;
      list.push({ x, y, cost });
    }
    return list.sort((p, q) => p.cost - q.cost).slice(0, 90);
  });
  const clash = (p, i, q, j) => Math.abs(p.x - q.x) < (halfW(i + 1) + halfW(j + 1)) * k + 1 && Math.abs(p.y - q.y) < 2 * h + 0.6;
  // Đường dẫn của số i có chạy qua số j không
  const through = (p, i, q, j) => {
    const a = starts[i];
    if (Math.hypot(p.x - a[0], p.y - a[1]) <= 8) return false;
    for (let t = 0; t <= 0.8; t += 0.1) {
      if (gapTo(q.x, q.y, halfW(j + 1) * k, h, [a[0] + (p.x - a[0]) * t, a[1] + (p.y - a[1]) * t]) < 0.5) return true;
    }
    return false;
  };
  const pick = spots.map((l) => l[0]);
  for (let pass = 0; pass < 6; pass++) {
    let moved = false;
    spots.forEach((list, i) => {
      let best = null, low = Infinity;
      for (const p of list) {
        let c = p.cost;
        for (let j = 0; j < pick.length && c < low; j++) {
          if (j === i) continue;
          if (clash(p, i, pick[j], j)) c += 30;
          else if (through(p, i, pick[j], j) || through(pick[j], j, p, i)) c += 9;
        }
        if (c < low) { low = c; best = p; }
      }
      if (best !== pick[i]) { pick[i] = best; moved = true; }
    });
    if (!moved) break;
  }
  return pick.map(({ x, y }) => ({ x: +x.toFixed(1), y: +y.toFixed(1) }));
}

/** Bề dày nét trong hình có đánh số: chữ nhiều nét thì vẽ mảnh hơn để lấy chỗ. */
export const numberedWidth = (count) => (count > 16 ? 2.4 : count > 9 ? 3 : 3.8);
