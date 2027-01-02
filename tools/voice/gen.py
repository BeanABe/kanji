# worker i/n: đọc jobs/*.json [[văn bản, giọng], ...], ghi out/<mã>.mp3 và log/<mã>.json
import sys,os,time,hashlib,json,glob,subprocess,soundfile as sf
os.environ['OMP_NUM_THREADS']='1'
import eng; eng.opt.intra_op_num_threads=1
from fix import *
import chk, fix as FX, acc
REF=[None]; _r=chk.ref
def myref(t,y): return acc.refw(*REF[0]) if REF[0] else _r(t,y)
chk.ref=FX.ref=globals()["ref"]=myref
chk._w=WhisperModel('/tmp/tts/wm',device='cpu',compute_type='int8',cpu_threads=1)
I,N=int(sys.argv[1]),int(sys.argv[2]); s=ST()
SUB=[('辛い','からい'),('の方、','のかた、'),('の方は','のかたは'),('十分遅','じゅっぷん遅'),('十分ほど','じゅっぷんほど'),('何曜日','なんようび'),('一つ上','一つうえ'),('度五分','度ごぶ'),('一日中','いちにちじゅう')]
KF=json.load(open('kanafeed.json'))
def say(t):
    if t in KF: return KF[t]
    for a,b in SUB: t=t.replace(a,b)
    return t
key=lambda t,v,r='':hashlib.md5((f'{v}|{t}'+(f'|{r}' if r else '')).encode()).hexdigest()[:12]
def jobs():
    for f in sorted(glob.glob('jobs/*.json')):
        for t,v,*r in json.load(open(f)):
            r=r[0] if r else ''; k=key(t,v,r)
            if int(k,16)%N==I and not os.path.exists(f'log/{k}.json'): yield t,v,k,r
def mk(tt,sd,v):
    y=s(tt,v,speed=.78,seed=sd); o,d=fix(y,s.sr,tt); c=accent(o,s.sr,tt)[0]; return o,(c if c is not None else .5)
def draft(t,v,k,r='',seeds=range(4)):
    REF[0]=(t,r) if r else None; x=r or say(t); tt=x if re.search(r'[。！？]$',x) else x+'。'; best=None
    for sd in seeds:
        try: o,c=mk(tt,sd,v)
        except Exception as e: err=e; continue
        if best is None or c>best[1]: best=(o,c,sd)
        if c>=.75: break
    if not best: raise err
    return dict(t=t,v=v,k=k,r=r,x=x,o=best[0],c=best[1],sd=best[2])
ratio=lambda h,x:difflib.SequenceMatcher(None,yomi(h) if norm(h) else '',yomi(x)).ratio()
def save(j,q,h):
    o,k=j['o'],j['k']; o=o/max(1e-6,np.sqrt(np.mean(o[abs(o)>.01]**2)))*.11; o=np.clip(o,-.97,.97); fa=int(.012*s.sr); o[:fa]*=np.linspace(0,1,fa); o[-fa:]*=np.linspace(1,0,fa); o=np.pad(o,(int(.04*s.sr),int(.12*s.sr)))
    w=f'/tmp/tts/w_{I}.wav'; sf.write(w,o,s.sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','48k','-write_xing','0','-id3v2_version','0','-map_metadata','-1',f'out/{k}.mp3'],check=True)
    json.dump(dict(t=j['t'],v=j['v'],r=j['r'],q=round(q,3),c=round(j['c'],3),h=h,sd=j['sd'],s=round(len(o)/s.sr,2)),open(f'log/{k}.json','w'),ensure_ascii=False)
def flush(B):
    if not B: return
    gap=np.zeros(int(.9*s.sr),np.float32); y=np.concatenate([z for j in B for z in (j['o'],gap)])
    H=yomi(asr(y,s.sr) or 'あ'); W=[yomi(j['x']) for j in B]; hit=np.zeros(sum(map(len,W)),bool)
    for m in difflib.SequenceMatcher(None,''.join(W),H,autojunk=False).get_matching_blocks(): hit[m.a:m.a+m.size]=1
    p=0
    for j,w in zip(B,W):
        ok=hit[p:p+len(w)].mean(); p+=len(w)
        if ok>=.97: save(j,float(ok),'*'); continue
        h=asr(j['o'],s.sr); q=ratio(h,j['x']); best=(q,j,h)
        for sd in range(4,8):
            if best[0]>=.95: break
            try: n=draft(j['t'],j['v'],j['k'],j['r'],[sd])
            except Exception: continue
            h=asr(n['o'],s.sr); q=ratio(h,j['x'])
            if q>best[0]+.01 and n['c']>.5: best=(q,n,h)
        save(best[1],best[0],best[2])
while not os.path.exists('stop'):
    B=[];n=0;T=0
    for t,v,k,r in jobs():
        n+=1
        try: j=draft(t,v,k,r)
        except Exception as e: json.dump(dict(t=t,v=v,err=str(e)),open(f'log/{k}.json','w'),ensure_ascii=False); continue
        B.append(j); T+=len(j['o'])/s.sr+.9
        if T>23: flush(B); B=[];T=0
        if os.path.exists('stop'): break
    flush(B)
    if not n: time.sleep(5) if not os.path.exists('once') else sys.exit()
