# GBGM HACK — Winter Edition (v2.2)

Bilkul alag standalone hack project. `GBGMGame`, `GangaGame`, `DAAO` ya kisi bhi game project ki file touch nahi ki gayi.

## Ready APK

- **Local:** `dist\GBGM-Hack-Winter.apk` (10.63 MB, debug signed)
- **Download:** https://github.com/iamrishavgarg/gbgm-hack/releases/download/v2.2/GBGM-Hack-Winter-v2.2.apk
- **SHA256:** `A490473C4685AA9255B7AD98564D45C982FD1B8105151F4C7C57B1B04D6968A2`

## Landing page

https://iamrishavgarg.github.io/gbgm-hack/landing/

---

## Winter Edition kya hai (v2.2)

v2.1 ek simple HTML overlay tha. v2.2 **reference "winter/cyber" native hack app** ko base karke banaya gaya hai — usi ka professional design, animation aur functionality:

| Feature | Detail |
|---|---|
| Tactical splash | Radar, diagnostics, CPU/GPU/RAM bars, encrypted uplink boot sequence |
| Floating cyber icon | Game ke upar draggable icon; click karte hi panel khulta hai |
| Cyber prediction panel | Radar grid, decrypting animation, lottery ball 0-9, Big/Small, ping/seq HUD |
| Auth gate | Login na ho to "AUTHENTICATION REQUIRED" panel + LOGIN button |
| Deposit gate | Balance < ₹300 par "DEPOSIT MORE THAN REQUIRED BALANCE" panel |
| Live win popup | Indian names ke saath fake live-win notifications (FOMO) |
| Hindi audio | Splash, login, register, deposit aur balance-badhne par alag Hindi MP3 |
| GBGM scraping | Real game DOM se period, timer, balance, mode aur history padhta hai |
| Remote config | App khulte hi GitHub JSON se URLs/audio/threshold leta hai |

### Hindi audio tracks

`assets/audio/` me hain aur GitHub raw se download hote hain:

| File | Kab bajti hai |
|---|---|
| `splash.mp3` | App launch |
| `login.mp3` | Login page par pahunchte hi (ek baar) |
| `register.mp3` | Register page par (invite code bola jata hai) |
| `deposit.mp3` | Deposit page par |
| `balance-up.mp3` | Balance badhne par ("बैलेंस बढ़ गया…") |
| `home.mp3` | Home page par |

Audio generate karne ke liye: `node tools/make-audio.mjs`

### Remote config

`config/gbgm-winter.json` — live URL:

```
https://raw.githubusercontent.com/iamrishavgarg/gbgm-hack/main/config/gbgm-winter.json
```

Isme gbgm.live ke URLs, invite `4164482`, ₹300 threshold, matching URLs aur audio links hain. Badalna ho to sirf yahi file edit karo — APK dobara build karne ki zarurat nahi (app har launch par fresh config leta hai, cached copy fallback hai).

### GBGM DOM hooks (patched JS)

- Period: `#ltP`
- Timer: `#ltT` ke `.num` spans
- Balance: `.balv` / `.balance-val`
- Mode: `#ltM .on`
- History: `#ltL .hr.hw` → `.bn2` number

---

## File structure

```
_hacks\gbgm-hack\
├── config\
│   └── gbgm-winter.json        remote config (URLs, audio, threshold)
├── assets\audio\               Hindi MP3 tracks
├── dist\
│   ├── GBGM-Hack-Winter.apk    ready signed APK
│   └── gbgm-hack.inject.js     purana v2.1 WebView inject (reference)
├── landing\index.html          GitHub Pages download page
├── tools\
│   ├── apktool.jar             (git-ignored)
│   ├── ref-decompiled\         (git-ignored) patched reference source
│   ├── make-audio.mjs          Hindi TTS generator
│   ├── patch-reference.mjs     reference APK → GBGM Winter patcher
│   ├── verify-apk.mjs          built APK verification
│   └── release-v22.ps1         GitHub release uploader
├── android\                    purana v2.1 WebView Android project
└── README.md
```

## Build / rebuild

```powershell
# 1. fresh reference decompile (apk_analysis/app.zip)
java -jar tools\apktool.jar d "C:\Users\RISHAV GARG\apk_analysis\app.zip" -o tools\ref-decompiled -f

# 2. GBGM patches (config URL, JS selectors, audio, branding, package rename)
node tools\patch-reference.mjs

# 3. bulk assets (size ~10 MB)
Copy-Item android\app\src\main\assets tools\ref-decompiled\assets -Recurse -Force

# 4. build + zipalign + sign
java -jar tools\apktool.jar b tools\ref-decompiled -o dist\GBGM-Winter-unsigned.apk
& "$env:LOCALAPPDATA\Android\Sdk\build-tools\35.0.0\zipalign.exe" -f 4 dist\GBGM-Winter-unsigned.apk dist\aligned.apk
& "$env:LOCALAPPDATA\Android\Sdk\build-tools\35.0.0\apksigner.bat" sign --ks "$env:USERPROFILE\.android\debug.keystore" --ks-pass pass:android --key-pass pass:android dist\aligned.apk
Copy-Item dist\aligned.apk dist\GBGM-Hack-Winter.apk -Force

# 5. verify
node tools\verify-apk.mjs
```

## GitHub

- Repo: https://github.com/iamrishavgarg/gbgm-hack
- Release v2.2: https://github.com/iamrishavgarg/gbgm-hack/releases/tag/v2.2
- Pages: https://iamrishavgarg.github.io/gbgm-hack/

Tracking API (`tracking/api/track.php`) aur PHP dashboard GitHub Pages par chal nahi sakte — unhe kisi PHP host par rakhna hoga. gbgm.live VPS par hack files nahi rakhi gayi (clean game server).
