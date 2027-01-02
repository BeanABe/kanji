import sys,json,re,glob,collections; sys.path.insert(0,'/tmp/tts')
from eng import *; import librosa,acc,pyopenjtalk,parselmouth
from kasum_q import q
def env(y,sr,db):
    _,(a,b)=librosa.effects.trim(y.astype(np.float32),top_db=db,frame_length=1024,hop_length=160); y=y[a:b]
    f=parselmouth.Sound(y.astype(np.float64),sr).to_pitch_ac(time_step=.005,pitch_floor=70,pitch_ceiling=450,voicing_threshold=.4).selected_array['frequency']; n=len(f); ok=f>0
    if ok.sum()<6: return None
    med=np.median(f[ok]); ok&=(f>med*.55)&(f<med*1.85)
    return np.interp(np.linspace(0,n-1,60),np.where(ok)[0],np.log2(f[ok]))
def corr(a,b):
    best=-1
    for s in range(-7,8):
        x,y=a[max(0,s):60+min(0,s)],b[max(0,-s):60+min(0,-s)]
        if x.std()>1e-6 and y.std()>1e-6: best=max(best,np.corrcoef(x,y)[0,1])
    return float(best)
def refk(w,r,a):
    acc.P[w+'|'+r]=a; lab,_=acc.labels(w,r); y,sr=pyopenjtalk.synthesize(lab); return (y/32768).astype(np.float32),sr
P0=dict(acc.P); ix=json.load(open('ka_files.json')); male=json.load(open('male.json')); O=[]
for x in [json.loads(l) for f in glob.glob('kaev_*.jsonl') for l in open(f)]:
    k,f,a,mor=x[:4]; w,r=k.split('|'); y,sr=librosa.load(ix.get(f) or male[k],sr=None,mono=True); e=env(y,sr,30); cs={}
    if e is not None:
        for c in range(0,mor):
            b=env(*refk(w,r,c),35); cs[c]=round(corr(e,b),3) if b is not None else None
        acc.P.clear(); acc.P.update(P0)
    # biên độ lên xuống (nửa cung)
    O.append(dict(k=k,f=f,a=P0.get(k),mor=mor,cs=cs,f0=x[5],q=round(q(k,x[7]),2),h=x[7],s=x[8],rng=round(float((e.max()-e.min())*12),1) if e is not None else None))
json.dump(O,open('ka_o.json','w'),ensure_ascii=False)
S=collections.defaultdict(list)
for o in O: S['tofugu' if o['f']=='tofugu' else 'nam' if o['f0']<165 else 'nữ'].append(o)
for g,l in S.items():
    K=[o for o in l if o['a'] is not None and o['mor']>=2 and o['cs']]; t=lambda o:0 if o['a']>=o['mor'] else o['a']
    c=[o['cs'][t(o)] for o in K if o['cs'][t(o)] is not None]; gp=[o['cs'][t(o)]-max([v for z,v in o['cs'].items() if z!=t(o) and v is not None] or [-1]) for o in K if o['cs'][t(o)] is not None]
    print(g,len(l),'tương quan',np.percentile(c,[10,25,50,75]).round(2),'| khớp nhất',round(np.mean(np.array(gp)>=-.02)*100),'%','| lệch rõ',round(np.mean(np.array(gp)<-.15)*100),'%')
