#!/usr/bin/env python3
"""Thử mọi màn hình trên trình duyệt thật: không tràn ngang, không lỗi, viết được, tra được, sao lưu, mất mạng, hai máy, ghi âm.
Cần: pip install playwright. Dùng: python3 tests/e2e.py. Đi trọn một chặng thì dùng tests/walk.py."""
import functools, http.server, json, math, re, struct, sys, tempfile, threading, wave
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DATA = {c["k"]: c for c in json.loads(re.search(r"= (\[.*\]);", (ROOT / "js/data.js").read_text("utf-8"), re.S)[1])}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))); srv.handle_error = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"
KEY = "kanji-tap-viet"
MET = """(k) => { const d = JSON.parse(localStorage[k] || 'null') || { v: 1, cards: {}, log: {}, set: {} }; d.set = { ...d.set, met: true, why: 'work', kana: true }; localStorage[k] = JSON.stringify(d); }"""


def stroke(pg, pts):
    b = pg.locator("#pad svg").bounding_box(); f = lambda q: (b["x"] + q[0] * b["width"] / 109, b["y"] + q[1] * b["height"] / 109)
    pg.mouse.move(*f(pts[0])); pg.mouse.down()
    for q in pts[2::3] + pts[-1:]: pg.mouse.move(*f(q))
    pg.mouse.up()


def watch(pg, errs, offline=False):
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("console", lambda m: m.type == "error" and not (offline and "Failed to load" in m.text) and errs.append(m.text[:300]))


def enter(pg): pg.goto(URL); pg.click("#enter"); pg.wait_for_timeout(150)


