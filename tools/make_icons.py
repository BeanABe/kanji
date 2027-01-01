#!/usr/bin/env python3
"""Vẽ icon app từ nét KanjiVG của chữ 学. Cần: pip install playwright"""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
d = re.findall(r'<path [^>]*\bd="([^"]+)"', (ROOT / "tools/kanjivg/05b66.svg").read_text(encoding="utf-8"))
strokes = "".join(f'<path d="{x}"/>' for x in d)
html = f'''<body style="margin:0"><svg width="100vw" height="100vh" viewBox="0 0 200 200" style="display:block;background:#1557d0">
<path d="M0 100H200" stroke="#fff" stroke-width="16"/>
<circle cx="100" cy="100" r="62" fill="#fff" stroke="#17212f" stroke-width="9"/>
<g transform="translate(58 57) scale(.77)" fill="none" stroke="#17212f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">{strokes}</g></svg>'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for s in (180, 192, 512):
        g = b.new_page(viewport={"width": s, "height": s})
        g.set_content(html)
        g.screenshot(path=str(ROOT / f"icons/icon-{s}.png"))
    b.close()
