#!/usr/bin/env python3
"""Người học giả: tự đi hết một chặng trên trình duyệt thật (viết từng nét, lật thẻ, trả lời, nghe, đóng dấu).
Cần: pip install playwright. Dùng: python3 tests/walk.py [chặng] [rộng] [cao] [thư mục lưu ảnh]"""
import functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
STAGE, W, H = (int(x) for x in (sys.argv[1:4] + ["1", "390", "844"][len(sys.argv) - 1:]))
SHOTS = Path(sys.argv[4]) if len(sys.argv) > 4 else None


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))); srv.handle_error = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"

# Chạy trong trang: màn hình này là gì, và có những gì bấm được
LOOK = """async () => {
  const vis = (e) => e && e.offsetParent && !e.disabled, all = (s) => [...document.querySelectorAll(s)].filter(vis);
  const C = await import('./js/course.js'), K = await import('./js/kana.js'), D = await import('./js/data.js');
  const db = JSON.parse(localStorage.getItem('kanji-tap-viet'));
  const pad = document.querySelector('#pad svg');
  const title = (document.querySelector('.ask .hv, .lesson h1, .ask b, .ask')?.textContent || '').trim();
  const ans = [...document.querySelectorAll('.opts button')];
  return { pad: !!pad && vis(pad.parentElement), title, text: document.body.innerText.slice(0, 160),
    n: ans.length, right: ans.findIndex((b) => b.classList.contains('right')), opts: ans.map((b) => b.textContent),
    q: (document.querySelector('.ques')?.innerText || '') + '|' + (window.__said || ''),
    stamp: (n) => 0, wide: document.documentElement.scrollWidth > innerWidth + 1, db };
}"""


def stroke(pg, pts):
    b = pg.locator("#pad svg").first.bounding_box()
    f = lambda q: (b["x"] + q[0] * b["width"] / 109, b["y"] + q[1] * b["height"] / 109)
    pg.mouse.move(*f(pts[0])); pg.mouse.down()
    for q in pts[2::3] + pts[-1:]: pg.mouse.move(*f(q))
    pg.mouse.up()


def run(p):
    br = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    pg = br.new_context(viewport={"width": W, "height": H}, service_workers="block").new_page()
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("console", lambda m: m.type == "error" and errs.append(m.text[:200]))
    pg.goto(URL); pg.click("#enter")
    for a, b in (('[data-v="3"]', "#ob-next"), ('[data-v="0"]', "#ob-next")): pg.click(a); pg.click(b)
    pg.click("#ob-next"); pg.click("#ob-next"); pg.wait_for_selector(".plan")
    if STAGE > 1:  # coi như đã xong các chặng trước
        pg.evaluate("""async (n) => { const C = await import('./js/course.js'), d = JSON.parse(localStorage.getItem('kanji-tap-viet')), day = Math.floor(Date.now() / 864e5), c = () => ({ due: day + 9, ivl: 9, ease: 2.3, reps: 3, lapses: 0 });
          d.set.kana = n > 12;
          for (const s of C.stages('love').slice(0, n - 1)) { for (const w of s.words) d.vocab[C.vid(w)] = c(); for (const k of s.kanji || []) d.cards[k] = { r: c(), w: c() }; if (s.talk) d.talk[s.talk] = { best: 1, n: 1 }; if (s.gram) d.gram[s.gram] = { best: 1, n: 1 }; d.trip[s.n] = { stamp: day, h: 1, d: 1, r: 1 }; }
          const K = await import('./js/kana.js'); for (const s of C.stages('love').slice(0, n - 1)) for (const k of s.kana || []) { const l = K.LESSONS.find((x) => x.k === k); if (l.cs.length) l.cs.forEach((x) => { d.kana[x] = c(); }); else d.kana[k] = c(); }
          localStorage.setItem('kanji-tap-viet', JSON.stringify(d)); }""", STAGE)
        pg.goto(URL); pg.click("#enter"); pg.wait_for_selector(".plan")
    memory, seen, writes, clicks, kinds = {}, {}, 0, 0, set()
    chars = pg.evaluate("""async (n) => { const C = await import('./js/course.js'), K = await import('./js/kana.js'), D = await import('./js/data.js'), s = C.stages('love')[n - 1], out = [];
      for (const k of s.kana || []) for (const c of K.LESSONS.find((x) => x.k === k).cs) if (c.length === 1 && (await import('./js/kanadata.js')).STROKES[c]) out.push([K.romaji(c), c, K.glyph(c).p]);
      for (const c of D.KANJI.filter((x) => (s.kanji || []).includes(x.k))) out.push([c.hv, c.k, c.p]); return out; }""", STAGE)
    for i in range(3000):
        if pg.evaluate("(n) => !!JSON.parse(localStorage.getItem('kanji-tap-viet')).trip[n]?.stamp", STAGE): break
        s = pg.evaluate(LOOK); assert not s["wide"], "trang tràn ngang: " + s["text"]
        kind = "viết" if s["pad"] else "hỏi" if s["n"] else pg.evaluate("document.querySelector('.meet,.flash,.step,.arrive,.done,.plan,.sh')?.className || 'khác'")
        if SHOTS and kind + str(s["right"] >= 0) not in kinds: SHOTS.mkdir(exist_ok=True); pg.wait_for_timeout(600); pg.screenshot(path=str(SHOTS / f"{len(kinds):02d}.png"))
        kinds.add(kind + str(s["right"] >= 0))
        nxt = pg.evaluate("""() => { const e = ['#yes', '#next', '#open', '#go', '#out', '.foot .main', '.main'].flatMap((q) => [...document.querySelectorAll(q)]).find((x) => x.offsetParent && !x.disabled); if (e) e.id ||= 'x-main'; return e?.id || ''; }""")
        if s["pad"] and not nxt:
            hit = [c for c in chars if c[0] == s["title"]] or [c for c in chars if s["title"].startswith(c[0])]
            assert hit, "không biết đang viết chữ nào: " + s["title"] + " / " + s["text"]
            for c in hit:
                for st in c[2]:
                    if pg.locator("#pad svg").count(): stroke(pg, st); pg.wait_for_timeout(20)
                writes += 1; pg.wait_for_timeout(120)
                if not pg.locator("#pad svg").count() or pg.locator(".foot .main").count(): break
            assert writes < 90, "viết mãi không qua: " + s["title"]
            continue
        if s["n"] and s["right"] < 0 and not pg.locator('.opts [aria-pressed="true"]').count():
            k = s["q"]; want = memory.get(k); i2 = s["opts"].index(want) if want in s["opts"] else 0
            pg.evaluate("(i) => document.querySelectorAll('.opts button')[i].click()", i2); pg.wait_for_timeout(30)
            t = pg.evaluate(LOOK); clicks += 1
            if t["right"] >= 0: memory[k] = s["opts"][t["right"]]
            continue
        assert nxt, f"kẹt ở màn: {s['text']}"
        pg.evaluate("(id) => document.getElementById(id).click()", nxt); clicks += 1; pg.wait_for_timeout(40)
    else: raise SystemExit("không tới được con dấu: " + pg.inner_text("body")[:200])
    if SHOTS: pg.wait_for_timeout(1500); pg.screenshot(path=str(SHOTS / "zz.png"))
    assert not errs, errs[:3]
    print(f"chặng {STAGE}: {i} bước, viết {writes} lượt chữ, bấm {clicks} lần, màn hình: {len(kinds)}, không lỗi")
    br.close()


with sync_playwright() as p: run(p)
