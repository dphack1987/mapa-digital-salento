const fs = require('fs');
const files = process.argv.slice(2);
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  src = src.replace(/\/\*[\s\S]*?\*\//g, '');
  src = src.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
  src = src.replace(/\n{3,}/g, '\n\n');
  fs.writeFileSync(file, src);
  console.log('stripped', file);
}
