#!/usr/bin/env python3
"""Gói giọng đọc thành data/v/*.mp3 và data/v/index.json.

Mỗi gói là nhiều tệp MP3 nối liền (vẫn là một tệp MP3 hợp lệ), index ghi [gói, vị trí, độ dài, 1 nếu do người đọc].
  Người đọc: https://github.com/tofugu/japanese-vocabulary-pronunciation-audio (CC BY-SA 4.0), chỉ lấy giọng nam Tokyo.
             Giọng nữ trong bộ này nói giọng Kansai nên không dùng, vì cao thấp khác với phần tô đỏ trong app.
  Tổng hợp:  Supertonic 3 (Supertone Inc., OpenRAIL-M), nắn cao độ theo trọng âm OpenJTalk tính từ từ điển.
             Mỗi đoạn được Whisper nghe lại, so với cách đọc đúng. Xem tools/voice/.
Dùng: VOICE=<thư mục làm việc> python3 tools/build_voice.py
"""
import glob, hashlib, json, os, subprocess, sys
from pathlib import Path
root, W = Path(__file__).resolve().parent.parent, Path(os.environ.get("VOICE", "/tmp/tts"))
out = root / "data/v"; out.mkdir(parents=True, exist_ok=True)
for f in [*out.glob("*.mp3"), *out.glob("*.json")]: f.unlink()
key = lambda t, v, r="": hashlib.md5((f"{v}|{t}" + (f"|{r}" if r else "")).encode()).hexdigest()[:12]
male = json.load(open(W / "male.json")); hum = W / "human_mp3"; hum.mkdir(exist_ok=True)
clips, missing = {}, []
for f in sorted((W / "jobs").glob("*.json")):
    for t, v, *r in json.load(open(f)):
        r = r[0] if r else ""; p = W / "out" / f"{key(t, v, r)}.mp3"; k = f"{t}|{r}" if r else t
        if p.exists(): clips.setdefault(k, (f.stem, p, 0))
        else: missing.append(k)
for k, src in male.items():
    p = hum / (hashlib.md5(k.encode()).hexdigest()[:12] + ".mp3")
    if not p.exists():
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-19:TP=-2,apad=pad_dur=0.1", "-ac", "1", "-ar", "32000", "-c:a", "libmp3lame", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-map_metadata", "-1", p], check=True)
    clips[k] = ("0-human", p, 1)
# gom theo nhóm, mỗi gói tối đa 420 KB để lần đầu nghe không phải đợi lâu
packs, index, cur = [], {}, {}
for k, (g, p, h) in clips.items():
    b = p.read_bytes(); c = cur.get(g)
    if c is None or len(packs[c][1]) + len(b) > 420_000: packs.append([f"{g[2:]}{sum(x[2] == g for x in packs):02d}.mp3", bytearray(), g]); c = cur[g] = len(packs) - 1
    index[k] = [c, len(packs[c][1]), len(b)] + ([1] if h else []); packs[c][1].extend(b)
for n, b, _ in packs: (out / n).write_bytes(b)
(out / "index.json").write_text(json.dumps({"p": [x[0] for x in packs], "c": index}, ensure_ascii=False, separators=(",", ":")), "utf-8")
print(len(index), "đoạn,", sum(len(v) > 3 for v in index.values()), "do người đọc,", len(packs), "gói,", sum(len(x[1]) for x in packs) // 1024, "KB; thiếu", len(missing))
