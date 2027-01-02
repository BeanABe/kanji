// Tập nói: nghe câu mẫu, nói theo, ghi âm rồi so đường lên xuống giọng với mẫu. Ghi âm chỉ nằm trong máy, không gửi đi đâu.
import { speak, bytes, stop, prep } from './voice.js';
import { hi, bare, kana, romajiLine } from './text.js';

/** Đường cao độ của một đoạn tiếng: mảng log2(Hz), NaN ở chỗ vô thanh. Dùng tự tương quan chuẩn hóa. */
export function contour(x, sr, { lo = 75, hi: top = 480, hop = 0.01 } = {}) {
  const step = Math.round(sr * hop), W = Math.round(sr * 0.032), a = Math.floor(sr / top), b = Math.ceil(sr / lo), out = [];
  let peak = 0;
  for (let i = 0; i < x.length; i += 7) peak = Math.max(peak, Math.abs(x[i]));
  for (let s = 0; s + W + b < x.length; s += step) {
    let e = 0;
    for (let i = 0; i < W; i++) e += x[s + i] ** 2;
    if (Math.sqrt(e / W) < peak * 0.045) { out.push(NaN); continue; }
    let best = 0, lag = 0; const r = [];
    for (let l = a; l <= b; l++) {
      let c = 0, f = 0;
      for (let i = 0; i < W; i += 2) { c += x[s + i] * x[s + i + l]; f += x[s + i + l] ** 2; }
      r[l] = c / Math.sqrt((e / 2) * f + 1e-12);
      if (r[l] > best) { best = r[l]; lag = l; }
    }
    // lấy đỉnh đầu tiên đủ cao để khỏi nhầm xuống một quãng tám
    for (let l = a + 1; l < lag; l++) if (r[l] > best * 0.9 && r[l] >= r[l - 1] && r[l] >= r[l + 1]) { lag = l; break; }
    out.push(best > 0.5 ? Math.log2(sr / lag) : NaN);
  }
  // bỏ các điểm nhảy quãng lẻ loi
  const v = out.filter((y) => !Number.isNaN(y)).sort((p, q) => p - q), mid = v[v.length >> 1] || 0;
  return out.map((y) => (Math.abs(y - mid) > 0.85 ? NaN : y));
}
const trim = (c) => { let a = 0, b = c.length; while (a < b && Number.isNaN(c[a])) a++; while (b > a && Number.isNaN(c[b - 1])) b--; return c.slice(a, b); };
/** Lấp chỗ vô thanh, đưa về trung bình 0 để giọng nam nữ so được với nhau. */
export function shape(c, n = 80) {
  const t = trim(c);
  if (t.filter((y) => !Number.isNaN(y)).length < 6) return null;
  const f = []; let last = t.find((y) => !Number.isNaN(y));
  for (let i = 0; i < t.length; i++) { if (!Number.isNaN(t[i])) { f.push(t[i]); last = t[i]; } else { let j = i; while (j < t.length && Number.isNaN(t[j])) j++; f.push(j < t.length ? last + ((t[j] - last) * 1) / (j - i + 1) : last); last = f[f.length - 1]; } }
  const s = Array.from({ length: n }, (_, i) => { const p = (i * (f.length - 1)) / (n - 1), a = Math.floor(p); return f[a] + ((f[a + 1] ?? f[a]) - f[a]) * (p - a); });
  const sm = s.map((_, i) => { const w = s.slice(Math.max(0, i - 2), i + 3); return w.reduce((p, q) => p + q, 0) / w.length; }), m = sm.reduce((p, q) => p + q, 0) / n;
  return { y: sm.map((v) => v - m), len: t.length };
}
/** So hai đường: canh thời gian co giãn rồi tính tương quan. Trả về {tone: 0..100, pace: tỷ lệ thời gian}. */
export function compare(model, mine) {
  const A = shape(model), B = shape(mine);
  if (!A || !B) return null;
  const n = A.y.length, band = 14, D = Array.from({ length: n }, () => new Float64Array(n).fill(Infinity)), from = Array.from({ length: n }, () => new Int8Array(n));
  for (let i = 0; i < n; i++) for (let j = Math.max(0, i - band); j <= Math.min(n - 1, i + band); j++) {
    const c = Math.abs(A.y[i] - B.y[j]) + Math.abs(i - j) * 0.004, o = i || j ? [i && j ? D[i - 1][j - 1] : Infinity, i ? D[i - 1][j] : Infinity, j ? D[i][j - 1] : Infinity] : [0], k = o.indexOf(Math.min(...o));
    D[i][j] = c + o[k]; from[i][j] = k;
  }
  const P = []; let i = n - 1, j = n - 1;
  while (i || j) { P.push([A.y[i], B.y[j]]); const k = from[i][j]; if (k === 0) { i--; j--; } else if (k === 1) i--; else j--; }
  const ma = P.reduce((s, p) => s + p[0], 0) / P.length, mb = P.reduce((s, p) => s + p[1], 0) / P.length;
  let sab = 0, sa = 0, sb = 0; for (const [a, b] of P) { sab += (a - ma) * (b - mb); sa += (a - ma) ** 2; sb += (b - mb) ** 2; }
  const r = sab / Math.sqrt(sa * sb + 1e-9), flat = Math.sqrt(sb / P.length) < 0.045 && Math.sqrt(sa / P.length) > 0.07;
  return { tone: Math.round(Math.max(0, Math.min(1, (r - 0.1) / 0.8)) * 100), pace: B.len / A.len, flat, a: A.y, b: B.y };
}

