package com.shababelmasih.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.os.Environment;
import android.webkit.ConsoleMessage;
import android.webkit.DownloadListener;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.URLUtil;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.IOException;
import java.io.InputStream;

/**
 * برنامج شباب المسيح — offline WebView shell.
 *
 * The web build (app.html, data/, fonts/, img/, assets/, the small audio packs) ships inside
 * the APK and is served to the WebView by a loopback HTTP server, so fetch()/Cache Storage/
 * service workers behave exactly as on the web with no network. The multiplayer room
 * (workers.dev) and the big audio packs still use the internet, like the web version.
 */
public class MainActivity extends Activity {

    private static final String TAG = "SMAPP";
    private static final int REQ_AUDIO = 5101;
    private static final int REQ_FILE = 5102;
    private ValueCallback<Uri[]> fileCallback;
    /** هوستات البديل للوسائط بالترتيب — AssetServer بيجرّبهم لو الأول وقع. */
    private static final String[] FALLBACK_BASES = {
        "https://shabab-el-masih.github.io/",
        "https://shabab-masih-app.pages.dev/"
    };

    private static final String SHIM =
        "<script>(function(){try{"
        + "if(typeof navigator.share!=='function'){"
        + "navigator.share=function(d){try{"
        + "if(d&&d.files&&d.files.length)return Promise.reject(new Error('nofileshare'));"
        + "AndroidTTS.share((d&&d.text)||'',(d&&d.title)||'');"
        + "return Promise.resolve();"
        + "}catch(e){return Promise.reject(e);}};"
        + "}"
        + "}catch(e){}})();"
        + "try{"
        + "var __ap=HTMLMediaElement.prototype.play,__apa=HTMLMediaElement.prototype.pause;"
        + "HTMLMediaElement.prototype.play=function(){try{AndroidTTS.audioPlaying(true)}catch(e){}return __ap.apply(this,arguments)};"
        + "HTMLMediaElement.prototype.pause=function(){var r=__apa.apply(this,arguments);try{"
        + "var any=false,m=document.querySelectorAll('audio,video');"
        + "for(var i=0;i<m.length;i++){if(!m[i].paused&&!m[i].ended)any=true;}"
        + "if(!any)AndroidTTS.audioPlaying(false);}catch(e){}return r};"
        + "}catch(e){}"
        + "</script><script src=\"sm-offline-audio.js\"></script>";

