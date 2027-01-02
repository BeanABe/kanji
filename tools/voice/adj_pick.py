import sys,os,json,re; os.environ['OMP_NUM_THREADS']='2'; sys.path.insert(0,'/tmp/tts')
import numpy as np
src=open('ka3.py').read(); exec(src[src.index('from eng'):src.index("ix=json")]); exec(src[src.index('def feat'):src.index('D=collections')])
src4=open('ka4.py').read(); exec(src4[src4.index('def verdict'):src4.index('C=collections')])
from fix import *; import chk; from kasum_q import q
chk._w=WhisperModel('/tmp/tts/wm',device='cpu',compute_type='int8',cpu_threads=2)
K,got,ix,P=json.load(open('adj2.json')); pick={}; 
for k in K:
    w,r=k.split('|'); mor=len(re.findall(r'[^ゃゅょ]',r)); best=None
    for f in got.get(k,[]):
        y,sr=librosa.load(ix[f],sr=None,mono=True); p=feat(ix[f]); v=verdict(P[k],mor,p); h=asr(np.concatenate([y,np.zeros(int(sr*.4),np.float32),y]),sr); z=q(k,h)
        g=pitch(trim(y,sr),sr); f0=float(np.median(g[g>0])) if (g>0).any() else 0
        print(k,'Tofugu' if f[:2]=='T:' else 'KA',round(f0),P[k],mor,[round(float(x-np.nanmax(p)),1) for x in p] if p else None,v,round(z,2),h)
        if f[:2]=='T:' and f0>170: continue # giọng nữ Kansai
        if v=='ok' and z>=.5 and (best is None or (f[:2]!='T:',z)>best[0]): best=((f[:2]!='T:',z),f)
    if best: pick[k]=[best[1],ix[best[1]]]
json.dump(pick,open('adj_pick.json','w'),ensure_ascii=False); print('giọng người',len(pick),'còn lại giọng máy',[k for k in K if k not in pick])
