import test from 'node:test';
import assert from 'node:assert/strict';
import { KANJI } from '../js/data.js';
import { gradeStroke, scoreWriting } from '../js/grader.js';

// Số ngẫu nhiên có hạt giống, để test luôn cho cùng kết quả.
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Giả lập chữ viết bằng ngón tay: cả chữ xê dịch, co giãn, nghiêng nhẹ, nét run.
function sloppy(p, r, s = 1) {
  const a = (r() - 0.5) * 0.2 * s, k = 1 + (r() - 0.5) * 0.3 * s;
  const dx = (r() - 0.5) * 14 * s, dy = (r() - 0.5) * 14 * s;
  const cx = p.reduce((t, q) => t + q[0], 0) / p.length;
  const cy = p.reduce((t, q) => t + q[1], 0) / p.length;
  return p.map(([x, y]) => {
    const u = (x - cx) * k, v = (y - cy) * k;
    return [cx + dx + u * Math.cos(a) - v * Math.sin(a) + (r() - 0.5) * s,
      cy + dy + u * Math.sin(a) + v * Math.cos(a) + (r() - 0.5) * s];
  });
}
const get = (k) => KANJI.find((x) => x.k === k);

test('nét mẫu luôn được chấm đúng', () => {
  for (const c of KANJI) c.p.forEach((s, i) => assert.ok(gradeStroke(s, c.p, i, 0.72, c.p).ok, c.k + (i + 1)));
});

test('nét viết tay hơi lệch vẫn được nhận', () => {
  const r = rng(7);
  let bad = 0, n = 0; const who = {};
  for (let t = 0; t < 60; t++) for (const c of KANJI) { const drawn = []; c.p.forEach((s, i) => {
    n++;
    drawn.push(sloppy(s, r));
    if (!gradeStroke(drawn[i], c.p, i, 1, drawn, c.k).ok) { bad++; who[c.k + (i + 1)] = (who[c.k + (i + 1)] || 0) + 1; }
  }); }
  console.log('từ chối nhầm', (100 * bad / n).toFixed(2) + '%', who);
  // nét máy làm méo ngẫu nhiên, từng nét xê dịch riêng tới 7 đơn vị; số đo trên chữ người viết thật nằm ở hand.test.js
  assert.ok(bad / n < 0.03);
});

test('cả chữ viết lệch hoặc nhỏ hơn mẫu vẫn được nhận', () => {
  const bad = [];
  for (const c of KANJI) for (const [k, dx, dy] of [[0.85, 0, 0], [1.1, 0, 0], [1, 9, 0], [1, 0, 9], [1, -7, -7], [0.9, 5, 6]]) {
    const all = c.p.map((s) => s.map(([x, y]) => [54.5 + (x - 54.5) * k + dx, 54.5 + (y - 54.5) * k + dy]));
    all.forEach((s, i) => { const g = gradeStroke(s, c.p, i, 1, all); if (!g.ok) bad.push(`${c.k}${i + 1} ${k},${dx},${dy}: ${g.msg}`); });
  }
  assert.deepEqual(bad, []);
});

test('viết ngược chiều bị bắt', () => {
  for (const c of KANJI) c.p.forEach((s, i) => {
    assert.equal(gradeStroke([...s].reverse(), c.p, i, 1.35).ok, false, c.k + (i + 1));
  });
});

test('viết sai thứ tự bị bắt', () => {
  const miss = [];
  for (const c of KANJI) for (let i = 0; i < c.p.length; i++) for (let j = 0; j < c.p.length; j++) {
    // chấm nằm sát nhau (bốn chấm của 駅, 電, ba chấm của 学) viết chấm nào trước thì mặt chữ vẫn vậy
const len = (p) => Math.hypot(p[23][0] - p[0][0], p[23][1] - p[0][1]), tiny = len(c.p[i]) < 24 && len(c.p[j]) < 24 && Math.hypot(c.p[i][12][0] - c.p[j][12][0], c.p[i][12][1] - c.p[j][12][1]) < 24;
    // nét đầu viết ở đâu cũng được, nên nét giống hệt nằm cạnh (駅 nét 1 và 3) thì chưa biết là nhầm
    const first = i === 0 && Math.hypot(c.p[0][12][0] - c.p[j][12][0], c.p[0][12][1] - c.p[j][12][1]) < 25;
    if (i !== j && !tiny && !first && gradeStroke(c.p[j], c.p, i).ok) miss.push(`${c.k}: nét ${j + 1} được nhận thành nét ${i + 1}`);
  }
  assert.deepEqual(miss, []);
});

test('báo đúng loại lỗi', () => {
  const ten = get('十').p;
  assert.equal(gradeStroke(ten[1], ten, 0).why, 'order');
  assert.equal(gradeStroke([...ten[0]].reverse(), ten, 0).why, 'reverse');
  assert.equal(gradeStroke([[50, 50], [50.5, 50]], ten, 0).why, 'tap');
});

test('phân biệt chữ dễ nhầm', () => {
  const same = (a, b) => get(a).p.every((s, i) => gradeStroke(s, get(b).p, i).ok);
  assert.equal(same('人', '入'), false);
  assert.equal(same('入', '人'), false);
  // 土 viết thành 士 (vạch trên dài, vạch dưới ngắn) phải bị từ chối
  const p = get('土').p;
  const scale = (st, k) => { const m = (st[0][0] + st[23][0]) / 2; return st.map(([x, y]) => [m + (x - m) * k, y]); };
  const top = scale(p[0], 1.4), base = scale(p[2], 0.7);
  assert.equal(gradeStroke(base, p, 2, 1, [top, p[1]], '土').why, 'ratio');
  // 三 viết ba vạch dài bằng nhau vẫn đọc là 三
  const san = get('三').p;
  assert.equal(gradeStroke(scale(san[2], 0.75), san, 2, 1, [scale(san[0], 1.3), san[1]], '三').ok, true);
});

test('điểm viết', () => {
  assert.equal(scoreWriting({ strokes: 8, misses: 0, hints: 0 }), 3);
  assert.equal(scoreWriting({ strokes: 8, misses: 2, hints: 0 }), 2);
  assert.equal(scoreWriting({ strokes: 8, misses: 5, hints: 0 }), 1);
  assert.equal(scoreWriting({ strokes: 8, misses: 2, hints: 1 }), 1);
  assert.equal(scoreWriting({ strokes: 8, misses: 9, hints: 3 }), 0);
});