export function shadowScreens({ show, on, esc, icon, line, home, logToday, save, flower }) {
  const $ = (id) => document.getElementById(id);
  let ctx = null, rec = null;
  const audio = () => (ctx ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)());
  const decode = async (buf) => { const b = await audio().decodeAudioData(buf); return contour(b.getChannelData(0), b.sampleRate); };
  const path = (y, w = 320, h = 90) => y.map((v, i) => `${i ? 'L' : 'M'}${((i * w) / (y.length - 1)).toFixed(1)} ${(h / 2 - Math.max(-0.45, Math.min(0.45, v)) * h * 0.95).toFixed(1)}`).join('');
  const closeMic = () => { rec?.stream.getTracks().forEach((t) => t.stop()); rec = null; };

  /** list: [[câu Nhật, cách đọc, nghĩa], ...] */
  function shadow(list, back, title = 'Tập nói') {
    let n = 0, done = 0;
    prep(list.map((x) => bare(x[0])));
    const step = () => {
      const x = list[n];
      if (!x) return end();
      const key = bare(x[0]);
      let model = null, mine = null;
      line('talk');
      show(`<div class="lesson wrap shadow"><div class="row top"><button class="icon" id="back" aria-label="Dừng">${icon('close')}</button><div class="bar"><i style="width:${(100 * n) / list.length}%"></i></div><span class="pos">${n + 1}/${list.length}</span></div>
        <div class="sh"><p class="vi">${hi(x[2])}</p><p class="ja" lang="ja">${hi(x[0])}</p><p class="kana" lang="ja">${hi(kana(x[1]))}</p><p class="rj">${hi(romajiLine(x[1]))}</p></div>
        <div class="tone"><svg viewBox="0 0 320 90" preserveAspectRatio="none" role="img" aria-label="Đường lên xuống giọng"><path id="p-a"/><path id="p-b"/></svg><p class="soft" id="leg">Đường lên xuống giọng của câu mẫu</p></div>
        <p class="say" id="say" aria-live="polite">Nghe mẫu, rồi nói theo thành tiếng.</p>
        <div class="row three"><button id="hear">${icon('sound')}Nghe</button><button id="slow">Chậm</button><button id="mic" class="rec">${icon('mic')}<span>Ghi âm</span></button></div>
        <div class="foot row"><button id="me" hidden>Nghe mình nói</button><button class="main" id="next">${n === list.length - 1 ? 'Xong' : 'Câu sau'}</button></div></div>`);
      const say = (m, err) => { const s = $('say'); if (s) { s.textContent = m; s.classList.toggle('err', !!err); } };
      const leave = (f) => () => { stop(); closeMic(); f(); };
      on('back', leave(back)); on('next', leave(() => { done++; n++; step(); }));
      on('hear', () => speak(key)); on('slow', () => speak(key, { rate: 0.7 }));
      const here = key;
      bytes(key).then((b) => b && decode(b)).then((c) => { if (!c || bare(list[n]?.[0] || '') !== here || !$('p-a')) return; model = c; const s = shape(c); if (s) $('p-a').setAttribute('d', path(s.y)); }).catch(() => {});
      speak(key);
      const mic = $('mic');
      mic.onclick = async () => {
        if (rec) { rec.stop(); return; }
        stop();
        try {
          if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotFoundError');
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), chunks = [];
          rec = new MediaRecorder(stream);
          rec.ondataavailable = (e) => chunks.push(e.data);
          rec.onstop = async () => {
            closeMic(); mic.classList.remove('on'); mic.querySelector('span').textContent = 'Ghi lại';
            const blob = new Blob(chunks); mine = blob;
            $('me').hidden = false; $('me').onclick = () => { stop(); new Audio(URL.createObjectURL(blob)).play().catch(() => {}); };
            try {
              const r = compare(model, await decode(await blob.arrayBuffer()));
              if (!r) return say('Chưa nghe rõ tiếng. Nói to hơn, gần điện thoại hơn nhé.', true);
              $('p-b').setAttribute('d', path(r.b)); $('leg').textContent = 'Đường đậm là mẫu, đường chấm là bạn';
              const t = r.flat ? 'Giọng bạn hơi đều, hãy lên xuống rõ hơn theo đường mẫu.' : r.tone >= 75 ? 'Giọng lên xuống rất giống mẫu.' : r.tone >= 45 ? 'Khá giống. Nghe lại chỗ hai đường lệch nhau.' : 'Còn khác mẫu. Bấm Chậm, nghe rồi nhắc từng đoạn.';
              say(`${t}${r.pace > 1.45 ? ' Nói nhanh hơn một chút.' : r.pace < 0.65 ? ' Nói chậm lại một chút.' : ''}`);
            } catch { say('Không đọc được đoạn ghi. Thử ghi lại nhé.', true); }
          };
          rec.start(); mic.classList.add('on'); mic.querySelector('span').textContent = 'Dừng'; say('Đang ghi. Nói xong thì bấm Dừng.');
          setTimeout(() => { if (rec?.state === 'recording') rec.stop(); }, 9000);
        } catch (e) {
          closeMic(); mic.hidden = true;
          say(e.name === 'NotFoundError' ? 'Máy này không có micro dùng được.' : 'Ở đây chưa dùng được micro. Trong app Claude trên điện thoại, hãy mở app bằng trình duyệt Chrome. Giờ bạn vẫn nghe và nói theo được.');
        }
      };
      void mine;
    };
    const end = () => {
      logToday().r++; save();
      show(`<div class="lesson wrap"><div class="done">${flower}<h1>Đã nói ${done} câu</h1><p>${esc(title)}</p></div><div class="foot row"><button id="again">Nói lại</button><button class="main" id="out">Xong</button></div></div>`);
      on('again', () => shadow(list, back, title)); on('out', back);
    };
    step();
  }
  return { shadow };
}