def tour(p, w, h, scheme):
    br = p.chromium.launch(); cx = br.new_context(viewport={"width": w, "height": h}, color_scheme=scheme, accept_downloads=True); pg = cx.new_page(); errs = []; watch(pg, errs, True)
    fits = lambda what="": (_ for _ in ()).throw(AssertionError("tràn ngang: " + what)) if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1") else None
    saved = lambda: json.loads(pg.evaluate("(k) => localStorage[k]", KEY))
    pg.goto(URL); pg.evaluate(MET, KEY); enter(pg); pg.wait_for_selector(".plan"); fits("hôm nay")
    learn = lambda k: (pg.click("[data-tab=home]"), pg.click(f"[data-go={k}]"), pg.wait_for_timeout(60))
    # mọi tình huống, bài ngữ pháp, chủ đề từ, bài kana, chuyện của 47 chặng đều mở được
    talk = pg.evaluate("import('./js/phrases.js').then((m) => m.PHRASES.flatMap(([, s]) => s.map((x) => x.k)))")
    learn("talk"); assert pg.locator(".grp").count() == 7; pg.evaluate("document.querySelectorAll('.grp').forEach((d) => { d.open = true; })")
    for k in talk: pg.click(f'.grp [data-k="{k}"]'); fits(k); assert pg.locator(".ph").count() > 3, k; learn("talk"); pg.evaluate("document.querySelectorAll('.grp').forEach((d) => { d.open = true; })")
    learn("grammar")
    for i in range(41):
        pg.locator(".route [data-k]").nth(i).click(); fits(f"ngữ pháp {i}"); pg.click("#go"); pg.locator("[data-o]").first.click(); assert pg.locator(".opts .right").count() == 1; fits(f"luyện {i}"); learn("grammar")
    learn("grammar"); pg.click("[data-shelf=na]"); assert pg.locator(".adj button").count() == 39; pg.click("#back"); pg.click("[data-shelf=i]"); assert pg.locator(".adj button").count() == 80; pg.click("[data-adj='']"); pg.click("[data-tab=table]"); assert "Tra cứu" in pg.inner_text("h1"); pg.click("[data-kind=kanji]")
    learn("vocab"); n = pg.locator(".route [data-i]").count(); assert n == 39
    for i in range(n): pg.locator(".route [data-i]").nth(i).click(); fits(f"từ {i}"); learn("vocab")
    learn("kana"); fits("kana")
    pg.click("[data-tab=trip]"); fits("hành trình"); assert pg.locator(".stamps li").count() == 47
    for i in range(1, 48): pg.click(f'.stamps [data-n="{i}"]'); fits(f"chặng {i}"); pg.click("#story"); fits(f"chuyện {i}"); pg.click("[data-tab=trip]")
    # hoạt họa cách viết: đủ số thứ tự nét và nhìn thấy được, cả kanji lẫn kana
    seen = lambda: pg.eval_on_selector_all("#anim .n", "e => e.map(x => [x.querySelector('.num').textContent, +getComputedStyle(x).opacity])")
    pg.click("[data-tab=table]"); pg.fill("#q", "gaku"); pg.click('[data-k="学"]'); pg.wait_for_timeout(6200); assert seen() == [[str(i + 1), 1] for i in range(8)], seen()
    learn("kana"); pg.click('.kt[data-c="あ"]'); pg.wait_for_timeout(2600); assert seen() == [[str(i + 1), 1] for i in range(3)], seen()
    # viết nhỏ 65% và dồn vào góc vẫn được nhận
    pg.click("[data-tab=table]"); pg.fill("#q", "gaku"); pg.click('[data-k="学"]'); pg.click("[data-mode=blank]")
    for q in [[[x * .65 + 38, y * .65 + 2] for x, y in q] for q in DATA["学"]["p"]]: stroke(pg, q); assert pg.locator("#w-ink .bad").count() == 0, pg.inner_text("#say")
    # tra từ, tra câu, Sổ từ
    pg.click("[data-tab=table]"); pg.click("[data-kind=word]"); pg.fill("#q", "taberu"); assert "ăn" in pg.inner_text("#list"); fits("tra từ")
    pg.locator("#list [data-keep]").first.click(); pg.click("[data-tab=book]"); assert pg.locator("#list .word").count() == 1; fits("sổ từ")
    pg.click("[data-tab=table]"); pg.click("[data-kind=talk]"); pg.fill("#q", "vé"); assert "Vé" in pg.inner_text("#list")[:12]
    # bảng tính từ: lọc, tìm, mở từng loại, đổi cách nói, luyện chia
    pg.click("[data-kind=adj]"); pg.fill("#q", ""); assert pg.locator(".adj button").count() == 119; fits("bảng tính từ")
    pg.click("[data-adj=na]"); assert pg.locator(".adj button").count() == 39; pg.fill("#q", "takai"); pg.click("[data-adj='']"); pg.click('.adj [data-w="高い"]')
    assert "takakunai desu" in pg.inner_text("#a-forms"); pg.click("[data-way=s]"); assert "desu" not in pg.inner_text("#a-forms"); fits("thẻ tính từ"); pg.click("#a-close")
    pg.fill("#q", ""); pg.click("#drill"); pg.locator("[data-o]").first.click(); assert pg.locator(".opts .right").count() == 1; fits("luyện chia")
    # cài đặt: lưu tệp, xóa, mở lại tệp; tệp lạ thì giữ nguyên
    pg.click("[data-tab=today]"); pg.evaluate("(k) => { const d = JSON.parse(localStorage[k]); d.gram.tai = { best: 1, n: 2 }; localStorage[k] = JSON.stringify(d); }", KEY); enter(pg); pg.click("#set"); fits("cài đặt")
    with pg.expect_download() as dl: pg.click("#file")
    f = Path(tempfile.mkdtemp()) / "a.json"; dl.value.save_as(f); bad = f.with_name("b.json"); bad.write_text("linh tinh")
    pg.set_input_files("#pick", str(bad)); pg.wait_for_function("document.querySelector('#say').textContent.includes('giữ nguyên')")
    pg.click("#wipe"); pg.click("#sure"); assert "tai" not in saved().get("gram", {}); enter(pg); pg.evaluate(MET, KEY); enter(pg); pg.click("#set"); pg.set_input_files("#pick", str(f)); pg.wait_for_function("document.querySelector('#say').textContent.includes('gộp')"); assert saved()["gram"]["tai"]["best"] == 1
    pg.click("label:has(#rj), .field:has(#rj) label"); assert saved()["set"]["rj"] is False; enter(pg); assert pg.evaluate("document.body.classList.contains('norj')")
    # mất mạng: mở lại vẫn học được, tiến độ còn nguyên
    pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); pg.wait_for_timeout(1500); cx.set_offline(True); enter(pg); pg.wait_for_selector(".plan"); assert saved()["gram"]["tai"]["best"] == 1; cx.set_offline(False)
    assert not errs, errs[:4]
    br.close(); print("OK", w, h, scheme)


