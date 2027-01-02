// Gộp tiến độ của hai máy: từng mục lấy bên đi xa hơn, không bên nào bị mất.
const card = (a, b) => (!a ? b : !b ? a : (b.reps + b.lapses > a.reps + a.lapses || (b.reps + b.lapses === a.reps + a.lapses && b.due > a.due)) ? b : a);
const keys = (a = {}, b = {}) => [...new Set([...Object.keys(a), ...Object.keys(b)])];
const each = (a, b, f) => Object.fromEntries(keys(a, b).map((k) => [k, f(a?.[k], b?.[k])]));
const best = (x, y) => (!x ? y : !y ? x : { best: Math.max(x.best, y.best), n: Math.max(x.n, y.n) });
/** a: máy này, b: nơi kia. Cài đặt giữ của máy này, trừ khi máy này chưa từng làm quen. */
export function merge(a, b) {
  const seen = new Set(a.exam.map((e) => e.at));
  return {
    ...a,
    cards: each(a.cards, b.cards, (x, y) => (!x ? y : !y ? x : { r: card(x.r, y.r), w: card(x.w, y.w) })),
    kana: each(a.kana, b.kana, card), vocab: each(a.vocab, b.vocab, card),
    gram: each(a.gram, b.gram, best), talk: each(a.talk, b.talk, best),
    trip: each(a.trip, b.trip, (x, y) => ({ ...y, ...x, ...(x?.stamp && y?.stamp ? { stamp: Math.min(x.stamp, y.stamp) } : {}) })),
    exam: [...a.exam, ...b.exam.filter((e) => !seen.has(e.at))].sort((x, y) => x.at - y.at).slice(-40),
    fav: { ...b.fav, ...a.fav },
    log: each(a.log, b.log, (x, y) => (!x ? y : !y ? x : Object.fromEntries(['n', 'r', 'v', 'p', 'k'].map((k) => [k, Math.max(x[k] || 0, y[k] || 0)])))),
    set: a.set.met ? a.set : { ...b.set },
  };
}
