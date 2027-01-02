#!/usr/bin/env python3
"""Tách hình logo (của chủ app) thành từng lớp để từng chữ rung riêng khi chạm.
Dùng: python3 tools/build_logo.py <hình logo>    Cần: numpy, opencv-python, scipy, Pillow
Ra: img/logo/*.webp, js/logo.js (chỗ đặt từng lớp)"""
import json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from scipy import ndimage
from scipy.interpolate import CubicSpline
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
ink = np.any([part[k] for k in letters], 0)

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
# lớp nền: lấp lánh, lá, mây; bỏ chú gấu cũ và mấy vạch cạnh tay gấu (mascot giờ là mèo lữ hành, xem tools/build_cat.py)
old = part["bear"] | part["hand"] | ((uu > 1060) & (uu < 1210) & (vv > 190) & (vv < 350))
wipe = cv2.dilate((ink | old).astype(np.uint8), ell(13)) > 0
save(im, np.where(wipe, 0, al), "base")
for k in letters:
    save(im, np.where(near(part[k]), al, 0), k)

# --- vá đầu chữ a và n, chỗ trước đây bị gấu che. Tọa độ theo khung logo 1228 x 620, vẽ ở cỡ 4 lần rồi thu lại
def curve(pts, n=160):
    p = np.array(pts, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.linspace(0, t[-1], n)
    return np.stack([CubicSpline(t, p[:, 0])(q), CubicSpline(t, p[:, 1])(q)], 1)
def mend(name, rim, fill=None, shine=None):
    K = 4; l, t, w, h = out[name]; x, y = round(l * 12.28), round(t * 6.2); old_ = Image.open(ROOT / f"img/logo/{name}.webp").convert("RGBA")
    up = 12; big = Image.new("RGBA", (old_.width, old_.height + up)); big.paste(old_, (0, up)); y -= up
    lay = np.array(big.resize((big.width * K, big.height * K), Image.BICUBIC)).astype(np.float32); hh, ww = lay.shape[:2]
    at = lambda p: np.round((np.asarray(p) - (x, y)) * K).astype(np.int32); blur = lambda m, s: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
    def put(mask, rgb):
        m = np.clip(mask, 0, 1)[..., None]; lay[..., :3] = lay[..., :3] * (1 - m) + np.asarray(rgb, np.float32) * m; lay[..., 3] = np.maximum(lay[..., 3], m[..., 0] * 255)
    if fill:
        m = np.zeros((hh, ww), np.uint8); cv2.fillPoly(m, [at(np.vstack([curve(rim), fill]))], 1)
        yy = (np.arange(hh) / K + y)[:, None, None]; c = [np.interp(yy, [212, 226, 240, 252], v) for v in ((254, 254, 254, 254), (231, 227, 219, 211), (132, 122, 106, 92))]
        soft = blur(m, 7) * m; inside = blur(m, 1.2); up_ = np.linspace(0, 1, hh)[:, None] < (np.mean([q[1] for q in rim]) + 8 - y) * K / hh
        put(np.where(up_, inside, np.clip(soft * 1.6 - .5, 0, 1)), np.concatenate(c, 2))
    if shine:
        m = np.zeros((hh, ww), np.uint8); cv2.polylines(m, [at(curve(shine))], False, 1, 4 * K); put(blur(m, 7) * .75, (255, 247, 205))
    m = np.zeros((hh, ww), np.uint8); cv2.polylines(m, [at(curve(rim))], False, 1, round(4.6 * K)); put(blur(m, 1.4), (226, 142, 38))
    # bỏ vụn nằm ngoài viền mới
    edge = curve(rim); xs = np.arange(ww) / K + x; lim = np.interp(xs, edge[:, 0], edge[:, 1], left=-1, right=-1); yy = (np.arange(hh) / K + y)[:, None]
    lay[..., 3] = np.where((lim[None] > 0) & (yy < lim[None] - 2.4), 0, lay[..., 3])
    im2 = Image.fromarray(np.clip(lay, 0, 255).astype(np.uint8)).resize(big.size, Image.LANCZOS); b = im2.getbbox(); im2.crop(b).save(ROOT / f"img/logo/{name}.webp", quality=90, method=6)
    out[name] = [round(v, 3) for v in ((x + b[0]) / 12.28, (y + b[1]) / 6.2, (b[2] - b[0]) / 12.28, (b[3] - b[1]) / 6.2)]
mend("a", [(252.5, 242), (259, 231.5), (270, 222.5), (287, 215.5), (306, 212.5), (324, 214), (341, 220.5), (356, 231), (367, 244), (374, 258)],
     [(352, 252), (338, 248), (318, 244), (296, 244), (276, 248), (264, 252)], [(272, 234), (288, 226), (306, 223), (324, 225), (338, 232)])
mend("n", [(436, 231), (446, 223.5), (458, 218), (472, 215), (486, 215.5), (499, 219.5), (510, 227), (519, 238)])
(ROOT / "js/logo.js").write_text("// Tạo tự động bởi tools/build_logo.py: [trái, trên, rộng, cao] theo phần trăm khung logo\nexport const LOGO = " + json.dumps(out, separators=(",", ":")) + ";\n", encoding="utf-8")
print(json.dumps(out))