    private WebView web;
    private FrameLayout root;
    private AssetServer server;
    private TtsBridge tts;
    private WebChromeClient chrome;
    private PermissionRequest pendingAudio;
    private View customView;
    private WebChromeClient.CustomViewCallback customCallback;
    private boolean fellBack = false;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(false);
        s.setLoadWithOverviewMode(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        try { WebView.setWebContentsDebuggingEnabled(true); } catch (Throwable ignored) { }

        tts = new TtsBridge(this, web);
        web.addJavascriptInterface(tts, "AndroidTTS");

        web.setDownloadListener(new DownloadListener() {
            public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                        String mimetype, long contentLength) {
                try {
                    if (url.startsWith("blob:") || url.startsWith("data:")) {
                        // the page hands these to AndroidTTS.saveFile itself (see the shim)
                        Log.i(TAG, "DOWNLOAD(js) " + (url.length() > 40 ? url.substring(0, 40) : url));
                        return;
                    }
                    String name = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                    req.setMimeType(mimetype);
                    req.setTitle(name);
                    req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
                    DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                    if (dm != null) dm.enqueue(req);
                    Log.i(TAG, "DOWNLOAD " + name);
                } catch (Throwable t) {
                    Log.w(TAG, "download failed", t);
                }
            }
        });

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return route(Uri.parse(url));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return route(req.getUrl());
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                Log.i(TAG, "PAGE_FINISHED " + url);
                new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                    public void run() { selfCheck(); }
                }, 6000);
            }
        });

        chrome = new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.i(TAG, "CONSOLE " + m.message() + " @" + m.lineNumber());
                return true;
            }

            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    public void run() {
                        boolean audio = false;
                        for (String r : request.getResources()) {
                            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) audio = true;
                        }
                        if (!audio) { request.deny(); return; }
                        if (Build.VERSION.SDK_INT >= 23
                                && checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                                   != PackageManager.PERMISSION_GRANTED) {
                            pendingAudio = request;
                            try {
                                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_AUDIO);
                            } catch (Throwable t) {
                                request.deny();
                                pendingAudio = null;
                            }
                            return;
                        }
                        request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
                fileCallback = callback;
                try {
                    Intent i = params.createIntent();
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    startActivityForResult(i, REQ_FILE);
                    return true;
                } catch (Throwable t) {
                    Log.w(TAG, "file chooser failed", t);
                    fileCallback = null;
                    return false;
                }
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) { callback.onCustomViewHidden(); return; }
                customView = view;
                customCallback = callback;
                root.addView(view, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                web.setVisibility(View.GONE);
            }

            @Override
            public void onHideCustomView() {
                if (customView == null) return;
                root.removeView(customView);
                customView = null;
                web.setVisibility(View.VISIBLE);
                if (customCallback != null) { customCallback.onCustomViewHidden(); customCallback = null; }
            }
        };
        web.setWebChromeClient(chrome);

        try {
            server = new AssetServer(new AssetSource() {
                public InputStream open(String path) throws IOException {
                    try {
                        return getAssets().open(path);
                    } catch (IOException e) {
                        return null;
                    }
                }
            }, AudioDownloader.root(this), FALLBACK_BASES, new AssetServer.Logger() {
                public void warn(String message) { Log.w(TAG, message); }
            }, "app.html", SHIM);
            Thread t = new Thread(server, "asset-server");
            t.setDaemon(true);
            t.start();
            String url = "http://127.0.0.1:" + server.getPort() + "/app.html";
            Log.i(TAG, "LOADING " + url);
            web.loadUrl(url);
            new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                public void run() { probe(); }
            }, 15000);
        } catch (Throwable t) {
            Log.e(TAG, "server start failed", t);
            web.loadData("<h3 style='font-family:sans-serif;padding:24px'>تعذّر تشغيل البرنامج.</h3>",
                    "text/html; charset=utf-8", "UTF-8");
        }
    }

    private boolean route(Uri u) {
        if (u == null) return false;
        String h = u.getHost();
        if (h != null && (h.equals("127.0.0.1") || h.equals("localhost"))) return false;
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Throwable t) {
            Log.w(TAG, "no handler for " + u);
        }
        return true;
    }

    private void probe() {
        if (web == null) return;
        String js = "(function(){try{var ok=(typeof SMAlarms!=='undefined')||(typeof SMAudio!=='undefined')"
                + "||(typeof BOOKS!=='undefined')||(document.querySelectorAll('script').length>3);"
                + "return ok?'ok':'no';}catch(e){return 'no';}})()";
        try {
            web.evaluateJavascript(js, new ValueCallback<String>() {
                public void onReceiveValue(String v) {
                    Log.i(TAG, "PROBE " + v);
                    if (v != null && v.indexOf("ok") >= 0) return;
                    if (fellBack) return;
                    fellBack = true;
                    Log.w(TAG, "loopback origin did not boot, falling back to file://");
                    try {
                        WebSettings s2 = web.getSettings();
                        s2.setAllowFileAccess(true);
                        s2.setAllowFileAccessFromFileURLs(true);
                        s2.setAllowUniversalAccessFromFileURLs(true);
                        web.loadUrl("file:///android_asset/app.html");
                    } catch (Throwable t) {
                        Log.e(TAG, "fallback failed", t);
                    }
                }
            });
        } catch (Throwable t) {
            Log.w(TAG, "probe failed", t);
        }
    }

    private void selfCheck() {
        if (web == null) return;
        String js = "(function(){try{return JSON.stringify({title:document.title,"
                + "scripts:document.querySelectorAll('script').length,"
                + "links:document.querySelectorAll('link').length,"
                + "smAudio:typeof SMAudio,smQR:typeof SMQR,smAlarms:typeof SMAlarms,"
                + "tts:typeof AndroidTTS,"
                + "share:typeof navigator.share,"
                + "storage:(function(){try{localStorage.setItem('__t','1');localStorage.removeItem('__t');return 1;}catch(e){return 0;}})()"
                + "});}catch(e){return 'ERR:'+e.message;}})()";
        try {
            web.evaluateJavascript(js, new ValueCallback<String>() {
                public void onReceiveValue(String v) { Log.i(TAG, "SELFCHECK " + v); }
            });
        } catch (Throwable t) {
            Log.w(TAG, "selfcheck failed", t);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        if (code != REQ_AUDIO || pendingAudio == null) return;
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        try {
            if (ok) pendingAudio.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pendingAudio.deny();
        } catch (Throwable ignored) { }
        pendingAudio = null;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getData() != null) {
                    result = new Uri[]{data.getData()};
                } else if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    result = new Uri[n];
                    for (int i = 0; i < n; i++) result[i] = data.getClipData().getItemAt(i).getUri();
                }
            }
            if (fileCallback != null) {
                fileCallback.onReceiveValue(result);
                fileCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onBackPressed() {
        if (customView != null) {
            if (chrome != null) chrome.onHideCustomView();
            return;
        }
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (server != null) server.stop();
        if (tts != null) tts.release();
        if (web != null) {
            try {
                root.removeView(web);
                web.destroy();
            } catch (Throwable ignored) { }
            web = null;
        }
        super.onDestroy();
    }
}
