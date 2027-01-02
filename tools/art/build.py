#!/usr/bin/env python3
"""Vẽ 39 tranh tình huống ra img/s/*.webp. Cần: node, Playwright, Pillow, phông Noto Sans CJK. Dùng: npm run art"""
import io, json, subprocess
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[2]
import sys
ONLY = set(sys.argv[1:])  # vẽ lại vài tranh: npm run art -- airport dorm
js = "import {SCENES} from './tools/art/scenes.mjs';import {MORE} from './tools/art/scenes2.mjs';import {REST} from './tools/art/scenes3.mjs';import {GO} from './tools/art/scenes4.mjs';console.log(JSON.stringify(Object.fromEntries(Object.entries({...SCENES,...MORE,...REST,...GO}).map(([k,f])=>[k,f()]))))"
svgs = json.loads(subprocess.run(["node", "--input-type=module", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
(ROOT / "img/s").mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for k, s in svgs.items():
        if ONLY and k not in ONLY: continue
        g = b.new_page(viewport={"width": 720, "height": 440}, device_scale_factor=2)
        g.set_content("<style>body{margin:0}svg{display:block;width:720px;height:440px}</style>" + s)
        Image.open(io.BytesIO(g.screenshot())).convert("RGB").resize((1080, 660), Image.LANCZOS).save(ROOT / f"img/s/{k}.webp", quality=82, method=6); g.close()
print(len(svgs), "tranh")
