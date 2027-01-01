#!/usr/bin/env python3
"""Tách hình logo (của chủ app) thành từng lớp: từng chữ rung riêng khi chạm, tay gấu vẫy được.
Dùng: python3 tools/build_logo.py <hình logo>    Cần: numpy, opencv-python, scipy, Pillow
Ra: img/logo/*.webp, js/logo.js (chỗ đặt từng lớp), img/bear.webp, icons/*.png"""
import json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from scipy import ndimage
ROOT = Path(__file__).resolve().parent.parent
im = np.array(Image.open(sys.argv[1]).convert("RGB")); H, W = im.shape[:2]
ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))

# --- màu nền: đa thức bậc 4 khớp với các điểm nền
feat = lambda a, b: np.stack([(a / W - .5) ** i * (b / H - .5) ** j for i in range(5) for j in range(5 - i)], -1)
v, u = np.mgrid[0:H:12, 0:W:12]; F = feat(u, v).reshape(-1, 15); C = im[::12, ::12].astype(float).reshape(-1, 3); ok = C.min(1) > 205
for _ in range(4):
    co = np.linalg.lstsq(F[ok], C[ok], rcond=None)[0]; ok = np.abs(F @ co - C).max(1) < 5
vv, uu = np.mgrid[0:H, 0:W]; fit = feat(uu, vv) @ co
d = np.abs(im.astype(float) - fit).max(2)

# --- chia vùng bằng watershed, mồi là vài nét vẽ trong từng chữ: (độ dày, các nét)
SEED = {
    "K": (13, [[(265, 500), (285, 830)], [(320, 690), (450, 480)], [(360, 700), (500, 830)]]),
    "a": (13, [[(590, 620), (690, 560), (780, 640), (780, 790)], [(740, 700), (600, 730), (600, 790), (700, 810), (745, 770)]]),
    "a2": (5, [[(800, 610), (815, 680), (819, 760), (806, 824), (770, 838)]]),
    "n": (13, [[(895, 560), (895, 790)], [(930, 600), (1000, 560), (1075, 640), (1075, 790)]]),
    "n2": (5, [[(868, 548), (900, 541), (926, 552)], [(960, 556), (1008, 540), (1060, 550), (1092, 575)]]),
    "j": (13, [[(1205, 440), (1210, 480)], [(1205, 560), (1210, 800), (1180, 880), (1130, 890)]]),
    "i": (13, [[(1352, 440), (1352, 480)], [(1352, 560), (1352, 800)]]),
    "B": (13, [[(1490, 460), (1490, 800)], [(1500, 460), (1640, 460), (1690, 530), (1620, 615), (1720, 710), (1620, 800), (1500, 800)]]),
    "u": (13, [[(1822, 570), (1830, 740), (1890, 815), (1990, 780), (2000, 580)]]),
    "d": (13, [[(2310, 490), (2300, 830)], [(2250, 600), (2130, 620), (2100, 720), (2150, 830), (2260, 800)]]),
    "leaf": (13, [[(2085, 500), (2072, 565)], [(1980, 400), (2060, 460)], [(2200, 370), (2100, 460)]]),
    "bear": (9, [[(820, 260), (900, 300), (960, 420), (850, 480), (700, 420), (680, 300)], [(650, 260), (640, 300)], [(950, 200), (970, 250)], [(1080, 420), (1060, 480), (1010, 500)], [(740, 535), (750, 540)], [(935, 505), (950, 518)], [(800, 548), (834, 600)], [(834, 600), (836, 700)]]),
    "hand": (13, [[(620, 520), (650, 500), (690, 530)]]),
}
names = list(SEED); mk = np.zeros((H, W), np.int32)
for i, n in enumerate(names):
    for l in SEED[n][1]: cv2.polylines(mk, [np.array(l, np.int32)], False, i + 2, SEED[n][0])
bg = (d < 5).astype(np.uint8); n_, lab, st, _ = cv2.connectedComponentsWithStats(bg, connectivity=4)
for i in range(1, n_):
    if st[i, 4] < 1200: bg[lab == i] = 0
