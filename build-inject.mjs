/* build-inject.mjs — ek hi file me poora hack + design pack (APK ke liye)
   usage: node build-inject.mjs [packId]      (pack default: config.json ka pack) */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SHARED = process.env.DS_SHARED || join(HERE, '..', '..', '_shared', 'design-system');
const cfg = JSON.parse(readFileSync(join(HERE, 'config.json'), 'utf8'));
const pack = process.argv[2] || cfg.pack || 'neon-plasma';
const packDir = join(SHARED, 'packs', pack.replace(/[^a-zA-Z0-9_-]/g, ''));

/* ek html file ko self-contained banao (engine css/js andar daal do) */
function inline(file, kind) {
  let html = readFileSync(join(packDir, file), 'utf8');
  const css = readFileSync(join(SHARED, 'packs', '_engine', kind + '.css'), 'utf8');
  const js = readFileSync(join(SHARED, 'packs', '_engine', kind + '.js'), 'utf8');

  html = html.split('<link rel="stylesheet" href="../_engine/' + kind + '.css">').join('<style>' + css + '</style>');
  html = html.split('<script src="../_engine/' + kind + '.js"').join('<script');
  // khali script tag (src hat gaya) me engine ka code daal do, data-* attrs rehne dete hain
  html = html.replace(/<script([^>]*)><\/script>/g, function (m, attrs) {
    if (/src=/.test(attrs)) return m;
    return '<script' + attrs + '>' + js + '</script>';
  });
  return html;
}

const panel = inline('panel.html', 'panel');
const popup = inline('popup.html', 'popup');
const tpl = readFileSync(join(HERE, 'src', 'inject.template.js'), 'utf8');

let out = tpl;
out = out.split('__CONFIG__').join(JSON.stringify(cfg, null, 1));
out = out.split('__PANEL_HTML__').join(JSON.stringify(panel));
out = out.split('__POPUP_HTML__').join(JSON.stringify(popup));

const dist = join(HERE, 'dist');
if (!existsSync(dist)) mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, 'gbgm-hack.inject.js'), out, 'utf8');

console.log('pack          :', pack);
console.log('panel inlined :', panel.length, 'bytes');
console.log('popup inlined :', popup.length, 'bytes');
console.log('output        :', join(dist, 'gbgm-hack.inject.js'), out.length, 'bytes');
