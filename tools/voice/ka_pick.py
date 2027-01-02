import json,collections,numpy as np
D=json.load(open('ka_d.json')); O={(o['k'],o['f']):o for o in json.load(open('ka_o.json'))}; T=json.load(open('/home/claude/kanji-tap-viet/data/v/index.json'))['c']
def verdict(a,mor,p):
    if not p or sum(np.isnan(x) for x in p)>2: return 'không đo được'
    if a is None: return 'chưa có nguồn trọng âm'
    i=[j for j in range(4) if not np.isnan(p[j])]; last=p[i[-1]]; h=[p[j] for j in i if j<2] or [p[i[0]]]
    fall=max(h)-last; peak=int(np.nanargmax(p)); tail=np.nanmax(p)-last; p=[np.nanmin(p) if np.isnan(x) else x for x in p]
    if mor<2: return 'ok'
    if a==0 or a>=mor: return 'ok' if fall<5 else 'lệch'
    if a==1: return 'ok' if fall>4.5 else 'lệch'
    return 'ok' if tail>2.8 and p[0]<=max(p)+.01 and not(peak==0 and mor>=4 and a>=3 and p[0]-p[1]>3) else 'lệch'
C=collections.defaultdict(list)
for g in('nam','nữ'):
    for k,a,mor,p,f in D[g]:
        o=O[(k,f)]; C[k].append(dict(f=f,g=g,a=a,mor=mor,p=[round(x-max(p),1) for x in p] if p else None,v=verdict(a,mor,p),q=o['q'],h=o['h'],s=o['s'],f0=o['f0']))
syn=[k for k in T if '|' in k and len(T[k])==3 and k in C]; print('cần',len(syn)); pick={}; bad=[]
for k in syn:
    good=[c for c in C[k] if (c['v']=='ok' and c['q']>=.5) or (c['v']=='chưa có nguồn trọng âm' and c['q']>=.8)]
    if good: pick[k]=max(good,key=lambda c:c['q'])
    else: bad.append((k,[(c['v'],c['g'],c['a'],c['mor'],c['p'],c['q'],c['h']) for c in C[k]]))
json.dump(pick,open('ka_pick.json','w'),ensure_ascii=False); print('chọn',len(pick),collections.Counter(c['g'] for c in pick.values()),collections.Counter(c['v'] for c in pick.values())); print('loại',len(bad))
print([ (b[0],[x[0]+x[1] for x in b[1]]) for b in bad])
allv=collections.Counter(c['v'] for l in C.values() for c in l if c['a'] is not None); print(allv)

# giọng Tofugu đang dùng: bản nào lệch trọng âm mà Kanji alive có bản đúng thì đổi
male=json.load(open('male.json')); sw=[]; tb=0; tn=0
for k,a,mor,p,f in D['Tofugu nam']:
    if k not in male or a is None: continue
    v=verdict(a,mor,p); tn+=1; tb+=v=='lệch'
    if v=='lệch':
        good=[c for c in C.get(k,[]) if c['v']=='ok' and c['q']>=.8]
        if good: sw.append((k,a,[round(x-np.nanmax(p),1) for x in p])); pick[k]=max(good,key=lambda c:c['q'])
print('Tofugu lệch',tb,'/',tn,'đổi được',len(sw),sw[:30]); json.dump(pick,open('ka_pick.json','w'),ensure_ascii=False); print('tổng dùng',len(pick))
import subprocess
V=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {VOCAB} from '/home/claude/kanji-tap-viet/js/vocab.js';import {KANJI} from '/home/claude/kanji-tap-viet/js/data.js';console.log(JSON.stringify([VOCAB.flatMap(([,w])=>w.map(x=>x[0]+'|'+x[1])),KANJI.flatMap(c=>c.words.map(w=>w[0]+'|'+w[1]))]))"]))
for n,l in zip(('Từ mới','ví dụ kanji'),V): l=set(l); print(n,len(l),'người đọc trước',sum(k in male for k in l),'sau',sum(k in male or k in pick for k in l))
