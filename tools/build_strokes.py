#!/usr/bin/env python3
"""Đóng gói nét viết và cách đọc của toàn bộ kanji thành data/k/00.json .. 63.json.

App chỉ tải gói chứa chữ cần viết. Mỗi gói: {"北": [on, kun, [nét, ...]]}.
Dùng:  python3 tools/build_strokes.py <kho KanjiVG đã clone> <kanji.json>
  KanjiVG:    https://github.com/KanjiVG/kanjivg
  kanji.json: https://github.com/davidluzgouveia/kanji-data (cách đọc lấy từ KANJIDIC2)
"""
import json, re, sys
from pathlib import Path
from build_data import flatten

PACKS = 64
root = Path(__file__).resolve().parent.parent
kvg, readings = Path(sys.argv[1]) / "kanji", json.loads(Path(sys.argv[2]).read_text("utf-8"))
kata = lambda s: "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in s)
packs, n, unread = [{} for _ in range(PACKS)], 0, 0
for f in sorted(kvg.glob("?????.svg")):
    ch = chr(int(f.stem, 16))
    if not ("\u4e00" <= ch <= "\u9fff" or ch == "々"):
        continue
    d = re.findall(r'<path [^>]*\bd="([^"]+)"', f.read_text("utf-8"))
    for s in d:
        assert len(flatten(s)) > 1, (ch, s)
    r = readings.get(ch, {})
    on = [kata(x) for x in r.get("readings_on") or []]
    kun = list(dict.fromkeys(x.strip("-") for x in r.get("readings_kun") or []))
    unread += not (on or kun)
    packs[ord(ch) % PACKS][ch] = [",".join(on), ",".join(kun), d]
    n += 1
out = root / "data" / "k"
out.mkdir(parents=True, exist_ok=True)
size = 0
for i, p in enumerate(packs):
    t = "{\n" + ",\n".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in p.items()) + "\n}\n"
    (out / f"{i:02d}.json").write_text(t, "utf-8")
    size += len(t.encode())
print(n, "chữ,", unread, "chữ không có cách đọc,", size // 1024, "KB, gói lớn nhất", max(x.stat().st_size for x in out.iterdir()) // 1024, "KB")
