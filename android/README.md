# Android source — GBGM Hack (standalone)

Ye source `C:\Users\RISHAV GARG\gbgm_app` se copy karke alag banaya gaya hai.
GBGMGame / dusre game projects se koi link nahi.

- Launch URL: `https://gbgm.live/register?invite=4164482`
- `onPageFinished` par `assets/gbgm-hack.inject.js` WebView me `evaluateJavascript` se inject
- `PakApp` JS bridge → native Hindi `TextToSpeech`
- Build: `$env:JAVA_HOME="C:\Program Files\Java\jdk-17"; gradle assembleDebug --offline`

APK output: `app\build\outputs\apk\debug\app-debug.apk`
Ready copy: ..\dist\GBGM-Hack.apk
