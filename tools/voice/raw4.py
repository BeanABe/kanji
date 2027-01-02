import sys; sys.argv=['x','0','1']
exec(open('gen.py').read().split("while not os.path.exists('stop')")[0])
for t,r,ctx in [('府','ふ','府'),('みゃ','みゃ','ミャ')]:
    best=None
    for feed in (r+'。',ctx+'。',r+'、',r):
        for sd in range(5):
            y=s(feed,0,speed=.78,seed=sd); y=np.asarray(y,dtype=np.float32); i=np.where(abs(y)>.02)[0]
            if len(i)<100: continue
            y=y[max(0,i[0]-400):i[-1]+1500]
            h=asr(np.concatenate([y,np.zeros(6000,np.float32)]*3),s.sr); g=norm(yomi(h)) if h else ''; q=ratio(h,r*3); L=len(y)/s.sr
            if best is None or q>best[0]: best=(q,y,h,sd,feed,L)
    q,y,h,sd,feed,L=best; print(t,round(q,2),h,feed,round(L,2))
    v=[j for f in glob.glob('jobs/*.json') for j in json.load(open(f)) if j[0]==t][0]; k=key(*v)
    save(dict(t=t,v=0,k=k,r=v[2] if len(v)>2 else '',x=r,o=y,c=.8,sd=sd),q,h)
