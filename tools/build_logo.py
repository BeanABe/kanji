#!/usr/bin/env python3
"""Tách hình logo (của chủ app) thành ba lớp để chú gấu vẫy tay được. Dùng: python3 tools/build_logo.py <hình logo>
Ra: img/logo.webp (nền và chữ), img/logo-arm.webp (cánh tay), img/logo-front.webp (đầu gấu và chữ che trước tay), img/bear.webp (mặt gấu)."""
import sys
import cv2, numpy as np
from PIL import Image
im = np.array(Image.open(sys.argv[1]).convert("RGB")); H, W = im.shape[:2]
z = lambda pts: np.array([[x / 2 + 560, y / 2 + 140] for x, y in pts], np.int32)
poly = np.zeros((H, W), np.uint8)
cv2.fillPoly(poly, [z([(928, 522), (960, 485), (1000, 462), (1050, 460), (1095, 485), (1120, 540), (1116, 610), (1085, 690), (1030, 765), (992, 794), (975, 785), (930, 775), (870, 780), (832, 790), (806, 702), (862, 655), (900, 600), (916, 560)])], 255)
bg = (im.min(2) > 205).astype(np.uint8) * 255
arm = cv2.bitwise_and(poly, cv2.bitwise_not(bg))
arm = cv2.morphologyEx(arm, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
# lớp trước: mọi thứ không phải nền, không phải tay, trong vùng quanh tay
front = cv2.bitwise_and(cv2.bitwise_not(bg), cv2.bitwise_not(arm))
front[:330] = 0; front[640:] = 0; front[:, :900] = 0; front[:, 1180:] = 0
n, lab, st, _ = cv2.connectedComponentsWithStats(front)
for i in range(1, n):
    if st[i, 4] < 3000: front[lab == i] = 0
# nền: lấp chỗ cánh tay bằng màu nền xung quanh, chừa phần vai
hole = cv2.bitwise_and(cv2.dilate(arm, np.ones((9, 9), np.uint8)), cv2.bitwise_not(front))
hole[:, :984] = 0
base = cv2.inpaint(im, hole, 7, cv2.INPAINT_TELEA)
far = (bg > 0) & (hole == 0)
x0, x1, y0, y1 = 980, 1160, 340, 560
ys, xs = np.nonzero(far[y0:y1, x0:x1]); A = np.c_[xs, ys, np.ones(len(xs))]
yy, xx = np.nonzero(hole); B = np.c_[xx - x0, yy - y0, np.ones(len(xx))]
for c in range(3): base[yy, xx, c] = np.clip(B @ np.linalg.lstsq(A, im[y0:y1, x0:x1, c][ys, xs], rcond=None)[0], 0, 255)
# kéo dài cánh tay xuống dưới lớp trước để lúc vẫy không hở
ext = cv2.bitwise_and(cv2.dilate(arm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (47, 47))), front)
ext[:, 1040:] = 0; ext[:440] = 0
solid = cv2.erode(arm, np.ones((7, 7), np.uint8))
al, at, ar, ab = 900, 340, 1180, 620
armrgb = im.copy(); miss = cv2.bitwise_and(cv2.bitwise_not(solid), cv2.bitwise_or(ext, cv2.bitwise_and(cv2.dilate(ext, np.ones((9, 9), np.uint8)), arm)))
armrgb[at:ab, al:ar] = cv2.inpaint(im[at:ab, al:ar], cv2.bitwise_or(miss, cv2.bitwise_and(front, cv2.bitwise_not(arm)))[at:ab, al:ar], 5, cv2.INPAINT_NS)
# chỉ lấy màu lông gần tay nhất cho phần kéo dài
from scipy import ndimage
_, (iy, ix) = ndimage.distance_transform_edt(solid == 0, return_indices=True)
e = miss > 0; armrgb[e] = im[iy[e], ix[e]]
whole = cv2.bitwise_or(arm, ext)
soft = lambda m: cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
X0, X1, Y0, Y1 = 60, 2516, 100, 1340; S = 1228 / (X1 - X0)
def save(rgb, a, box, name, q=88):
    l, t, r, b = box; p = np.dstack([rgb, a]) if a is not None else rgb
    o = Image.fromarray(p[t:b, l:r]); o = o.resize((round((r - l) * S), round((b - t) * S)), Image.LANCZOS); o.save(f"img/{name}.webp", quality=q, method=6)
    print(name, o.size, "left:%.3f%% top:%.3f%% width:%.3f%%" % (100 * (l - X0) / (X1 - X0), 100 * (t - Y0) / (Y1 - Y0), 100 * (r - l) / (X1 - X0)))
# bỏ nền kem: dựng lại màu nền bằng đa thức bậc 4, chỗ nào trùng màu nền thì trong suốt
v, u = np.mgrid[0:H:12, 0:W:12]; sm = im[::12, ::12].astype(float)
feat = lambda a, b: np.stack([(a / W - .5) ** i * (b / H - .5) ** j for i in range(5) for j in range(5 - i)], -1)
F = feat(u, v).reshape(-1, 15); Cc = sm.reshape(-1, 3); ok = Cc.min(1) > 205
for _ in range(4):
    co = np.linalg.lstsq(F[ok], Cc[ok], rcond=None)[0]; ok = np.abs(F @ co - Cc).max(1) < 5
vv, uu = np.mgrid[0:H, 0:W]; fit = (feat(uu, vv) @ co)
d = np.abs(base.astype(float) - fit).max(2)
al = np.clip((d - 5) / 16, 0, 1)
hard = (al > .5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(1 - hard, connectivity=4)
for i in range(1, n):
    if st[i, 4] < 1500: al[lab == i] = 1
n, lab, st, _ = cv2.connectedComponentsWithStats((al > .1).astype(np.uint8))
for i in range(1, n):
    if st[i, 4] < 60: al[lab == i] = 0
save(base, (cv2.GaussianBlur(al, (0, 0), .8) * 255).astype(np.uint8), (X0, Y0, X1, Y1), "logo", 90)
save(armrgb, soft(whole), (900, 340, 1160, 620), "logo-arm")
save(im, cv2.GaussianBlur(front, (0, 0), 1), (900, 330, 1180, 640), "logo-front")
f = Image.fromarray(im[140:550, 610:1020]).resize((180, 180), Image.LANCZOS); f.save("img/bear.webp", quality=88, method=6)
