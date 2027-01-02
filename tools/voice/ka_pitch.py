import sys,json,collections; sys.path.insert(0,'/tmp/tts')
from eng import *; import librosa,parselmouth
ix=json.load(open('ka_files.json')); male=json.load(open('male.json')); O=json.load(open('ka_o.json')); tof=json.load(open('human.json')); hum=json.load(open('hum.json'))
def feat(p):
    y,sr=librosa.load(p,sr=None,mono=True); rms=librosa.feature.rms(y=y,frame_length=int(sr*.03),hop_length=int(sr*.005))[0]; pk=np.percentile(rms,97)
    f=parselmouth.Sound(y.astype(np.float64),sr).to_pitch_ac(time_step=.005,pitch_floor=70,pitch_ceiling=420,voicing_threshold=.45).selected_array['frequency']
    t=np.arange(len(f))*.005+ (len(y)/sr-len(f)*.005)/2; e=np.interp(t,np.arange(len(rms))*.005,rms); ok=(f>0)&(e>pk*.12)
    if ok.sum()<12: return None
    v=12*np.log2(f[ok]); tt=t[ok]; m=np.median(v); k=abs(v-m)<9; v,tt=v[k],tt[k]
    if len(v)<12: return None
    u=(tt-tt[0])/(tt[-1]-tt[0]+1e-9); g=lambda a,b:np.median(v[(u>=a)&(u<=b)]) if ((u>=a)&(u<=b)).sum()>1 else np.nan
    return [float(x) for x in (g(0,.25),g(.25,.5),g(.5,.75),g(.75,1))]
D=collections.defaultdict(list)
for o in O:
    if o['f']=='tofugu': continue
    o['p4']=feat(ix[o['f']]); D['nam' if o['f0']<165 else 'nữ'].append((o['k'],o['a'],o['mor'],o['p4'],o['f']))
for k,p in tof.items():
    g='Tofugu nam' if hum[k]['f0']<=170 else 'Tofugu nữ (Kansai)'; a=next((o['a'] for o in O if o['k']==k),None)
    import acc
    D[g].append((k,acc.P.get(k),len(re.findall(r'[^ゃゅょャュョ]',k.split('|')[1])),feat(p),p))
json.dump(D,open('ka_d.json','w'),ensure_ascii=False)
for g,l in D.items():
    fall=lambda p:max(p[0],p[1])-p[3] if not any(np.isnan(p)) else None
    A=[fall(x[3]) for x in l if x[3] and x[1]==1 and 2<=x[2]<=4]; B=[fall(x[3]) for x in l if x[3] and x[1] is not None and (x[1]==0 or x[1]>=x[2]) and 2<=x[2]<=4]
    A=[x for x in A if x is not None]; B=[x for x in B if x is not None]
    auc=np.mean([(a>b)+.5*(a==b) for a in A for b in B]) if A and B else 0
    print(g,len(l),'đầu cao: hạ',np.round(np.percentile(A,[25,50,75]),1),f'n={len(A)}','| không hạ:',np.round(np.percentile(B,[25,50,75]),1),f'n={len(B)}','| phân biệt được',round(auc,2))
