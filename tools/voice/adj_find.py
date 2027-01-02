import sys,json,glob,re,unicodedata; sys.path.insert(0,'/tmp/tts')
K,got,ix=json.load(open('adj.json'))
F={unicodedata.normalize('NFC',f.split('/')[-1][:-4]):f for f in glob.glob('/tmp/src/tofugu/lib/mp3/*.mp3')}
c=0
for k in K:
    w,r=k.split('|')
    for n in (f'{w}【{r}】',r,{'すごい':'凄い【すごい】','ひどい':'酷い【ひどい】'}.get(w,w)):
        if n in F: got.setdefault(k,[]).append('T:'+F[n]); ix['T:'+F[n]]=F[n]; c+=1; break
print('Tofugu',c,'chưa có',[k for k in K if k not in got])
P={}
for k in K:
    w,r=k.split('|'); d=json.load(open(f'/home/claude/kanji-tap-viet/data/p/{ord(w[0])%64:02d}.json')); P[k]=d.get(w,{}).get(r)
print('trọng âm',P)
P['すごい|すごい']=2;P['ひどい|ひどい']=2
json.dump([K,got,ix,P],open('adj2.json','w'),ensure_ascii=False)
