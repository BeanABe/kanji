import {PHRASES as P} from '/home/claude/kanji-tap-viet/js/phrases.js'; import {GRAMMAR as G} from '/home/claude/kanji-tap-viet/js/grammar.js'; import {EXTRA} from '/home/claude/kanji-tap-viet/js/extra.js'; import {CULTURE} from '/home/claude/kanji-tap-viet/js/culture.js'; import fs from 'fs';
const b=s=>s.replace(/\*/g,''),Y=new Map(),o=new Map();let n=0;const old=new Map(JSON.parse(fs.readFileSync('/tmp/tts/jobs/1-phrases.json')));
const add=(s,y,v)=>{const t=b(s);Y.set(t,b(y));if(!o.has(t))o.set(t,old.get(t)??v)};
for(const[,ss]of P)for(const s of ss){const th=[8,3,6,2][n++%4];for(const t of s.talk)for(const l of t.l)add(l[1],l[2],l[0]?0:th);for(const h of s.hear)add(...h.s,th);for(const h of s.hear)for(const a of h.a)add(a[0],a[1],0);for(const x of s.say)for(const w of Object.values(x.w))add(...w,0)}
const w=(f,m)=>fs.writeFileSync('/tmp/tts/jobs/'+f,JSON.stringify(m));w('1-phrases.json',[...o]);
const g=new Map();for(const[,ls]of G)for(const l of ls){for(const e of l.ex){g.set(e[0],0);Y.set(e[0],e[1])}for(const q of l.q||[]){g.set(q[0].replace('＿',q[3]),0);}}w('2-grammar.json',[...g]);
w('5-extra.json',EXTRA.map((e,i)=>{Y.set(e[0],e[1]);return[e[0],i%3===2?8:i%3===1?3:0]}));
w('4-culture.json',CULTURE.map((c,i)=>{const t=c[6][0].replace(/ /g,'');Y.set(t,c[6][1]);return[t,0]}));
fs.writeFileSync('/tmp/tts/yomi.json',JSON.stringify(Object.fromEntries(Y)));console.log(o.size,g.size,EXTRA.length,Y.size);
