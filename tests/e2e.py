#!/usr/bin/env python3
"""Chạy thử cả buổi học trên trình duyệt thật. Cần: pip install playwright
Dùng: python3 tests/e2e.py [thư mục lưu ảnh chụp]"""
import functools, http.server, json, re, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else None
DATA = {c["k"]: c for c in json.loads(re.search(r"= (\[.*\]);", (ROOT / "js/data.js").read_text("utf-8"), re.S)[1])}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"


def stroke(pg, pts):
    b = pg.locator("#pad svg").bounding_box()
    f = lambda q: (b["x"] + q[0] * b["width"] / 109, b["y"] + q[1] * b["height"] / 109)
    pg.mouse.move(*f(pts[0])); pg.mouse.down()
    for q in pts[2::3] + pts[-1:]: pg.mouse.move(*f(q))
    pg.mouse.up()


def write(pg, k):
    for s in DATA[k]["p"]: stroke(pg, s)


def shot(pg, name):
    if SHOTS: SHOTS.mkdir(exist_ok=True); pg.screenshot(path=str(SHOTS / f"{name}.png"))


def fits(pg):
    assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "trang bị tràn ngang"


def by_hv(pg):
    hv = pg.locator(".ask .hv").inner_text()
    return next(k for k, c in DATA.items() if c["hv"] == hv)


