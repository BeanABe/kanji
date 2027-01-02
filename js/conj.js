// Chia thể động từ, tính từ, danh từ ở trình độ N5.
// Loại từ: '5' nhóm 1, '1' nhóm 2, 'k' 来る, 's' する (nhóm 3), 'i' tính từ い, 'na' tính từ な, 'n' danh từ.
// Thể: p = lịch sự, s = thân mật; có 'p' sau đó là quá khứ; + khẳng định, - phủ định; 'te' thể て.

export const FORMS = {
  'p+': 'khẳng định', 'p-': 'phủ định', 'pp+': 'quá khứ', 'pp-': 'quá khứ phủ định',
  's+': 'khẳng định', 's-': 'phủ định', 'sp+': 'quá khứ', 'sp-': 'quá khứ phủ định', te: 'thể て',
};
const ROW = { う: 'いわ', く: 'きか', ぐ: 'ぎが', す: 'しさ', つ: 'ちた', ぬ: 'にな', ぶ: 'びば', む: 'みま', る: 'りら' };
const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
const past = (te) => te.slice(0, -1) + (te.at(-1) === 'て' ? 'た' : 'だ');

/** Ba thân từ của động từ: [trước ます, trước ない, thể て]. */
function verb(w, cls) {
  const s = w.slice(0, -1), e = w.at(-1);
  if (cls === '1') return [s, s, s + 'て'];
  if (cls === 's') { const h = w.slice(0, -2); return [h + 'し', h + 'し', h + 'して']; }
  if (cls === 'k') { const h = w.slice(0, -2); return w.endsWith('くる') ? [h + 'き', h + 'こ', h + 'きて'] : [s, s, s + 'て']; }
  const te = /(行|^い)く$/.test(w) ? s + 'って' : s + TE[e];
  return [s + ROW[e][0], s + ROW[e][1], te];
}

export function conj(w, cls, form) {
  if (cls === 'i') {
    const s = w === 'いい' ? 'よ' : w.slice(0, -1);
    return { 'p+': w + 'です', 'p-': s + 'くないです', 'pp+': s + 'かったです', 'pp-': s + 'くなかったです',
      's+': w, 's-': s + 'くない', 'sp+': s + 'かった', 'sp-': s + 'くなかった', te: s + 'くて' }[form];
  }
  if (cls === 'na' || cls === 'n') {
    return w + { 'p+': 'です', 'p-': 'じゃありません', 'pp+': 'でした', 'pp-': 'じゃありませんでした',
      's+': 'だ', 's-': 'じゃない', 'sp+': 'だった', 'sp-': 'じゃなかった', te: 'で' }[form];
  }
  const [i, a, te] = verb(w, cls);
  const nai = w === 'ある' ? '' : a;
  return { 'p+': i + 'ます', 'p-': i + 'ません', 'pp+': i + 'ました', 'pp-': i + 'ませんでした',
    's+': w, 's-': nai + 'ない', 'sp+': past(te), 'sp-': nai + 'なかった', te }[form];
}

/** Các dạng sai mà người học hay viết nhầm. */
export function mistakes(w, cls, form) {
  const s = w.slice(0, -1);
  if (cls === 'i') {
    // 暖か, 赤, 黄色 tự nó cũng là từ thật: 暖かでした không sai, nên không dùng làm phương án sai
    const real = /(か|色)い$|^[赤青白黒丸]い$/.test(w);
    return { 'p+': [real ? w + 'ます' : s + 'です', w + 'だ'], 'p-': [w + 'じゃありません', real ? s + 'いないです' : s + 'じゃないです'], 'pp+': [w + 'でした', real ? s + 'いかったです' : s + 'でした'], 'pp-': [w + 'じゃありませんでした', s + 'くないでした'],
      's+': [w + 'だ'], 's-': [w + 'じゃない', s + 'ない'], 'sp+': [w + 'だった', s + 'いかった'], 'sp-': [w + 'じゃなかった', s + 'くないかった'], te: [w + 'で', s + 'いて'] }[form];
  }
  if (cls === 'na' || cls === 'n') {
    const h = w.endsWith('い') ? s : w;
    return { 'p+': [w + 'なです', w + 'いです'], 'p-': [h + 'くないです', w + 'ません'], 'pp+': [h + 'かったです', w + 'ですた'], 'pp-': [h + 'くなかったです', w + 'ませんでした'],
      's+': [w + 'い'], 's-': [h + 'くない', w + 'ない'], 'sp+': [h + 'かった', w + 'た'], 'sp-': [h + 'くなかった', w + 'なかった'], te: [h + 'くて', w + 'て'] }[form];
  }
  const [i, a] = verb(w, cls), e = w.at(-1);
  const five = cls === '5';
  const x = five ? s : s + 'り'; // nhóm 1 chia như nhóm 2, và ngược lại
  return { 'p+': [x + 'ます', w + 'ます'], 'p-': [x + 'ません', w + 'ません'], 'pp+': [x + 'ました', w + 'ました'], 'pp-': [x + 'ませんでした', i + 'ますでした'],
    's+': five ? [s + 'る', i + 'る'] : [i + 'う', i + 'す'], 's-': five ? [i + 'ない', w + 'ない'] : [s + 'らない', w + 'ない'],
    'sp+': five ? [i + 'た', w + 'た'] : [s + 'った', w + 'た'], 'sp-': five ? [i + 'なかった', a + 'ないた'] : [s + 'らなかった', a + 'ないた'],
    te: five ? [i + 'て', s + (TE[e] === 'って' ? 'んで' : 'って')] : [s + 'って', w + 'て'] }[form];
}

const shuffle = (a, r = Math.random) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/**
 * Một câu hỏi chia thể bốn lựa chọn: một đúng, hai dạng sai hay gặp, còn lại là thể khác của chính từ đó.
 * @param word [từ, cách đọc, nghĩa, loại]
 */
export function question(word, form, forms, r = Math.random) {
  const [w, , , cls] = word, answer = conj(w, cls, form);
  const all = new Set(Object.keys(FORMS).map((f) => conj(w, cls, f)));
  const wrong = [...new Set(mistakes(w, cls, form))].filter((x) => x !== answer && !all.has(x));
  const other = shuffle([...new Set(forms.map((f) => conj(w, cls, f)))].filter((x) => x !== answer), r);
  const rest = shuffle([...all].filter((x) => x !== answer && !other.includes(x)), r);
  const pick = [...new Set([...other.slice(0, 1), ...wrong.slice(0, 2), ...other.slice(1), ...wrong.slice(2), ...rest])].slice(0, 3);
  return { word, form, answer, options: shuffle([answer, ...pick], r) };
}
export { shuffle };
