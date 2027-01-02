#!/usr/bin/env python3
"""Dựng dữ liệu âm cao thấp (trọng âm Tokyo). Không tự đoán: từ nào không có nguồn thì để trống.

Nguồn, số ở mỗi cột là âm cuối cùng còn cao (0 = không hạ giọng):
  Kanjium  https://github.com/mifunetoshiro/kanjium (accents.txt, CC BY-SA 4.0)
  UniDic   gói unidic-lite trên PyPI (trường aType; BSD/LGPL/GPL)
  Wadoku   wadoku_pitchdb.csv trong https://github.com/IllDepence/anki_add_pitch (chỉ dùng để đối chiếu và lấp chỗ trống)
  OJAD     https://www.gavo.t.u-tokyo.ac.jp/ojad/ (Đại học Tokyo; tra từng từ ngày 2027-01-02, ghi trong OJAD dưới đây)

Cách chọn: giá trị được nhiều nguồn ủng hộ nhất (từ có nhiều cách đọc thì theo thứ tự ghi trong Kanjium). Phải có ít nhất hai nguồn khớp,
hoặc có trong OJAD mà không nguồn nào trái; còn lại để trống. Lý do: đối chiếu OJAD cho thấy Kanjium đứng một mình có chỗ sai (五分, 二月).
Dùng: KANJIUM=accents.txt WADOKU=wadoku_pitchdb.csv python3 tools/build_pitch.py   (cần pip install fugashi unidic-lite)
Ra: js/pitchdata.js, data/p/*.json (từ ngoài danh sách, cho Sổ từ), tools/pitch_sources.tsv (nguồn của từng từ)
"""
import collections, json, os, re, subprocess
from pathlib import Path
import fugashi

ROOT = Path(__file__).resolve().parent.parent
PACKS = 64
# đọc trực tiếp từ hình vẽ của OJAD
OJAD = {"散歩する": 0, "掃除する": 0, "運動する": 0, "結婚する": 0, "洗濯する": 0, "勉強する": 0, "練習する": 0, "料理する": 1, "一緒": 0, "お酒": 0, "西口": 0,
        "百円": 0, "お弁当": 0, "中国": 1, "八時": 2, "九時": 1, "一万": 3, "東京駅": 3, "目": 1, "男の人": 6, "女の人": 6, "いただきます": 5, "後": 1,
        "北口": 0, "東口": 0, "南口": 0, "何": 1, "九月": 1, "五月": 1, "五分": 1, "何時": 1, "二月": 1, "何人": 1, "富士山": 1, "七時": 2, "六時": 2, "一年": 2, "木曜日": 3,
        "四月": 3, "七月": 4, "八月": 4, "六月": 4, "三人": 3, "東南アジア": 5}