# Kho dữ liệu giả của Claude: hai máy cùng một tài khoản
CLOUD = """(() => { const docs = window.__docs = JSON.parse(sessionStorage.cloud || '{}'), subs = [];
  const snap = () => ({ docs: Object.entries(docs).map(([id, v]) => ({ id, data: () => v })), metadata: { fromCache: false } });
  const col = { onSnapshot(f) { subs.push(f); setTimeout(() => f(snap()), 50); }, doc: (id) => ({ set: async (v) => { docs[id] = JSON.parse(JSON.stringify(v)); subs.forEach((f) => f(snap())); }, delete: async () => { delete docs[id]; subs.forEach((f) => f(snap())); } }) };
  window.claude = { use: async (n) => (n === 'db' ? { collection: () => col } : n === 'user' ? { id: async () => 'u1' } : null) }; })()"""


def sync(p):
    br = p.chromium.launch(); cloud = {}; errs = []
    def device(edit):
        cx = br.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); pg = cx.new_page(); watch(pg, errs)
        pg.goto(URL + "manifest.webmanifest"); pg.evaluate("(c) => { sessionStorage.cloud = JSON.stringify(c); }", cloud)
        if edit: pg.evaluate(edit, KEY)
        pg.add_init_script(CLOUD); pg.goto(URL); pg.click("#enter"); pg.wait_for_function("window.__docs.progress", timeout=9000); pg.wait_for_timeout(3200)
        got, local = pg.evaluate("window.__docs"), json.loads(pg.evaluate("(k) => localStorage[k]", KEY)); home = pg.locator(".plan").count(); cx.close(); return got, local, home
    base = "(k) => { localStorage[k] = JSON.stringify({ v: 1, cards: {}, log: {}, set: { met: true, why: 'study', kana: true }, gram: { %s: { best: 1, n: 1 } } }); }"
    cloud, _, _ = device(base % "tai"); cloud, local, _ = device(base % "desu")
    got = json.loads(cloud["progress"]["j"]); assert {"tai", "desu"} <= set(got["gram"]) and {"tai", "desu"} <= set(local["gram"])
    _, local, home = device(None); assert home == 1 and local["set"]["why"] == "study" and "tai" in local["gram"]  # máy mới tinh: vào học tiếp luôn, không hỏi lại từ đầu
    assert not errs, errs[:3]; br.close(); print("OK hai máy")


def mic(p):
    """Ghi âm bằng micro giả: phát đúng câu mẫu thì phải được chấm là giống."""
    import subprocess
    d = Path(tempfile.mkdtemp()); ix = json.loads((ROOT / "data/v/index.json").read_text("utf-8")); key = "こんにちは。"
    pk, o, n = ix["c"][key][:3]; (d / "a.mp3").write_bytes((ROOT / "data/v" / ix["p"][pk]).read_bytes()[o:o + n])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", d / "a.mp3", "-af", "adelay=700,apad=pad_dur=8", "-ar", "48000", "-ac", "1", d / "a.wav"], check=True)
    br = p.chromium.launch(args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", f"--use-file-for-fake-audio-capture={d / 'a.wav'}", "--autoplay-policy=no-user-gesture-required"])
    cx = br.new_context(viewport={"width": 390, "height": 844}, service_workers="block", permissions=["microphone"]); pg = cx.new_page(); errs = []; watch(pg, errs)
    pg.goto(URL); pg.evaluate(MET, KEY); enter(pg); pg.click("[data-tab=home]"); pg.click("[data-go=talk]"); pg.evaluate("document.querySelectorAll('.grp').forEach((d) => { d.open = true; })"); pg.click('.grp [data-k="tk-basic"]'); pg.click("[data-mode=say], #say-it")
    for _ in range(12):
        if "こんにちは" in pg.inner_text(".sh .ja"): break
        pg.click("#next")
    pg.wait_for_function("document.querySelector('#p-a').getAttribute('d')"); pg.click("#mic"); pg.wait_for_timeout(2300); pg.click("#mic"); pg.wait_for_function("document.querySelector('#p-b').getAttribute('d') || document.querySelector('#say.err')", timeout=8000)
    t = pg.inner_text("#say"); assert "giống" in t.lower(), t; assert pg.locator("#me").is_visible(); assert not errs, errs[:3]
    br.close(); print("OK ghi âm:", t)


with sync_playwright() as p:
    tour(p, 390, 844, "light"); tour(p, 360, 640, "dark"); sync(p); mic(p)
