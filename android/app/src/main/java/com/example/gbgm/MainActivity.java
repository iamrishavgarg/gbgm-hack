package com.example.gbgm;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.media.MediaPlayer;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * GBGM HACK — standalone native shell.
 *
 * Ye project alag hai (Projects\_hacks\gbgm-hack\android). GBGMGame / dusre
 * game projects ko touch nahi karta.
 *
 * Karta hai:
 *  - gbgm.live register link (invite 4164482) WebView me kholta hai.
 *  - Har page finish par assets/gbgm-hack.inject.js WebView me inject karta hai.
 *  - Inject JS andar: register gate, invite prefill, old-account block,
 *    300 deposit gate, wingo panel, design pack (iframe), tracking.
 *  - PakApp.speak2 JS bridge -> native Hindi TTS (APK wali awaaz).
 *
 * Websites ke account/result/deposit server hi handle karta hai; ye app
 * sirf apna UI/voice layer upar rakhta hai.
 */
public class MainActivity extends Activity {

    // ===== aapka register link (standalone hack build) =====
    private static final String GAME_URL = "https://gbgm.live/register?invite=4164482";
    private static final String HISTORY_URL = "https://gbgm.live/register?invite=4164482";
    private static final String INJECT_ASSET = "gbgm-hack.inject.js";
    // ======================================================

    private static final int TAB_GAME = 0;
    private static final int TAB_HISTORY = 1;
    private static final int TAB_SETTINGS = 2;

    private static final int BG = 0xFF0B0E14;
    private static final int PANEL = 0xFF151C26;
    private static final int ACCENT = 0xFF4DD0E1;
    private static final int TEXT = 0xFFE6EDF3;

    private WebView web;
    private FrameLayout content;
    private View settingsPanel;
    private SharedPreferences prefs;
    private MediaPlayer sfx;
    private Tracker tracker;
    private int currentTab = TAB_GAME;

