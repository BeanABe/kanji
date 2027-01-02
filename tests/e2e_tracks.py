#!/usr/bin/env python3
"""Chạy thử phần Từ mới và Ngữ pháp. Dùng: python3 tests/e2e_tracks.py [thư mục lưu ảnh chụp]"""
import functools, http.server, json, re, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"


def run(p, w, h, scheme):
    tag = f"{w}-{scheme}"; br = p.chromium.launch()
    pg = br.new_context(viewport={"width": w, "height": h}, color_scheme=scheme, device_scale_factor=2).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    def shot(n):
        if SHOTS: SHOTS.mkdir(exist_ok=True); pg.screenshot(path=str(SHOTS / f"{tag}-{n}.png"))
    def fits(): assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "tràn ngang"
    def one_screen(): assert pg.evaluate("document.documentElement.scrollHeight <= innerHeight + 1"), "phải cuộn"
    saved = lambda: json.loads(pg.evaluate("localStorage['kanji-tap-viet']"))
    # dữ liệu cũ (bản chưa có hai phần này) vẫn mở được
    old = {"v": 1, "cards": {"一": {"r": {"ivl": 3, "ease": 2.3, "reps": 2, "lapses": 0, "due": 99999}, "w": {"ivl": 3, "ease": 2.3, "reps": 2, "lapses": 0, "due": 99999}}}, "log": {}, "set": {"perDay": 5, "tol": "easy"}}
    pg.goto(URL); pg.click("#enter"); pg.evaluate("s => { localStorage['kanji-tap-viet'] = s; localStorage['kanji-so-tu'] = JSON.stringify({'w-539f.3052': {w: '北口', r: 'きたぐち', vi: 'cửa bắc', kanji: [], at: 5}}); }", json.dumps(old)); (pg.reload(), pg.click("#enter"))
    # --- trang mở đầu: năm nút vào đúng phần ---
    fits(); one_screen(); shot("00-mo-dau"); assert pg.locator("[data-go]").count() == 5
    # vuốt ngang qua tên app: từng chữ rung theo thứ tự, không rung cả khối; chạm vào mèo thì mèo vẫy
    pg.wait_for_selector("#boot", state="detached"); pg.wait_for_timeout(1500); pg.evaluate("window.J = []; document.querySelectorAll('[data-l]').forEach((x) => x.addEventListener('animationstart', () => J.push(x.dataset.l)))"); b = pg.locator("#bud").bounding_box()
    for i in range(60): pg.mouse.move(b["x"] + 20 + i * (b["width"] - 30) / 59, b["y"] + b["height"] * .5); pg.wait_for_timeout(12)
    assert pg.evaluate("J") == list("KanjiBud"), pg.evaluate("J")
    pg.click("#cat"); assert pg.locator(".cat.hi").count() == 1 and pg.locator("#boot").count() == 0
    for k in ("vocab", "grammar", "talk", "place", "kanji"):
        pg.click(f"[data-go={k}]"); assert pg.locator(".tabs").is_visible()
        assert pg.get_attribute(f"[data-track={k}]", "aria-pressed") == "true"
        fits(); pg.click("#start"); assert "KanjiBud" in pg.inner_text("h1")
    assert pg.locator("[data-tab]").count() == 3 and pg.locator("input[type=file]").count() == 0 # không còn phần chụp ảnh
    # --- ngôi sao: lưu từ vào Sổ từ, từ đã lưu từ trước vẫn còn ---
    pg.click("[data-go=vocab]"); pg.click('[data-i="2"]'); pg.locator(".keep").nth(1).click(); pg.locator(".keep").nth(2).click(); pg.wait_for_timeout(150)
    assert pg.locator(".keep[aria-pressed=true]").count() == 2; pg.click("[data-tab=book]"); assert pg.locator(".word").count() == 3 and "北口" in pg.inner_text("#app"); fits(); shot("00-so-tu")
    pg.click(".word:has-text('あなた')"); pg.wait_for_selector(".headword"); assert pg.locator("#write").count() == 0 and "Từng chữ" not in pg.inner_text("#app"); fits(); pg.click("#back")
    pg.click(".word:has-text('người')"); pg.wait_for_selector("#write"); fits(); (pg.reload(), pg.click("#enter")); pg.click("[data-go=vocab]"); pg.click('[data-i="2"]')
    for n in (1, 2): pg.locator(".keep").nth(n).click()
    pg.wait_for_timeout(150); pg.click("[data-tab=book]"); assert pg.locator(".word").count() == 1; pg.click("[data-tab=home]"); pg.click("#start")
    # --- tỉnh và vùng ---
    pg.click("[data-go=place]"); fits(); shot("30-tinh"); assert pg.locator(".jpcard [data-n]").count() == 47
    pg.evaluate("document.querySelector('.jpcard [data-n=\"13\"]').dispatchEvent(new MouseEvent('click', {bubbles: true}))"); assert "関東地方" in pg.inner_text("h1"); fits(); shot("31-vung")
    for i in range(5): pg.click("#fwd"); fits()
    assert pg.locator(".plc li").count() == 8 and "沖縄県" in pg.inner_text(".plc"); pg.click('.plc [data-w="大分県"]'); pg.wait_for_selector(".facts"); fits(); shot("32-chitiet")
    t = pg.inner_text("#app"); assert all(x in t for x in ("おおいたけん", "Đại Phân", "九州地方", "大分市", "Tên riêng")), t
    pg.click("#keep"); pg.wait_for_selector("#del"); pg.click("#write"); pg.click("#back"); pg.wait_for_selector(".facts"); pg.click("#del"); pg.click("#yes"); pg.wait_for_selector(".plc")
    pg.click("#quiz"); k = 0
    while pg.locator(".opts").count():
        fits(); pg.locator("[data-o]").nth(k % 4).click(); assert pg.locator("[data-o].right").count() == 1 and "đọc là" in pg.inner_text("#say"); k += 1; pg.click("#next")
    assert k == 8 and "/8 câu" in pg.inner_text(".done"); pg.click("#out"); pg.click("#back")
    pg.click("#go"); k = 0
    while pg.locator("#open").count(): pg.click("#open"); pg.click("#yes"); k += 1
    d = saved(); assert k == 5 and list(d["log"].values())[0]["p"] == 5 and not list(d["log"].values())[0].get("v"); pg.click("#out"); pg.wait_for_selector("text=Hôm nay xong rồi")
    (pg.reload(), pg.click("#enter")); d = saved(); assert d["track"] == "place" and list(d["log"].values())[0]["p"] == 5; pg.click("[data-go=place]"); pg.wait_for_selector("text=Hôm nay xong rồi") # mở lại vẫn nhớ
    pg.click("[data-tab=table]"); pg.click("[data-kind=word]"); pg.fill("#q", "aomori"); assert "青森県" in pg.inner_text("#list"); fits(); pg.fill("#q", ""); pg.click("[data-kind=kanji]"); pg.click("[data-tab=home]"); pg.click("#start")
    pg.evaluate("() => { const d = JSON.parse(localStorage['kanji-tap-viet']); d.vocab = {}; d.log = {}; localStorage['kanji-tap-viet'] = JSON.stringify(d); }"); (pg.reload(), pg.click("#enter"))
    pg.click("[data-go=kanji]")
    pg.wait_for_selector("text=1/103"); fits(); shot("0-kanji")
    # --- từ mới ---
    pg.click("[data-track=vocab]"); pg.wait_for_selector("text=5 từ mới"); fits(); shot("1-tu"); assert "Từ bạn đã lưu" in pg.inner_text(".route")
    pg.click("#go"); one_screen(); assert "北口" in pg.inner_text("#flash"), "từ tự lưu phải đi trước"; shot("2-the"); pg.click("#flash"); assert "cửa bắc" in pg.inner_text("#flash"); one_screen(); shot("3-lat"); pg.click("#no")
    pg.click("[data-dir=vi]"); assert pg.locator("#flash .viq").count() == 1
    n = 0
    while pg.locator("#open").count(): pg.click("#open"); one_screen(); pg.click("#yes"); n += 1
    assert n == 5 and "Nhớ 5/6" in pg.inner_text(".done"), n
    d = saved(); assert len(d["vocab"]) == 5 and list(d["log"].values())[0]["v"] == 5 and d["dir"] == "vi"
    pg.click("#out"); pg.wait_for_selector("text=Hôm nay xong rồi"); pg.click('[data-i="2"]'); fits(); shot("4-chude"); pg.click("#fwd"); pg.click("#prev"); pg.click("#go"); pg.click("#back"); pg.click("#back")
    (pg.reload(), pg.click("#enter")); pg.click("[data-go=vocab]"); pg.wait_for_selector("[data-track=vocab][aria-pressed=true]")
    # --- ngữ pháp ---
    pg.click("[data-track=grammar]"); fits(); shot("5-nguphap"); pg.click("#go"); pg.wait_for_selector("text=Danh từ với です"); fits(); shot("6-bai")
    pg.click("#fwd"); pg.click('[data-w="小さい"]'); assert "小さくなかったです" in pg.inner_text(".forms"); shot("7-chia"); pg.click("[data-mode=quiz]")
    G = pg.evaluate("async () => { const m = await import('./js/grammar.js'); return m.GRAMMAR.flatMap(g => g[1]).map(l => ({k: l.k, q: l.q || null})); }")
    def solve(right=True):
        c = 0
        while pg.locator(".opts").count():
            one_screen() if h > 700 else None; fits()
            jp = pg.inner_text(".jp"); opts = pg.eval_on_selector_all("[data-o]", "b => b.map(x => x.dataset.o)")
            pg.locator("[data-o]").first.click(); good = pg.locator("[data-o].right").get_attribute("data-o"); assert good in opts
            if c == 0: shot("8-cau")
            c += 1; pg.click("#next")
        return c
    assert solve() == 8; assert "/8 câu" in pg.inner_text("h1"); shot("9-ketqua")
    assert "adj-i" in saved()["gram"]
    # làm đúng hết bài "Muốn" nhờ biết đáp án
    pg.click("[data-tab=home]"); i = next(i for i, l in enumerate(G) if l["k"] == "tai"); pg.click('[data-k="tai"]'); pg.click("#go")
    ans = {re.sub("＿", "", q[0]): q[3] for q in G[i]["q"]}
    while pg.locator(".opts").count():
        pg.click(f'[data-o="{ans[pg.inner_text(".jp").strip()]}"]'); assert "Đúng" in pg.inner_text("#say"); pg.click("#next")
    assert "đã đạt" in pg.inner_text(".done"); pg.click("#next"); pg.wait_for_selector("text=Rủ rê"); pg.click("[data-tab=home]"); assert "1/28" in pg.inner_text(".cover")
    # mọi bài đều mở được và luyện được
    for l in G:
        pg.click(f'[data-k="{l["k"]}"]'); fits(); pg.click("#go"); fits(); pg.locator("[data-o]").first.click(); assert pg.locator(".right").count() == 1; pg.click("[data-tab=home]")
    # tra từ
    pg.click("[data-tab=table]"); pg.click("[data-kind=word]"); pg.fill("#q", "taberu"); assert "ăn" in pg.inner_text("#list"); fits(); shot("10-tratu"); pg.click("[data-kind=kanji]"); pg.fill("#q", ""); assert pg.locator(".entry").count() == 103
    # --- câu nói ---
    pg.click("[data-tab=home]"); pg.click("[data-track=grammar]")
    if pg.locator("#mix").count(): pg.click("#mix"); assert pg.locator("[data-o]").count() > 0; pg.click("[data-tab=home]")
    pg.click("[data-tab=home]"); pg.click("[data-track=talk]"); fits(); assert "Thu ngân: thẻ và điểm" in pg.inner_text(".nextcard") and pg.locator(".grp").count() == 6 and pg.locator(".grp[open]").count() == 1; pg.click("#go")
    assert pg.locator("#say-2 mark").count() > 0 and "pointo kaado" in pg.inner_text("#hear-0"); vi, ja = [pg.locator("#say-2 .line ." + c).bounding_box()["y"] for c in ("vi", "ja")]; assert vi < ja and not pg.locator("#say-2 .more").is_visible(); pg.click("#say-2 .line"); assert "忘れちゃった" in pg.inner_text("#say-2") and "bạn bè" in pg.inner_text("#say-2")
    pg.click("#say-2 .fav"); pg.click("#say-2 [data-big]"); assert pg.locator("dialog[open]").count() == 1; pg.click("dialog button"); pg.wait_for_selector("dialog", state="detached")
    pg.click("[data-mode=card]"); fits(); pg.click("#open"); pg.click("#no"); pg.click("#open"); pg.click("#yes")
    pg.click("[data-mode=quiz]"); pg.click("#fwd"); assert pg.inner_text(".pos") == "2/32" and pg.get_attribute("[data-mode=quiz]", "aria-pressed") == "true"; pg.click("#prev"); c = 0
    while pg.locator("[data-o]").count():
        fits(); pg.click("[data-o] >> nth=1"); assert pg.locator(".right").count() == 1
        b = pg.locator("#next").bounding_box(); assert b["y"] + b["height"] <= pg.locator(".tabs").bounding_box()["y"] + 1, "nút Câu tiếp nằm khuất"; c += 1; pg.click("#next")
    assert c == 8 and "sm-point" in saved()["talk"]
    pg.click("[data-tab=home]"); pg.click("#favs"); assert pg.locator(".ph").count() == 1; pg.click("#back")
    pg.evaluate("document.querySelectorAll('.grp').forEach((d) => { d.open = true; })")
    for k in pg.eval_on_selector_all(".grp [data-k]", "b => b.map(x => x.dataset.k)"):
        pg.click(f'[data-k="{k}"]'); fits(); pg.click("[data-tab=home]")
    pg.click("#find"); pg.fill("#q", "tra tien"); assert pg.locator(".prow").count() > 0; fits(); pg.fill("#q", "douzo"); pg.click(".prow .entry >> nth=0"); assert pg.locator(".ph.hit .more").is_visible(); pg.click("#back"); assert pg.input_value("#q") == "douzo"
    pg.fill("#q", ""); pg.click("[data-kind=kanji]")
    # tắt romaji
    pg.click("[data-tab=home]"); pg.click("#set"); pg.select_option("#rj", "false"); pg.click("#back"); assert not pg.locator(".sign .rj").is_visible(); pg.click("#set"); pg.select_option("#rj", "true"); pg.click("#back"); pg.click("[data-track=grammar]")
    # sao lưu giữ cả hai phần
    pg.click("[data-tab=home]"); pg.click("#set"); code = pg.input_value("#dump"); pg.click("#wipe"); pg.click("#sure"); pg.click("#set"); pg.fill("#dump", code); pg.click("#load"); d = saved(); assert len(d["vocab"]) == 5 and d["gram"]["tai"]["best"] == 1 and len(d["fav"]) == 1 and "sm-point" in d["talk"]
    assert not errs, errs
    br.close(); print("OK", tag)


with sync_playwright() as p:
    run(p, 390, 844, "light"); run(p, 360, 640, "dark")
