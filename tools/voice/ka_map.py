import csv,json,re,zipfile,collections
z=zipfile.ZipFile('/mnt/user-data/uploads/audio-mp3.zip'); F=collections.defaultdict(list)
for n in z.namelist():
    m=re.match(r'audio-mp3/(.+)_06_([a-z])\.mp3$',n)
    if m: F[m[1]].append((m[2],n))
rows=list(csv.DictReader(open('/tmp/src/ka/r/language-data/ka_data.csv',encoding='utf-8-sig'))); hi=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s).replace(' ','')
H=collections.defaultdict(list); off=[]; nof=[]
for r in rows:
    ex=json.loads(r['examples']); fs=sorted(F.get(r['kname'],[]))
    if not fs: nof.append((r['kanji'],r['kname'])); continue
    if len(fs)!=len(ex): off.append((r['kanji'],r['kname'],len(ex),len(fs)))
    for (l,f) in fs:
        i=ord(l)-97
        if i<len(ex):
            m=re.match(r'(.+?)[（(](.+?)[）)]',ex[i][0])
            if m: H[(m[1].strip(),hi(m[2].strip()))].append((f,len(fs)==len(ex)))
print('kanji không có tệp',len(nof),nof[:5],'| lệch số',len(off),off[:8]); print('từ ghép được tệp',len(H))
T=json.load(open('/home/claude/kanji-tap-viet/data/v/index.json'))['c']
need=[k for k in T if '|' in k]; syn=[k for k in need if len(T[k])==3]
got={k:H[(k.split('|')[0],hi(k.split('|')[1]))] for k in need if (k.split('|')[0],hi(k.split('|')[1])) in H}
print('từ trong app',len(need),'đang giọng máy',len(syn),'| Kanji alive có',len(got),'trong đó đang là giọng máy',sum(k in got for k in syn))
json.dump(got,open('/tmp/tts/ka.json','w'),ensure_ascii=False)
import os
os.makedirs('/tmp/src/kaudio/f',exist_ok=True); L=sorted({f for v in got.values() for f,_ in v}); ix={}
for i,f in enumerate(L): open(f'/tmp/src/kaudio/f/{i:04d}.mp3','wb').write(z.read(f)); ix[f]=f'/tmp/src/kaudio/f/{i:04d}.mp3'
json.dump(ix,open('/tmp/tts/ka_files.json','w'),ensure_ascii=False); print('tệp cần',len(L), 'nhiều bản',sum(len(v)>1 for v in got.values()))
