#!/usr/bin/env python3
"""Dựng js/places.js (tên 47 tỉnh, 8 vùng) và js/mapdata.js (bản đồ) từ tools/places.txt.

Nguồn:
  Danh sách, thứ tự 01-47   Bộ Nội vụ Nhật (総務省) https://www.soumu.go.jp/main_content/000323620.pdf
  Cách đọc, tỉnh lỵ         https://bestcalendar.jp/tools/todofuken-ichiran , đối chiếu từng tên với UniDic và Wadoku
  Chia 8 vùng               https://ja.wikibooks.org (小学校社会), cùng bảng ở trên; vùng không có định nghĩa trong luật
  東海, 北陸                 Cơ quan Khí tượng Nhật https://www.jma.go.jp/jma/kishou/know/yougo_hp/tiikimei.html
  甲信越                     https://matcha-jp.com/jp/1673     関西  https://matcha-jp.com/jp/1365
  Giọng cao thấp            https://accent.u-biq.org/nihon.html (cả tên đủ có 県, 府, 地方), đối chiếu tên ngắn với UniDic, Wadoku, Kanjium.
                            Nguồn lệch nhau thì theo số đông. 四国地方 lấy từ Kanjium vì trang kia chỉ có 四国.
  Hán Việt                  https://github.com/ph0ngp/hanviet-pinyin-wordlist (tổng hợp Thiều Chửu, Trần Văn Chánh, hvdic.thivien.net)
  Bản đồ                    Natural Earth 10m admin-1 (phạm vi công cộng), rút gọn bằng mapshaper; lược đảo nhỏ

Bản đồ dựng lại: GEO=jp.json python3 tools/build_places.py, với jp.json tạo bằng
  npx mapshaper japan.json -filter-islands min-area=18km2 -simplify visvalingam weighted 32% keep-shapes -clean -o format=geojson jp.json
Không có GEO thì chỉ dựng lại js/places.js.
"""
import json, os, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
regions, others, units, kanji = [], [], [], {}
for raw in (ROOT / "tools/places.txt").read_text(encoding="utf-8").splitlines():
    if not raw or raw.startswith("#"): continue
    if raw.startswith("%"):
        for x in raw[2:].split("|"):
            k, hv, vi = x.split(" ", 2); kanji[k] = [hv, vi]
        continue
    p = [x.strip() for x in raw.split("|")]
    if p[0].startswith("@"): regions.append({"k": p[0][1:], "w": p[1], "r": p[2], "a": int(p[3]), "vi": p[4], "hv": p[5], "note": p[6], "l": []})
    elif p[0] == "+": others.append({"w": p[1], "r": p[2], "a": int(p[3]), "vi": p[4], "hv": p[5], "note": p[6], "in": [int(n) for n in p[7].split()]})
    elif p[0] == "=": units.append({"w": p[1], "r": p[2], "a": int(p[3]), "vi": p[4], "hv": p[5], "note": p[6]})
    else: regions[-1]["l"].append([int(p[0]), p[1], p[2], int(p[3]), int(p[4]), *p[5:]])
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
out = ["// Tên tỉnh và vùng của Nhật. Sinh bằng tools/build_places.py, sửa ở tools/places.txt. Nguồn ghi trong tools/build_places.py.",
       "// l: [mã tỉnh, tên đủ, cách đọc, giọng tên đủ, giọng tên ngắn, tên latin, Hán Việt tên ngắn, tỉnh lỵ, cách đọc, tên latin tỉnh lỵ]"]
out.append("export const REGIONS = [\n" + ",\n".join("  {" + ",".join(f"{k}:{J(v)}" for k, v in r.items() if k != "l") + ",l:[\n    " + ",\n    ".join(J(x) for x in r["l"]) + "]}" for r in regions) + "];")
out += [f"export const OTHERS = {J(others)};", f"export const UNITS = {J(units)};", f"export const CHARS = {J(kanji)};"]
(ROOT / "js/places.js").write_text("\n".join(out) + "\n", encoding="utf-8")
print(len(regions), "vùng,", sum(len(r["l"]) for r in regions), "tỉnh,", len(kanji), "chữ")

if os.environ.get("GEO"):
    from shapely.geometry import shape, Polygon
    from shapely.ops import polylabel, transform
    X = lambda lo, la: ((lo - 128.3) * 48, (45.8 - la) * 60)
    O = lambda lo, la: ((lo - 123.5) * 48 + 30, (27.4 - la) * 60 + 50)  # Okinawa đặt trong khung riêng, cùng tỷ lệ
    shapes = {}
    for f in json.load(open(os.environ["GEO"]))["features"]:
        n = f["properties"]["n"]; t = O if n == 47 else X
        g = transform(lambda x, y, z=None: tuple(zip(*[t(a, b) for a, b in zip(x, y)])) if hasattr(x, "__iter__") else t(x, y), shape(f["geometry"]))
        polys = list(g.geoms) if g.geom_type == "MultiPolygon" else [g]; d = []
        for q in polys:
            for ring in [q.exterior, *q.interiors]:
                pts = [(round(a), round(b)) for a, b in ring.coords[:-1]]
                pts = [p for i, p in enumerate(pts) if p != pts[i - 1]]
                if len(pts) < 3: continue
                d.append("M%d %dl" % pts[0] + " ".join(f"{b[0]-a[0]} {b[1]-a[1]}" for a, b in zip(pts, pts[1:])).replace(" -", "-") + "z")
        big = max(polys, key=lambda q: q.area); c = polylabel(Polygon(big.exterior), 1)
        b = [round(v) for v in g.bounds]
        shapes[n] = [*b, round(c.x), round(c.y), "".join(d)]
    w = max(s[2] for s in shapes.values()); h = max(s[3] for s in shapes.values())
    (ROOT / "js/mapdata.js").write_text("// Hình các tỉnh, rút gọn từ Natural Earth (phạm vi công cộng). Sinh bằng tools/build_places.py.\n// [x1, y1, x2, y2, tâm x, tâm y, đường viền]\nexport const SHAPES = " + J(shapes) + ";\n", encoding="utf-8")
    print("bản đồ", w, h, (ROOT / "js/mapdata.js").stat().st_size)
