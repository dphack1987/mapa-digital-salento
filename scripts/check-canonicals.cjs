const fs=require('fs'),path=require('path');
const files=[];
(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);const st=fs.statSync(p);if(st.isDirectory())walk(p);else if(f.endsWith('.html'))files.push(p)}})('public');
let noindex=0;const noCanon=[];
for(const f of files){
  const h=fs.readFileSync(f,'utf8');
  if(/noindex/i.test(h)){noindex++;continue}
  if(!/rel="canonical"/.test(h)){noCanon.push(f)}
}
console.log('noindex files:',noindex);
console.log('indexable without canonical:',noCanon.length);
noCanon.slice(0,50).forEach(f=>console.log(' ',f));
