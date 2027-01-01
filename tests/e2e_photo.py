#!/usr/bin/env python3
"""Chạy thử phần chụp ảnh với Claude giả. Cần: pip install playwright pillow
Dùng: python3 tests/e2e_photo.py [thư mục lưu ảnh chụp]"""
import functools, http.server, io, json, sys, threading
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"


def photo():
    im = Image.new("RGB", (1600, 1200), "#2c3743"); d = ImageDraw.Draw(im)
    d.rectangle((180, 380, 1420, 800), fill="#ffd02e")
    try: f = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 190)
    except OSError: f = ImageFont.load_default(190)
    d.text((800, 590), "北口 改札口", font=f, fill="#1d1a22", anchor="mm")
    b = io.BytesIO(); im.save(b, "JPEG"); return b.getvalue()


ANSWER = {"text": "北口\n改札口", "vi": "Cửa soát vé phía bắc của nhà ga.", "words": [
    {"w": "改札口", "r": "かいさつぐち", "vi": "cửa soát vé", "hv": "cải trát khẩu", "kanji": [{"k": "改", "hv": "cải", "vi": "sửa đổi"}, {"k": "札", "hv": "trát", "vi": "thẻ, tờ"}, {"k": "口", "hv": "khẩu", "vi": "cửa"}],
     "ex": {"ja": "改札口で会いましょう。", "r": "かいさつぐちで あいましょう。", "vi": "Gặp nhau ở cửa soát vé nhé."}, "sure": True},
    {"w": "北口", "r": "きたぐち", "vi": "cửa bắc", "hv": "bắc khẩu", "kanji": [{"k": "北", "hv": "bắc", "vi": "phía bắc"}], "ex": None, "sure": True},
    {"w": "運賃", "r": "うんしん", "vi": "<img src=x onerror=window.HACK=1>", "hv": "vận nhẫm", "kanji": [], "ex": {"ja": "<b>運賃</b>", "r": "x", "vi": "y"}, "sure": False}]}

MOCK = """(() => { const A = %s; let mode = 'ok';
  window.MODE = (m) => { mode = m; }; window.CALLS = [];
  const sample = async () => ({ text: '', truncated: false });
  sample.limits = async () => ({ images: { maxCount: 4 } });
  sample.json = async (prompt, o) => { CALLS.push({ size: o.images[0].size, type: o.images[0].type }); await new Promise(r => setTimeout(r, 400));
    o.onText({ text: '{"words":[{"w":"x"', delta: '' }); await new Promise(r => setTimeout(r, 300));
    if (o.signal.aborted) throw { code: 'cancelled' };
    if (mode !== 'ok') throw { code: mode }; return structuredClone(A); };
  const K = 'mock-db', all = () => JSON.parse(localStorage.getItem(K) || '{}'); let subs = [];
  const fire = () => { const d = all(); subs.forEach(f => f({ docs: Object.entries(d).map(([id, v]) => ({ id, exists: true, data: () => Object.freeze(v) })), metadata: { fromCache: false } })); };
  const doc = (id) => ({ set: async (v) => { if (mode === 'quota_exceeded') throw { code: mode }; const d = all(); d[id] = v; localStorage.setItem(K, JSON.stringify(d)); fire(); }, delete: async () => { const d = all(); delete d[id]; localStorage.setItem(K, JSON.stringify(d)); fire(); } });
  const db = { collection: (p) => { if (p !== 'data/users/u1') throw new TypeError(p); return { doc, onSnapshot: (f) => { subs.push(f); setTimeout(fire, 50); return () => {}; } }; } };
  window.claude = { use: async (n) => ({ sample, db, user: { id: async () => 'u1' } })[n] ?? null }; })()"""


def shot(pg, name):
    if SHOTS: SHOTS.mkdir(exist_ok=True); pg.screenshot(path=str(SHOTS / f"{name}.png"))


def fits(pg):
    wide = pg.evaluate("document.documentElement.scrollWidth > innerWidth ? [...document.querySelectorAll('#app *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.tagName + '.' + e.className).slice(0, 8) : 0")
    assert not wide, ("trang bị tràn ngang", wide)


