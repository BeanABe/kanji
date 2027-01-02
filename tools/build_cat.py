#!/usr/bin/env python3
"""Tách hình mascot mèo lữ hành (của chủ app, 5 dáng, nền trong suốt) thành ảnh dùng trong app.
Dùng: python3 tools/build_cat.py <hình mascot 2688 x 1512>    Cần: numpy, opencv-python, scipy, Pillow
Ra: img/cat/{hi,wave}.webp  dáng đứng và dáng vẫy chào; img/cat/{body,bag,tail,foot}.webp  mảnh rời cho hoạt cảnh đi bộ;
    img/cat/face.webp  mặt mèo trên đầu trang; icons/*.png"""
import sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "img/cat"; OUT.mkdir(parents=True, exist_ok=True)
src = Image.open(sys.argv[1]).convert("RGBA"); assert src.size == (2688, 1512)
BOX = {"hi": (20, 430, 655, 1115), "smile": (634, 430, 1200, 1115), "side": (1190, 430, 1620, 1115), "back": (1622, 430, 2085, 1115), "wave": (2078, 410, 2688, 1115)}
lab, n = ndimage.label(np.array(src)[..., 3] > 40); big = [i + 1 for i, a in enumerate(ndimage.sum_labels(np.ones_like(lab), lab, range(1, n + 1))) if a > 100000]
near = ndimage.distance_transform_edt(~np.isin(lab, big), return_distances=False, return_indices=True); own = lab[tuple(near)]  # quầng sáng thuộc về con mèo gần nhất
def pose(k):
    x0, y0, x1, y1 = BOX[k]; a = np.array(src)[y0:y1, x0:x1].copy(); o = own[y0:y1, x0:x1]; me = np.bincount(o.ravel()).argmax(); a[..., 3][o != me] = 0
    return Image.fromarray(a)
save = lambda im, name, q=88: im.save(OUT / f"{name}.webp", quality=q, method=6)
for k in ("hi", "wave"): save(pose(k), k)

# --- mảnh rời từ dáng nhìn nghiêng, tọa độ trong khung 430 x 685
side = np.array(pose("side")); H, W = side.shape[:2]
def poly(*p): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(p, np.int32)], 1); return m > 0
def grow(mask, px, into):
    """Nới mảng ra dưới lớp nằm trên nó, lấy màu ở điểm gần nhất bên trong mảng."""
    solid = mask & (side[..., 3] > 200); core = ndimage.binary_erosion(solid, iterations=3)
    iy, ix = ndimage.distance_transform_edt(~core, return_distances=False, return_indices=True)
    more = ndimage.binary_dilation(solid, iterations=px) & (into | ndimage.binary_dilation(mask, iterations=1)) & ~mask & (side[..., 3] > 200); out = side.copy(); out[more] = side[iy[more], ix[more]]
    soft = cv2.GaussianBlur((mask | more | (~into & ~mask & (side[..., 3] < 200) & ndimage.binary_dilation(mask, iterations=2))).astype(np.float32), (0, 0), .7)
    out[..., 3] = np.minimum(side[..., 3], soft * 255).astype(np.uint8); return out
bag = poly((279, 200), (297, 196), (316, 200), (322, 182), (322, 160), (340, 130), (365, 120), (420, 190), (425, 260), (432, 285), (412, 320), (415, 440), (380, 470), (340, 485), (300, 494), (271, 490),
           (266, 462), (273, 455), (269, 441), (256, 432), (262, 402), (272, 378), (284, 352), (297, 334), (300, 319), (296, 306), (286, 295), (277, 276), (270, 244), (279, 242))
hem = [(0, 522), (30, 528), (60, 537), (100, 545), (140, 547.5), (180, 545), (220, 538), (244, 528), (262, 512), (281, 500)]
below = poly(*hem, (430, 500), (430, 685), (0, 685))
tail = poly((281, 499), (262, 511), (247, 526), (248, 685), (430, 685), (430, 474), (350, 476), (325, 500))
rest = ~bag & ~below & ~tail; parts, _ = ndimage.label(rest & (side[..., 3] > 60)); body = rest & ndimage.binary_dilation(parts == np.bincount(parts.ravel())[1:].argmax() + 1, iterations=2)
bag |= rest & ~body & (np.mgrid[0:H, 0:W][1] > 275)  # viền mảnh của bút và cuộn giấy
def cut(a, name, box=None):
    im = Image.fromarray(a); b = box or im.getbbox(); im.crop(b).save(OUT / f"{name}.webp", quality=90, method=6); print(name, b[0], b[1], b[2] - b[0], b[3] - b[1])
shirt = grow(body, 9, bag); cut(shirt, "body")
# lúc mèo quay sang phải, cả hình bị lật gương: lật sẵn chữ 漢 trên áo để lật xong vẫn đọc xuôi
yy, xx = np.mgrid[0:H, 0:W]; mid = 102.5 + (381 - yy) * .06; inside = ((xx - mid) / 16.6) ** 2 + ((yy - 381) / 21.6) ** 2 < 1
turned = shirt.copy(); src_x = np.clip(np.round(2 * mid - xx).astype(int), 0, W - 1); turned[inside] = shirt[yy[inside], src_x[inside]]; cut(turned, "body2", Image.fromarray(shirt).getbbox())
cut(grow(bag, 1, body), "bag"); cut(grow(tail, 9, body & (np.mgrid[0:H, 0:W][0] > 500)), "tail")
# bàn chân gần: từ mép ống quần xuống; cổ chân kéo dài lên để giấu trong ống quần
ft = poly((137, 598), (160, 601), (186, 599), (213, 590), (222, 660), (100, 664), (101, 640), (104, 630), (109, 621), (117, 613), (128, 609), (137, 610)) & (side[..., 3] > 0)
f = side.copy(); f[..., 3] = np.minimum(side[..., 3], cv2.GaussianBlur(ft.astype(np.float32), (0, 0), .7) * 255); K = 4
big = Image.fromarray(f).resize((W * K, H * K), Image.BICUBIC); d = ImageDraw.Draw(big)  # kẻ lại viền mũi chân, chỗ trước đây giáp bàn chân kia
d.line([(x * K, y * K) for x, y in [(103.5, 641), (105.5, 631), (110.5, 622), (118, 614.5), (127, 611), (137, 611)]], fill=(33, 27, 38, 255), width=13, joint="curve")
cut(np.array(big.resize((W, H), Image.LANCZOS)), "foot")

# --- mặt mèo và icon app
def face(size, sky, cx, cy, r, lantern=False):
    """Cắt vuông quanh đầu mèo trên nền loang hai màu."""
    n = size * 2; yy, xx = np.mgrid[0:n, 0:n] / n; w = np.clip(np.hypot(xx - .5, yy - .36) / .85, 0, 1)[..., None]
    o = Image.fromarray((np.array(sky[0]) * (1 - w) + np.array(sky[1]) * w).astype(np.uint8)).convert("RGBA"); k = n / (2 * r)
    im = pose("hi"); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    o.alpha_composite(im.crop((round((cx - r) * k), round((cy - r) * k), round((cx - r) * k) + n, round((cy - r) * k) + n))); return o.convert("RGB").resize((size, size), Image.LANCZOS)
DUSK = ((255, 240, 205), (250, 190, 120))
face(126, DUSK, 301, 142, 152).save(OUT / "face.webp", quality=90, method=6)
for s_ in (180, 192, 512): face(s_, DUSK, 372, 215, 262).save(ROOT / f"icons/icon-{s_}.png", optimize=True)
