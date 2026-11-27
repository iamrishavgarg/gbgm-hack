import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const apk = 'C:/Users/RISHAV GARG/Projects/_hacks/gbgm-hack/dist/GBGM-Hack-Winter.apk';
const jar = 'C:/Program Files/Java/jdk-17/bin/jar.exe';
const tmp = 'C:/Users/RISHAV GARG/AppData/Local/Temp/opencode/apk-verify';
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
execFileSync(jar, ['xf', apk], { cwd: tmp, stdio: 'ignore' });

const dex = ['classes.dex', 'classes2.dex', 'classes3.dex']
  .filter((f) => fs.existsSync(tmp + '/' + f))
  .map((f) => fs.readFileSync(tmp + '/' + f));
const inDex = (s) => dex.some((b) => b.includes(Buffer.from(s)));

const checks = [
  ['remote config URL', inDex('raw.githubusercontent.com/iamrishavgarg/gbgm-hack/main/config/gbgm-winter.json')],
  ['GBGM timer reader', inDex("getElementById('ltT')")],
  ['GBGM period reader', inDex("getElementById('ltP')")],
  ['GBGM history rows', inDex('#ltL .hr.hw')],
  ['GBGM balance selector', inDex('.balv')],
  ['GBGM mode tabs', inDex('#ltM .on')],
  ['invite code', inDex('4164482')],
  ['balance-increase sound trigger', inDex('playSound(Ljava/lang/String;)V')],
];

const arsc = fs.readFileSync(tmp + '/resources.arsc');
const brandLatin = arsc.includes(Buffer.from('GBGM HACK WINTER', 'latin1'));
const brandUtf16 = arsc.includes(Buffer.from('GBGM HACK WINTER', 'utf16le'));
checks.push(['app name GBGM HACK WINTER', brandLatin || brandUtf16]);

const cfgUrl = 'https://raw.githubusercontent.com/iamrishavgarg/gbgm-hack/main/config/gbgm-winter.json';
const cfg = await (await fetch(cfgUrl)).json();
for (const key of ['audio_deposit', 'audio_register', 'audio_number', 'audio_splash', 'audio_home', 'audio_login']) {
  const url = cfg[key];
  const res = await fetch(url);
  checks.push([`config ${key} (${res.status})`, res.ok]);
}

let ok = true;
for (const [label, pass] of checks) {
  console.log(`${pass ? 'OK  ' : 'MISS'} ${label}`);
  if (!pass) ok = false;
}
console.log(ok ? 'VERIFY OK' : 'VERIFY FAILED');