def run(p, w, h, scheme):
    tag = f"{w}-{scheme}"
    br = p.chromium.launch(); ctx = br.new_context(viewport={"width": w, "height": h}, color_scheme=scheme, device_scale_factor=2)
    ctx.add_init_script(MOCK % json.dumps(ANSWER, ensure_ascii=False))
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(URL); pg.click("[data-go=kanji]"); pg.click("[data-tab=book]"); pg.wait_for_selector("text=Chưa có từ nào"); shot(pg, tag + "-0-trong")
    pg.click("[data-tab=photo]"); pg.wait_for_timeout(200); fits(pg); shot(pg, tag + "-1-chup")
    pg.set_input_files("#pick", {"name": "a.txt", "mimeType": "image/jpeg", "buffer": b"khong phai anh"})
    pg.wait_for_selector("text=Không mở được ảnh này")
    pg.set_input_files("#pick", {"name": "a.jpg", "mimeType": "image/jpeg", "buffer": photo()})
    pg.wait_for_selector("#cut"); pg.wait_for_timeout(150); fits(pg)
    # kéo góc trên trái vào trong, rồi dời cả khung; khung không được ra ngoài ảnh
    def box(s): return pg.locator(s).bounding_box()
    a = box("#cut b.nw"); pg.mouse.move(a["x"] + 24, a["y"] + 24); pg.mouse.down(); pg.mouse.move(a["x"] + 44, a["y"] + 54, steps=4); pg.mouse.up()
    b0, s0 = box("#cut"), box("#shot")
    c = (b0["x"] + b0["width"] / 2, b0["y"] + b0["height"] / 2)
    pg.mouse.move(*c); pg.mouse.down(); pg.mouse.move(c[0], c[1] - 900, steps=4); pg.mouse.up()
    b1 = box("#cut"); assert abs(b1["y"] - s0["y"]) < 2 and abs(b1["height"] - b0["height"]) < 2, (b0, b1, s0)
    pg.mouse.move(b1["x"] + 90, b1["y"] + 60); pg.mouse.down(); pg.mouse.move(b1["x"] + 90, b1["y"] + 60 + (b0["y"] - b1["y"]), steps=4); pg.mouse.up()
    shot(pg, tag + "-2-cat")
    pg.click("#turn"); pg.wait_for_timeout(100); fits(pg); t = box("#shot"); assert t["height"] > t["width"]; assert box("#read")["y"] + 40 < h, "nút bị đẩy khỏi màn hình"
    for _ in range(3): pg.click("#turn")
    # lỗi, dừng, rồi đọc thật
    for code, msg in (("rate_limited", "hết lượt"), ("la_lam", "Kiểm tra mạng")):
        pg.evaluate("m => MODE(m)", code); pg.click("#read"); pg.wait_for_selector(f"text={msg}")
    pg.evaluate("MODE('ok')"); pg.click("#read"); pg.click("#stop"); pg.wait_for_timeout(900); assert pg.locator("#cut").count() == 1
    # sang mục khác khi đang đọc: không bị chen ngang, có chấm báo, quay lại thấy kết quả
    pg.click("#read"); pg.click("[data-tab=table]"); pg.click('.entry[data-k="一"]'); pg.wait_for_timeout(1100)
    assert pg.locator("[data-mode]").count() == 3 and pg.evaluate("document.body.classList.contains('news')"); shot(pg, tag + "-3b-cham")
    pg.click("[data-tab=photo]"); pg.wait_for_selector("text=Tìm thấy 3 từ"); assert not pg.evaluate("document.body.classList.contains('news')")
    pg.locator("#list input").nth(0).check(); pg.click("[data-tab=home]"); pg.click("[data-tab=photo]"); assert "Lưu 1 từ" in pg.inner_text("#save")
    pg.click("[data-tab=photo]"); pg.click("#left"); pg.wait_for_selector("text=Tìm thấy 3 từ"); pg.click("#back"); pg.wait_for_selector("#cut")
    pg.click("#read"); pg.wait_for_timeout(500); assert "Đã thấy 1 từ" in pg.inner_text("#app"); shot(pg, tag + "-3-doc"); pg.wait_for_selector("text=Tìm thấy 3 từ")
    call = pg.evaluate("CALLS.at(-1)"); assert call["type"] == "image/jpeg" and call["size"] > 2000, call
    fits(pg); assert pg.locator("text=xem lại").count() == 1 and pg.locator("#save").is_disabled()
    pg.locator("#list input").nth(0).check(); pg.locator("#list input").nth(1).check(); shot(pg, tag + "-4-ketqua")
    # xem chi tiết rồi quay lại: lựa chọn còn nguyên
    pg.locator(".word").nth(0).click(); pg.wait_for_selector("text=Từng chữ"); pg.wait_for_timeout(200); fits(pg); shot(pg, tag + "-5-tu")
    tx = pg.inner_text("#app"); assert "Ở đây đọc かい" in tx and "サツ" in tx and "Gặp nhau" in tx
    pg.click('[data-k="札"]'); pg.wait_for_selector("text=Chữ ngoài N5"); fits(pg); shot(pg, tag + "-6-chu"); pg.click("#back")
    pg.click("#write"); d = pg.evaluate("async () => { const m = await import('./js/kanji.js'); const o = {}; for (const c of '改札口') o[c] = m.points((await m.lookup(c)).d); return o; }")
    for k in "改札口":
        for s in d[k]:
            r = box("#pad svg"); f = lambda q: (r["x"] + q[0] * r["width"] / 109, r["y"] + q[1] * r["height"] / 109)
            pg.mouse.move(*f(s[0])); pg.mouse.down(); [pg.mouse.move(*f(q)) for q in s[2::3] + s[-1:]]; pg.mouse.up()
        if k == "札": shot(pg, tag + "-7-viet")
        pg.click("#next")
    pg.wait_for_selector("text=Đã tập 3 chữ"); pg.click("#out"); pg.wait_for_selector("text=Từng chữ"); pg.click("#back")
    assert "Lưu 2 từ" in pg.inner_text("#save")
    pg.evaluate("MODE('quota_exceeded')"); pg.click("#save"); pg.wait_for_selector("text=Sổ từ đã đầy"); pg.evaluate("MODE('ok')")
    pg.click("#save"); pg.wait_for_selector("#tobook"); assert pg.locator("#list .t-own").count() == 2; pg.click("#tobook"); pg.wait_for_selector("h1:has-text('Sổ từ')")
    assert pg.evaluate("window.HACK") is None, "chữ từ ảnh chạy được thành mã"
    # Sổ từ còn sau khi tải lại
    pg.reload(); pg.click("[data-go=kanji]"); pg.wait_for_selector("text=Chụp gần đây"); pg.wait_for_timeout(1500); fits(pg); shot(pg, tag + "-8-home")
    size = pg.evaluate("Math.max(...Object.values(JSON.parse(localStorage['mock-db'])).map(v => JSON.stringify(v).length))"); assert size < 200000, size
    pg.click("[data-tab=book]"); assert pg.locator(".word").count() == 2; shot(pg, tag + "-9-so")
    for q, n in (("kaisatsu", 1), ("きた", 1), ("soat", 1), ("口", 2), ("zzz", 0)): pg.fill("#q", q); assert pg.locator(".word").count() == n, q
    pg.fill("#q", "北"); pg.click(".word"); pg.click("#edit"); pg.fill("#newmean", "lối ra phía bắc"); pg.click("#ok"); pg.wait_for_selector("p.mean:has-text('lối ra phía bắc')")
    pg.click("#del"); pg.click("#yes"); pg.wait_for_selector("text=Không thấy từ nào"); pg.fill("#q", ""); assert pg.locator(".word").count() == 1
    docs = pg.evaluate("Object.keys(JSON.parse(localStorage['mock-db']))"); assert len([x for x in docs if x[0] == "s"]) == 1
    pg.click(".word"); pg.click("#del"); pg.click("#yes"); pg.wait_for_selector("text=Chưa có từ nào"); assert pg.evaluate("localStorage['mock-db']") == "{}"
    assert not errs, errs
    ctx.close()
    # mở ngoài Claude: báo rõ là không đọc ảnh được, không lỗi
    pg = br.new_page(viewport={"width": w, "height": h}); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); pg.click("[data-go=photo]"); pg.wait_for_selector("text=chỉ chạy khi bạn mở app trong Claude"); assert pg.locator("#cam").is_disabled()
    assert not errs, errs
    # app Claude: không có nút chụp, có hướng dẫn; Chrome Android: có nút chụp
    for ua, app in (("Mozilla/5.0 (Linux; Android 15; Pixel 8 Build/AP4A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0 Mobile Safari/537.36", True),
                    ("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36", False),
                    ("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148", True)):
        c2 = br.new_context(viewport={"width": w, "height": h}, color_scheme=scheme, user_agent=ua, device_scale_factor=2)
        c2.add_init_script("Object.defineProperty(navigator, 'userAgentData', {value: undefined});" + MOCK % json.dumps(ANSWER, ensure_ascii=False))
        pg = c2.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL); pg.click("[data-go=photo]"); pg.wait_for_timeout(200); fits(pg)
        assert pg.locator("#cam").count() == (0 if app else 1) and pg.locator("#link").count() == (1 if app else 0), ua
        if app and "Android" in ua:
            shot(pg, tag + "-A-trongapp"); pg.click("#link"); pg.wait_for_selector("text=/Đã chép|claude.ai.artifact/")
            pg.set_input_files("#pick", {"name": "a.jpg", "mimeType": "image/jpeg", "buffer": photo()}); pg.wait_for_selector("#cut")
        c2.close()
    assert not errs, errs
    br.close(); print("OK", tag)


with sync_playwright() as p:
    run(p, 390, 844, "light")
    run(p, 360, 640, "dark")
