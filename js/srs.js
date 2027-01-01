// Lịch ôn ngắt quãng. Mỗi chữ có hai thẻ độc lập: r (nhận mặt) và w (viết).

/** Số thứ tự của ngày theo giờ địa phương. */
export function dayNumber(d = new Date()) {
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}

export const newCard = (today) => ({ ivl: 0, ease: 2.3, reps: 0, lapses: 0, due: today });

/** q: 0 quên, 1 khó, 2 được, 3 chắc. Trả về thẻ mới, không sửa thẻ cũ. */
export function review(card, q, today) {
  const c = { ...card };
  if (q === 0) {
    if (c.reps > 0) { c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2); }
    c.reps = 0;
    c.ivl = 0;
    c.due = today;
    return c;
  }
  if (c.reps === 0) c.ivl = 1;
  else if (c.reps === 1) c.ivl = q === 1 ? 2 : 3;
  else c.ivl = Math.max(c.ivl + 1, Math.round(c.ivl * (q === 1 ? 1.2 : c.ease)));
  c.ivl = Math.min(c.ivl, 365);
  if (q === 1) c.ease = Math.max(1.3, c.ease - 0.1);
  if (q === 3) c.ease = Math.min(2.8, c.ease + 0.05);
  c.reps++;
  c.due = today + c.ivl;
  return c;
}

/** Mức nhớ để tô màu: 0 chưa học, 1 mới học, 2 đang nhớ, 3 nhớ chắc. Tính theo thẻ yếu hơn. */
export function level(entry) {
  if (!entry) return 0;
  const m = Math.min(entry.r.ivl, entry.w.ivl);
  return m >= 21 ? 3 : m >= 3 ? 2 : 1;
}

/** Các bước của buổi học hôm nay. */
export function buildQueue(order, cards, today, newCount) {
  const due = (t) => order.filter((k) => cards[k] && cards[k][t].due <= today)
    .sort((a, b) => cards[a][t].due - cards[b][t].due);
  return [
    ...due('r').map((k) => ({ t: 'read', k })),
    ...due('w').map((k) => ({ t: 'write', k })),
    ...order.filter((k) => !cards[k]).slice(0, Math.max(0, newCount)).map((k) => ({ t: 'new', k })),
  ];
}
