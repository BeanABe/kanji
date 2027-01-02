// Tìm chữ theo kanji, romaji, hiragana, katakana, âm Hán Việt hoặc nghĩa tiếng Việt.
// Mọi cách đọc đều đổi về romaji, nên gõ dở "gak" hay "がｋ" vẫn ra kết quả.

const ROWS = {
  '': 'あいうえお', k: 'かきくけこ', s: 'さしすせそ', t: 'たちつてと', n: 'なにぬねの', h: 'はひふへほ',
  m: 'まみむめも', r: 'らりるれろ', g: 'がぎぐげご', z: 'ざじずぜぞ', d: 'だぢづでど', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ',
};
const ONE = { や: 'ya', ゆ: 'yu', よ: 'yo', わ: 'wa', を: 'o', ん: 'n', ゔ: 'vu' };
for (const [c, row] of Object.entries(ROWS)) [...row].forEach((k, i) => { ONE[k] = c + 'aiueo'[i]; });
Object.assign(ONE, { し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', じ: 'ji', ぢ: 'ji', づ: 'zu' });
const TINY = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
const SMALL = { ゃ: 'a', ゅ: 'u', ょ: 'o' };

export const toHiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** Kana sang romaji Hepburn, viết đủ nguyên âm dài (がっこう → gakkou). Ký tự khác giữ nguyên. */
export function toRomaji(kana) {
  const s = [...toHiragana(kana.normalize('NFKC'))];
  let out = '', dbl = false;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === 'っ') { dbl = true; continue; }
    if (s[i] === 'ー') { out += /[aiueo]$/.exec(out)?.[0] ?? ''; continue; }
    let r = ONE[s[i]] ?? s[i];
    const v = TINY[s[i + 1]];
    if (v && /[a-z]/.test(r)) { r = (s[i] === 'う' ? 'w' : /^(shi|chi|ji)$/.test(r) ? r.slice(0, -1) : r.replace(/[aiueo]$/, '')) + v; i++; if (dbl) r = r[0] + r; dbl = false; out += r; continue; }
    const y = SMALL[s[i + 1]];
    if (y && /i$/.test(r)) {
      r = /^(shi|chi|ji)$/.test(r) ? r.slice(0, -1) + y : r.slice(0, -1) + 'y' + y;
      i++;
    }
    if (/^[a-z]/.test(r)) { if (dbl) r = r[0] + r; dbl = false; } // よっ(つ) → yo(ttsu)
    out += r;
  }
  return out;
}

/** Gộp các lối gõ romaji (si/shi, jū/juu/ju, gakko/gakkou) về một dạng để so sánh. */
export function readingKey(s) {
  return toRomaji(s).toLowerCase()
    .normalize('NFD')
    // Bộ gõ Telex đổi "kawa" thành "kăa", "wa" thành "ưa": trả lại chữ w
    .replace(/a\u0306/g, 'aw').replace(/o\u031b/g, 'ow').replace(/u\u031b/g, 'w')
    .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'dd')
    .replace(/[^a-z]/g, '')
    .replace(/tch/g, 'cch')
    .replace(/sy(?=[auo])/g, 'sh').replace(/ty(?=[auo])/g, 'ch').replace(/[zj]y(?=[auo])/g, 'j')
    .replace(/si/g, 'shi').replace(/ti/g, 'chi').replace(/tu/g, 'tsu')
    .replace(/(?<![cs])hu/g, 'fu').replace(/zi|di/g, 'ji').replace(/du/g, 'zu').replace(/wo/g, 'o')
    .replace(/o[ou]+/g, 'o').replace(/uu+/g, 'u').replace(/nn+/g, 'n');
}

const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g;
// Đưa dấu thanh về cuối mỗi tiếng, để "hỏa" và "hoả" là một.
export const viet = (s) => s.toLowerCase().normalize('NFD').split(/[^\p{L}\p{M}]+/u).filter(Boolean)
  .map((w) => w.replace(TONES, '') + (w.match(TONES) || []).join('')).join(' ');
export const plain = (s) => viet(s).replace(/\p{M}/gu, '').replace(/đ/g, 'd');

const split = (s) => s.split(',').map((t) => t.trim()).filter(Boolean);

/** Chuẩn bị sẵn khóa tìm cho từng chữ. */
export function buildIndex(list) {
  return list.map((c) => {
    const own = [...split(c.on), ...split(c.kun)];
    return {
      c,
      // ひと(つ) tìm được bằng cả "hito" lẫn "hitotsu"
      read: [...new Set(own.flatMap((r) => [readingKey(r.replace(/\(.*/, '')), readingKey(r.replace(/[()]/g, ''))]))],
      words: c.words.map((w) => readingKey(w[1])),
      hv: split(c.hv), mean: c.mean, wordMean: c.words.flatMap((w) => [w[2], w[3]]).filter(Boolean),
    };
  });
}

// 3: trùng cả cụm, 2: trùng từ đầu cụm, 1: trùng đầu một tiếng bên trong
function textHit(text, q, norm) {
  const t = norm(text);
  if (t === q) return 3;
  if (t.startsWith(q)) return 2;
  return (' ' + t).includes(' ' + q) ? 1 : 0;
}

/** Trả về các chữ khớp, khớp nhất đứng trước. Ô tìm trống thì trả về tất cả. */
export function search(index, raw) {
  const q = raw.normalize('NFKC').trim();
  if (!q) return index.map((e) => e.c);

  const han = [...q].filter((ch) => /\p{Script=Han}/u.test(ch));
  if (han.length) {
    const own = han.map((ch) => index.find((e) => e.c.k === ch)?.c).filter(Boolean);
    const rest = index.map((e) => e.c).filter((c) => !own.includes(c) && c.words.some((w) => w[0].includes(q)));
    return [...new Set([...own, ...rest])];
  }

  const r = readingKey(q);
  const accented = /[\u0300-\u036f]|đ/.test(q.toLowerCase().normalize('NFD'));
  const norm = accented ? viet : plain;
  const v = norm(q);
  const scored = [];
  for (const e of index) {
    let s = 0;
    const up = (n) => { if (n > s) s = n; };
    if (r) {
      for (const k of e.read) { if (k === r) up(100); else if (k.startsWith(r)) up(70); }
      for (const k of e.words) { if (k === r) up(60); else if (r.length > 1 && k.startsWith(r)) up(40); }
    }
    if (v) {
      for (const t of e.hv) up([0, 0, 75, 95][textHit(t, v, norm)]);
      up([0, 50, 65, 90][textHit(e.mean, v, norm)]);
      // gõ "hoa" thì 花 (Hoa) đứng trước 火 (Hỏa)
      if ([...e.hv, e.mean].some((t) => t.toLowerCase().normalize('NFC') === q.toLowerCase().normalize('NFC'))) up(98);
      if (v.length > 1) for (const t of e.wordMean) up([0, 20, 30, 45][textHit(t, v, norm)]);
    }
    if (s) scored.push([s, e.c]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
