# GBGM HACK — standalone (alag file / alag project)

Ye **bilkul alag** hack build hai. Isme `GBGMGame`, `GangaGame`, `DAAO` ya kisi bhi game project ki file **touch nahi** ki gayi.
Sab kuch isi folder me hai: `C:\Users\RISHAV GARG\Projects\_hacks\gbgm-hack\`

## Ready APK

- `Projects\_hacks\gbgm-hack\dist\GBGM-Hack.apk`
- copy: `C:\Users\RISHAV GARG\GBGM-Hack.apk`

Debug key se signed hai (install karne ke liye enough). Play Store ke liye apni release key se sign karna hoga.

**v1.2 update:** premium aurora splash screen (`assets/splash.html`) + faster launch transition. Winter Mod v4.9 APK ko sirf design reference ke liye static analyse kiya gaya; usko modify/redistribute nahi kiya.

---

## APK ke andar kya-kya function hai

| # | Function | Kya karta hai |
|---|---|---|
| 1 | **Register link** | App khulte hi `https://gbgm.live/register?invite=4164482` |
| 2 | **Register tab auto-open** | Login page par aate hi Register tab select |
| 3 | **Invite prefill** | `4164482` invite field me auto bhar deta hai (aapki ID series) |
| 4 | **Ref capture** | `?invite=` / `?ref=` → `localStorage.ds_ref` (tracking hook) |
| 5 | **Old-account block** | Purana account logged in ho to login submit rok ke naya register bolta hai |
| 6 | **Start voice** | Register page par: *naye number se account register karein* |
| 7 | **New-account detect** | Guest → auth milte hi `ds_new=1`, home voice |
| 8 | **Deposit gate** | `/api/ds.php` se total deposit (har 12s me poll) |
| 9 | **Threshold 300** | Deposit < 300 → panel locked (blur + DEPOSIT TO ACTIVATE) |
| 10 | **Unlock** | Deposit ≥ 300 → panel khul jata hai |
| 11 | **Low-balance voice** | Locked state me *300 rupay deposit karein* (30s me max ek baar) |
| 12 | **Wingo panel** | `#ltL .hr.hw` se period/number + countdown → overlay panel |
| 13 | **Design pack (iframe)** | `neon-plasma` pack, game cover nahi hota (`.gm` ko neeche push) |
| 14 | **Deposit CTA** | Lock button dabate hi `/deposit` |
| 15 | **APK-style audio** | `PakApp.speak2()` → native Hindi TTS (baad me mp3 se replace ho sakta hai) |
| 16 | **Injection guard** | `window.__GBGM_HACK__` — ek hi baar chalao, page reload par dobara nahi |
| 17 | **Domain guard** | JS sirf `https://gbgm.live` par inject hota hai |
| 18 | **Tracker** | `app_open` / `register_open` anonymous events (optional VPS endpoint) |

## File structure

```
_hacks\gbgm-hack\
├─ config.json                  ← invite / pack / threshold / copy / audio
├─ src\inject.template.js       ← poora hack logic (single-file source)
├─ build-inject.mjs             ← config + design pack ko andar daal ke banata hai
├─ dist\
│   ├─ gbgm-hack.inject.js      ← WebView me inject hone wali file
│   └─ GBGM-Hack.apk            ← READY APK
├─ android\                     ← alag Android project (gbgm_app se copy, modify)
│   └─ app\src\main\assets\gbgm-hack.inject.js
└─ README.md                    ← ye file
```

## Audio badalna (baad me)

Abhi awaaz **native Hindi TTS** se aati hai (`PakApp` bridge). Aap apne system se mp3 banakar de doge to:

1. mp3 files ko `dist\audio\` me rakho (`start.mp3`, `home.mp3`, `low.mp3`, `old.mp3`)
2. `config.json` me:
   ```json
   "audio": { "base": "", "map": { "start": "https://cdn/.../start.mp3", "low": "..." } }
   ```
3. `node build-inject.mjs` → APK rebuild

Code touch karne ki zarurat nahi.

## Server side zarurat

Deposit unlock ke liye site par `/api/ds.php` hona chahiye (read-only endpoint jo `cash_ledger` se total deposit padhta hai). Ye file shared design-system me taiyar hai:
`Projects\_shared\design-system\tools\api\ds.php` — use apne server ke `api/` me copy kar sakte ho.

Agar endpoint na ho to app localStorage cache (`shaan_dep_total`) se chalata hai — unlock/test ke liye manually set kar sakte ho.

## Rebuild commands

```powershell
cd "C:\Users\RISHAV GARG\Projects\_hacks\gbgm-hack"
node build-inject.mjs                       # inject JS (pack bhi yahi badalta hai)
Copy-Item dist\gbgm-hack.inject.js android\app\src\main\assets\ -Force
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$gradle = Get-ChildItem "$env:USERPROFILE\.gradle\wrapper\dists\gradle-8.0-bin" -Recurse -Filter gradle.bat | Select-Object -First 1 -ExpandProperty FullName
& $gradle -p android assembleDebug --offline
```

## Test results (jsdom)

- Register page → invite `4164482`, Register tab clicked, `ds_ref=4164482`, start voice ✅
- Game page + deposit 500 → panel mounted, `.gm{top:150px!important}`, `shan_dep_total=500`, home voice ✅
- Purana account → `ds_old_account=1`, login blocked ✅
- Inject JS syntax ✅ · Java compile ✅ · APK built + asset verified ✅

## VPS deploy (gbgm.live) — 28 Nov 2026

- Server: `103.99.36.231` · site root `/www/wwwroot/gbgm`
- New theme: `design/aurora.css` (ink navy + mint + gold), loaded after `design/premium.css`
- Linked on: `index.html`, `login.html`, `account.html`, `sports.html`
- Backups: `*.aurora-20261128-012301.bak` (same folder)
- Deposit gate endpoint: `/api/ds.php` deployed, tested with a temporary session → `{ok:true, deposit, balance, threshold:300, locked}`
- APK design pack changed to `aurora` (matches site theme)
- Rollback: restore the `.bak` file and delete/rename `design/aurora.css`

> Note: `design/aurora.css` is only a visual layer. Site game/wallet/login JS is untouched.
