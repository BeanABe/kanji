#!/usr/bin/env python3
"""Nét viết của hiragana và katakana thành js/kanadata.js.  Dùng: python3 tools/build_kana.py <kho KanjiVG đã clone>
Nguồn: https://github.com/KanjiVG/kanjivg (CC BY-SA 3.0)"""
import json, re, sys
from pathlib import Path
root, kvg = Path(__file__).resolve().parent.parent, Path(sys.argv[1]) / "kanji"
H = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"
K = "".join(chr(ord(c) + 96) for c in H)
out = {}
for c in H + K:
    d = re.findall(r'<path [^>]*\bd="([^"]+)"', (kvg / f"{ord(c):05x}.svg").read_text("utf-8"))
    assert d, c
    out[c] = d
(root / "js/kanadata.js").write_text("// Tạo tự động bởi tools/build_kana.py, đừng sửa tay. Nét viết: KanjiVG, © Ulrich Apel, CC BY-SA 3.0.\nexport const STROKES = {\n"
    + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, separators=(',', ':'))}" for k, v in out.items()) + "\n};\n", "utf-8")
print(len(out), "chữ")