# từ cộng trợ từ: lấy theo từ gốc (quy tắc: https://en.wikipedia.org/wiki/Japanese_pitch_accent, từ 平板 thì trợ từ vẫn cao, từ 頭高 thì hạ luôn sau âm đầu)
WITH_PARTICLE = {"一緒に": "一緒", "後で": "後"}
# chính tả chữ Hán trong từ điển của các từ app viết bằng kana
SPELL = {"さようなら": ["左様なら"], "すみません": ["済みません"], "はじめまして": ["初めまして", "始めまして"], "いいえ": ["否"], "あなた": ["貴方"], "かばん": ["鞄"], "いす": ["椅子"], "りんご": ["林檎"], "ある": ["有る", "在る"],
         "つける": ["点ける"], "いる": ["居る"], "する": ["為る"], "いい": ["良い", "好い"], "おいしい": ["美味しい"], "きれい": ["綺麗", "奇麗"], "にぎやか": ["賑やか"], "あれ": ["彼"], "これ": ["此れ", "是"], "それ": ["其れ"],
         "ここ": ["此処"], "そこ": ["其処"], "あそこ": ["彼処"], "この": ["此の"], "どこ": ["何処"], "いつ": ["何時"], "いくら": ["幾ら"], "いくつ": ["幾つ"], "どれ": ["何れ"], "どちら": ["何方"], "どうして": ["如何して"],
         "とても": ["迚も"], "たくさん": ["沢山"], "よく": ["良く"], "いつも": ["何時も"], "まだ": ["未だ"], "すぐ": ["直ぐ"], "また": ["又"],
         "かかる": ["掛かる", "掛る"], "なる": ["成る"], "もらう": ["貰う"], "あげる": ["上げる"], "くれる": ["呉れる"], "かける": ["掛ける"], "できる": ["出来る"], "はく": ["履く", "穿く"], "かぶる": ["被る"], "やる": ["遣る"],
         "うるさい": ["煩い", "五月蝿い"], "つまらない": ["詰まらない"], "まずい": ["不味い"], "ぬるい": ["温い"], "なぜ": ["何故"], "いかが": ["如何"], "どんな": ["何んな"], "こんな": ["此んな"], "ちょっと": ["一寸"], "たぶん": ["多分"], "ちょうど": ["丁度"],
         "だんだん": ["段々"], "しかし": ["然し"], "あまり": ["余り"], "いろいろ": ["色々"], "そば": ["側", "傍"], "たて": ["縦"], "こちら": ["此方"], "そちら": ["其方"], "あちら": ["彼方"], "どなた": ["何方"], "その": ["其の"], "あの": ["彼の"], "どの": ["何の"],
         "ゴミ": ["ごみ", "塵"], "あめ": ["飴"], "すし": ["寿司", "鮨"], "はがき": ["葉書"], "しょうゆ": ["醤油"], "石けん": ["石鹸"], "とり肉": ["鳥肉", "鶏肉"], "みんな": ["皆"], "おじさん": ["伯父さん", "叔父さん"], "おばさん": ["伯母さん", "叔母さん"], "おじいさん": ["お祖父さん", "お爺さん"], "おばあさん": ["お祖母さん", "お婆さん"], "うどん": ["饂飩"], "はかり": ["秤"]}

hira = lambda s: "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in s)
nums = lambda s: [int(n) for n in re.findall(r"\d+", re.sub(r"\([^)]*\)", "", s))]
uniq = lambda xs: list(dict.fromkeys(xs))
morae = lambda r: re.findall(r".[ゃゅょぁぃぅぇぉゎャュョァィゥェォ]?", r)
shape = lambda r, a: 0 if a >= len(morae(r)) > 1 else a  # đọc riêng một từ thì 0 và hạ ở cuối nghe giống nhau

kanjium, wadoku = collections.defaultdict(list), collections.defaultdict(list)
for line in open(os.environ["KANJIUM"], encoding="utf-8"):
    p = line.rstrip("\r\n").split("\t")
    if len(p) == 3: kanjium[p[0], hira(p[1] or p[0])] += nums(p[2])
for line in open(os.environ["WADOKU"], encoding="utf-8"):
    p = line.rstrip("\n").split("\u241e")
    for g in p[0].split("\u241f"): wadoku[re.sub(r"[（(][^）)]*[）)]", "", g), hira(p[1]).replace(" ", "")] += nums(p[3])
tagger = fugashi.Tagger()
def unidic(w, r):
    t = tagger(w)
    f = t[0].feature if len(t) == 1 else None
    return [int(n) for n in (f.aType or "").split(",") if n.isdigit()] if f and hira(f.kana or "") == r else []

words = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { VOCAB } from './js/vocab.js'; import { KANJI } from './js/data.js';
const m = new Map(); for (const [, l] of VOCAB) for (const w of l) m.set(w[0] + '|' + w[1], w); for (const c of KANJI) for (const w of c.words) m.set(w[0] + '|' + w[1], w);
console.log(JSON.stringify([...m.keys()].map((k) => k.split('|'))));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

