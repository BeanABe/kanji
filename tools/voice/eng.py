import json,struct,numpy as np,onnxruntime as ort,re,unicodedata,pyopenjtalk
opt=ort.SessionOptions(); opt.intra_op_num_threads=2
S=lambda n:ort.InferenceSession(n,opt)
class ST:
    sr=44100
    def __init__(s):
        s.dp,s.te,s.ve,s.vo=[S(f'/tmp/tts/st/{n}.onnx') for n in('duration_predictor','text_encoder','vector_estimator','vocoder')]
        b=open('/tmp/tts/st/voice.bin','rb').read(); h=struct.unpack('<6q',b[:48]); f=np.frombuffer(b[48:],np.float32)
        n,a,c,n2,d,e=h; s.ttl=f[:n*a*c].reshape(n,a,c); s.sdp=f[n*a*c:].reshape(n2,d,e)
        s.idx=np.frombuffer(open('/tmp/tts/st/unicode_indexer.bin','rb').read(),np.int32)
    def __call__(s,t,v=0,speed=0.95,steps=8,seed=0):
        t=f"<ja>{unicodedata.normalize('NFKD',t)}</ja>"
        ids=np.array([[s.idx[ord(c)] for c in t]],np.int64); assert (ids>=0).all(),t
        m=np.ones((1,1,ids.shape[1]),np.float32); ttl,dps=s.ttl[v:v+1],s.sdp[v:v+1]
        dur=s.dp.run(None,dict(text_ids=ids,style_dp=dps,text_mask=m))[0]/speed
        emb=s.te.run(None,dict(text_ids=ids,style_ttl=ttl,text_mask=m))[0]
        L=int(np.ceil(dur[0]*s.sr/3072)); rng=np.random.default_rng(seed)
        x=rng.standard_normal((1,144,L)).astype(np.float32); lm=np.ones((1,1,L),np.float32)
        for i in range(steps):
            x=s.ve.run(None,dict(noisy_latent=x,text_emb=emb,style_ttl=ttl,latent_mask=lm,text_mask=m,current_step=np.array([i],np.float32),total_step=np.array([steps],np.float32)))[0]
        return s.vo.run(None,dict(latent=x))[0][0][:int(dur[0]*s.sr)]
def pitch(y,sr):
    import parselmouth
    p=parselmouth.Sound(y.astype(np.float64),sr).to_pitch(0.005,pitch_floor=70,pitch_ceiling=500); f=p.selected_array['frequency'].copy(); return f
