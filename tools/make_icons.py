#!/usr/bin/env python3
"""Vẽ icon app từ nét KanjiVG của chữ 学. Cần: pip install playwright"""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
d = re.findall(r'<path [^>]*\bd="([^"]+)"', (ROOT / "tools/kanjivg/05b66.svg").read_text(encoding="utf-8"))
strokes = "".join(f'<path d="{x}"/>' for x in d)
html = f'''<body style="margin:0"><svg width="100vw" height="100vh" viewBox="0 0 200 200" style="display:block;background:#ffd02e">
<rect x="38" y="38" width="124" height="124" rx="8" fill="#fff" stroke="#1d1a22" stroke-width="4"/>
<path d="M100 40V160M40 100H160" stroke="#8fc9d6" stroke-width="1.4" stroke-dasharray="6 5"/>
<g transform="translate(45.5 45)" fill="none" stroke="#1d1a22" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">{strokes}</g></svg>'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for s in (180, 192, 512):
        g = b.new_page(viewport={"width": s, "height": s})
        g.set_content(html)
        g.screenshot(path=str(ROOT / f"icons/icon-{s}.png"))
    b.close()