    private String injectJs = "";
    private TextToSpeech tts;
    private final List<String> pendingSpeech = new ArrayList<String>();
    private boolean splashDone = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        prefs = getSharedPreferences("gbgm_settings", MODE_PRIVATE);
        tracker = new Tracker(this);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);

        content = new FrameLayout(this);
        content.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        web = new WebView(this);
        web.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        injectJs = readAsset(INJECT_ASSET);
        web.addJavascriptInterface(new PakBridge(), "PakApp");
        web.addJavascriptInterface(new SplashBridge(), "GBGMSplash");
        initTts();
        configureWebView();
        content.addView(web);
        tracker.event("app_open");

        settingsPanel = buildSettingsPanel();
        settingsPanel.setVisibility(View.GONE);
        content.addView(settingsPanel);

        root.addView(content);
        root.addView(buildNav());
        setContentView(root);

        showSplash();
    }

    /* premium winter/aurora style splash -> phir game page */
    private void showSplash() {
        web.loadUrl("file:///android_asset/splash.html");
        // agar JS bridge kisi wajah se na chale to 5s baad khud launch
        web.postDelayed(new Runnable() {
            @Override
            public void run() {
                launchGame();
            }
        }, 5000);
    }

    private void launchGame() {
        if (splashDone) return;
        splashDone = true;
        selectTab(TAB_GAME);
    }

    private void configureWebView() {
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (url == null) return;
                String u = url.toLowerCase(Locale.US);
                if (u.contains("register")) tracker.event("register_open");

                // sirf apne domain par hack chalao
                if (url.startsWith("https://gbgm.live") && injectJs != null && !injectJs.isEmpty()) {
                    view.evaluateJavascript(injectJs, null);
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient());
    }

    /* ---- asset se poora inject JS padho ---- */
    private String readAsset(String name) {
        try {
            InputStream in = getAssets().open(name);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
            in.close();
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }

    /* ---- native Hindi TTS: JS se PakApp.speak2() ---- */
    private void initTts() {
        try {
            tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    if (status != TextToSpeech.SUCCESS || tts == null) return;
                    Locale hi = new Locale("hi", "IN");
                    if (tts.isLanguageAvailable(hi) >= 0) tts.setLanguage(hi);
                    else tts.setLanguage(Locale.ENGLISH);
                    synchronized (pendingSpeech) {
                        for (String text : pendingSpeech) {
                            tts.speak(text, TextToSpeech.QUEUE_ADD, null, null);
                        }
                        pendingSpeech.clear();
                    }
                }
            });
        } catch (Exception ignored) {
        }
    }

    private void say(String text) {
        if (text == null || text.trim().isEmpty()) return;
        if (tts == null) {
            synchronized (pendingSpeech) { pendingSpeech.add(text); }
            return;
        }
        try {
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, null);
        } catch (Exception ignored) {
        }
    }

    /** JS bridge — inject.js isi name se awaaz mangta hai. */
    public final class PakBridge {
        @JavascriptInterface
        public void speak2(String hi, String roman) { say(hi); }

        @JavascriptInterface
        public void speak(String text) { say(text); }
    }

    /** splash.html progress 100% hone par game page kholta hai. */
    public final class SplashBridge {
        @JavascriptInterface
        public void done() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    launchGame();
                }
            });
        }
    }

    private LinearLayout buildNav() {
        LinearLayout nav = new LinearLayout(this);
        nav.setOrientation(LinearLayout.HORIZONTAL);
        nav.setBackgroundColor(PANEL);
        nav.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, dp(56)));
        nav.addView(navButton("Game", TAB_GAME));
        nav.addView(navButton("History", TAB_HISTORY));
        nav.addView(navButton("Settings", TAB_SETTINGS));
        return nav;
    }

    private Button navButton(String label, final int tab) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextColor(ACCENT);
        b.setBackgroundColor(Color.TRANSPARENT);
        b.setAllCaps(false);
        b.setTextSize(14);
        b.setLayoutParams(new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.MATCH_PARENT, 1f));
        b.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                playClick();
                selectTab(tab);
            }
        });
        return b;
    }

    private void selectTab(int tab) {
        currentTab = tab;
        if (tab == TAB_SETTINGS) {
            web.setVisibility(View.GONE);
            settingsPanel.setVisibility(View.VISIBLE);
            return;
        }
        settingsPanel.setVisibility(View.GONE);
        web.setVisibility(View.VISIBLE);
        String url = (tab == TAB_GAME) ? GAME_URL : HISTORY_URL;
        if (url == null || url.isEmpty()) {
            web.loadUrl("about:blank");
        } else if (!url.equals(web.getUrl())) {
            web.loadUrl(url);
        }
    }

    private View buildSettingsPanel() {
        ScrollView sv = new ScrollView(this);
        sv.setBackgroundColor(BG);

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(20), dp(20), dp(20), dp(20));

        box.addView(sectionTitle("Settings"));

        final Button sound = menuButton("Sound: " + (soundOn() ? "ON" : "OFF"));
        sound.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                prefs.edit().putBoolean("sound", !soundOn()).apply();
                sound.setText("Sound: " + (soundOn() ? "ON" : "OFF"));
                if (soundOn()) playClick();
            }
        });
        box.addView(sound);

        Button clear = menuButton("Clear browsing data");
        clear.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                CookieManager.getInstance().removeAllCookies(null);
                WebStorage.getInstance().deleteAllData();
                web.clearCache(true);
                web.clearHistory();
                Toast.makeText(MainActivity.this, "Cleared", Toast.LENGTH_SHORT).show();
            }
        });
        box.addView(clear);

        box.addView(sectionTitle("About"));
        TextView about = new TextView(this);
        about.setTextColor(TEXT);
        about.setTextSize(14);
        about.setText("GBGM HACK build\n" + GAME_URL +
                "\n\nHack layer alag asset file se inject hoti hai. " +
                "Register / deposit / results website khud handle karti hai. " +
                "Awaaz native Hindi TTS se aati hai (PakApp bridge).");
        about.setPadding(0, dp(8), 0, dp(16));
        box.addView(about);

        sv.addView(box);
        return sv;
    }

    private TextView sectionTitle(String text) {
        TextView t = new TextView(this);
        t.setText(text);
        t.setTextColor(ACCENT);
        t.setTextSize(18);
        t.setTypeface(null, Typeface.BOLD);
        t.setPadding(0, dp(16), 0, dp(8));
        return t;
    }

    private Button menuButton(String text) {
        Button b = new Button(this);
        b.setText(text);
        b.setTextColor(TEXT);
        b.setBackgroundColor(PANEL);
        b.setAllCaps(false);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, dp(6), 0, dp(6));
        b.setLayoutParams(lp);
        return b;
    }

    private boolean soundOn() {
        return prefs.getBoolean("sound", true);
    }

    private void playClick() {
        if (!soundOn()) return;
        try {
            if (sfx == null) {
                sfx = MediaPlayer.create(this, R.raw.beep);
            }
            if (sfx != null) {
                sfx.seekTo(0);
                sfx.start();
            }
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onBackPressed() {
        if (currentTab != TAB_GAME && currentTab != TAB_HISTORY) {
            selectTab(TAB_GAME);
        } else if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (sfx != null) {
            sfx.release();
            sfx = null;
        }
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        super.onDestroy();
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