mk[(cv2.erode(bg, np.ones((5, 5), np.uint8)) > 0) & (mk == 0)] = 1
ws = cv2.watershed(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), mk.copy())
idx = ndimage.distance_transform_edt(ws == -1, return_distances=False, return_indices=True); ws = ws[tuple(idx)]
at = lambda n: ws == names.index(n) + 2
part = {k: at(k) for k in names}
part["a"] |= part.pop("a2"); part["n"] |= part.pop("n2")
stray = part["hand"] & ((vv < 468) | (uu > 714)); part["bear"] |= stray; part["hand"] &= ~stray
al = np.clip((d - 5) / 16, 0, 1)
hard = (al > .5).astype(np.uint8); n_, lab, st, _ = cv2.connectedComponentsWithStats(1 - hard, connectivity=4)
for i in range(1, n_):
    if st[i, 4] < 1500: al[lab == i] = 1
n_, lab, st, _ = cv2.connectedComponentsWithStats((al > .1).astype(np.uint8))
for i in range(1, n_):
    if st[i, 4] < 60: al[lab == i] = 0
for n, (l, r, t, b) in {"kan": (640, 978, 938, 1292), "ji": (985, 1312, 938, 1292), "ba": (1312, 1662, 938, 1265), "do": (1684, 1928, 950, 1292)}.items():
    part[n] = (al > .05) & (uu >= l) & (uu < r) & (vv >= t) & (vv < b)
part["do"] &= ~((uu > 1800) & (vv > 1230))
letters = ["K", "a", "n", "j", "i", "B", "u", "d", "leaf", "kan", "ji", "ba", "do"]
ink = np.any([part[k] for k in letters], 0) | part["hand"]

# --- tay gấu đang vẫy
z = lambda pts: np.array([[x / 2 + 560, y / 2 + 140] for x, y in pts], np.int32)
poly = np.zeros((H, W), np.uint8)
cv2.fillPoly(poly, [z([(928, 522), (960, 485), (1000, 462), (1050, 460), (1095, 485), (1120, 540), (1116, 610), (1085, 690), (1030, 765), (992, 800), (975, 800), (930, 790), (870, 790), (832, 795), (806, 702), (862, 655), (900, 600), (916, 560)])], 1)
arm = (poly > 0) & part["bear"]; head = part["bear"] & ~arm
def grow(mask, size, where):
    """Nới một mảng ra dưới lớp nằm trên nó, lấy màu ở điểm gần nhất bên trong mảng."""
    core = cv2.erode(mask.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    iy, ix = ndimage.distance_transform_edt(~core, return_distances=False, return_indices=True)
    more = (cv2.dilate(mask.astype(np.uint8), ell(size)) > 0) & where & ~mask
    rgb = im.copy(); edge = more | ((cv2.dilate(more.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0) & mask)
    rgb[edge] = im[iy[edge], ix[edge]]
    return rgb, mask | more

X0, X1, Y0, Y1 = 60, 2516, 100, 1340; S = 1228 / (X1 - X0); out = {}
(ROOT / "img/logo").mkdir(parents=True, exist_ok=True)
def save(rgb, alpha, name, q=90):
    a = cv2.GaussianBlur(alpha.astype(np.float32), (0, 0), .8); ys, xs = np.nonzero(a[Y0:Y1, X0:X1] > .02)
    l, t, r, b = (int(xs.min()) + X0 - 2) // 2 * 2, (int(ys.min()) + Y0 - 2) // 2 * 2, xs.max() + X0 + 3, ys.max() + Y0 + 3
    l, t, r, b = max(l, X0), max(t, Y0), min(r, X1), min(b, Y1)
    p = Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)])[t:b, l:r])
    p.resize((round((r - l) * S), round((b - t) * S)), Image.LANCZOS).save(ROOT / f"img/logo/{name}.webp", quality=q, method=6)
    out[name] = [round(100 * x, 3) for x in ((l - X0) / (X1 - X0), (t - Y0) / (Y1 - Y0), (r - l) / (X1 - X0), (b - t) / (Y1 - Y0))]
