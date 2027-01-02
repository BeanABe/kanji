import sys,re
src=open('gen.py').read().split("while not os.path.exists('stop')")[0]
exec(src)
import pyopenjtalk, shutil
Y=json.load(open('yomi.json')); os.makedirs('old',exist_ok=True)
k2h=lambda x:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in x)
BAD=json.load(open('bad.json')); t0=time.time(); n=0
for i,(t,v,r,q0,c0) in enumerate(BAD):
    if i%N!=I: continue
    k=key(t,v,r)
    if os.path.exists(f'old/{k}.done'): continue
    if time.time()-t0>540: break
    y=(r or Y.get(t) or '').replace(' ','')
    if not y: continue
    feed=y if re.search(r'[。！？]$',y) else y+'。'; tt=t if re.search(r'[。！？]$',t) else t+'。'
    g=k2h(pyopenjtalk.g2p(tt,kana=True)).replace('ー',''); same=difflib.SequenceMatcher(None,re.sub('[^ぁ-ん]','',g),re.sub('[^ぁ-ん]','',k2h(y))).ratio()
    ref=tt if same>.9 else feed
    REF[0]=(t,r) if r else None; best=None
    for sd in range(6):
        try:
            a=s(feed,v,speed=.78,seed=sd); o,d=fix(a,s.sr,ref); c=accent(o,s.sr,ref)[0]; c=c if c is not None else .5
            h=asr(o,s.sr); q=max(ratio(h,t),ratio(h,feed))
        except Exception as e: continue
        if best is None or q*1.5+c>best[0]: best=(q*1.5+c,q,c,o,h,sd)
        if q>=.97 and c>=.8: break
    if best and (q0 is None or best[1]*1.5+best[2]>q0*1.5+c0+.02):
        if q0 is not None: shutil.copy(f'out/{k}.mp3',f'old/{k}.mp3'); shutil.copy(f'log/{k}.json',f'old/{k}.json')
        save(dict(t=t,v=v,k=k,r=r,x=feed,o=best[3],c=best[2],sd=best[5]),best[1],best[4]); n+=1; print('thay',t,q0,'→',round(best[1],3),round(best[2],2),best[4],flush=True)
    open(f'old/{k}.done','w').close()
print('xong',n)
