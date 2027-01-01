#!/usr/bin/env python3
"""Ghép nội dung (kanji_n5.json) với nét viết KanjiVG, xuất ra js/data.js.

Dùng:  python3 tools/build_data.py
Nét chưa có trong tools/kanjivg/ sẽ được tải về từ kho KanjiVG.
"""
import json, math, re, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
CACHE = HERE / "kanjivg"
URL = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/%05x.svg"
N = 24  # số điểm lấy mẫu trên mỗi nét


def svg(ch):
    f = CACHE / ("%05x.svg" % ord(ch))
    if not f.exists():
        CACHE.mkdir(exist_ok=True)
        with urllib.request.urlopen(URL % ord(ch), timeout=30) as r:
            f.write_bytes(r.read())
    return f.read_text(encoding="utf-8")


def flatten(d):
    """Đổi path SVG (lệnh M, C, S, L và dạng tương đối) thành dãy điểm."""
    tok = re.findall(r"[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?", d)
    i, cmd, cur, ctl, pts = 0, None, (0.0, 0.0), None, []

    def pair(rel):
        nonlocal i
        x, y = float(tok[i]), float(tok[i + 1])
        i += 2
        return (x + cur[0], y + cur[1]) if rel else (x, y)

    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]
            i += 1
        rel, c = cmd.islower(), cmd.upper()
        if c == "M":
            cur = pair(rel); pts.append(cur); ctl = None
            cmd = "l" if rel else "L"
        elif c == "L":
            cur = pair(rel); pts.append(cur); ctl = None
        elif c in "CS":
            if c == "C":
                a = pair(rel)
            else:
                a = (2 * cur[0] - ctl[0], 2 * cur[1] - ctl[1]) if ctl else cur
            b = pair(rel); e = pair(rel)
            for s in range(1, 21):
                t = s / 20; u = 1 - t
                pts.append(tuple(u**3*cur[n] + 3*u*u*t*a[n] + 3*u*t*t*b[n] + t**3*e[n] for n in (0, 1)))
            cur, ctl = e, b
        else:
            raise ValueError("Chưa hỗ trợ lệnh SVG %r" % cmd)
    return pts


def resample(p, n):
    acc = [0.0]
    for a, b in zip(p, p[1:]):
        acc.append(acc[-1] + math.dist(a, b))
    out, j = [], 0
    for k in range(n):
        t = acc[-1] * k / (n - 1)
        while j < len(p) - 2 and acc[j + 1] < t:
            j += 1
        seg = acc[j + 1] - acc[j] or 1
        f = min(1, (t - acc[j]) / seg)
        out.append([round(p[j][m] + (p[j + 1][m] - p[j][m]) * f, 1) for m in (0, 1)])
    return out


def main():
    items = json.loads((HERE / "kanji_n5.json").read_text(encoding="utf-8"))
    known = {it["k"] for it in items}
    for it in items:
        assert all(it["k"] in w[0] for w in it["words"]), it["k"]
        assert all(w[4] in ("on", "kun", "riêng") for w in it["words"]), it["k"]
        assert it.get("alike", it["k"]) in known, it["k"]
        it["d"] = re.findall(r'<path [^>]*\bd="([^"]+)"', svg(it["k"]))
        it["p"] = [resample(flatten(d), N) for d in it["d"]]
    rows = ",\n".join(json.dumps(it, ensure_ascii=False, separators=(",", ":")) for it in items)
    out = HERE.parent / "js" / "data.js"
    out.write_text(
        "// Tạo tự động bởi tools/build_data.py, đừng sửa tay.\n"
        "// Nét viết: KanjiVG (c) Ulrich Apel, CC BY-SA 3.0, https://kanjivg.tagaini.net\n"
        "export const KANJI = [\n" + rows + "\n];\n", encoding="utf-8")
    print(len(items), "chữ:", " ".join(it["k"] + str(len(it["d"])) for it in items))


if __name__ == "__main__":
    main()
