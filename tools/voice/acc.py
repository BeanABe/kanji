import pyopenjtalk,json,re,numpy as np
P=json.loads(re.search(r'\{.*\}',open('/home/claude/kanji-tap-viet/js/pitchdata.js').read(),re.S).group(0))
for l in open('/home/claude/kanji-tap-viet/tools/places.txt',encoding='utf8'):
    f=[x.strip() for x in l.split('|')]
    if f[0].isdigit(): P[f[1]+'|'+f[2]]=int(f[3])
kata=lambda s:''.join(chr(ord(c)+96) if 'ぁ'<=c<='ゖ' else c for c in s)
def labels(w,r):
    """nhãn đọc đúng kana r và đúng trọng âm của từ điển"""
    nj=pyopenjtalk.run_frontend(w); k=''.join(n['pron'] for n in nj).replace('’','').replace("'",''); a=P.get(w+'|'+r); rk=kata(r)
    mor=len(re.findall(r'[^ャュョァィゥェォ]',rk))
    base=dict(nj[0]) if nj else None
    n=dict(base); n.update(string=w,orig=w,read=rk,pron=pron(rk),mora_size=mor,chain_flag=-1,acc=a if a is not None else merged(nj),chain_rule='*'); n['pos']='名詞'; n['pos_group1']='一般'
    return pyopenjtalk.make_label([n]),a
def merged(nj):
    # chưa có nguồn trọng âm: để OpenJTalk tự tính theo nhãn của cả cụm
    lab=pyopenjtalk.make_label(nj); m=re.search(r'/F:(\d+)_(\d+)',lab[1]); return int(m[2]) if m else 0
V={**{c:'ア' for c in 'アカサタナハマヤラワガザダバパャァ'},**{c:'イ' for c in 'イキシチニヒミリギジヂビピィ'},**{c:'ウ' for c in 'ウクスツヌフムユルグズヅブプュゥ'},**{c:'エ' for c in 'エケセテネヘメレゲゼデベペェ'},**{c:'オ' for c in 'オコソトノホモヨロヲゴゾドボポョォ'}}
def pron(k):
    o=''
    for c in k:
        if o and ((c=='ウ' and V.get(o[-1]) =='オ') or (c=='ウ' and o[-1] in 'ュクスツヌフムユルグズブプ' and o[-1]=='ュ') or (c=='イ' and V.get(o[-1])=='エ')): c='ー'
        o+={'ヅ':'ズ','ヂ':'ジ','ヲ':'オ'}.get(c,c)
    if k in('コンニチハ','コンバンハ'): o=o[:-1]+'ワ'
    return o
def refw(w,r):
    lab,a=labels(w,r); y,sr=pyopenjtalk.synthesize(lab); return (y/32768).astype(np.float32),sr
if __name__=='__main__':
    for w,r in [('雨','あめ'),('先生','せんせい'),('電車','でんしゃ'),('花','はな'),('学校','がっこう'),('お母さん','おかあさん'),('こんにちは','こんにちは')]:
        l,a=labels(w,r); print(w,a,re.search(r'/F:[^/]+',l[2])[0],[re.search(r'-(.*?)\+',x)[1] for x in l])
