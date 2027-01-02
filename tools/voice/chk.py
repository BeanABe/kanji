import sys;sys.path.insert(0,'/tmp/tts')
from eng import *
import librosa,difflib
from faster_whisper import WhisperModel
_w=None
def asr(y,sr):
    global _w
    _w=_w or WhisperModel('/tmp/tts/wm',device='cpu',compute_type='int8',cpu_threads=2)
    a=librosa.resample(y.astype(np.float32),orig_sr=sr,target_sr=16000); a=np.pad(a,(4000,8000))
    seg,_=_w.transcribe(a,language='ja',beam_size=3,condition_on_previous_text=False); return ''.join(x.text for x in seg)
norm=lambda t:re.sub(r'[、。？！?!,.・「」\s]','',t)
def yomi(t):
    k=pyopenjtalk.g2p(norm(t),kana=True); k=re.sub(r'[’\']','',k); return long(k)
V={**{c:'ア' for c in 'アカサタナハマヤラワガザダバパャァ'},**{c:'イ' for c in 'イキシチニヒミリギジヂビピィ'},**{c:'ウ' for c in 'ウクスツヌフムユルグズヅブプュゥ'},**{c:'エ' for c in 'エケセテネヘメレゲゼデベペェ'},**{c:'オ' for c in 'オコソトノホモヨロヲゴゾドボポョォ'}}
def long(k):
    o=''
    for c in k:
        if o and ((c=='ウ' and V.get(o[-1]) in('ウ','オ')) or (c=='イ' and V.get(o[-1])in('イ','エ')) or (c=='オ' and V.get(o[-1])=='オ') or (c=='ア' and V.get(o[-1])=='ア')or (c=='エ' and V.get(o[-1])=='エ')): c='ー'
        o+={'ヅ':'ズ','ヂ':'ジ','ヲ':'オ'}.get(c,c)
    return o
def ref(t,y):  # OpenJTalk voice: right pitch accent, timing known
    w,sr=pyopenjtalk.tts(t); return (w/32768).astype(np.float32),sr
def mf(y,sr):
    y=librosa.resample(y.astype(np.float32),orig_sr=sr,target_sr=16000); y=y/(abs(y).max()+1e-6)
    m=librosa.feature.mfcc(y=y,sr=16000,n_mfcc=20,hop_length=80,n_fft=512)[1:]; m=np.vstack([m,librosa.feature.delta(m)]); return (m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6)
def trim(y,sr):
    _,(a,b)=librosa.effects.trim(y,top_db=35); return y[a:b]
def align(y,sr,r,rs):
    A,B=mf(y,sr),mf(r,rs); D,wp=librosa.sequence.dtw(A,B,metric='cosine',step_sizes_sigma=np.array([[1,1],[1,2],[2,1]])); return wp[::-1],D[-1,-1]/len(wp)
def accent(y,sr,t):
    r,rs=ref(t,None); y=trim(y,sr); r=trim(r,rs)
    try: wp,d=align(y,sr,r,rs)
    except Exception as e: return None,9
    f,g=pitch(y,sr),pitch(r,rs); P=[(np.log2(f[i]),np.log2(g[j])) for i,j in wp if i<len(f) and j<len(g) and f[i]>0 and g[j]>0]
    if len(P)<15: return None,d
    a,b=np.array(P).T; return float(np.corrcoef(a,b)[0,1]),d