out, table, stat = {}, [], collections.Counter()
for w, kana in words:
    r, names = hira(kana), [w, *SPELL.get(w, [])]
    src = {"Kanjium": uniq(n for x in names for n in kanjium.get((x, r), [])), "UniDic": unidic(w, r), "Wadoku": uniq(n for x in names for n in wadoku.get((x, r), [])),
           "OJAD": [OJAD[WITH_PARTICLE.get(w, w)]] if WITH_PARTICLE.get(w, w) in OJAD else []}
    votes = collections.Counter(s for v in src.values() for s in {shape(r, n) for n in v})
    n = sum(bool(v) for v in src.values())
    if not n:
        table.append([w, kana, "", *[""] * 4, "chưa có nguồn"]); stat["chưa có nguồn"] += 1; continue
    order = [x for k in ("Kanjium", "OJAD", "UniDic", "Wadoku") for x in src[k]]
    best = max(order, key=lambda x: (votes[shape(r, x)], -order.index(x)))
    # ưu tiên số gốc (0 hay hạ ở cuối) theo đa số
    same = [x for x in order if shape(r, x) == shape(r, best)]
    best = max(same, key=lambda x: (same.count(x), -same.index(x)))
    v = votes[shape(r, best)]
    note = "một nguồn" if n == 1 else f"{v}/{n} nguồn khớp"
    row = [",".join(map(str, src[k])) for k in src]
    if n > 1 and v * 2 <= n: table.append([w, kana, "", *row, "các nguồn trái nhau"]); stat["trái nhau, bỏ trống"] += 1; continue
    if n == 1 and not src["OJAD"]: table.append([w, kana, "", *row, "mới có một nguồn"]); stat["một nguồn, bỏ trống"] += 1; continue
    if n == 1: note = "chỉ OJAD"
    out[f"{w}|{kana}"] = best
    table.append([w, kana, best, *[",".join(map(str, src[k])) for k in src], note]); stat[note] += 1
(ROOT / "tools/pitch_sources.tsv").write_text("\t".join(["từ", "cách đọc", "chọn", "Kanjium", "UniDic", "Wadoku", "OJAD", "đối chiếu"]) + "\n" + "\n".join("\t".join(map(str, t)) for t in table) + "\n", encoding="utf-8")
(ROOT / "js/pitchdata.js").write_text("// Tạo tự động bởi tools/build_pitch.py, đừng sửa tay. Nguồn của từng từ: tools/pitch_sources.tsv\n// 'từ|cách đọc': số âm trước chỗ hạ giọng, 0 là không hạ\nexport const PITCH = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")

# Từ ngoài danh sách (Sổ từ, ảnh chụp): chỉ giữ từ trong Kanjium được Wadoku hoặc UniDic xác nhận
packs, kept, drop = [{} for _ in range(PACKS)], 0, 0
for (w, r), a in kanjium.items():
    if not a or not re.fullmatch(r"[ぁ-んー]+", r) or len(w) > 12: continue
    b = {shape(r, x) for x in wadoku.get((w, r), []) + unidic(w, r)}
    a = [x for x in a if shape(r, x) in b]
    if not a: drop += 1; continue
    packs[ord(w[0]) % PACKS].setdefault(w, {})[r] = a[0]; kept += 1
(ROOT / "data/p").mkdir(parents=True, exist_ok=True)
for i, p in enumerate(packs): (ROOT / f"data/p/{i:02}.json").write_text(json.dumps(p, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(words), "từ trong app:", dict(stat)); print("gói Sổ từ:", kept, "từ, bỏ vì chưa có nguồn thứ hai", drop)
print("trống:", " ".join(t[0] for t in table if t[2] == "")); print("lệch một phần:", " ".join(f"{t[0]}={t[2]}({t[3]}/{t[4]}/{t[5]}/{t[6]})" for t in table if re.match(r"(\d)/(?!\1)", t[7])))
