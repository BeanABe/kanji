from chk import *
import json,hashlib,subprocess,soundfile as sf,sys
key=lambda k:hashlib.md5(f'0|{k}|{k}'.encode()).hexdigest()[:12]
ALL=[k for k,_,_ in json.load(open('jobs/0-kana.json'))]
ok={k for k in ALL if os.path.exists(f'log/{key(k)}.json') and json.load(open(f'log/{key(k)}.json')).get('h') in('row','x3')} if False else set()
import os
for k in ALL:
    p=f'log/{key(k)}.json'
    if os.path.exists(p) and json.load(open(p)).get('h') in ('row','x3'): ok.add(k)
bad=['ちゃ','ちゅ','ちょ','ひゃ','ひゅ','ひょ','びゃ','びゅ','びょ','ぴゃ','ぴゅ','ぴょ','ぎゃ','ぎゅ','ぎょ','じゃ','じゅ','じょ','わ','お','を','ん']
todo=[k for k in ALL if k not in ok or k in bad]; todo=[k for k in todo if k not in 'ぢづを']; print(len(todo)); s=ST(); left=[]
def put(k,y,h):
    y=y/np.sqrt(np.mean(y[abs(y)>.01]**2))*.11; y=np.clip(y,-.97,.97).copy(); fa=int(.008*s.sr); y[:fa]*=np.linspace(0,1,fa); y[-4*fa:]*=np.linspace(1,0,4*fa); y=np.pad(y,(int(.04*s.sr),int(.12*s.sr)))
    n=key(k); sf.write('/tmp/tts/wk.wav',y,s.sr); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/tts/wk.wav','-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','48k','-write_xing','0','-id3v2_version','0','-map_metadata','-1',f'out/{n}.mp3'],check=True)
    json.dump(dict(t=k,v=0,r=k,q=1,c=1,h=h,s=round(len(y)/s.sr,2)),open(f'log/{n}.json','w'),ensure_ascii=False)
def judge(y,k):
    g=np.zeros(int(.35*s.sr),np.float32); h=asr(np.concatenate([y,g]*4),s.sr); a=yomi(h) if norm(h) else ''; w=KT(k); a=a.replace('ー','').replace('ッ',''); w=w.replace('ー','')
    return (a.count(w)*len(w)/max(len(a),1) if a else 0),h
KT=lambda k:''.join(chr(ord(c)+96) for c in k)
W={'は':'ハ','へ':'ヘ'}
for k in ['は','へ','り','しょ','ちゃ','みゃ','びゃ','びょ','ぴゃ']:
    best=(0,None,'')
    for sd in range(12):
        y=trim(s(KT(k)+('。' if sd%2 else 'ー。' if sd>3 else '、'),0,speed=.7,seed=sd),s.sr)
        if not .09*s.sr<len(y)<.8*s.sr: continue
        q,h=judge(y,k)
        if q>best[0]: best=(q,y,h)
        if q>=.99: break
    print(k,round(best[0],2),best[2],flush=True)
    if best[0]>=.6: put(k,best[1],'x3')
    else: left.append(k)
print('LEFT',left); json.dump(left,open('kana_left.json','w'),ensure_ascii=False)
