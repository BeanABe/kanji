exec(open('raw4.py').read().split("for t,r,ctx in")[0])
y=np.asarray(s('みゃあ。',0,speed=.8,seed=2),dtype=np.float32); i=np.where(abs(y)>.02)[0]; y=y[max(0,i[0]-400):i[-1]+1500]
save(dict(t='みゃ',v=0,k=key('みゃ',0,'みゃ'),r='みゃ',x='みゃ',o=y,c=.8,sd=2),1.0,'みゃー')