def run(p, w, h, scheme):
    tag = f"{w}-{scheme}"
    br = p.chromium.launch()
    ctx = br.new_context(viewport={"width": w, "height": h}, color_scheme=scheme, device_scale_factor=2)
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(URL); pg.click("#enter"); assert "KanjiBud" in pg.inner_text("h1") and not pg.locator(".tabs").is_visible(); pg.click("[data-go=kanji]"); pg.wait_for_selector("#go"); pg.wait_for_timeout(1500)
    fits(pg); shot(pg, tag + "-1-home")
    pg.click("#go")
    for n, k in enumerate("一二三四五"):
        pg.wait_for_timeout(50)
        if n == 4: pg.wait_for_timeout(1800); fits(pg); shot(pg, tag + "-2-xem")
        pg.click("#next")
        if n == 4: shot(pg, tag + "-3-to")
        write(pg, k); pg.click("#next"); write(pg, k); pg.click("#next")
        if k == "三":  # viết hỏng cả chữ: phải bị hỏi viết lại
            for _ in range(2): stroke(pg, DATA[k]["p"][0][::-1])
            assert "Ngược chiều" in pg.inner_text("#say"); shot(pg, tag + "-4-sai")
            stroke(pg, DATA[k]["p"][0])
            pg.click("#hint"); stroke(pg, DATA[k]["p"][1]); stroke(pg, DATA[k]["p"][2])
            assert "Chưa nhớ" in pg.inner_text("#say")
        else:
            write(pg, k); assert "Hoàn hảo" in pg.inner_text("#say"), pg.inner_text("#say")
        if n == 4: pg.wait_for_timeout(1800); shot(pg, tag + "-5-dung")
        pg.click("#next")
    reads = writes = 0
    while pg.locator("#open, #pad").count():
        if pg.locator("#open").count():
            pg.click("#open"); reads += 1
            if reads == 5: shot(pg, tag + "-6-doc")
            pg.click("#no" if reads == 1 else "#yes")
        else:
            write(pg, by_hv(pg)); writes += 1; pg.click("#next")
    assert (reads, writes) == (6, 1), (reads, writes)
    pg.wait_for_timeout(1800); shot(pg, tag + "-7-xong")
    pg.click("#home"); assert pg.locator("#go").count() == 0 and pg.locator("#more").count() == 1
    shot(pg, tag + "-8-home-xong")
    # tải lại trang: tiến độ còn nguyên, kể cả khi mất mạng
    pg.evaluate("navigator.serviceWorker.ready"); pg.wait_for_timeout(600); ctx.set_offline(True)
    (pg.reload(), pg.click("#enter")); pg.click("[data-go=kanji]"); pg.wait_for_selector("text=5/103"); ctx.set_offline(False)
    # sang ngày mai: 5 chữ cần đọc, 5 chữ cần viết, 5 chữ mới
    pg.evaluate("""() => { const d = JSON.parse(localStorage['kanji-tap-viet']);
      for (const c of Object.values(d.cards)) { c.r.due--; c.w.due--; }
      const t = Object.keys(d.log)[0]; d.log[t - 1] = d.log[t]; delete d.log[t]; localStorage['kanji-tap-viet'] = JSON.stringify(d); }""")
    (pg.reload(), pg.click("#enter")); pg.click("[data-go=kanji]"); pg.wait_for_selector("#go")
    assert "5 chữ cần đọc, 5 chữ cần viết, 5 chữ mới" in pg.inner_text(".cover"), pg.inner_text(".cover")
    # xem chữ, luyện tự do, cài đặt, khôi phục, xóa
    pg.click('[data-k="学"]'); pg.wait_for_timeout(200); fits(pg); shot(pg, tag + "-9-chu")
    # viết nhỏ còn 65% và dồn vào góc: vẫn đọc được nên phải được nhận hết; viết sai một nét thì gợi ý nằm đúng chỗ đang viết
    pg.click("[data-mode=blank]"); small = [[[x * .65 + 38, y * .65 + 2] for x, y in q] for q in DATA["学"]["p"]]
    for q in small[:5]: stroke(pg, q); assert pg.locator("#w-ink .bad").count() == 0, pg.inner_text("#say")
    for _ in range(2): stroke(pg, small[5][::-1])
    pg.wait_for_timeout(750); hb, pb = pg.locator("#w-hint path").last.bounding_box(), pg.locator(".pad svg").bounding_box(); cx = (hb["x"] + hb["width"] / 2 - pb["x"]) / pb["width"] * 109
    assert abs(cx - sum(x for x, _ in small[5]) / len(small[5])) < 9, cx; shot(pg, tag + "-10-hoc")
    for q in small[5:]: stroke(pg, q); assert pg.locator("#w-ink .bad").count() == 0, pg.inner_text("#say")
    pg.wait_for_timeout(1700); pg.click("#back")
    pg.click("#set"); fits(pg); shot(pg, tag + "-11-caidat")
    code = pg.input_value("#dump"); pg.fill("#dump", "linh tinh"); pg.click("#load")
    assert "giữ nguyên" in pg.inner_text("#say")
    pg.click("#wipe"); pg.click("#sure"); pg.wait_for_selector("text=0/103")
    pg.click("#set"); pg.fill("#dump", code); pg.click("#load"); assert "5 chữ" in pg.inner_text("#say")
    # mọi chữ đều viết được
    pg.click("#back")
    for k in DATA if w == 390 else "語電":
        pg.click(f'[data-k="{k}"]'); pg.click("[data-mode=blank]"); write(pg, k)
        assert "Hoàn hảo" in pg.inner_text("#say"), k
        pg.click("#back")
    # đổi chế độ, đổi chữ, đổi mục ngay khi đang viết
    tab = lambda t: pg.click(f"[data-tab={t}]")
    tab("home"); pg.evaluate("scrollTo(0, 400)"); pg.click('[data-k="四"]'); pg.click("[data-mode=blank]"); fits(pg)
    def clear(sel, below):  # hai khối không đè nhau, và nằm trong màn hình
        a, b = pg.locator(sel).bounding_box(), pg.locator(below).bounding_box()
        assert a["y"] + a["height"] <= b["y"] + 1, (sel, a, b)
    clear("#pad", "#foot"); clear("#foot", ".tabs"); assert pg.evaluate("document.documentElement.scrollHeight <= innerHeight + 1"), "trang viết phải cuộn"
    shot(pg, tag + "-20-viet"); write(pg, "四"); assert pg.inner_text("#next") == "Chữ sau"; clear("#foot", ".tabs"); shot(pg, tag + "-21-xong")
    pg.click("#next"); assert "5/103" in pg.inner_text(".pos") and pg.locator("[data-mode=blank][aria-pressed=true]").count(); write(pg, "五")
    pg.click("#prev"); pg.click("[data-mode=trace]"); write(pg, "四"); assert pg.inner_text("#next") == "Tự viết"; pg.click("#next"); assert pg.locator("[data-mode=blank][aria-pressed=true]").count()
    pg.click("[data-mode=view]"); pg.wait_for_selector("#replay"); pg.click("#next")
    tab("table"); pg.fill("#q", "sen"); pg.click('.entry[data-k="先"]'); pg.click("[data-mode=blank]"); tab("book"); pg.wait_for_selector("h1:has-text('Sổ từ')")
    tab("table"); assert pg.input_value("#q") == "sen"; pg.click("#clear")
    tab("home"); assert pg.evaluate("scrollY") > 300, "không về đúng chỗ cũ"; tab("home"); assert pg.evaluate("scrollY") == 0
    # bỏ dở bài học giữa chừng rồi học tiếp
    pg.click("#go"); pg.click("#open"); pg.click("#yes"); pg.click("#open"); tab("table"); tab("home")
    assert "Đang học dở" in pg.inner_text(".cover") and "1/" in pg.inner_text(".cover"); shot(pg, tag + "-22-hocdo")
    pg.click("#resume"); assert pg.locator("#open").count() == 1; tab("home")
    # bảng chữ: tìm, chọn, tập lần lượt
    pg.click("[data-tab=table]"); fits(pg); pg.wait_for_timeout(150); shot(pg, tag + "-12-bang")
    assert pg.locator("#list .entry").count() == len(DATA) and pg.locator("#bar").is_hidden()
    faces = lambda: pg.eval_on_selector_all(".entry", "b => b.map(x => x.dataset.k).join('')")
    for q, k in (("gaku", "学"), ("みず", "水"), ("ヤマ", "山"), ("hoa", "花"), ("nước", "水")):
        pg.fill("#q", q); assert faces()[0] == k, (q, faces())
    pg.fill("#q", "sen"); shot(pg, tag + "-13-tim"); pg.check('#list input[value="先"]')
    pg.click("#clear"); assert len(faces()) == len(DATA)
    pg.check('#list input[value="一"]'); pg.check('#list input[value="川"]')
    assert "3 chữ" in pg.inner_text("#picked"); shot(pg, tag + "-14-chon")
    before = pg.evaluate("localStorage['kanji-tap-viet']")
    pg.click('.entry[data-k="川"]'); pg.wait_for_timeout(1900); fits(pg); shot(pg, tag + "-15-onkun"); pg.click("#back")
    assert "3 chữ" in pg.inner_text("#picked")
    pg.click("#t-blank"); assert "1/3" in pg.inner_text(".pos")
    for k in "一川先":
        write(pg, k); assert "セン" in pg.inner_text(".ask") or k == "一"
        shot(pg, tag + "-16-tap"); pg.click("#next")
    assert "Đã tập 3 chữ" in pg.inner_text("h1"); pg.click("#out")
    assert pg.evaluate("localStorage['kanji-tap-viet']") == before, "tập tự do không được đổi lịch ôn"
    pg.click("#none"); assert pg.locator("#bar").is_hidden()
    pg.fill("#q", "qqq"); assert "Không thấy" in pg.inner_text("#list")
    assert not errs, errs
    br.close(); print("OK", tag)


with sync_playwright() as p:
    run(p, 390, 844, "light")
    run(p, 360, 640, "dark")
