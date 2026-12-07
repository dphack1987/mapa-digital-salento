const fs=require('fs'),path=require('path');
const files=[];
(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);const st=fs.statSync(p);if(st.isDirectory())walk(p);else if(f.endsWith('.html'))files.push(p)}})('public');
const missing=new Map();
for(const f of files){
  const html=fs.readFileSync(f,'utf8');
  const re=/(?:href|src)="([^"]+)"/g;let m;
  const dir=path.posix.dirname(f.split(path.sep).join('/').replace(/^public\//,''));
  while((m=re.exec(html))){
    let u=m[1];
    if(!u||u.startsWith('#')||/^(https?:|mailto:|tel:|data:|javascript:|\/\/)/.test(u))continue;
    u=u.split('#')[0].split('?')[0];if(!u)continue;
    let rel=u.startsWith('/')?u.slice(1):path.posix.normalize(path.posix.join(dir==='.'?'':dir,u));
    let exists=false;
    const cands=[rel, rel.endsWith('/')?rel+'index.html':rel, rel.includes('.')?rel:rel+'/index.html', rel.replace(/\/$/,'')+'.html'];
    for(const c of cands){if(fs.existsSync(path.join('public',c))){exists=true;break}}
    if(!exists){if(!missing.has(u))missing.set(u,new Set()); missing.get(u).add(f)}
  }
}
console.log('broken links:',missing.size);
[...missing.entries()].forEach(([u,fs2])=>console.log(u,'<-',[...fs2].slice(0,3).join(', ')));
