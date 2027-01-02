package com.shababelmasih.app;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import java.util.Locale;
import java.util.Map;

/**
 * The native side the web code already talks to: window.AndroidTTS.
 * speak / stop / setAlarm / cancelAlarm / alarmList — the same contract alarms-bridge.js
 * and bible-feature.js were written against.
 */
public class TtsBridge {

    private static final String TAG = "SMAPP";

    private final Activity activity;
    private final WebView web;
    private TextToSpeech tts;
    private boolean ready = false;
    private boolean failed = false;
    private String pendingText;
    private String pendingToken;

    TtsBridge(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
    }

    private synchronized void init() {
        if (tts != null) return;
        try {
            tts = new TextToSpeech(activity.getApplicationContext(), new TextToSpeech.OnInitListener() {
                public void onInit(int status) {
                    if (status != TextToSpeech.SUCCESS) {
                        failed = true;
                        Log.w(TAG, "tts init failed: " + status);
                        return;
                    }
                    try {
                        int r = tts.setLanguage(new Locale("ar", "EG"));
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                            r = tts.setLanguage(new Locale("ar"));
                        }
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                            r = tts.setLanguage(Locale.getDefault());
                        }
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                            failed = true;
                            Log.w(TAG, "no usable tts language");
                            return;
                        }
                    } catch (Throwable t) {
                        failed = true;
                        return;
                    }
                    ready = true;
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) { }
                        @Override public void onDone(String id) { notifyDone(id); }
                        @Override public void onError(String id) { notifyDone(id); }
                    });
                    String text;
                    String token;
                    synchronized (TtsBridge.this) {
                        text = pendingText;
                        token = pendingToken;
                        pendingText = null;
                        pendingToken = null;
                    }
                    if (text != null) speakNow(text, token);
                }
            });
        } catch (Throwable t) {
            failed = true;
            Log.w(TAG, "tts unavailable", t);
        }
    }

    private void notifyDone(final String token) {
        if (web == null || token == null) return;
        activity.runOnUiThread(new Runnable() {
            public void run() {
                try {
                    web.evaluateJavascript("try{window.onAndroidTTSDone&&window.onAndroidTTSDone('"
                            + token.replace("'", "") + "')}catch(e){}", null);
                } catch (Throwable ignored) { }
            }
        });
    }

    private void speakNow(String text, String token) {
        try {
            String id = token == null || token.length() == 0 ? String.valueOf(System.currentTimeMillis()) : token;
            if (Build.VERSION.SDK_INT >= 21) {
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);
            } else {
                java.util.HashMap<String, String> params = new java.util.HashMap<String, String>();
                params.put(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, id);
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, params);
            }
        } catch (Throwable t) {
            Log.w(TAG, "speak failed", t);
            notifyDone(token);
        }
    }

    @JavascriptInterface
    public boolean speak(String text, String lang, String token) {
        if (text == null || text.length() == 0) return false;
        init();
        if (failed) return false;
        if (!ready) {
            synchronized (this) {
                pendingText = text;
                pendingToken = token;
            }
            return true;
        }
        speakNow(text, token);
        return true;
    }

    @JavascriptInterface
    public void stop() {
        try {
            if (tts != null) tts.stop();
        } catch (Throwable ignored) { }
    }

    @JavascriptInterface
    public String dlStart(String pathsJson, String label) {
        AudioDownloader.start(activity, pathsJson, label);
        return AudioDownloader.status(activity);
    }

    @JavascriptInterface
    public String dlStatus() {
        return AudioDownloader.status(activity);
    }

    @JavascriptInterface
    public void dlStop() {
        AudioDownloader.stop();
    }

    @JavascriptInterface
    public void audioPlaying(boolean playing) {
        try {
            if (playing) {
                PlaybackService.attach(web);
                PlaybackService.start(activity);
            } else {
                PlaybackService.stop(activity);
            }
        } catch (Throwable t) {
            Log.w(TAG, "audioPlaying failed", t);
        }
    }

    @JavascriptInterface
    public void share(final String text, final String title) {
        activity.runOnUiThread(new Runnable() {
            public void run() {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                    if (title != null && title.length() > 0) i.putExtra(Intent.EXTRA_SUBJECT, title);
                    Intent chooser = Intent.createChooser(i, "مشاركة");
                    chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(chooser);
                } catch (Throwable t) {
                    Log.w(TAG, "share failed", t);
                }
            }
        });
    }

    @JavascriptInterface
    public String setAlarm(String atMillis, String type, int stopMinutes, String playlist) {
        try {
            long at = Long.parseLong(String.valueOf(atMillis).trim());
            String t = type == null || type.length() == 0 ? "alarm" : type;
            String pl = playlist == null ? "" : playlist;
            int id = AlarmStore.nextId(activity);
            AlarmStore.put(activity, new AlarmStore.Alarm(id, at, t, pl));
            boolean armed = AlarmScheduler.arm(activity, id, at, t, pl);
            Log.i(TAG, "ALARM_SET id=" + id + " at=" + at + " type=" + t + " armed=" + armed);
            return "{\"ok\":" + armed + ",\"id\":" + id + ",\"exact\":true}";
        } catch (Throwable t) {
            Log.w(TAG, "setAlarm failed", t);
            return "{\"ok\":false}";
        }
    }

    @JavascriptInterface
    public void cancelAlarm(String id) {
        try {
            int n = Integer.parseInt(String.valueOf(id).trim());
            AlarmStore.remove(activity, n);
            AlarmScheduler.disarm(activity, n);
        } catch (Throwable t) {
            Log.w(TAG, "cancelAlarm failed", t);
        }
    }

    @JavascriptInterface
    public String alarmList() {
        StringBuilder sb = new StringBuilder("[");
        try {
            Map<Integer, AlarmStore.Alarm> all = AlarmStore.all(activity);
            boolean first = true;
            for (AlarmStore.Alarm a : all.values()) {
                if (!first) sb.append(',');
                first = false;
                sb.append("{\"id\":").append(a.id).append(",\"at\":").append(a.at)
                  .append(",\"type\":\"").append(a.type).append("\"}");
            }
        } catch (Throwable ignored) { }
        return sb.append(']').toString();
    }

    void release() {
        try {
            if (tts != null) { tts.stop(); tts.shutdown(); }
        } catch (Throwable ignored) { }
        tts = null;
    }
}
