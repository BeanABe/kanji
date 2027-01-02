import fs from 'fs';
const R='/home/claude/kanji-tap-viet/js/';
const imp=f=>import(R+f+'.js');
const [{PHRASES},{EXTRA},{GRAMMAR},{CULTURE},{VOCAB},{bare,kana}]=await Promise.all(['phrases','extra','grammar','culture','vocab','text'].map(imp));
const L=[...EXTRA,...CULTURE.map(c=>c[6]),...GRAMMAR.flatMap(([,l])=>l.flatMap(x=>x.ex)),...PHRASES.flatMap(([,s])=>s.flatMap(s=>[...s.hear.map(h=>h.s),...s.hear.flatMap(h=>h.a),...s.say.flatMap(x=>Object.values(x.w)),...s.talk.flatMap(t=>t.l.map(l=>l.slice(1)))]))];
const o={};for(const l of L)o[bare(l[0]).replace(/ /g,'')]=kana(bare(l[1]));
fs.writeFileSync('yomi.json',JSON.stringify(o));console.log(Object.keys(o).length)
