/* GBGM HACK — single-file injector (WebView APK + website, dono jagah chalta hai)
   Tokens build-inject.mjs bharata hai (token names comment me mat likho) */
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
  "start": "इस हैक मोड को एक्टिव करने के लिए नए नंबर से अकाउंट रजिस्टर करें। आप पुराने अकाउंट पर हैक एक्टिव नहीं कर सकते।",
  "startRoman": "Is hack mode ko active karne ke liye naye number se account register karein.",
  "home": "आपका नया अकाउंट बन चुका है। अकाउंट एक्टिव करने के लिए 300 रुपये डिपॉज़िट करें।",
  "homeRoman": "Aapka naya account ban chuka hai. Account active karne ke liye teen sau rupay deposit karein.",
  "low": "आपका बैलेंस कम है। हैक को एक्टिव करने के लिए 300 रुपये डिपॉज़िट करें।",
  "lowRoman": "Aapka balance kam hai. Hack ko active karne ke liye teen sau rupay deposit karein.",
  "old": "यह पुराना अकाउंट है। हैक मोड चालू करने के लिए नए नंबर से रजिस्टर करें।",
  "oldRoman": "Yeh purana account hai. Hack mode chaloo karne ke liye naye number se register karein."
 },
 "audio": {
  "base": "",
  "map": {}
 }
};
  var PANEL_HTML = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>panel · aurora</title>\n<style>/* panel CSS engine — har pack sirf variables badalta hai (neeche :root dekho) */\n:root {\n  --accent: #ff1f3d;\n  --gold: #ffc23d;\n  --bg1: rgba(38, 4, 12, .92);\n  --bg2: rgba(8, 0, 3, .95);\n  --ink: #fff;\n  --dim: rgba(255, 255, 255, .62);\n  --radius: 26px;\n  --font: system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n  --mono: ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace;\n  --glow: 0 0 34px rgba(255, 31, 61, .4);\n  color-scheme: dark;\n}\n* { box-sizing: border-box; min-width: 0; }\nhtml, body { margin: 0; background: transparent; }\nbody { font-family: var(--font); -webkit-font-smoothing: antialiased; }\n\n.dock { padding: 8px; display: flex; justify-content: center; animation: dsIn .7s cubic-bezier(.2, 1.3, .4, 1) both; }\n@keyframes dsIn { from { opacity: 0; transform: translateY(-16px) scale(.97) } to { opacity: 1; transform: none } }\n\n.cap {\n  position: relative; width: 100%; max-width: 640px; border-radius: var(--radius);\n  padding: 10px 13px 11px; isolation: isolate; overflow: hidden;\n  background: linear-gradient(180deg, var(--bg1), var(--bg2));\n  backdrop-filter: blur(16px) saturate(160%); -webkit-backdrop-filter: blur(16px) saturate(160%);\n  box-shadow: 0 14px 34px rgba(0, 0, 0, .65), var(--glow), inset 0 1px 0 rgba(255, 255, 255, .14);\n  border: 1px solid rgba(255, 255, 255, .08);\n  color: var(--ink);\n}\n\n/* --- head --- */\n.head { display: flex; align-items: center; gap: 8px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }\n.brand { font-weight: 800; color: var(--gold); }\n.mode, .per {\n  font-family: var(--mono); padding: 2px 7px; border-radius: 999px;\n  background: rgba(255, 255, 255, .08); color: var(--dim);\n}\n.per { margin-left: auto; }\n\n/* --- middle --- */\n.mid { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 10px; margin: 9px 0 7px; }\n\n.res {\n  display: flex; align-items: center; gap: 9px; min-height: 54px; padding: 6px 12px;\n  border-radius: 16px; background: rgba(0, 0, 0, .45); border: 1px solid rgba(255, 255, 255, .09);\n}\n.res .rv {\n  font: 800 34px/1 var(--mono); min-width: 46px; text-align: center;\n  color: var(--ink); text-shadow: 0 0 18px currentColor;\n}\n.res[data-v=\"big\"] .rv { color: var(--gold); }\n.res[data-v=\"small\"] .rv { color: #9fe8ff; }\n.res .sz { font: 800 13px/1 var(--font); letter-spacing: .12em; color: var(--dim); }\n.res[data-v=\"big\"] .sz { color: var(--gold); }\n.res[data-v=\"small\"] .sz { color: #9fe8ff; }\n.res.roll .rv { animation: dsPop .5s cubic-bezier(.2, 1.6, .3, 1) both; }\n@keyframes dsPop { from { transform: scale(.4) rotate(-8deg); opacity: 0 } to { transform: none; opacity: 1 } }\n\n.orbs { display: flex; gap: 6px; }\n.orb {\n  width: 40px; height: 46px; border-radius: 12px; display: grid; place-items: center;\n  font: 700 20px/1 var(--mono); overflow: hidden;\n  background: radial-gradient(circle at 50% 25%, rgba(255, 255, 255, .16), rgba(0, 0, 0, .5) 70%);\n  border: 1px solid rgba(255, 255, 255, .13);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .18), 0 4px 10px rgba(0, 0, 0, .5);\n}\n.orb.spin i { animation: dsRoll .5s linear infinite; }\n@keyframes dsRoll { from { transform: translateY(-60%) } to { transform: translateY(60%) } }\n\n.cta {\n  border: 0; padding: 0 16px; height: 46px; border-radius: 14px; font: 800 12px/1 var(--font);\n  letter-spacing: .1em; color: #2a0a00;\n  background: linear-gradient(145deg, #fff6cf 4%, var(--gold) 32%, #a4681a 60%, #ffd571 78%);\n  box-shadow: inset 0 2px 2px rgba(255, 255, 255, .8), 0 6px 14px rgba(0, 0, 0, .5);\n  transform: translateY(0); transition: transform .12s;\n}\n.cta:active { transform: translateY(2px); }\n.cta .lock { display: inline-flex; align-items: center; gap: 6px; }\n.cta.shake { animation: dsShake .4s; }\n@keyframes dsShake { 25% { transform: translateX(-5px) } 50% { transform: translateX(5px) } 75% { transform: translateX(-3px) } }\n\n/* --- foot --- */\n.foot { display: flex; align-items: center; gap: 9px; font: 600 10px/1 var(--mono); color: var(--dim); }\n.bar { flex: 1; height: 4px; border-radius: 999px; background: rgba(255, 255, 255, .12); overflow: hidden; }\n.bar i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, var(--accent), var(--gold)); transition: width .3s linear; }\n.tm { font: 700 13px/1 var(--mono); color: var(--ink); }\n.tm.low { color: var(--accent); animation: dsBlink 1s steps(2) infinite; }\n@keyframes dsBlink { 50% { opacity: .35 } }\n\n/* --- locked state --- */\n.cap.locked .res, .cap.locked .orbs { filter: blur(2px) saturate(.4); opacity: .55; }\n.cap.locked::after {\n  content: \"\"; position: absolute; inset: 0; z-index: 4; pointer-events: none;\n  background: repeating-linear-gradient(115deg, rgba(255, 255, 255, .045) 0 2px, transparent 2px 7px);\n}\n.lock-note { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; font: 800 11px/1 var(--font); letter-spacing: .14em; color: var(--gold); text-shadow: 0 2px 6px #000; }\n\n@media (prefers-reduced-motion: reduce) {\n  * { animation: none !important; transition: none !important; }\n}\n</style>\n<style>\n/* AURORA — ink navy glass, mint signal, gold BIG (GBGM live theme) */\n:root{\n  --accent:#31e6a1; --gold:#ffc857;\n  --bg1:rgba(8,17,22,.94); --bg2:rgba(3,7,12,.96);\n  --radius:24px; --glow:0 0 36px rgba(49,230,161,.38);\n  --font:\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;\n  --mono:ui-monospace,\"SFMono-Regular\",Menlo,Consolas,monospace;\n}\n@property --a{syntax:\"<angle>\";inherits:false;initial-value:0deg}\n.cap::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;padding:2px;z-index:9;pointer-events:none;\n  background:conic-gradient(from var(--a),rgba(49,230,161,.28) 0 55%,var(--accent) 70%,#fff 78%,var(--gold) 84%,rgba(49,230,161,.28) 95%);\n  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);\n  -webkit-mask-composite:xor;mask-composite:exclude;animation:rot 5s linear infinite\n}\n@keyframes rot{to{--a:360deg}}\n.orb{border-radius:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 0 14px rgba(49,230,161,.3),0 4px 10px #000}\n.res .rv{text-shadow:0 0 22px var(--accent)}\n.head .brand{letter-spacing:.14em}\n</style>\n</head>\n<body>\n<script data-shape=\"reel\" data-brand=\"GBGM\">/* panel engine — DOM + contract implementation (CONTRACT.md)\n   Har pack isi ko load karta hai; pack sirf CSS variables aur thoda sa style deta hai. */\n(function () {\n  'use strict';\n  var root = document.documentElement;\n  var shape = (document.currentScript && document.currentScript.dataset && document.currentScript.dataset.shape) || 'reel';\n  var brand = (document.currentScript && document.currentScript.dataset && document.currentScript.dataset.brand) || 'HACK';\n\n  document.body.innerHTML =\n    '<div class=\"dock\"><div class=\"cap\" id=\"cap\" data-shape=\"' + shape + '\">' +\n      '<div class=\"head\"><span class=\"brand\">' + brand + '</span>' +\n        '<span class=\"mode\" id=\"mode\">--</span><span class=\"per\" id=\"per\">—</span></div>' +\n      '<div class=\"mid\">' +\n        '<div class=\"res\" id=\"res\" data-v=\"\"><span class=\"rv\">–</span><b class=\"sz\">WAIT</b></div>' +\n        '<div class=\"orbs\">' +\n          '<i class=\"orb o0\"><b>0</b></i><i class=\"orb o1\"><b>0</b></i><i class=\"orb o2\"><b>0</b></i>' +\n        '</div>' +\n        '<button class=\"cta\" id=\"dep\" type=\"button\"><span class=\"lock\">&#128274; UNLOCK</span></button>' +\n      '</div>' +\n      '<div class=\"foot\"><span class=\"st\" id=\"st\">&gt; syncing</span><span class=\"bar\"><i id=\"pb\"></i></span>' +\n        '<span class=\"tm\" id=\"tm\">--:--</span></div>' +\n      '<div class=\"lock-note\" id=\"ln\" hidden>DEPOSIT TO ACTIVATE</div>' +\n    '</div></div>';\n\n  var $ = function (s) { return document.querySelector(s); };\n  var cap = $('#cap'), elMode = $('#mode'), elPer = $('#per'), elRes = $('#res'),\n      elRv = elRes.querySelector('.rv'), elSz = elRes.querySelector('.sz'),\n      elCta = $('#dep'), elBar = $('#pb'), elTm = $('#tm'), elSt = $('#st'), elLn = $('#ln');\n  var orbs = [0, 1, 2].map(function (i) { return { el: $('.o' + i), b: $('.o' + i + ' b') }; });\n  var SEC = { 0: 30, 1: 60, 2: 180, 3: 300 };\n  var secTotal = 30, locked = false;\n\n  function post(o) { try { parent.postMessage(o, '*'); } catch (e) {} }\n  function height() {\n    var h = Math.ceil(cap.getBoundingClientRect().height + 16);\n    post({ type: 'ds:height', px: h });\n  }\n  addEventListener('load', height);\n  addEventListener('resize', height);\n  setTimeout(height, 60);\n  setTimeout(height, 400);\n\n  window.setMode = function (t) {\n    elMode.textContent = t || '--';\n    var m = String(t || '').trim();\n    secTotal = m === '30s' ? 30 : m === '1min' ? 60 : m === '3min' ? 180 : m === '5min' ? 300 : secTotal;\n  };\n  window.setPeriod = function (t) { elPer.textContent = t || '—'; };\n  window.setCountdown = function (s) {\n    var m = Math.floor(s / 60), ss = s % 60;\n    elTm.textContent = (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;\n    elTm.classList.toggle('low', s <= 5);\n    var pct = secTotal ? Math.max(0, Math.min(100, Math.round((1 - s / secTotal) * 100))) : 0;\n    elBar.style.width = pct + '%';\n  };\n  window.setLocked = function (v) {\n    locked = !!v;\n    cap.classList.toggle('locked', locked);\n    elLn.hidden = !locked;\n    elCta.hidden = !locked;\n    elSt.textContent = locked ? '> locked · deposit to unlock' : '> live';\n    height();\n  };\n\n  /* digit roll, phir lock */\n  function roll(orb, final, delay) {\n    var el = orb.el, b = orb.b, iv, n = 0;\n    el.classList.add('spin');\n    iv = setInterval(function () { b.textContent = String(Math.floor(Math.random() * 10)); }, 55);\n    setTimeout(function () {\n      clearInterval(iv);\n      el.classList.remove('spin');\n      b.textContent = String(final == null ? 0 : final);\n    }, delay);\n  }\n\n  window.runDraw = function (o) {\n    o = o || {};\n    var nums = o.nums || [0, 0, 0];\n    var size = (o.size || (nums[1] >= 5 ? 'BIG' : 'SMALL')).toUpperCase();\n    if (o.period) elPer.textContent = o.period;\n    orbs.forEach(function (orb, i) { roll(orb, nums[i], 520 + i * 160); });\n    elRes.classList.remove('roll');\n    void elRes.offsetWidth;\n    return new Promise(function (done) {\n      setTimeout(function () {\n        elRv.textContent = String(nums[1]);\n        elSz.textContent = size;\n        elRes.setAttribute('data-v', size === 'BIG' ? 'big' : 'small');\n        elRes.classList.add('roll');\n        elSt.textContent = '> ' + size + ' · period ' + (o.period || '');\n        setTimeout(done, 520);\n      }, 1000);\n    });\n  };\n\n  elCta.addEventListener('click', function () {\n    elCta.classList.add('shake');\n    setTimeout(function () { elCta.classList.remove('shake'); }, 420);\n    try { if (typeof window.onDeposit === 'function') window.onDeposit(); else post({ type: 'ds:deposit' }); }\n    catch (e) { post({ type: 'ds:deposit' }); }\n  });\n\n  window.__dsShape = shape;\n  root.setAttribute('data-ds-shape', shape);\n})();\n</script>\n</body>\n</html>\n";
  var POPUP_HTML = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>popup · aurora</title>\n<style>/* popup (lock screen) CSS engine */\n:root {\n  --accent: #ff1f3d;\n  --gold: #ffc23d;\n  --bg1: #58101d;\n  --bg2: #160307;\n  --ink: #fff;\n  --dim: rgba(255, 255, 255, .7);\n  --font: system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n  --mono: ui-monospace, Menlo, Consolas, monospace;\n  --radius: 20px;\n  color-scheme: dark;\n}\n* { box-sizing: border-box; }\nhtml, body { height: 100%; margin: 0; }\nbody {\n  display: grid; place-items: center; padding: 20px; font-family: var(--font);\n  background: radial-gradient(ellipse at 50% 0%, rgba(0, 0, 0, .55), rgba(0, 0, 0, .86));\n  backdrop-filter: blur(6px);\n}\n.ss {\n  opacity: 0; transform: translateY(12px) scale(.96); transition: .35s cubic-bezier(.15, .8, .2, 1);\n  width: min(300px, calc(100vw - 32px)); padding: 10px 14px 14px; text-align: center; color: var(--ink);\n  border: 1px solid var(--gold); border-radius: var(--radius);\n  background: radial-gradient(ellipse at 55% 14%, var(--bg1), transparent 55%), linear-gradient(155deg, var(--bg1) 8%, var(--bg2) 94%);\n  box-shadow: 0 18px 34px rgba(0, 0, 0, .6), inset 0 1px rgba(255, 255, 255, .3);\n}\n.ss.on { opacity: 1; transform: none; }\n.ss h1 { margin: 0; font: 900 40px/1 var(--font); letter-spacing: .04em; color: var(--gold); filter: drop-shadow(0 2px 6px rgba(0, 0, 0, .6)); }\n.ss .ico { font-size: 30px; line-height: 1; margin: 2px 0 6px; }\n.ss p { margin: 6px 12px 12px; font-size: 12.5px; line-height: 1.5; color: var(--dim); }\n.ss button {\n  width: 100%; height: 42px; border: 0; border-radius: 13px; font: 800 12.5px/1 var(--font); letter-spacing: .1em;\n  color: #2a0a00; background: linear-gradient(145deg, #fff6cf, var(--gold) 45%, #a4681a 75%, #ffd571);\n  box-shadow: inset 0 2px 2px rgba(255, 255, 255, .8), 0 6px 14px rgba(0, 0, 0, .45);\n}\n.ss small { display: block; margin-top: 9px; font: 600 9.5px/1 var(--mono); letter-spacing: .16em; color: rgba(255, 255, 255, .45); }\n@media (prefers-reduced-motion: reduce) { .ss { transition: none } }\n</style>\n<style>\n:root{ --accent:#31e6a1; --gold:#ffc857; --bg1:#0b2a22; --bg2:#04080d;\n  --font:\"Inter\",system-ui,sans-serif; --mono:ui-monospace,Menlo,Consolas,monospace; --radius:20px }\n.ss h1{ font-size:42px; letter-spacing:.05em; -webkit-text-stroke:.4px #eafff7; text-shadow:0 0 24px rgba(49,230,161,.55) }\n.ss button{ box-shadow:inset 0 2px 2px rgba(255,255,255,.8),0 0 22px rgba(49,230,161,.42),0 6px 14px rgba(0,0,0,.5) }\n</style>\n</head>\n<body>\n<script>/* popup engine — window.show({title,text,cta}) / window.hide() / window.onCta */\n(function () {\n  'use strict';\n  var defaults = { title: 'LOCKED', text: 'Hack mode activate karne ke liye deposit karein.', cta: 'DEPOSIT NOW' };\n  document.body.innerHTML =\n    '<div class=\"ss\" id=\"ss\" role=\"dialog\" aria-modal=\"true\">' +\n      '<div class=\"ico\">&#128274;</div>' +\n      '<h1 id=\"t\">LOCKED</h1>' +\n      '<p id=\"x\"></p>' +\n      '<button id=\"b\" type=\"button\">DEPOSIT NOW</button>' +\n      '<small id=\"f\">SECURE · 18+</small>' +\n    '</div>';\n  var ss = document.getElementById('ss'), t = document.getElementById('t'),\n      x = document.getElementById('x'), b = document.getElementById('b'), f = document.getElementById('f');\n\n  window.show = function (o) {\n    o = Object.assign({}, defaults, o || {});\n    t.textContent = o.title; x.textContent = o.text; b.textContent = o.cta;\n    if (o.foot) f.textContent = o.foot;\n    document.body.style.display = 'grid';\n    requestAnimationFrame(function () { ss.classList.add('on'); });\n  };\n  window.hide = function () { ss.classList.remove('on'); document.body.style.display = 'none'; };\n  b.addEventListener('click', function () {\n    try { if (typeof window.onCta === 'function') window.onCta(); } catch (e) {}\n  });\n  window.hide();\n})();\n</script>\n</body>\n</html>\n";

  var LS = {
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { return null; } return null; },
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { return null; } }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------------- tracking ---------------- */
  var did = LS.get('gbgm_did');
  if (!did) { did = 'D' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); LS.set('gbgm_did', did); }
  function track(evt, meta) {
    try {
      var payload = JSON.stringify({ e: evt, d: did, m: meta || {} });
      if (navigator.sendBeacon) {
        navigator.sendBeacon((CFG.trackEndpoint || '/api/track.php'), payload);
      } else {
        var x = new XMLHttpRequest();
        x.open('POST', (CFG.trackEndpoint || '/api/track.php'), true);
        x.setRequestHeader('Content-Type', 'application/json');
        x.send(payload);
      }
    } catch (e) {}
  }

  /* ---------------- awaaz: APK bridge -> aapki mp3 -> browser TTS ---------------- */
  var armed = false;
  ['click', 'touchstart', 'keydown'].forEach(function (ev) {
    addEventListener(ev, function () { armed = true; }, { once: true, passive: true });
  });
  function audioUrl(k) {
    var m = CFG.audio && CFG.audio.map && CFG.audio.map[k];
    if (!m) return '';
    return /^(https?:)?\/\//.test(m) ? m : (CFG.audio.base || '') + m;
  }
  function speak(key, hi, roman) {
    if (!hi) return;
    var url = audioUrl(key);
    if (url && armed) {
      try {
        var a = new Audio(url);
        a.addEventListener('error', function () { tts(hi, roman); });
        a.play().catch(function () { tts(hi, roman); });
        return;
      } catch (e) {}
    }
    tts(hi, roman);
  }
  function tts(hi, roman) {
    try { if (window.PakApp && window.PakApp.speak2) { window.PakApp.speak2(hi, roman || hi); return; } } catch (e) {}
    try { if (window.PakApp && window.PakApp.speak) { window.PakApp.speak(hi); return; } } catch (e) {}
    try {
      if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(hi);
      u.lang = 'hi-IN'; u.rate = 0.84; u.pitch = 1; u.volume = 1;
      try {
        var hv = (window.speechSynthesis.getVoices() || []).filter(function (v) { return /^hi/i.test(v.lang || ''); })[0];
        if (hv) u.voice = hv;
      } catch (e) {}
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  var said = {};
  function once(key, hi, roman) {
    if (said[key]) return;
    if (LS.get('ds_said_' + key)) { said[key] = 1; return; }
    said[key] = 1; LS.set('ds_said_' + key, '1');
    speak(key, hi, roman);
  }

  /* ---------------- panel (iframe srcdoc = apna design pack) ---------------- */
  var host = null, frame = null, win = null, ready = false, drawing = false, lastKey = '', locked = null, styleEl = null;
  function push(h) {
    document.documentElement.style.setProperty('--gbgm-panel-h', h + 'px');
    if (CFG.push) {
      if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'gbgm-push'; document.head.appendChild(styleEl); }
      styleEl.textContent = CFG.push + '{top:' + h + 'px!important}';
    }
  }
  function goDeposit() { track('deposit_view'); location.href = CFG.depositUrl; }
  function mountPanel() {
    if (host) return;
    host = document.createElement('div');
    host.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483000;';
    var sh = host.attachShadow({ mode: 'closed' });
    frame = document.createElement('iframe');
    frame.setAttribute('scrolling', 'no');
    frame.style.cssText = 'display:block;width:100%;height:' + CFG.panelHeight + 'px;border:0;background:transparent;color-scheme:dark;';
    frame.onload = function () {
      try { win = frame.contentWindow; ready = !!(win && win.runDraw); } catch (e) { ready = false; }
      if (ready) win.onDeposit = goDeposit;
      setLocked(locked !== false);
    };
    frame.srcdoc = PANEL_HTML;
    sh.appendChild(frame);
    document.body.appendChild(host);
    push(CFG.panelHeight);
  }
  function setLocked(v) {
    v = !!v;
    if (locked === v) return;
    locked = v;
    if (ready && win && win.setLocked) { try { win.setLocked(v); } catch (e) {} }
    if (v) { once('low', CFG.copy.low, CFG.copy.lowRoman); }
    else { track('panel_unlock', { deposit: LS.get('shaan_dep_total') }); }
  }

  /* ---------------- game scraping ---------------- */
  function results() {
    var rows = document.querySelectorAll(CFG.resultRows), out = [], i, j, sp, n;
    for (i = 0; i < rows.length && out.length < 10; i++) {
      sp = rows[i].querySelectorAll('span');
      if (!sp.length) continue;
      n = null;
      for (j = 0; j < sp.length; j++) { var d = String(sp[j].textContent).match(/\b\d\b/); if (d) { n = +d[0]; break; } }
      if (n == null) continue;
      out.push({ period: (sp[0] && sp[0].textContent.trim()) || '', n: n });
    }
    return out;
  }
  function timerLeft() {
    var h = $(CFG.gameHost) || document.body, els = h.querySelectorAll('*'), i, t, m;
    for (i = 0; i < els.length; i++) {
      if (els[i].children.length) continue;
      t = (els[i].textContent || '').trim();
      m = t.match(/^(\d{1,2}):([0-5]\d)$/);
      if (m) return (+m[1]) * 60 + (+m[2]);
    }
    return null;
  }
  function feed() {
    if (!ready || !win) return;
    var r = results(), latest = r[0];
    if (latest && !drawing) {
      var key = latest.period + '|' + latest.n;
      if (key !== lastKey) {
        lastKey = key; drawing = true;
        try {
          var p = win.runDraw({
            size: latest.n >= 5 ? 'BIG' : 'SMALL',
            nums: [r[1] ? r[1].n : latest.n, latest.n, r[2] ? r[2].n : latest.n],
            period: latest.period
          });
          if (p && p.then) p.then(function () { drawing = false; }, function () { drawing = false; });
          else drawing = false;
        } catch (e) { drawing = false; }
      }
    }
    if (!drawing) {
      try { if (win.setCountdown) win.setCountdown(timerLeft() || 0); } catch (e) {}
      try { if (win.setPeriod && latest) win.setPeriod(latest.period); } catch (e) {}
    }
  }

  /* ---------------- deposit gate ---------------- */
  function tok() { try { return (JSON.parse(LS.get('shaan_auth') || '{}') || {}).tok || ''; } catch (e) { return ''; } }
  function poll() {
    var t = tok();
    if (!t) return;
    fetch(CFG.depositEndpoint, { headers: { 'X-GBGM-Token': t }, credentials: 'include' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || j.deposit == null) return;
        var prev = parseFloat(LS.get('shaan_dep_total') || '0') || 0;
        var curr = parseFloat(j.deposit) || 0;
        LS.set('shaan_dep_total', String(j.deposit));
        if (curr > prev && curr > 0) track('deposit_done', { amount: curr, balance: j.balance });
        setLocked(curr < CFG.threshold);
      })
      .catch(function () {
        var v = LS.get('shaan_dep_total');
        if (v != null) setLocked((parseFloat(v) || 0) < CFG.threshold);
      });
  }

  /* ---------------- login / register ---------------- */
  function isLogin() { return /login\.html|^\/(login|register)(\?|$)/.test(location.pathname + location.search); }
  function fillInvite() {
    if (!CFG.invite) return;
    var i = $(CFG.inviteInput);
    if (i && !i.value) { i.value = CFG.invite; try { i.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} }
  }
  /* register link se invite/ref pakad kar ID-series tracking ke liye save karo */
  function captureRef() {
    try {
      var m = location.search.match(/[?&](?:invite|ref)=([^&#]+)/);
      LS.set('ds_ref', m ? decodeURIComponent(m[1]) : (CFG.invite || ''));
    } catch (e) {
      LS.set('ds_ref', CFG.invite || '');
    }
  }
  function openReg() {
    var tabs = $(CFG.tabs);
    if (!tabs) return;
    if (/\breg\b/.test(tabs.className)) return;
    var kids = tabs.querySelectorAll('*'), i;
    for (i = 0; i < kids.length; i++) {
      if (/reg|register|sign.?up/i.test((kids[i].textContent || '') + ' ' + kids[i].className)) {
        try { kids[i].click(); return; } catch (e) {}
      }
    }
    try { tabs.classList.add('reg'); } catch (e) {}
  }

  /* ---------------- boot ---------------- */
  function boot() {
    ['start', 'home', 'low', 'old'].forEach(function (k) { if (LS.get('ds_said_' + k)) said[k] = 1; });
    if (!LS.get('ds_install_ts')) {
      LS.set('ds_install_ts', String(Date.now()));
      track('install', { ref: CFG.invite, ua: navigator.userAgent });
    }
    track('boot', { page: location.pathname });
    captureRef();

    var wasAuthed = !!tok();
    LS.set('ds_old_account', wasAuthed && !LS.get('ds_new') ? '1' : '0');

    if (isLogin()) {
      openReg();
      setTimeout(fillInvite, 300);
      setTimeout(fillInvite, 1200);
      function guardSubmit(e) {
        if (!CFG.forceRegister) return;
        var isLoginForm = (e.currentTarget && e.currentTarget.id === 'login');
        var oldAccount = LS.get('ds_old_account') === '1';
        /* login form hamesha block (naya register karo);
           register form sirf tab block jab device par purana account ho */
        if (!isLoginForm && !oldAccount) return;
        e.preventDefault();
        try { e.stopImmediatePropagation(); } catch (err) {}
        once('old', CFG.copy.old, CFG.copy.oldRoman);
        openReg(); fillInvite();
      }
      ['login', 'reg'].forEach(function (id) {
        var f = document.getElementById(id);
        if (f) f.addEventListener('submit', guardSubmit, true);
      });
      once('start', CFG.copy.start, CFG.copy.startRoman);
      /* naya account ban te hi -> home awaaz */
      var w = setInterval(function () {
        if (!tok()) return;
        clearInterval(w);
        LS.set('ds_new', '1'); LS.set('ds_old_account', '0');
        track('register', { ref: CFG.invite });
        once('home', CFG.copy.home, CFG.copy.homeRoman);
      }, 1500);
      return;
    }

    if (!tok()) return;                                     /* guest */
    if (LS.get('ds_old_account') === '1' && !LS.get('ds_new')) {
      once('old', CFG.copy.old, CFG.copy.oldRoman);
    } else {
      once('home', CFG.copy.home, CFG.copy.homeRoman);
    }

    mountPanel();
    poll();
    setInterval(poll, CFG.pollMs || 12000);
    setInterval(feed, 1000);

    if (/wingo|g=wingo/i.test(location.href + location.hash)) {
      track('game_play', { game: 'wingo' });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
