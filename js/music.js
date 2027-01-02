// Nhạc nền nhẹ cho màn hình chào và trang mở đầu. Giai điệu viết riêng cho app, máy tự tạo tiếng nên không cần tải file.
// Âm giai ヨナ抜き長音階 (bỏ nốt thứ 4 và thứ 7: Fa Sol La Đô Rê), thứ âm giai của nhiều bài đồng dao Nhật
// (cur-ren.repo.nii.ac.jp/record/734). Tiếng gảy như đàn koto: thuật toán Karplus-Strong. Nhịp 66, 12 ô nhịp, lặp vòng.
const BEAT = 60 / 66, BARS = 12;
export const LOOP = BEAT * 4 * BARS; // giây
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// [nốt MIDI, độ dài tính bằng phách]; 0 là nghỉ
export const TUNE = [
  [69, 1], [72, 1], [74, 1.5], [72, 0.5], [69, 1], [67, 1], [65, 2], [74, 1], [72, 1], [69, 1.5], [67, 0.5], [67, 3], [0, 1],
  [69, 1], [72, 1], [74, 1], [77, 1], [74, 1.5], [72, 0.5], [69, 2], [67, 1], [69, 1], [72, 1], [69, 1], [67, 2], [72, 2],
  [77, 1.5], [74, 0.5], [72, 1], [74, 1], [72, 1], [69, 1], [67, 1], [69, 1], [62, 1], [65, 1], [67, 1], [69, 1], [65, 3], [0, 1],
];
// Hợp âm mỗi ô nhịp: nốt trầm rồi ba nốt rải
export const CHORDS = [[41, 60, 65, 69], [38, 57, 62, 65], [46, 58, 62, 65], [48, 55, 60, 64], [41, 60, 65, 69], [38, 57, 62, 65],
  [43, 58, 62, 67], [48, 55, 60, 64], [46, 58, 62, 65], [45, 60, 65, 69], [43, 58, 62, 67], [41, 57, 60, 65]];

// Một tiếng gảy dây
function pluck(ctx, f, soft) {
  const sr = ctx.sampleRate, n = Math.round(sr * 3.4), buf = ctx.createBuffer(1, n, sr), y = buf.getChannelData(0);
  const N = sr / f, d = N - 0.5, i0 = Math.floor(d), fr = d - i0, keep = 0.5 ** (1 / (f * 0.85)); // tắt dần: còn một nửa sau 0,85 giây
  let seed = Math.round(f * 97), last = 0, low = 0;
  const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
  for (let k = 0; k < n; k++) {
    let x = 0;
    if (k < N) { last += (noise() - last) * (1 - soft); low += (last - low) * (1 - soft); x = low; } // lọc hai lần cho tiếng gảy êm, không gắt
    const at = (q) => (q >= 0 ? y[q] : 0), a = at(k - i0) * (1 - fr) + at(k - i0 - 1) * fr, b = at(k - i0 - 1) * (1 - fr) + at(k - i0 - 2) * fr;
    y[k] = x + keep * 0.5 * (a + b);
  }
  let top = 0; for (const v of y) top = Math.max(top, Math.abs(v));
  for (let k = 0; k < n; k++) y[k] *= Math.min(1, k / (sr * 0.006)) * Math.min(1, (n - k) / (sr * 0.3)) / top;
  return buf;
}