near = lambda m: cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
# lớp nền: lấp lánh, lá, mây và thân gấu (nới ra dưới các chữ); bỏ tay
rgb, body = grow(head, 41, ink | arm)
wipe = cv2.dilate((ink | arm).astype(np.uint8), ell(13)) > 0; base = np.where(wipe | part["bear"], 0, al); base = np.where(body & (ink | head), np.where(head, al, 1), base)
save(rgb, base, "base")
below = ink & (uu < 1040) & (vv > 440); rgb, full = grow(arm, 47, below | head & (vv > 440)); save(rgb, np.where(full & ~arm, 1, np.where(arm, al, 0)), "arm")
m = head & (uu > 880) & (vv > 300); save(im, np.where(near(m) & ~arm, al, 0), "head")
for k in letters + ["hand"]:
    m = near(part[k]); save(im, np.where(m, al, 0), k)
(ROOT / "js/logo.js").write_text("// Tạo tự động bởi tools/build_logo.py: [trái, trên, rộng, cao] theo phần trăm khung logo\nexport const LOGO = " + json.dumps(out, separators=(",", ":")) + ";\n", encoding="utf-8")

# --- mặt gấu và icon app
def bear(size, bgc, side=640, cy=392):
    """Gấu tựa tay lên gờ vàng, trên nền loang hai màu; side là cạnh khung cắt tính theo hình gốc."""
    k = 2; n = side * k; x0, y0 = 812 - side // 2, cy - side // 2
    yy, xx = np.mgrid[0:n, 0:n] / n; w = np.clip(np.hypot(xx - .5, yy - .36) / .8, 0, 1)[..., None]
    o = Image.fromarray((np.array(bgc[0]) * (1 - w) + np.array(bgc[1]) * w).astype(np.uint8)).convert("RGBA")
    def put(mask, rgb=im):
        m = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), .8); q = np.dstack([rgb, (m * 255).astype(np.uint8)])[y0:y0 + side, x0:x0 + side]
        o.alpha_composite(Image.fromarray(q).resize((n, n), Image.LANCZOS))
    # mép phải: đi theo viền má rồi viền dây đeo, bỏ phần cánh tay đang vẫy phía sau
    edge = np.interp(vv, [322, 357, 385, 401, 412, 427, 445, 465, 481, 490, 527, 600], [1012, 1020, 1023.5, 1022, 1018, 1009, 997.5, 981.5, 964, 956, 967, 985])
    clean = ndimage.binary_opening(head & ((uu < edge) | (vv < 322)), iterations=4) & ((uu < edge) | (vv < 322)); put(np.where(near(clean), al, 0) * (vv < 600) * ((uu < edge) | (vv < 322)))
    px = np.arange(n) / k + x0; top = (530 + (px - 812) ** 2 * .00042 - y0) * k; Y = np.mgrid[0:n, 0:n][0]; dy = (Y - top[None]) / k
    t = np.clip(dy / 150, 0, 1)[..., None]; col = np.array((255, 222, 98)) * (1 - t) + np.array((246, 147, 29)) * t
    col = np.where(dy[..., None] < 9, (206, 112, 14), col); hi = np.exp(-((dy - 24) / 6) ** 2)[..., None] * .55; col = col * (1 - hi) + 255 * hi
    o.alpha_composite(Image.fromarray(np.dstack([col, np.clip(dy * k + .5, 0, 1) * 255]).astype(np.uint8)))
    put(np.where(near(part["hand"]), al, 0)); return o.convert("RGB").resize((size, size), Image.LANCZOS)
CREAM = ((254, 250, 238), (251, 225, 202)); SKY = ((190, 235, 255), (98, 196, 246))
bear(180, CREAM, 500, 366).save(ROOT / "img/bear.webp", quality=90, method=6)
for s in (180, 192, 512): bear(s, SKY).save(ROOT / f"icons/icon-{s}.png", optimize=True)
print(json.dumps(out))
