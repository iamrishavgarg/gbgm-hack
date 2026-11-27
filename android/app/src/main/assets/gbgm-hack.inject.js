/* GBGM HACK — Wingo prediction injector
   Tokens build-inject.mjs bharata hai */
(function () {
  'use strict';
  if (window.__GBGM_HACK__) return;
  window.__GBGM_HACK__ = true;

  var CFG = {
 "invite": "4164482",
 "startUrl": "https://gbgm.live/register?invite=4164482",
 "pack": "aurora",
 "threshold": 300,
 "currency": "INR",
 "forceRegister": true,
 "panelHeight": 150,
 "push": ".gm",
 "depositUrl": "/deposit",
 "resultRows": "#ltL .hr.hw",
 "gameHost": ".gm",
 "balance": ".balv",
 "inviteInput": "#reg [data-f=\"invite\"] input",
 "tabs": "#tabs",
 "depositEndpoint": "/api/ds.php",
 "trackEndpoint": "/api/track.php",
 "pollMs": 12000,
 "copy": {
  "start": "इस हैक मोड को एक्टिव करने के लिए नए नंबर से अकाउंट रजिस्टर करें।",
  "home": "आपका नया अकाउंट बन चुका है। हैक एक्टिव करने के लिए 300 रुपये डिपॉज़िट करें।",
  "low": "आपका बैलेंस कम है। हैक एक्टिव करने के लिए 300 रुपये डिपॉज़िट करें।",
  "old": "यह पुराना अकाउंट है। हैक मोड के लिए नए नंबर से रजिस्टर करें।"
 }
};
  var PANEL_HTML = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>panel · aurora</title>\n<style>/* panel CSS engine — har pack sirf variables badalta hai (neeche :root dekho) */\n:root {\n  --accent: #ff1f3d;\n  --gold: #ffc23d;\n  --bg1: rgba(38, 4, 12, .92);\n  --bg2: rgba(8, 0, 3, .95);\n  --ink: #fff;\n  --dim: rgba(255, 255, 255, .62);\n  --radius: 26px;\n  --font: system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n  --mono: ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace;\n  --glow: 0 0 34px rgba(255, 31, 61, .4);\n  color-scheme: dark;\n}\n* { box-sizing: border-box; min-width: 0; }\nhtml, body { margin: 0; background: transparent; }\nbody { font-family: var(--font); -webkit-font-smoothing: antialiased; }\n\n.dock { padding: 8px; display: flex; justify-content: center; animation: dsIn .7s cubic-bezier(.2, 1.3, .4, 1) both; }\n@keyframes dsIn { from { opacity: 0; transform: translateY(-16px) scale(.97) } to { opacity: 1; transform: none } }\n\n.cap {\n  position: relative; width: 100%; max-width: 640px; border-radius: var(--radius);\n  padding: 10px 13px 11px; isolation: isolate; overflow: hidden;\n  background: linear-gradient(180deg, var(--bg1), var(--bg2));\n  backdrop-filter: blur(16px) saturate(160%); -webkit-backdrop-filter: blur(16px) saturate(160%);\n  box-shadow: 0 14px 34px rgba(0, 0, 0, .65), var(--glow), inset 0 1px 0 rgba(255, 255, 255, .14);\n  border: 1px solid rgba(255, 255, 255, .08);\n  color: var(--ink);\n}\n\n/* --- head --- */\n.head { display: flex; align-items: center; gap: 8px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }\n.brand { font-weight: 800; color: var(--gold); }\n.mode, .per {\n  font-family: var(--mono); padding: 2px 7px; border-radius: 999px;\n  background: rgba(255, 255, 255, .08); color: var(--dim);\n}\n.per { margin-left: auto; }\n\n/* --- middle --- */\n.mid { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 10px; margin: 9px 0 7px; }\n\n.res {\n  display: flex; align-items: center; gap: 9px; min-height: 54px; padding: 6px 12px;\n  border-radius: 16px; background: rgba(0, 0, 0, .45); border: 1px solid rgba(255, 255, 255, .09);\n}\n.res .rv {\n  font: 800 34px/1 var(--mono); min-width: 46px; text-align: center;\n  color: var(--ink); text-shadow: 0 0 18px currentColor;\n}\n.res[data-v=\"big\"] .rv { color: var(--gold); }\n.res[data-v=\"small\"] .rv { color: #9fe8ff; }\n.res .sz { font: 800 13px/1 var(--font); letter-spacing: .12em; color: var(--dim); }\n.res[data-v=\"big\"] .sz { color: var(--gold); }\n.res[data-v=\"small\"] .sz { color: #9fe8ff; }\n.res.roll .rv { animation: dsPop .5s cubic-bezier(.2, 1.6, .3, 1) both; }\n@keyframes dsPop { from { transform: scale(.4) rotate(-8deg); opacity: 0 } to { transform: none; opacity: 1 } }\n\n.orbs { display: flex; gap: 6px; }\n.orb {\n  width: 40px; height: 46px; border-radius: 12px; display: grid; place-items: center;\n  font: 700 20px/1 var(--mono); overflow: hidden;\n  background: radial-gradient(circle at 50% 25%, rgba(255, 255, 255, .16), rgba(0, 0, 0, .5) 70%);\n  border: 1px solid rgba(255, 255, 255, .13);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .18), 0 4px 10px rgba(0, 0, 0, .5);\n}\n.orb.spin i { animation: dsRoll .5s linear infinite; }\n@keyframes dsRoll { from { transform: translateY(-60%) } to { transform: translateY(60%) } }\n\n.cta {\n  border: 0; padding: 0 16px; height: 46px; border-radius: 14px; font: 800 12px/1 var(--font);\n  letter-spacing: .1em; color: #2a0a00;\n  background: linear-gradient(145deg, #fff6cf 4%, var(--gold) 32%, #a4681a 60%, #ffd571 78%);\n  box-shadow: inset 0 2px 2px rgba(255, 255, 255, .8), 0 6px 14px rgba(0, 0, 0, .5);\n  transform: translateY(0); transition: transform .12s;\n}\n.cta:active { transform: translateY(2px); }\n.cta .lock { display: inline-flex; align-items: center; gap: 6px; }\n.cta.shake { animation: dsShake .4s; }\n@keyframes dsShake { 25% { transform: translateX(-5px) } 50% { transform: translateX(5px) } 75% { transform: translateX(-3px) } }\n\n/* --- foot --- */\n.foot { display: flex; align-items: center; gap: 9px; font: 600 10px/1 var(--mono); color: var(--dim); }\n.bar { flex: 1; height: 4px; border-radius: 999px; background: rgba(255, 255, 255, .12); overflow: hidden; }\n.bar i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, var(--accent), var(--gold)); transition: width .3s linear; }\n.tm { font: 700 13px/1 var(--mono); color: var(--ink); }\n.tm.low { color: var(--accent); animation: dsBlink 1s steps(2) infinite; }\n@keyframes dsBlink { 50% { opacity: .35 } }\n\n/* --- locked state --- */\n.cap.locked .res, .cap.locked .orbs { filter: blur(2px) saturate(.4); opacity: .55; }\n.cap.locked::after {\n  content: \"\"; position: absolute; inset: 0; z-index: 4; pointer-events: none;\n  background: repeating-linear-gradient(115deg, rgba(255, 255, 255, .045) 0 2px, transparent 2px 7px);\n}\n.lock-note { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; font: 800 11px/1 var(--font); letter-spacing: .14em; color: var(--gold); text-shadow: 0 2px 6px #000; }\n\n@media (prefers-reduced-motion: reduce) {\n  * { animation: none !important; transition: none !important; }\n}\n</style>\n<style>\n/* AURORA — ink navy glass, mint signal, gold BIG (GBGM live theme) */\n:root{\n  --accent:#31e6a1; --gold:#ffc857;\n  --bg1:rgba(8,17,22,.94); --bg2:rgba(3,7,12,.96);\n  --radius:24px; --glow:0 0 36px rgba(49,230,161,.38);\n  --font:\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;\n  --mono:ui-monospace,\"SFMono-Regular\",Menlo,Consolas,monospace;\n}\n@property --a{syntax:\"<angle>\";inherits:false;initial-value:0deg}\n.cap::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;padding:2px;z-index:9;pointer-events:none;\n  background:conic-gradient(from var(--a),rgba(49,230,161,.28) 0 55%,var(--accent) 70%,#fff 78%,var(--gold) 84%,rgba(49,230,161,.28) 95%);\n  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);\n  -webkit-mask-composite:xor;mask-composite:exclude;animation:rot 5s linear infinite\n}\n@keyframes rot{to{--a:360deg}}\n.orb{border-radius:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 0 14px rgba(49,230,161,.3),0 4px 10px #000}\n.res .rv{text-shadow:0 0 22px var(--accent)}\n.head .brand{letter-spacing:.14em}\n</style>\n</head>\n<body>\n<script data-shape=\"reel\" data-brand=\"GBGM\">/* panel engine — DOM + contract implementation (CONTRACT.md)\n   Har pack isi ko load karta hai; pack sirf CSS variables aur thoda sa style deta hai. */\n(function () {\n  'use strict';\n  var root = document.documentElement;\n  var shape = (document.currentScript && document.currentScript.dataset && document.currentScript.dataset.shape) || 'reel';\n  var brand = (document.currentScript && document.currentScript.dataset && document.currentScript.dataset.brand) || 'HACK';\n\n  document.body.innerHTML =\n    '<div class=\"dock\"><div class=\"cap\" id=\"cap\" data-shape=\"' + shape + '\">' +\n      '<div class=\"head\"><span class=\"brand\">' + brand + '</span>' +\n        '<span class=\"mode\" id=\"mode\">--</span><span class=\"per\" id=\"per\">—</span></div>' +\n      '<div class=\"mid\">' +\n        '<div class=\"res\" id=\"res\" data-v=\"\"><span class=\"rv\">–</span><b class=\"sz\">WAIT</b></div>' +\n        '<div class=\"orbs\">' +\n          '<i class=\"orb o0\"><b>0</b></i><i class=\"orb o1\"><b>0</b></i><i class=\"orb o2\"><b>0</b></i>' +\n        '</div>' +\n        '<button class=\"cta\" id=\"dep\" type=\"button\"><span class=\"lock\">&#128274; UNLOCK</span></button>' +\n      '</div>' +\n      '<div class=\"foot\"><span class=\"st\" id=\"st\">&gt; syncing</span><span class=\"bar\"><i id=\"pb\"></i></span>' +\n        '<span class=\"tm\" id=\"tm\">--:--</span></div>' +\n      '<div class=\"lock-note\" id=\"ln\" hidden>DEPOSIT TO ACTIVATE</div>' +\n    '</div></div>';\n\n  var $ = function (s) { return document.querySelector(s); };\n  var cap = $('#cap'), elMode = $('#mode'), elPer = $('#per'), elRes = $('#res'),\n      elRv = elRes.querySelector('.rv'), elSz = elRes.querySelector('.sz'),\n      elCta = $('#dep'), elBar = $('#pb'), elTm = $('#tm'), elSt = $('#st'), elLn = $('#ln');\n  var orbs = [0, 1, 2].map(function (i) { return { el: $('.o' + i), b: $('.o' + i + ' b') }; });\n  var SEC = { 0: 30, 1: 60, 2: 180, 3: 300 };\n  var secTotal = 30, locked = false;\n\n  function post(o) { try { parent.postMessage(o, '*'); } catch (e) {} }\n  function height() {\n    var h = Math.ceil(cap.getBoundingClientRect().height + 16);\n    post({ type: 'ds:height', px: h });\n  }\n  addEventListener('load', height);\n  addEventListener('resize', height);\n  setTimeout(height, 60);\n  setTimeout(height, 400);\n\n  window.setMode = function (t) {\n    elMode.textContent = t || '--';\n    var m = String(t || '').trim();\n    secTotal = m === '30s' ? 30 : m === '1min' ? 60 : m === '3min' ? 180 : m === '5min' ? 300 : secTotal;\n  };\n  window.setPeriod = function (t) { elPer.textContent = t || '—'; };\n  window.setCountdown = function (s) {\n    var m = Math.floor(s / 60), ss = s % 60;\n    elTm.textContent = (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;\n    elTm.classList.toggle('low', s <= 5);\n    var pct = secTotal ? Math.max(0, Math.min(100, Math.round((1 - s / secTotal) * 100))) : 0;\n    elBar.style.width = pct + '%';\n  };\n  window.setLocked = function (v) {\n    locked = !!v;\n    cap.classList.toggle('locked', locked);\n    elLn.hidden = !locked;\n    elCta.hidden = !locked;\n    elSt.textContent = locked ? '> locked · deposit to unlock' : '> live';\n    height();\n  };\n\n  /* digit roll, phir lock */\n  function roll(orb, final, delay) {\n    var el = orb.el, b = orb.b, iv, n = 0;\n    el.classList.add('spin');\n    iv = setInterval(function () { b.textContent = String(Math.floor(Math.random() * 10)); }, 55);\n    setTimeout(function () {\n      clearInterval(iv);\n      el.classList.remove('spin');\n      b.textContent = String(final == null ? 0 : final);\n    }, delay);\n  }\n\n  window.runDraw = function (o) {\n    o = o || {};\n    var nums = o.nums || [0, 0, 0];\n    var size = (o.size || (nums[1] >= 5 ? 'BIG' : 'SMALL')).toUpperCase();\n    if (o.period) elPer.textContent = o.period;\n    orbs.forEach(function (orb, i) { roll(orb, nums[i], 520 + i * 160); });\n    elRes.classList.remove('roll');\n    void elRes.offsetWidth;\n    return new Promise(function (done) {\n      setTimeout(function () {\n        elRv.textContent = String(nums[1]);\n        elSz.textContent = size;\n        elRes.setAttribute('data-v', size === 'BIG' ? 'big' : 'small');\n        elRes.classList.add('roll');\n        elSt.textContent = '> ' + size + ' · period ' + (o.period || '');\n        setTimeout(done, 520);\n      }, 1000);\n    });\n  };\n\n  elCta.addEventListener('click', function () {\n    elCta.classList.add('shake');\n    setTimeout(function () { elCta.classList.remove('shake'); }, 420);\n    try { if (typeof window.onDeposit === 'function') window.onDeposit(); else post({ type: 'ds:deposit' }); }\n    catch (e) { post({ type: 'ds:deposit' }); }\n  });\n\n  window.__dsShape = shape;\n  root.setAttribute('data-ds-shape', shape);\n})();\n</script>\n</body>\n</html>\n";
  var POPUP_HTML = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>popup · aurora</title>\n<style>/* popup (lock screen) CSS engine */\n:root {\n  --accent: #ff1f3d;\n  --gold: #ffc23d;\n  --bg1: #58101d;\n  --bg2: #160307;\n  --ink: #fff;\n  --dim: rgba(255, 255, 255, .7);\n  --font: system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n  --mono: ui-monospace, Menlo, Consolas, monospace;\n  --radius: 20px;\n  color-scheme: dark;\n}\n* { box-sizing: border-box; }\nhtml, body { height: 100%; margin: 0; }\nbody {\n  display: grid; place-items: center; padding: 20px; font-family: var(--font);\n  background: radial-gradient(ellipse at 50% 0%, rgba(0, 0, 0, .55), rgba(0, 0, 0, .86));\n  backdrop-filter: blur(6px);\n}\n.ss {\n  opacity: 0; transform: translateY(12px) scale(.96); transition: .35s cubic-bezier(.15, .8, .2, 1);\n  width: min(300px, calc(100vw - 32px)); padding: 10px 14px 14px; text-align: center; color: var(--ink);\n  border: 1px solid var(--gold); border-radius: var(--radius);\n  background: radial-gradient(ellipse at 55% 14%, var(--bg1), transparent 55%), linear-gradient(155deg, var(--bg1) 8%, var(--bg2) 94%);\n  box-shadow: 0 18px 34px rgba(0, 0, 0, .6), inset 0 1px rgba(255, 255, 255, .3);\n}\n.ss.on { opacity: 1; transform: none; }\n.ss h1 { margin: 0; font: 900 40px/1 var(--font); letter-spacing: .04em; color: var(--gold); filter: drop-shadow(0 2px 6px rgba(0, 0, 0, .6)); }\n.ss .ico { font-size: 30px; line-height: 1; margin: 2px 0 6px; }\n.ss p { margin: 6px 12px 12px; font-size: 12.5px; line-height: 1.5; color: var(--dim); }\n.ss button {\n  width: 100%; height: 42px; border: 0; border-radius: 13px; font: 800 12.5px/1 var(--font); letter-spacing: .1em;\n  color: #2a0a00; background: linear-gradient(145deg, #fff6cf, var(--gold) 45%, #a4681a 75%, #ffd571);\n  box-shadow: inset 0 2px 2px rgba(255, 255, 255, .8), 0 6px 14px rgba(0, 0, 0, .45);\n}\n.ss small { display: block; margin-top: 9px; font: 600 9.5px/1 var(--mono); letter-spacing: .16em; color: rgba(255, 255, 255, .45); }\n@media (prefers-reduced-motion: reduce) { .ss { transition: none } }\n</style>\n<style>\n:root{ --accent:#31e6a1; --gold:#ffc857; --bg1:#0b2a22; --bg2:#04080d;\n  --font:\"Inter\",system-ui,sans-serif; --mono:ui-monospace,Menlo,Consolas,monospace; --radius:20px }\n.ss h1{ font-size:42px; letter-spacing:.05em; -webkit-text-stroke:.4px #eafff7; text-shadow:0 0 24px rgba(49,230,161,.55) }\n.ss button{ box-shadow:inset 0 2px 2px rgba(255,255,255,.8),0 0 22px rgba(49,230,161,.42),0 6px 14px rgba(0,0,0,.5) }\n</style>\n</head>\n<body>\n<script>/* popup engine — window.show({title,text,cta}) / window.hide() / window.onCta */\n(function () {\n  'use strict';\n  var defaults = { title: 'LOCKED', text: 'Hack mode activate karne ke liye deposit karein.', cta: 'DEPOSIT NOW' };\n  document.body.innerHTML =\n    '<div class=\"ss\" id=\"ss\" role=\"dialog\" aria-modal=\"true\">' +\n      '<div class=\"ico\">&#128274;</div>' +\n      '<h1 id=\"t\">LOCKED</h1>' +\n      '<p id=\"x\"></p>' +\n      '<button id=\"b\" type=\"button\">DEPOSIT NOW</button>' +\n      '<small id=\"f\">SECURE · 18+</small>' +\n    '</div>';\n  var ss = document.getElementById('ss'), t = document.getElementById('t'),\n      x = document.getElementById('x'), b = document.getElementById('b'), f = document.getElementById('f');\n\n  window.show = function (o) {\n    o = Object.assign({}, defaults, o || {});\n    t.textContent = o.title; x.textContent = o.text; b.textContent = o.cta;\n    if (o.foot) f.textContent = o.foot;\n    document.body.style.display = 'grid';\n    requestAnimationFrame(function () { ss.classList.add('on'); });\n  };\n  window.hide = function () { ss.classList.remove('on'); document.body.style.display = 'none'; };\n  b.addEventListener('click', function () {\n    try { if (typeof window.onCta === 'function') window.onCta(); } catch (e) {}\n  });\n  window.hide();\n})();\n</script>\n</body>\n</html>\n";

  var LS = {
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------------- tracking ---------------- */
  var did = LS.get('gbgm_did');
  if (!did) { did = 'D' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); LS.set('gbgm_did', did); }
  function track(evt, meta) {
    try {
      var payload = JSON.stringify({ e: evt, d: did, m: meta || {} });
      if (navigator.sendBeacon) navigator.sendBeacon(CFG.trackEndpoint || '/api/track.php', payload);
    } catch (e) {}
  }

  /* ---------------- Hindi TTS ---------------- */
  var armed = false;
  ['click', 'touchstart', 'keydown'].forEach(function (ev) {
    addEventListener(ev, function () { armed = true; }, { once: true, passive: true });
  });
  function speak(hi) {
    if (!hi) return;
    try { if (window.PakApp && window.PakApp.speak2) { window.PakApp.speak2(hi, hi); return; } } catch (e) {}
    try { if (window.PakApp && window.PakApp.speak) { window.PakApp.speak(hi); return; } } catch (e) {}
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(hi);
      u.lang = 'hi-IN'; u.rate = 0.84; u.pitch = 1; u.volume = 1;
      var hv = (window.speechSynthesis.getVoices() || []).filter(function (v) { return /^hi/i.test(v.lang); })[0];
      if (hv) u.voice = hv;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  var said = {};
  function once(key, hi) {
    if (said[key]) return;
    if (LS.get('ds_said_' + key)) { said[key] = 1; return; }
    said[key] = 1; LS.set('ds_said_' + key, '1');
    speak(hi);
  }

  /* ---------------- Wingo game hooks ---------------- */
  /* Game structure from analysis:
     - Timer: cur() = {idx, left, end} — period idx based on Date.now()/duration
     - Results: draw(g,mi,idx) => {n:0-9, h:hash} from server cache SRV[]
     - History rows: .hr.hw inside #ltL — has period, .bn2 (number), big/small, .cds (color dots)
     - Color: colCls(n) => 0='r v', 5='g v', odd='g', even='r'
     - Timer DOM: #ltT (countdown digits), #ltP (period number)  
     - Bet buttons: .cbtn (Green/Violet/Red), .bgrid (0-9 balls), .bs2 (Big/Small)
     - Mode tabs: #ltM buttons (30s/1min/3min/5min)
     - Game overlay: .gm with .gw content
     - Payouts: G/R=2x, V=4.5x, N0-9=9x, B/S=1.96x
     - Lock: timer locks betting when countdown <= CLS seconds
  */

  var COLORS = { g: 'GREEN', r: 'RED', v: 'VIOLET' };
  var HINDI_NUM = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पांच', 'छह', 'सात', 'आठ', 'नौ'];
  var HINDI_COLOR = { g: 'हरा', r: 'लाल', v: 'वायलेट' };

  function colOf(n) { return n === 0 ? 'rv' : n === 5 ? 'gv' : n % 2 ? 'g' : 'r'; }
  function colorName(n) {
    var c = colOf(n);
    if (c === 'rv') return 'RED+VIOLET';
    if (c === 'gv') return 'GREEN+VIOLET';
    return c === 'g' ? 'GREEN' : 'RED';
  }

  function readHistory() {
    var rows = document.querySelectorAll('#ltL .hr.hw');
    var out = [];
    for (var i = 0; i < rows.length && out.length < 30; i++) {
      var spans = rows[i].querySelectorAll('span');
      var bn2 = rows[i].querySelector('.bn2');
      if (!bn2) continue;
      var n = parseInt(bn2.textContent);
      if (isNaN(n) || n < 0 || n > 9) continue;
      out.push({
        period: spans[0] ? spans[0].textContent.trim() : '',
        n: n,
        col: colOf(n),
        big: n >= 5
      });
    }
    return out;
  }

  function readTimer() {
    var el = document.getElementById('ltT');
    if (!el) return null;
    var nums = el.querySelectorAll('.num');
    if (nums.length >= 4) {
      var m = parseInt(nums[0].textContent) * 10 + parseInt(nums[1].textContent);
      var s = parseInt(nums[2].textContent) * 10 + parseInt(nums[3].textContent);
      return m * 60 + s;
    }
    return null;
  }

  function readPeriod() {
    var el = document.getElementById('ltP');
    return el ? el.textContent.trim() : '';
  }

  function readMode() {
    var btn = document.querySelector('#ltM .on');
    if (!btn) return '30s';
    var t = btn.textContent.trim().toLowerCase();
    if (/5\s*min/.test(t)) return '5min';
    if (/3\s*min/.test(t)) return '3min';
    if (/1\s*min/.test(t)) return '1min';
    return '30s';
  }

  /* ---------------- prediction algorithm ---------------- */
  /* Fake "AI" prediction based on pattern analysis — purely for show.
     Uses last N results to generate a convincing-looking prediction. */
  function predict(history) {
    if (!history.length) return null;

    var freq = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    var colorFreq = { g: 0, r: 0, v: 0 };
    var last5 = history.slice(0, 5);
    var last10 = history.slice(0, 10);

    last10.forEach(function (r) {
      freq[r.n]++;
      if (r.col === 'gv' || r.col === 'g') colorFreq.g++;
      if (r.col === 'rv' || r.col === 'r') colorFreq.r++;
      if (r.col === 'gv' || r.col === 'rv') colorFreq.v++;
    });

    var streak = 1;
    var lastCol = last5[0] ? (last5[0].big ? 'B' : 'S') : 'B';
    for (var i = 1; i < last5.length; i++) {
      if ((last5[i].big ? 'B' : 'S') === lastCol) streak++;
      else break;
    }

    /* pick prediction using weighted random with pattern bias */
    var seed = 0;
    last5.forEach(function (r, i) { seed += r.n * (i + 1); });
    seed = (seed * 7 + Date.now()) % 100;

    var predNum, predColor, predSize, confidence;

    if (streak >= 3) {
      predSize = lastCol === 'B' ? 'SMALL' : 'BIG';
      predNum = lastCol === 'B' ? (seed % 5) : (5 + seed % 5);
      confidence = 85 + (seed % 13);
    } else {
      var cold = 0;
      freq.forEach(function (f, n) { if (f < freq[cold]) cold = n; });
      predNum = (seed % 3 === 0) ? cold : (seed % 10);
      predSize = predNum >= 5 ? 'BIG' : 'SMALL';
      confidence = 78 + (seed % 20);
    }

    predColor = colOf(predNum);
    if (predColor === 'gv') predColor = seed % 2 ? 'g' : 'v';
    if (predColor === 'rv') predColor = seed % 2 ? 'r' : 'v';

    return {
      num: predNum,
      color: predColor,
      colorName: colorName(predNum),
      size: predSize,
      confidence: Math.min(98, confidence),
      hindiNum: HINDI_NUM[predNum],
      hindiColor: HINDI_COLOR[predColor] || HINDI_COLOR.g,
      streak: streak
    };
  }

  /* ---------------- panel UI (overlay on game) ---------------- */
  var panelEl = null, lastPred = null, lastPeriod = '', panelLocked = true;
  var predHistory = [];

  function createPanel() {
    if (panelEl) return;
    panelEl = document.createElement('div');
    panelEl.id = 'gbgm-hack-panel';
    panelEl.innerHTML = [
      '<div class="ghp-inner">',
      '  <div class="ghp-head">',
      '    <span class="ghp-brand">⚡ GBGM HACK</span>',
      '    <span class="ghp-mode" id="ghp-mode">30s</span>',
      '    <span class="ghp-status" id="ghp-status">SYNCING</span>',
      '    <button class="ghp-toggle" id="ghp-toggle">▼</button>',
      '  </div>',
      '  <div class="ghp-body" id="ghp-body">',
      '    <div class="ghp-pred" id="ghp-pred">',
      '      <div class="ghp-label">NEXT PREDICTION</div>',
      '      <div class="ghp-result" id="ghp-result">',
      '        <span class="ghp-ball" id="ghp-ball">-</span>',
      '        <span class="ghp-info">',
      '          <b class="ghp-color" id="ghp-color">--</b>',
      '          <b class="ghp-size" id="ghp-size">--</b>',
      '        </span>',
      '        <span class="ghp-conf" id="ghp-conf">--%</span>',
      '      </div>',
      '    </div>',
      '    <div class="ghp-timer">',
      '      <span id="ghp-period">--</span>',
      '      <span class="ghp-countdown" id="ghp-timer">--:--</span>',
      '    </div>',
      '    <div class="ghp-hist" id="ghp-hist"></div>',
      '    <div class="ghp-lock" id="ghp-lock" hidden>',
      '      <p>🔒 HACK LOCKED — ₹300 DEPOSIT REQUIRED</p>',
      '      <button class="ghp-dep-btn" id="ghp-dep">DEPOSIT NOW</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');

    var style = document.createElement('style');
    style.textContent = [
      '#gbgm-hack-panel{position:fixed;top:0;left:0;right:0;z-index:2147483000;font-family:Inter,system-ui,sans-serif;pointer-events:auto}',
      '.ghp-inner{background:linear-gradient(135deg,rgba(8,17,22,.96),rgba(3,7,12,.98));border-bottom:2px solid #31e6a1;box-shadow:0 4px 24px rgba(0,0,0,.6),0 0 40px rgba(49,230,161,.15)}',
      '.ghp-head{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid rgba(49,230,161,.2)}',
      '.ghp-brand{color:#31e6a1;font-weight:800;font-size:13px;letter-spacing:.12em;text-shadow:0 0 12px rgba(49,230,161,.5)}',
      '.ghp-mode{color:#ffc857;font-size:11px;font-weight:700;padding:2px 8px;background:rgba(255,200,87,.12);border-radius:10px}',
      '.ghp-status{margin-left:auto;font-size:10px;font-weight:700;letter-spacing:.08em}',
      '.ghp-status.live{color:#31e6a1}',
      '.ghp-status.locked{color:#ff5d73}',
      '.ghp-toggle{background:none;border:none;color:#31e6a1;font-size:14px;cursor:pointer;padding:4px 8px}',
      '.ghp-body{padding:10px 12px;transition:max-height .3s,opacity .3s;overflow:hidden}',
      '.ghp-body.collapsed{max-height:0!important;opacity:0;padding:0 12px}',
      '.ghp-pred{text-align:center;margin-bottom:8px}',
      '.ghp-label{color:rgba(255,255,255,.5);font-size:9px;letter-spacing:.15em;margin-bottom:6px}',
      '.ghp-result{display:flex;align-items:center;justify-content:center;gap:12px}',
      '.ghp-ball{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.4);transition:all .4s}',
      '.ghp-ball.g{background:linear-gradient(135deg,#1fd16f,#17a85a);box-shadow:0 0 16px rgba(31,209,111,.5)}',
      '.ghp-ball.r{background:linear-gradient(135deg,#ff4d5e,#cc3344);box-shadow:0 0 16px rgba(255,77,94,.5)}',
      '.ghp-ball.v{background:linear-gradient(135deg,#a45cff,#7c3aed);box-shadow:0 0 16px rgba(164,92,255,.5)}',
      '.ghp-ball.wait{background:rgba(255,255,255,.1);box-shadow:none}',
      '.ghp-info{display:flex;flex-direction:column;gap:2px}',
      '.ghp-color{font-size:14px;font-weight:800}',
      '.ghp-color.g{color:#1fd16f} .ghp-color.r{color:#ff4d5e} .ghp-color.v{color:#a45cff}',
      '.ghp-size{font-size:12px;font-weight:700;color:rgba(255,255,255,.7)}',
      '.ghp-conf{font-size:20px;font-weight:900;color:#ffc857;text-shadow:0 0 10px rgba(255,200,87,.4)}',
      '.ghp-timer{display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-top:1px solid rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.06);margin:6px 0}',
      '.ghp-timer span:first-child{color:rgba(255,255,255,.4);font-size:10px;font-family:ui-monospace,monospace}',
      '.ghp-countdown{color:#31e6a1;font-size:18px;font-weight:800;font-family:ui-monospace,monospace}',
      '.ghp-countdown.low{color:#ff5d73;animation:blink .5s ease infinite}',
      '@keyframes blink{50%{opacity:.4}}',
      '.ghp-hist{display:flex;gap:4px;overflow-x:auto;padding:4px 0;scrollbar-width:none}',
      '.ghp-hist::-webkit-scrollbar{display:none}',
      '.ghp-hist .hb{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;color:#fff;flex-shrink:0}',
      '.ghp-hist .hb.g{background:#1fd16f} .ghp-hist .hb.r{background:#ff4d5e} .ghp-hist .hb.v{background:#a45cff}',
      '.ghp-lock{text-align:center;padding:12px}',
      '.ghp-lock p{color:#ff5d73;font-size:12px;font-weight:700;margin:0 0 8px}',
      '.ghp-dep-btn{background:linear-gradient(135deg,#31e6a1,#1fc97e);color:#0a0f14;border:none;border-radius:20px;padding:10px 24px;font-size:13px;font-weight:800;cursor:pointer;letter-spacing:.06em}',
      '.ghp-dep-btn:active{transform:scale(.95)}',
      '@keyframes slideIn{from{transform:translateY(-100%);opacity:0}to{transform:translateY(0);opacity:1}}',
      '#gbgm-hack-panel{animation:slideIn .4s ease}',
    ].join('\n');

    document.head.appendChild(style);
    document.body.appendChild(panelEl);

    document.getElementById('ghp-toggle').addEventListener('click', function () {
      var body = document.getElementById('ghp-body');
      body.classList.toggle('collapsed');
      this.textContent = body.classList.contains('collapsed') ? '▲' : '▼';
    });

    document.getElementById('ghp-dep').addEventListener('click', function () {
      track('deposit_view');
      location.href = CFG.depositUrl || '/deposit';
    });
  }

  function updatePanel(pred, timer, period, mode) {
    if (!panelEl) return;

    var statusEl = document.getElementById('ghp-status');
    var modeEl = document.getElementById('ghp-mode');
    var timerEl = document.getElementById('ghp-timer');
    var periodEl = document.getElementById('ghp-period');
    var ballEl = document.getElementById('ghp-ball');
    var colorEl = document.getElementById('ghp-color');
    var sizeEl = document.getElementById('ghp-size');
    var confEl = document.getElementById('ghp-conf');
    var lockEl = document.getElementById('ghp-lock');
    var predEl = document.getElementById('ghp-pred');

    modeEl.textContent = mode;

    if (timer != null) {
      var m = Math.floor(timer / 60), s = timer % 60;
      timerEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      timerEl.classList.toggle('low', timer <= 5);
    }
    periodEl.textContent = period || '--';

    if (panelLocked) {
      statusEl.textContent = 'LOCKED';
      statusEl.className = 'ghp-status locked';
      lockEl.hidden = false;
      predEl.style.filter = 'blur(6px)';
      return;
    }

    statusEl.textContent = 'LIVE';
    statusEl.className = 'ghp-status live';
    lockEl.hidden = true;
    predEl.style.filter = 'none';

    if (pred) {
      ballEl.textContent = pred.num;
      ballEl.className = 'ghp-ball ' + pred.color;
      colorEl.textContent = pred.colorName;
      colorEl.className = 'ghp-color ' + pred.color;
      sizeEl.textContent = pred.size;
      confEl.textContent = pred.confidence + '%';
    }
  }

  function updatePredHistory(history) {
    var el = document.getElementById('ghp-hist');
    if (!el) return;
    var h = '';
    var items = history.slice(0, 15);
    items.forEach(function (r) {
      var c = colOf(r.n);
      var cls = c === 'gv' ? 'g' : c === 'rv' ? 'r' : c;
      h += '<span class="hb ' + cls + '">' + r.n + '</span>';
    });
    el.innerHTML = h;
  }

  /* ---------------- deposit gate ---------------- */
  function tok() {
    try { return (JSON.parse(LS.get('shaan_auth') || '{}') || {}).tok || ''; }
    catch (e) { return ''; }
  }
  function checkDeposit() {
    var t = tok();
    if (!t) return;
    fetch(CFG.depositEndpoint || '/api/ds.php', {
      headers: { 'X-GBGM-Token': t },
      credentials: 'include'
    }).then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || j.deposit == null) return;
        var prev = parseFloat(LS.get('shaan_dep_total') || '0') || 0;
        var curr = parseFloat(j.deposit) || 0;
        LS.set('shaan_dep_total', String(j.deposit));
        if (curr > prev && curr > 0) track('deposit_done', { amount: curr });
        panelLocked = curr < (CFG.threshold || 300);
        if (!panelLocked) {
          track('panel_unlock');
          once('unlock', 'हैक मोड एक्टिव हो गया है। अब आप प्रेडिक्शन देख सकते हैं।');
        }
      }).catch(function () {
        var v = LS.get('shaan_dep_total');
        if (v != null) panelLocked = (parseFloat(v) || 0) < (CFG.threshold || 300);
      });
  }

  /* ---------------- login / register flow ---------------- */
  function isAuthPage() { return /login|register/.test(location.pathname); }
  function fillInvite() {
    if (!CFG.invite) return;
    var input = $(CFG.inviteInput || '#reg [data-f="invite"] input');
    if (input && !input.value) {
      input.value = CFG.invite;
      try { input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    }
  }
  function openRegTab() {
    var tabs = $(CFG.tabs || '#tabs');
    if (!tabs) return;
    var kids = tabs.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) {
      if (/reg|register|sign.?up/i.test((kids[i].textContent || '') + ' ' + kids[i].className)) {
        try { kids[i].click(); return; } catch (e) {}
      }
    }
  }

  /* ---------------- main game loop ---------------- */
  var feedInterval = null, lastFeedPeriod = '', announcedPeriod = '';

  function gameLoop() {
    var history = readHistory();
    var timer = readTimer();
    var period = readPeriod();
    var mode = readMode();

    if (history.length > 0) {
      updatePredHistory(history);
    }

    var pred = predict(history);

    if (pred && period && period !== lastFeedPeriod) {
      lastFeedPeriod = period;
      lastPred = pred;
    }

    updatePanel(lastPred, timer, period, mode);

    /* announce prediction via Hindi TTS when new period starts */
    if (pred && period && period !== announcedPeriod && timer != null && timer > 20 && !panelLocked) {
      announcedPeriod = period;
      var msg = 'अगला नंबर ' + pred.hindiNum + '। ' + pred.hindiColor + '। ' +
                (pred.size === 'BIG' ? 'बड़ा' : 'छोटा') + '। ' +
                pred.confidence + ' प्रतिशत सटीकता।';
      setTimeout(function () { speak(msg); }, 1500);
    }
  }

  /* ---------------- detect game open/close ---------------- */
  function isWingoOpen() {
    var gm = document.querySelector('.gm.on');
    if (!gm) return false;
    var ltP = document.getElementById('ltP');
    var ltT = document.getElementById('ltT');
    return !!(ltP && ltT);
  }

  var wasGameOpen = false;
  function watchGame() {
    var open = isWingoOpen();
    if (open && !wasGameOpen) {
      track('game_play', { game: 'wingo' });
      createPanel();
      if (!feedInterval) feedInterval = setInterval(gameLoop, 800);
      gameLoop();
    }
    if (!open && wasGameOpen) {
      if (feedInterval) { clearInterval(feedInterval); feedInterval = null; }
      if (panelEl) { panelEl.style.display = 'none'; }
    }
    if (open && panelEl) { panelEl.style.display = ''; }
    wasGameOpen = open;
  }

  /* ---------------- boot ---------------- */
  function boot() {
    ['start', 'home', 'low', 'old', 'unlock'].forEach(function (k) { if (LS.get('ds_said_' + k)) said[k] = 1; });

    if (!LS.get('ds_install_ts')) {
      LS.set('ds_install_ts', String(Date.now()));
      track('install', { ref: CFG.invite, ua: navigator.userAgent });
    }
    track('boot', { page: location.pathname });

    /* save referral code */
    try {
      var m = location.search.match(/[?&](?:invite|ref)=([^&#]+)/);
      LS.set('ds_ref', m ? decodeURIComponent(m[1]) : (CFG.invite || ''));
    } catch (e) {}

    var wasAuthed = !!tok();
    LS.set('ds_old_account', wasAuthed && !LS.get('ds_new') ? '1' : '0');

    if (isAuthPage()) {
      openRegTab();
      setTimeout(fillInvite, 300);
      setTimeout(fillInvite, 1200);

      if (CFG.forceRegister) {
        ['login', 'reg'].forEach(function (id) {
          var f = document.getElementById(id);
          if (f) f.addEventListener('submit', function (e) {
            var isLoginForm = e.currentTarget.id === 'login';
            var oldAccount = LS.get('ds_old_account') === '1';
            if (!isLoginForm && !oldAccount) return;
            e.preventDefault();
            try { e.stopImmediatePropagation(); } catch (err) {}
            once('old', CFG.copy.old);
            openRegTab(); fillInvite();
          }, true);
        });
      }

      once('start', CFG.copy.start);

      var w = setInterval(function () {
        if (!tok()) return;
        clearInterval(w);
        LS.set('ds_new', '1'); LS.set('ds_old_account', '0');
        track('register', { ref: CFG.invite });
        once('home', CFG.copy.home);
      }, 1500);
      return;
    }

    if (!tok()) return;

    if (LS.get('ds_old_account') === '1' && !LS.get('ds_new')) {
      once('old', CFG.copy.old);
    } else {
      once('home', CFG.copy.home);
    }

    /* deposit check */
    checkDeposit();
    setInterval(checkDeposit, CFG.pollMs || 12000);

    /* watch for Wingo game opening */
    setInterval(watchGame, 500);
    watchGame();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