/** Dựng trọn một vòng nhạc vào bộ đệm; đuôi vang của ô cuối được cộng vào đầu vòng nên lặp không có chỗ nối. */
export async function renderLoop(rate = 32000) {
  const tail = 4, ctx = new OfflineAudioContext(2, Math.ceil((LOOP + tail) * rate), rate), made = new Map();
  const out = ctx.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = 4200; out.connect(ctx.destination);
  const room = ctx.createConvolver(), wet = ctx.createGain(), ir = ctx.createBuffer(2, rate * 2, rate); let s = 7;
  for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let l = 0; for (let i = 0; i < q.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; l += (s / 0x3fffffff - 1 - l) * 0.35; q[i] = l * Math.exp(-i / rate * 3.2); } }
  room.buffer = ir; wet.gain.value = 0.32; room.connect(wet); wet.connect(out);
  // tính sẵn từng tiếng, nghỉ giữa các tiếng để hình không bị khựng
  for (const [m, soft] of [...TUNE.filter(([m]) => m).map(([m]) => [m, 0.6]), ...CHORDS.flatMap((c) => c.map((m, i) => [m, i ? 0.78 : 0.8]))]) if (!made.has(m + '/' + soft)) { made.set(m + '/' + soft, pluck(ctx, hz(m), soft)); await new Promise((r) => setTimeout(r, 12)); }
  const note = (m, t, vol, pan, soft) => {
    const key = m + '/' + soft;
    const b = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); b.buffer = made.get(key); g.gain.value = vol; p.pan.value = pan;
    b.connect(g); g.connect(p); p.connect(out); p.connect(room); b.start(t);
  };
  let t = 0;
  for (const [m, len] of TUNE) { if (m) note(m, t * BEAT, 0.5, 0.12, 0.6); t += len; }
  CHORDS.forEach((c, bar) => {
    const at = bar * 4 * BEAT; note(c[0], at, 0.34, -0.15, 0.8);
    [1, 2, 3, 2, 1, 2, 3].forEach((k, i) => note(c[k], at + (i + 1) * BEAT / 2, 0.13 + (i === 3 ? 0.03 : 0), -0.3, 0.78));
    for (const m of c.slice(1)) for (const off of [-3, 3]) { // nền mỏng, vào và ra thật chậm
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = off;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.018, at + 1.4); g.gain.setValueAtTime(0.018, at + 4 * BEAT - 0.6); g.gain.linearRampToValueAtTime(0, at + 4 * BEAT + 1.2);
      o.connect(g); g.connect(out); g.connect(room); o.start(at); o.stop(at + 4 * BEAT + 1.3);
    }
  });
  const full = await ctx.startRendering(), n = Math.round(LOOP * rate), loop = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: rate });
  let top = 0;
  for (let c = 0; c < 2; c++) {
    const a = full.getChannelData(c), b = loop.getChannelData(c); b.set(a.subarray(0, n));
    for (let i = n; i < a.length; i++) b[i - n] += a[i];
    for (const v of b) top = Math.max(top, Math.abs(v));
  }
  for (let c = 0; c < 2; c++) { const b = loop.getChannelData(c); for (let i = 0; i < n; i++) b[i] *= 0.9 / top; }
  return loop;
}

/** Bật, tắt nhạc. want() cho biết người dùng có muốn nghe không. */
export function player(want) {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, vol = null, src = null, loop = null, on = false;
  async function play() {
    if (!AC || !want()) return;
    on = true;
    try {
      if (!ctx) { ctx = new AC(); vol = ctx.createGain(); vol.gain.value = 0; vol.connect(ctx.destination); }
      // trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên; gọi resume() ngay trong lần chạm đó
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      loop ??= renderLoop();
      const b = await loop;
      if (!on) return;
      if (!src) { src = ctx.createBufferSource(); src.buffer = b; src.loop = true; src.connect(vol); src.start(); }
      const t = ctx.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(vol.gain.value, t); vol.gain.linearRampToValueAtTime(0.42, t + 1.6);
    } catch { on = false; }
  }
  function stop(fade = 0.7) {
    on = false;
    if (!ctx || !src) return;
    const t = ctx.currentTime, old = src; src = null;
    vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(vol.gain.value, t); vol.gain.linearRampToValueAtTime(0, t + fade); old.stop(t + fade);
  }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume().catch(() => {}); });
  return { play, stop, get blocked() { return on && !!ctx && ctx.state !== 'running'; }, get playing() { return !!src && on && ctx.state === 'running'; } };
}
