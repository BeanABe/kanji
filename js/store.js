// Sổ từ. Trong Claude: lưu ở kho riêng của người dùng, mở máy nào cũng thấy, người khác không đọc được.
// Ở nơi khác (hoặc chưa đăng nhập): lưu trong trình duyệt.
// Mỗi từ là một tài liệu "w-...", mỗi ảnh là một tài liệu "s-...".

const KEY = 'kanji-so-tu';
const hex = (s) => [...s].map((c) => c.codePointAt(0).toString(16)).join('-');
export const wordId = (w) => `w-${hex(w.w)}.${hex(w.r)}`;

let docs = {}, col = null, state = 'loading';
const subs = new Set();
const tell = () => subs.forEach((f) => f());
const readLocal = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const writeLocal = (d) => localStorage.setItem(KEY, JSON.stringify(d)); // đầy bộ nhớ thì ném lỗi

function goLocal() {
  col = null; docs = readLocal(); state = 'local'; tell();
}

export const ready = (async () => {
  if (!globalThis.claude?.use) return goLocal();
  const [db, user] = await Promise.all([globalThis.claude.use('db'), globalThis.claude.use('user')]).catch(() => []);
  const id = db && user && await user.id();
  if (!id) return goLocal();
  await new Promise((done) => {
    const timer = setTimeout(() => { state = 'slow'; tell(); }, 10000);
    const c = db.collection('data/users/' + id);
    c.onSnapshot((snap) => {
      col = c;
      docs = Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
      if (!snap.metadata.fromCache) {
        clearTimeout(timer);
        state = 'cloud';
        const old = readLocal(); // từ từng lưu khi chưa đăng nhập: chuyển sang kho riêng
        const miss = Object.entries(old).filter(([k]) => !docs[k]);
        if (Object.keys(old).length) {
          Promise.all(miss.map(([k, v]) => c.doc(k).set(v))).then(() => localStorage.removeItem(KEY)).catch(() => {});
        }
      }
      tell(); done();
    }, () => { clearTimeout(timer); goLocal(); done(); });
  });
})();

export const status = () => state;
export const onChange = (f) => { subs.add(f); return () => subs.delete(f); };

/* Tiến độ học: một tài liệu riêng trong kho của người dùng, gộp giữa các máy. */
let sent = '', timer = 0, next = null;
const body = (o) => JSON.stringify(o);
export function pushProgress(db) {
  next = body(db);
  clearTimeout(timer);
  timer = setTimeout(flushProgress, 2500);
}
export async function flushProgress() {
  clearTimeout(timer);
  if (!col || state !== 'cloud' || !pulled || !next || next === sent) return;
  const j = next;
  try { await col.doc('progress').set({ j, at: Date.now() }); sent = j; } catch { /* mạng yếu: lần lưu sau gửi lại */ }
}
let pulled = false;
/** Tiến độ đã lưu trên tài khoản, hoặc null. Chỉ tin dữ liệu thật từ máy chủ. */
export async function pullProgress() {
  await ready;
  for (let i = 0; i < 60 && state !== 'cloud' && state !== 'local'; i++) await new Promise((r) => setTimeout(r, 500));
  if (state !== 'cloud') return null;
  pulled = true;
  try { return docs.progress ? JSON.parse(docs.progress.j) : null; } catch { return null; }
}
globalThis.addEventListener?.('pagehide', () => { flushProgress(); });

const list = (p) => Object.entries(docs).filter(([k, v]) => k.startsWith(p) && v).map(([id, v]) => ({ id, ...v }));
export const words = () => list('w-').sort((a, b) => b.at - a.at);
export const scanOf = (w) => (w.scan && docs[w.scan]) || null;
export const saved = (w) => docs[wordId(w)] || null;

async function put(id, body) {
  await ready;
  if (col) {
    try { await col.doc(id).set(body); docs = { ...docs, [id]: body }; tell(); return; } catch (e) {
      if (e?.code !== 'invalid_argument') throw e; // không có quyền ghi: chuyển sang lưu trong máy
      const keep = docs;
      goLocal(); docs = { ...keep, ...docs };
    }
  }
  const d = { ...readLocal(), [id]: body };
  writeLocal(d);
  docs = { ...docs, [id]: body };
  tell();
}
async function del(id) {
  await ready;
  if (col) await col.doc(id).delete();
  else { const d = readLocal(); delete d[id]; writeLocal(d); }
  const { [id]: _, ...rest } = docs;
  docs = rest;
  tell();
}

/** Lưu từ. Từ đã có thì giữ ngày lưu, nghĩa người dùng đã sửa và ảnh kèm từ trước. */
export async function save(chosen) {
  await ready;
  const at = Date.now();
  for (const w of chosen) {
    const old = saved(w);
    const { w: word, r, vi, hv = '', kanji = [], ex = null } = w;
    await put(wordId(w), { w: word, r, vi: old?.edited ? old.vi : vi, hv, kanji, ex, edited: !!old?.edited, at: old?.at || at, scan: old?.scan || '' });
  }
}
export const editMeaning = (w, vi) => { const { id, ...o } = saved(w); return put(wordId(w), { ...o, vi, edited: true }); };
export async function remove(w) {
  const sid = saved(w)?.scan;
  await del(wordId(w));
  if (sid && !words().some((x) => x.scan === sid)) await del(sid); // không còn từ nào dùng ảnh này
}
