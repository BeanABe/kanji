import json,re,os,glob,collections,sys
sys.path.insert(0,'/home/claude/kanji-tap-viet/tools')
src=open('/home/claude/kanji-tap-viet/tools/build_pitch.py').read(); SPELL=eval(re.search(r'^SPELL = (\{.*?\})\n\n',src,re.S|re.M).group(1))
hira=lambda s:"".join(chr(ord(c)-96) if "ァ"<=c<="ヶ" else c for c in s)
F=collections.defaultdict(dict)
for f in glob.glob('/tmp/src/tofugu/lib/mp3/*.mp3'):
    m=re.match(r'(.+)【(.+)】\.mp3',os.path.basename(f))
    if m: F[hira(m[2])][m[1]]=f
    else: F[hira(os.path.basename(f)[:-4])][os.path.basename(f)[:-4]]=f
P=json.loads(re.search(r'\{.*\}',open('/home/claude/kanji-tap-viet/js/pitchdata.js').read(),re.S).group(0))
W=json.load(open('/tmp/tts/words.json')); hit={};miss=[]
ALT={'友だち':['友達'],'子ども':['子供'],'お腹':['おなか'],'ゴミ':['ごみ'],'とり肉':['鳥肉','鶏肉'],'石けん':['石鹸'],'入口':['入り口'],'引っ越し':['引越し','引っ越し'],'お巡りさん':['おまわりさん']}
for w,r,k in W:
    c=F.get(hira(r),{}); names=[w,*SPELL.get(w,[]),*ALT.get(w,[]),'〜'+w]
    f=next((c[n] for n in names if n in c),None)
    if not f and w.endswith('する'): pass
    if f: hit[w+'|'+r]=f
    else: miss.append((w,r,k,list(c)))
print(len(W),len(hit),collections.Counter(m[2] for m in miss)); print([m for m in miss if m[2]!='p'][:400])
json.dump(hit,open('/tmp/tts/human.json','w'),ensure_ascii=False); json.dump(miss,open('/tmp/tts/miss.json','w'),ensure_ascii=False)
