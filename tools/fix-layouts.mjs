import fs from 'node:fs';
import path from 'node:path';

const DEC = 'C:/Users/RISHAV GARG/Projects/_hacks/gbgm-hack/tools/ref-decompiled';

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const OLD = 'com.example.boomarmymaanwin';
const NEW = 'com.example.gbgmwinterhack';
let total = 0;

for (const p of walk(path.join(DEC, 'res'))) {
  if (!p.endsWith('.xml')) continue;
  const s = fs.readFileSync(p, 'utf8');
  if (!s.includes(OLD)) continue;
  fs.writeFileSync(p, s.split(OLD).join(NEW), 'utf8');
  total++;
  console.log(`Fixed: ${path.relative(DEC, p)}`);
}

// Also check AndroidManifest again
const manifest = path.join(DEC, 'AndroidManifest.xml');
const ms = fs.readFileSync(manifest, 'utf8');
if (ms.includes(OLD)) {
  fs.writeFileSync(manifest, ms.split(OLD).join(NEW), 'utf8');
  console.log('Fixed: AndroidManifest.xml');
  total++;
}

// Check apktool.yml
const yml = path.join(DEC, 'apktool.yml');
if (fs.existsSync(yml)) {
  const ys = fs.readFileSync(yml, 'utf8');
  if (ys.includes(OLD)) {
    fs.writeFileSync(yml, ys.split(OLD).join(NEW), 'utf8');
    console.log('Fixed: apktool.yml');
    total++;
  }
}

console.log(`\nTotal files fixed: ${total}`);
