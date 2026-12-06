const fs = require('fs'), path = require('path')
function walk(d, out = []) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f)
    const st = fs.statSync(p)
    if (st.isDirectory()) walk(p, out)
    else if (/\.tsx$/.test(f)) out.push(p)
  }
  return out
}
for (const f of walk('src')) {
  const lines = fs.readFileSync(f, 'utf8').split('\n')
  for (let i = 0; i < lines.length; i++) {
    if (!/<button[\s>]/.test(lines[i])) continue
    let tag = lines[i], j = i
    while (!tag.includes('>') && j < i + 4) { j++; tag += '\n' + lines[j] }
    const gt = tag.indexOf('>')
    const open = gt === -1 ? tag : tag.slice(0, gt + 1)
    if (!/onClick|type="submit"|disabled/.test(open)) {
      console.log(f.split(path.sep).join('/') + ':' + (i + 1), '|', open.replace(/\s+/g, ' ').slice(0, 120))
    }
  }
}
