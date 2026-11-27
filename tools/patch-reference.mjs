import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/Users/RISHAV GARG/Projects/_hacks/gbgm-hack';
const DEC = path.join(ROOT, 'tools/ref-decompiled');
const SM3 = path.join(DEC, 'smali_classes3/com/example/boomarmymaanwin');
const APP_SMALI = path.join(SM3, 'WebViewActivity.smali');
const BRIDGE_SMALI = path.join(SM3, 'WebViewActivity$WebScraperInterface.smali');
const MAIN_SMALI = path.join(SM3, 'MainActivity.smali');

const OLD_CFG = 'https://raw.githubusercontent.com/Apk-download-git/Git/refs/heads/main/Sept/second/veergamehackrishavs.json';
const NEW_CFG = 'https://raw.githubusercontent.com/iamrishavgarg/gbgm-hack/main/config/gbgm-winter.json';

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r/g, '').replace(/\n/g, '\\n');

function read(p) { return fs.readFileSync(p, 'utf8'); }
function write(p, s) { fs.writeFileSync(p, s, 'utf8'); }

function replaceAllInFile(p, pairs) {
  let s = read(p);
  for (const [a, b, required] of pairs) {
    if (!s.includes(a)) {
      if (required === false) continue;
      throw new Error(`Missing in ${path.basename(p)}: ${a.slice(0, 90)}`);
    }
    s = s.split(a).join(b);
  }
  write(p, s);
}

function replaceLineContaining(p, marker, newLine) {
  const lines = read(p).split(/\r?\n/);
  const idx = lines.findIndex((l) => l.includes(marker));
  if (idx < 0) throw new Error(`Line with marker not found in ${path.basename(p)}: ${marker}`);
  lines[idx] = newLine;
  write(p, lines.join('\n'));
}

function replaceMethod(p, signature, body) {
  let s = read(p);
  const start = s.indexOf(signature);
  if (start < 0) throw new Error(`Method not found: ${signature}`);
  const endToken = '\n.end method';
  const end = s.indexOf(endToken, start);
  if (end < 0) throw new Error(`End method not found for ${signature}`);
  const full = body.trim() + '\n.end method';
  s = s.slice(0, start) + full + s.slice(end + endToken.length);
  write(p, s);
}

/* ---------- 1. config URL + hardcoded site URLs ---------- */
replaceAllInFile(MAIN_SMALI, [
  [OLD_CFG, NEW_CFG],
  ['https://maanwin.top/register', 'https://gbgm.live/register?invite=4164482', false],
  ['https://maanwin.top/login', 'https://gbgm.live/login', false],
]);
replaceAllInFile(APP_SMALI, [
  [OLD_CFG, NEW_CFG],
  ['https://maanwin.top/register', 'https://gbgm.live/register?invite=4164482'],
  ['https://maanwin.top/login', 'https://gbgm.live/login'],
  ['audio_deposit.wav', 'audio_deposit.mp3', false],
]);

/* ---------- 2. GBGM JS injections ---------- */
const depositJS = `javascript:(function(){window._depositBalanceChecked=false;var depositSelectors=['.balv','.balance-val','.balance','.wallet-balance','[class*="balance"]','.amt'];function getDepositBalance(){for(var i=0;i<depositSelectors.length;i++){var el=document.querySelector(depositSelectors[i]);if(el){var txt=(el.innerText||el.textContent||'').replace(/,/g,'').trim();if(txt&&/[0-9]/.test(txt)){var m=txt.match(/[0-9]+(?:\\.[0-9]+)?/);if(m)return parseFloat(m[0]);}}}return null;}function checkDepositBalance(){if(window._depositBalanceChecked)return;var bal=getDepositBalance();if(bal===null){setTimeout(checkDepositBalance,400);return;}window._depositBalanceChecked=true;window.AndroidBridge.onDepositPageBalance(bal);if(window._depositInterval)clearInterval(window._depositInterval);window._depositInterval=setInterval(function(){var u=getDepositBalance();if(u!==null)window.AndroidBridge.onDepositPageBalance(u);},1500);}if(!window._depositHashWatcher){window._depositHashWatcher=function(){window._depositBalanceChecked=false;setTimeout(checkDepositBalance,400);};window.addEventListener('hashchange',window._depositHashWatcher);window.addEventListener('popstate',window._depositHashWatcher);}setTimeout(checkDepositBalance,500);})()`;

