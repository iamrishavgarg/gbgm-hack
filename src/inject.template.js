/* GBGM HACK — single-file injector (WebView APK + website, dono jagah chalta hai)
   Tokens build-inject.mjs bharata hai (token names comment me mat likho) */
(function () {
  'use strict';
  if (window.__GBGM_HACK__) return;
  window.__GBGM_HACK__ = true;

  var CFG = __CONFIG__;
  var PANEL_HTML = __PANEL_HTML__;
  var POPUP_HTML = __POPUP_HTML__;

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
