package com.example.gbgm;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

/**
 * Lightweight referral-event tracker.
 *
 * Sends ONLY anonymous events:
 *   - event name (app_open / register_open)
 *   - the invite code from the URL
 *   - a random install id (stored locally, not tied to any identity)
 *   - timestamp
 *
 * It deliberately does NOT read phone numbers, passwords, form fields,
 * sessionStorage or localStorage. Nothing is intercepted or injected.
 */
public final class Tracker {

    private static final String TAG = "Tracker";

    // ===== SET THIS TO YOUR VPS ENDPOINT =====
    static final String ENDPOINT = "https://YOUR-VPS-DOMAIN/track";
    // =========================================

    // Invite code linked to this app build.
    static final String INVITE = "4164482";

    private final SharedPreferences prefs;

    public Tracker(Context ctx) {
        prefs = ctx.getApplicationContext()
                .getSharedPreferences("gbgm_track", Context.MODE_PRIVATE);
    }

    private String installId() {
        String id = prefs.getString("install_id", null);
        if (id == null) {
            id = UUID.randomUUID().toString();
            prefs.edit().putString("install_id", id).apply();
        }
        return id;
    }

    public void event(final String name) {
        final String body =
                "{\"event\":\"" + safe(name) + "\"," +
                "\"invite\":\"" + safe(INVITE) + "\"," +
                "\"install_id\":\"" + safe(installId()) + "\"," +
                "\"ts\":" + System.currentTimeMillis() + "}";

        new Thread(new Runnable() {
            @Override
            public void run() {
                HttpURLConnection conn = null;
                try {
                    conn = (HttpURLConnection) new URL(ENDPOINT).openConnection();
                    conn.setRequestMethod("POST");
                    conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    conn.setConnectTimeout(5000);
                    conn.setReadTimeout(5000);
                    conn.setDoOutput(true);

                    OutputStream os = conn.getOutputStream();
                    os.write(body.getBytes(StandardCharsets.UTF_8));
                    os.flush();
                    os.close();

                    Log.d(TAG, "event=" + name + " code=" + conn.getResponseCode());
                } catch (Exception e) {
                    // Tracking must never break the app.
                    Log.d(TAG, "event failed: " + e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }
        }, "tracker").start();
    }

    private static String safe(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