const phoneJS = `javascript:(function(){function getSessionUserPhone(){try{var stores=[sessionStorage,localStorage];for(var s=0;s<stores.length;s++){var st=stores[s];if(!st)continue;var keys=['shaan_auth','ar_user','user','userInfo','gbgm_user'];for(var k=0;k<keys.length;k++){var raw=st.getItem(keys[k]);if(raw){try{var o=JSON.parse(raw);var p=o.phone||o.mobile||o.userNumber||o.account||'';if(p){var d=String(p).replace(/[^0-9]/g,'');if(d.length>=8)return d;}}catch(e){}}}for(var i=0;i<st.length;i++){var key=st.key(i);var raw2=st.getItem(key);if(!raw2||(raw2[0]!=='{'&&raw2[0]!=='['))continue;try{var o2=JSON.parse(raw2);var p2=o2.phone||o2.mobile||o2.userNumber||o2.account||'';if(p2){var d2=String(p2).replace(/[^0-9]/g,'');if(d2.length>=8)return d2;}}catch(e){}}}}catch(err){}return '';}function syncStoragePhone(){var p=getSessionUserPhone();if(p&&p.length>=8){AndroidBridge.savePhone(p);}}syncStoragePhone();if(!window._storageHooked){window._storageHooked=true;var hookStore=function(st){if(!st)return;var orig=st.setItem;st.setItem=function(k,v){orig.apply(this,arguments);if(k.indexOf('user')>-1||k.indexOf('auth')>-1){try{var o=JSON.parse(v);var p=o.phone||o.mobile||o.userNumber||'';if(p){var d=String(p).replace(/[^0-9]/g,'');if(d.length>=8)AndroidBridge.savePhone(d);}}catch(e){}}};};try{hookStore(sessionStorage);}catch(e){}try{hookStore(localStorage);}catch(e){}}function isPhoneInput(el){if(!el||el.tagName!=='INPUT')return false;var t=(el.type||'').toLowerCase();return t==='tel'||t==='number'||/phone|mobile|number/i.test((el.id||'')+' '+(el.name||'')+' '+(el.placeholder||''));}if(!window._phoneInputHooked){window._phoneInputHooked=true;document.addEventListener('input',function(e){if(isPhoneInput(e.target)){var d=String(e.target.value||'').replace(/[^0-9]/g,'');if(d.length>=8)AndroidBridge.savePhone(d);}},true);}setInterval(syncStoragePhone,2000);})()`;

const scraperJS = `javascript:(function(){if(window._scraperInterval){clearInterval(window._scraperInterval);}if(!window._urlChangeWatcher){window._urlChangeWatcher=function(){window.AndroidBridge.onUrlChanged(window.location.href);};window.addEventListener('hashchange',window._urlChangeWatcher);window.addEventListener('popstate',window._urlChangeWatcher);}window._scraperInterval=setInterval(function(){var pId='Scanning...';var ltP=document.getElementById('ltP');if(ltP&&ltP.innerText)pId=ltP.innerText.trim();var tName='WinGo';var tNameEl=document.querySelector('.gti')||document.getElementById('ltML');if(tNameEl&&tNameEl.innerText)tName=tNameEl.innerText.trim().replace(/\\s+/g,' ');var balText='0';var balEl=document.querySelector('.balv')||document.querySelector('.balance-val')||document.querySelector('[class*="balance"]');if(balEl){var bRaw=(balEl.innerText||balEl.textContent||'').replace(/,/g,'').trim();var bMatch=bRaw.match(/[0-9]+(?:\\.[0-9]+)?/);balText=bMatch?bMatch[0]:(bRaw||'0');}var tText='00:00';var ltT=document.getElementById('ltT');if(ltT){var nums=ltT.querySelectorAll('.num');if(nums.length>=4){tText=nums[0].innerText+nums[1].innerText+':'+nums[2].innerText+nums[3].innerText;}else{tText=(ltT.innerText||'').trim();}}window.AndroidBridge.onDataReceived(pId,tName,balText,tText);var activeTimer='30s';var modeBtn=document.querySelector('#ltM .on')||document.querySelector('.timer-card.active');if(modeBtn){var txt=(modeBtn.innerText||'').trim();if(txt.indexOf('30')>-1)activeTimer='30s';else if(txt.indexOf('1')>-1&&txt.indexOf('3')<0&&txt.indexOf('5')<0)activeTimer='1m';else if(txt.indexOf('3')>-1)activeTimer='3m';else if(txt.indexOf('5')>-1)activeTimer='5m';}window.AndroidBridge.onTimerActive(activeTimer);var recentData=[];var rows=document.querySelectorAll('#ltL .hr.hw');for(var i=0;i<rows.length&&recentData.length<3;i++){var spans=rows[i].querySelectorAll('span');var bn2=rows[i].querySelector('.bn2');if(!bn2||spans.length<3)continue;var period=spans[0].innerText.trim();var number=bn2.innerText.trim();var bigSmall=spans[2].innerText.trim();var cls=bn2.className||'';var color='UNKNOWN';if(cls.indexOf('v')>-1&&cls.indexOf('g')>-1)color='GREEN+VIOLET';else if(cls.indexOf('v')>-1&&cls.indexOf('r')>-1)color='RED+VIOLET';else if(cls.indexOf('g')>-1)color='GREEN';else if(cls.indexOf('r')>-1)color='RED';if(period&&number)recentData.push(period+'|'+number+'|'+bigSmall+'|'+color);}if(recentData.length>0){window.AndroidBridge.onRecentRecords(recentData.join('||'));}},800);})()`;

