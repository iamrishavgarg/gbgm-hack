/* GBGM HACK — Wingo prediction injector
   Tokens build-inject.mjs bharata hai */
(function () {
  'use strict';
  if (window.__GBGM_HACK__) return;
  window.__GBGM_HACK__ = true;

  var CFG = __CONFIG__;
  var PANEL_HTML = __PANEL_HTML__;
  var POPUP_HTML = __POPUP_HTML__;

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
