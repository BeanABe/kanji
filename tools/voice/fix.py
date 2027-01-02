from chk import *
import parselmouth
from parselmouth.praat import call
from scipy.ndimage import gaussian_filter1d
def fix(y,sr,t,rng=1.15):
    """Nắn đường cao độ của giọng nơ-ron theo trọng âm mà OpenJTalk tính từ từ điển."""
    r,rs=ref(t,None); y=trim(y,sr); r=trim(r,rs); wp,d=align(y,sr,r,rs)
    g=pitch(r,rs); ok=np.where(g>0)[0]
    lg=np.interp(np.arange(len(g)),ok,np.log2(g[ok])); lg=gaussian_filter1d(lg,3); lo,hi=np.percentile(lg[ok],[5,95])
    n=int(len(y)/sr/0.005)+1; i,j=np.array(wp).T; ui=np.unique(i); m=np.interp(np.arange(n),ui,[j[i==k].mean() for k in ui]); m=gaussian_filter1d(m,2)
    f=pitch(y,sr); v=f>0; base=np.median(np.log2(f[v]))
    tgt=np.interp(m,np.arange(len(lg)),lg); tgt=base+(tgt-np.median(lg[ok]))*rng; tgt=gaussian_filter1d(tgt,3)
    lo2=np.log2(75); tgt=np.clip(tgt,lo2,np.log2(450))
    s=parselmouth.Sound(y.astype(np.float64),sr); fl,ce=(70,280) if base<np.log2(135) else(110,480)
    man=call(s,'To Manipulation',0.005,fl,ce); pt=call('Create PitchTier','p',0,s.duration)
    for k in range(0,n,2):
        if k*.005<s.duration: call(pt,'Add point',k*.005,2**tgt[k])
    call([pt,man],'Replace pitch tier'); o=call(man,'Get resynthesis (overlap-add)'); return o.values[0].astype(np.float32),d
