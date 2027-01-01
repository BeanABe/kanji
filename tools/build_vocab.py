#!/usr/bin/env python3
"""Đổi tools/vocab_n5.txt thành js/vocab.js.  Dùng: python3 tools/build_vocab.py"""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
groups, seen = [], set()
for n, line in enumerate((root / "tools/vocab_n5.txt").read_text("utf-8").splitlines(), 1):
    if not line.strip() or line[0] == "#":
        continue
    if line[0] == "@":
        groups.append([line[1:].strip(), []])
        continue
    f = (line.split("|") + ["", ""])[:4]
    w, r, vi, cls = f[0], f[1] or f[0], f[2], f[3]
    assert w and vi and cls in ("", "5", "1", "k", "s", "i", "na"), (n, line)
    assert (w, r) not in seen, ("trùng", n, line)
    seen.add((w, r))
    groups[-1][1].append([w, r, vi] + ([cls] if cls else []))
body = ",\n".join(json.dumps(g, ensure_ascii=False, separators=(",", ":")) for g in groups)
(root / "js/vocab.js").write_text("// Tạo tự động bởi tools/build_vocab.py từ tools/vocab_n5.txt, đừng sửa tay.\n"
    "// [chủ đề, [[từ, cách đọc, nghĩa, loại để chia thể?], ...]]\nexport const VOCAB = [\n" + body + "\n];\n", "utf-8")
print(len(groups), "chủ đề,", len(seen), "từ")
