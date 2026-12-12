// Remove CSS declarations that can never apply: same selector + same @-context + same property set again later.
const postcss=require('postcss'),fs=require('fs');
const f=process.argv[2],src=fs.readFileSync(f,'utf8');
const a=src.indexOf('<style>')+7,b=src.indexOf('</style>');
const root=postcss.parse(src.slice(a,b));
const ctx=n=>{let k=[],p=n.parent;while(p&&p.type!=='root'){if(p.type==='atrule')k.unshift('@'+p.name+' '+p.params.replace(/\s+/g,' '));p=p.parent}return k.join('|')};
const RISKY=/color-mix\(|light-dark\(|okl(ab|ch)|[sdl]vh|-webkit-|-moz-|:has\(/;
const rules=[];root.walkRules(r=>{if(r.parent.type==='atrule'&&/keyframes/.test(r.parent.name))return;rules.push(r)});
const key=r=>ctx(r)+'§'+r.selector.replace(/\s+/g,' ').replace(/\s*,\s*/g,',').trim();
let removed=0,emptied=0;const later=new Map(); // key -> Map(prop -> important?)
for(let i=rules.length-1;i>=0;i--){const r=rules[i],k=key(r);const seen=later.get(k)||new Map();const mine=new Map();
  const decls=[];r.each(n=>{if(n.type==='decl')decls.push(n)});
  for(const d of decls){const p=d.prop.toLowerCase();if(p.startsWith('--'))continue;
    if(seen.has(p)){const L=seen.get(p);if((L.imp||!d.important)&&!RISKY.test(L.val)&&!RISKY.test(d.value)){d.remove();removed++;continue}}
    if(!mine.has(p)||d.important)mine.set(p,{imp:d.important||(mine.get(p)||{}).imp,val:d.value});}
  for(const [p,v] of mine){const o=seen.get(p);seen.set(p,{imp:v.imp||(o&&o.imp),val:v.val})}
  later.set(k,seen);
  if(!r.nodes.some(n=>n.type==='decl'||n.type==='rule'||n.type==='atrule')){r.remove();emptied++}}
root.walkAtRules(at=>{if(at.nodes&&at.nodes.filter(n=>n.type!=='comment').length===0){at.remove();emptied++}});
const out=src.slice(0,a)+root.toString()+src.slice(b);fs.writeFileSync(process.argv[3],out);
console.log('removed decls',removed,'empty rules',emptied,'css bytes',b-a,'->',root.toString().length);
