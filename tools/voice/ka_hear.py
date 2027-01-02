import sys,os,json,re,time; os.environ['OMP_NUM_THREADS']='1'
from fix import *; import chk, acc, pyopenjtalk
chk._w=WhisperModel('/tmp/tts/wm',device='cpu',compute_type='int8',cpu_threads=1)
I,N=int(sys.argv[1]),int(sys.argv[2]); ka=json.load(open('ka.json')); ix=json.load(open('ka_files.json')); male=json.load(open('male.json'))
todo=[(k,f,ix[f]) for k,v in ka.items() for f,_ in v]+[(k,'tofugu',p) for k,p in list(male.items())[::4]]
out=f'kaev_{I}.jsonl'; done={tuple(json.loads(l)[:2]) for l in open(out)} if os.path.exists(out) else set(); t0=time.time()
def refk(w,r,a):
    old=acc.P.get(w+'|'+r); acc.P[w+'|'+r]=a
    try: lab,_=acc.labels(w,r); y,sr=pyopenjtalk.synthesize(lab); return (y/32768).astype(np.float32),sr
    finally:
        if old is None: acc.P.pop(w+'|'+r,None)
        else: acc.P[w+'|'+r]=old
for n,(k,f,p) in enumerate(todo):
    if n%N!=I or (k,f) in done: continue
    if time.time()-t0>560: break
    w,r=k.split('|'); y,sr=librosa.load(p,sr=None,mono=True); a=acc.P.get(k); mor=len(re.findall(r'[^ゃゅょァィゥェォャュョぁぃぅぇぉ]',r)); cs={}
    f0=pitch(trim(y,sr),sr); f0=float(np.median(f0[f0>0])) if (f0>0).any() else 0
    for c in range(0,mor+1):
        if c==mor and c>0 and a!=c: continue # odaka nghe như heiban khi đứng một mình
        R=refk(w,r,c); chk.ref=lambda t,_,R=R:R
        cs[c]=chk.accent(y,sr,w)[0]
    h=asr(np.concatenate([y,np.zeros(int(sr*.4),np.float32),y]),sr); q=difflib.SequenceMatcher(None,yomi(h) if norm(h) else '',yomi(r)*2).ratio()
    open(out,'a').write(json.dumps([k,f,a,mor,cs,round(f0),round(q,3),h,round(len(y)/sr,2)],ensure_ascii=False)+'\n')
print('xong',n,len(todo))
