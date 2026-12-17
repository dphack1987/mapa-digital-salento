
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const REPLACEMENTS = [
  { from: '<html lang="es">', to: '<html lang="es-CO">' },
  { from: '<html lang="pt">', to: '<html lang="pt-BR">' },
];

function walk(dir, acc) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name.endsWith('.html')) acc.push(full);
  }
  return acc;
}

const check = process.argv.includes('--check');
const files = fs.existsSync(PUBLIC) ? walk(PUBLIC, []) : [];
let changed = 0;

for (const file of files) {
  let text = fs.readFileSync(file, 'utf8');
  const original = text;
  const hits = [];
  for (const { from, to } of REPLACEMENTS) {
    if (!text.includes(from)) continue;
    hits.push(`${from}->${to} x${text.split(from).length - 1}`);
    text = text.split(from).join(to);
  }
  if (text === original) continue;
  changed += 1;
  if (!check) fs.writeFileSync(file, text, 'utf8');
  console.log(`${check ? 'WOULD_UPDATE' : 'UPDATED'} ${path.relative(ROOT, file)} [${hits.join(', ')}]`);
}

console.log(`Archivos ${check ? 'a actualizar' : 'actualizados'}: ${changed}`);
