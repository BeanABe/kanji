#!/usr/bin/env python3
"""Vẽ icon app từ mascot trong js/mascot.js. Cần: node, pip install playwright"""
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
face = subprocess.run(["node", "--input-type=module", "-e", "import { face } from './js/mascot.js'; console.log(face())"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
# khuôn mặt nằm trong vòng an toàn 80% để máy Android cắt tròn không mất tai
html = f'''<body style="margin:0;height:100vh;background:#a6d8ff;display:grid;place-items:center"><style>svg{{width:74vw;display:block}}</style>{face}</body>'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for s in (180, 192, 512):
        g = b.new_page(viewport={"width": s, "height": s})
        g.set_content(html)
        g.screenshot(path=str(ROOT / f"icons/icon-{s}.png"))
    b.close()