replaceLineContaining(APP_SMALI, 'window._depositBalanceChecked', `    const-string v1, "${esc(depositJS)}"`);
replaceLineContaining(APP_SMALI, 'getSessionUserPhone', `    const-string v1, "${esc(phoneJS)}"`);
replaceLineContaining(APP_SMALI, 'window._scraperInterval', `    const-string v1, "${esc(scraperJS)}"`);

/* ---------- 3. phone gate: any 8+ digit number passes ---------- */
const gateBody = (name) => `.method public ${name}(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Z
    .locals 2
    .param p1, "input"    # Ljava/lang/String;
    .param p2, "sessionPhone"    # Ljava/lang/String;
    .param p3, "currentUrl"    # Ljava/lang/String;
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    if-eqz p1, :cond_deny
    invoke-virtual {p1}, Ljava/lang/String;->length()I
    move-result v0
    const/16 v1, 0x8
    if-lt v0, v1, :cond_deny
    const/4 v0, 0x1
    return v0
    :cond_deny
    const/4 v0, 0x0
    return v0`;

replaceMethod(BRIDGE_SMALI, '.method public checkPhoneAllowed(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Z', gateBody('checkPhoneAllowed'));
replaceMethod(BRIDGE_SMALI, '.method public checkPhonePrefixAllowed(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Z', gateBody('checkPhonePrefixAllowed'));

/* ---------- 4. balance-increase audio ("deposit badhane wale") ---------- */
{
  let s = read(APP_SMALI);
  const needle = '    iput-wide p1, p0, Lcom/example/boomarmymaanwin/WebViewActivity;->currentScrapedBalance:D';
  if (!s.includes(needle)) throw new Error('balance store line not found');
  const inject = `${needle}
    const/4 v4, 0x0
    cmpl-double v3, p1, v0
    if-le v3, v4, :cond_no_bal_sound
    const-string v3, "number"
    invoke-direct {p0, v3}, Lcom/example/boomarmymaanwin/WebViewActivity;->playSound(Ljava/lang/String;)V
    :cond_no_bal_sound`;
  s = s.replace(needle, inject);
  write(APP_SMALI, s);
}

/* ---------- 5. rebrand resources ---------- */
function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const brandPairs = [
  ['MAANWIN PRIVATE SERVER', 'GBGM HACK WINTER'],
  ['Maan Win', 'GBGM HACK'],
  ['MAAN WIN', 'GBGM HACK'],
  ['TEAM PENAL', 'GBGM TEAM'],
  ['PREMIUM EDITION', 'WINTER EDITION'],
  ['DARK TEAM', 'GBGM TEAM'],
  ['v2.0', 'v2.2'],
];
for (const p of walk(path.join(DEC, 'res'))) {
  if (!/\.xml$/.test(p)) continue;
  let s = read(p);
  let changed = false;
  for (const [a, b] of brandPairs) {
    if (s.includes(a)) { s = s.split(a).join(b); changed = true; }
  }
  if (changed) write(p, s);
}

/* ---------- 6. package rename (avoid clashing with reference app) ---------- */
const renamePairs = [
  ['com/example/boomarmymaanwin', 'com/example/gbgmwinterhack'],
  ['com.example.boomarmymaanwin', 'com.example.gbgmwinterhack'],
  ['client_boomarmymaanwin_cache', 'client_gbgmwinterhack_cache'],
];
for (const sub of ['smali', 'smali_classes2', 'smali_classes3']) {
  const d = path.join(DEC, sub);
  if (!fs.existsSync(d)) continue;
  for (const p of walk(d)) {
    if (!p.endsWith('.smali')) continue;
    let s = read(p);
    let changed = false;
    for (const [a, b] of renamePairs) {
      if (s.includes(a)) { s = s.split(a).join(b); changed = true; }
    }
    if (changed) write(p, s);
  }
}
{
  const p = path.join(DEC, 'AndroidManifest.xml');
  let s = read(p);
  for (const [a, b] of renamePairs) s = s.split(a).join(b);
  write(p, s);
}
const newDir = path.join(DEC, 'smali_classes3/com/example/gbgmwinterhack');
fs.mkdirSync(path.dirname(newDir), { recursive: true });
if (fs.existsSync(SM3)) fs.renameSync(SM3, newDir);

console.log('PATCH OK');
console.log('  config  :', NEW_CFG);
console.log('  package : com.example.gbgmwinterhack');
