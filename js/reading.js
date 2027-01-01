// Đối chiếu cách đọc của một từ với âm on, kun của từng chữ.
// Vừa để phát hiện cách đọc đáng ngờ, vừa để biết mỗi chữ được đọc theo âm nào.

export const toHira = (s) => s.normalize('NFKC').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const VOICED = Object.fromEntries([...'かがきぎくぐけげこごさざしじすずせぜそぞただちぢつづてでとどはばひびふぶへべほぼ'].map((c, i, a) => (i % 2 ? null : [c, a[i + 1]])).filter(Boolean));
const HALF = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' };
// Đuôi động từ đổi sang dạng ghép: る→り, む→み... (乗り換え → 乗換)
const I_FORM = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };

function forms(r, first) {
  const out = new Map();
  const add = (s, t) => { if (s && !out.has(s)) out.set(s, t); };
  for (const o of r.on) add(toHira(o), 'on');
  for (const k of r.kun) {
    const [stem, oku = ''] = k.replace(/-/g, '').split('.');
    add(stem, 'kun');
    if (oku) {
      add(stem + oku, 'kun');
      const last = oku.at(-1);
      if (I_FORM[last]) add(stem + oku.slice(0, -1) + I_FORM[last], 'kun');
      if (/[えけせてねめれげぜべいきしちみりびぎ]る$/.test(oku)) add(stem + oku.slice(0, -1), 'kun');
    }
  }
  // Biến âm khi ghép từ: âm đầu hóa đục (くち→ぐち), âm cuối thành ngắt (がく→がっ)
  for (const [s, t] of [...out]) {
    const heads = first ? [s[0]] : [s[0], VOICED[s[0]], HALF[s[0]]].filter(Boolean); // đầu từ không hóa đục
    for (const h of heads) {
      add(h + s.slice(1), t);
      if (s.length > 1 && /[つちくきりふ]$/.test(s)) add(h + s.slice(1, -1) + 'っ', t);
    }
  }
  return out;
}

/**
 * @param word    từ như 北口, 乗り換え
 * @param reading cách đọc bằng kana
 * @param table   {chữ: {on: [], kun: []}} của các kanji trong từ
 * @returns mảng [{ch, part, type}] hoặc null khi cách đọc không ghép được từ âm của từng chữ
 */
export function explain(word, reading, table) {
  const w = [...word.normalize('NFKC')], r = toHira(reading).replace(/[\s・]/g, '');
  const cache = {};
  const of = (i) => {
    const ch = w[i] === '々' ? w[i - 1] : w[i];
    const key = ch + (i === 0);
    return table[ch] ? (cache[key] ??= [...forms(table[ch], i === 0)].sort((a, b) => b[0].length - a[0].length)) : null;
  };
  const go = (i, at) => {
    if (i === w.length) return at === r.length ? [] : null;
    const ch = w[i];
    for (let n = Math.min(4, w.length - i); n > 0; n--) { // cụm phải học cả từ, như 日本 trong 日本語
      const whole = w.slice(i, i + n).join(''), say = WHOLE.get(whole);
      if (!say || !r.startsWith(say, at)) continue;
      const rest = go(i + n, at + say.length);
      if (rest) return [{ ch: whole, part: say, type: 'riêng' }, ...rest];
    }
    if (/[ぁ-ゖァ-ヶー]/.test(ch)) {
      if (r[at] !== (ch === 'ー' ? 'ー' : toHira(ch))) return null;
      const rest = go(i + 1, at + 1);
      return rest && [{ ch, part: r[at], type: '' }, ...rest];
    }
    for (const [f, type] of of(i) || []) {
      if (!r.startsWith(f, at)) continue;
      const rest = go(i + 1, at + f.length);
      if (rest) return [{ ch, part: f, type }, ...rest];
    }
    return null;
  };
  return go(0, 0);
}

// Từ thông dụng phải học cách đọc cả cụm, không tách được theo từng chữ.
export const WHOLE = new Map(Object.entries({
  今日: 'きょう', 明日: 'あした', 昨日: 'きのう', 今年: 'ことし', 今朝: 'けさ', 大人: 'おとな', 一人: 'ひとり', 二人: 'ふたり',
  時計: 'とけい', 上手: 'じょうず', 下手: 'へた', 部屋: 'へや', 眼鏡: 'めがね', 果物: 'くだもの', 土産: 'みやげ', お土産: 'おみやげ',
  場所: 'ばしょ', 一日: 'ついたち', 二十日: 'はつか', 日本: 'にほん', 田舎: 'いなか', 風邪: 'かぜ', 迷子: 'まいご', 立ち退き: 'たちのき', 小人: 'こども', 父: 'とう', 母: 'かあ', 兄: 'にい', 姉: 'ねえ',
}));
