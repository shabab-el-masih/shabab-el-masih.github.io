package com.shababelmasih.app;

import android.content.Context;
import android.util.Log;

import org.json.JSONArray;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Downloads a group of the app's own audio files once, so they play offline afterwards.
 * Files land in filesDir/offline/a/audio/... and AssetServer serves them from there.
 */
final class AudioDownloader {

    private static final String TAG = "SMAPP";
    /** هوستات البديل بالترتيب: لو الأول وقع نجرّب اللي بعده. */
    private static final String[] BASES = {
        "https://shabab-el-masih.github.io/",
        "https://shabab-masih-app.pages.dev/"
    };

    static final AtomicBoolean running = new AtomicBoolean(false);
    static final AtomicInteger done = new AtomicInteger(0);
    static final AtomicInteger total = new AtomicInteger(0);
    static final AtomicInteger failed = new AtomicInteger(0);
    static volatile String label = "";
    private static Thread worker;

    static File root(Context c) {
        File dir = new File(c.getFilesDir(), "offline");
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    static File fileFor(Context c, String path) {
        return new File(root(c), path);
    }

    static int countDone(Context c) {
        int n = 0;
        File dir = new File(root(c), "a/audio");
        File[] files = dir.listFiles();
        if (files != null) for (File f : files) if (f.isFile() && f.length() > 0) n++;
        return n;
    }

    static String status(Context c) {
        StringBuilder sb = new StringBuilder("{");
        sb.append("\"running\":").append(running.get());
        sb.append(",\"done\":").append(done.get());
        sb.append(",\"total\":").append(total.get());
        sb.append(",\"failed\":").append(failed.get());
        sb.append(",\"saved\":").append(countDone(c));
        sb.append(",\"label\":\"").append(label == null ? "" : label.replace("\"", "")).append("\"}");
        return sb.toString();
    }

    static synchronized void stop() {
        running.set(false);
        Thread t = worker;
        worker = null;
        if (t != null) t.interrupt();
    }

    static synchronized void start(final Context context, String pathsJson, String name) {
        if (running.get()) return;
        final List<String> paths = new ArrayList<String>();
        try {
            JSONArray arr = new JSONArray(pathsJson);
            for (int i = 0; i < arr.length(); i++) {
                String p = arr.optString(i, "");
                if (p.length() > 2 && p.indexOf("..") < 0) paths.add(p);
            }
        } catch (Throwable t) {
            Log.w(TAG, "bad download list: " + t);
            return;
        }
        if (paths.isEmpty()) return;
        label = name == null ? "" : name;
        done.set(0);
        failed.set(0);
        total.set(paths.size());
        running.set(true);
        worker = new Thread(new Runnable() {
            public void run() {
                for (String path : paths) {
                    if (!running.get()) break;
                    File out = fileFor(context, path);
                    if (out.isFile() && out.length() > 0) {
                        done.incrementAndGet();
                        continue;
                    }
                    if (fetch(path, out)) done.incrementAndGet();
                    else failed.incrementAndGet();
                    if (done.get() % 10 == 0) AudioDownloadService.progress(context, done.get(), total.get());
                }
                running.set(false);
                AudioDownloadService.progress(context, done.get(), total.get());
                AudioDownloadService.stop(context);
                Log.i(TAG, "DOWNLOAD_DONE " + done.get() + "/" + total.get() + " failed=" + failed.get());
            }
        }, "audio-download");
        worker.setPriority(Thread.MIN_PRIORITY);
        worker.start();
        AudioDownloadService.start(context);
    }

    private static boolean fetch(String path, File out) {
        HttpURLConnection c = null;
        InputStream in = null;
        FileOutputStream fos = null;
        File tmp = new File(out.getParentFile(), out.getName() + ".part");
        try {
            File parent = out.getParentFile();
            if (parent != null && !parent.exists()) parent.mkdirs();
            long have0 = tmp.isFile() ? tmp.length() : 0;
            HttpURLConnection conn = null;
            int code = 0;
            String usedBase = null;
            for (String base : BASES) {
                conn = null;
                try {
                    conn = (HttpURLConnection) new URL(base + path).openConnection();
                    conn.setConnectTimeout(8000);
                    conn.setReadTimeout(60000);
                    conn.setInstanceFollowRedirects(true);
                    if (have0 > 0) conn.setRequestProperty("Range", "bytes=" + have0 + "-");
                    code = conn.getResponseCode();
                    if (code == 200 || code == 206) { usedBase = base; break; }
                    Log.w(TAG, "download " + code + " " + base + path);
                    conn.disconnect(); conn = null;
                } catch (Throwable te) {
                    Log.w(TAG, "host failed " + base + ": " + te);
                    if (conn != null) conn.disconnect();
                    conn = null;
                }
            }
            if (usedBase == null) return false;
            c = conn;
            long have = have0;
            if (code == 200 && have > 0) have = 0;          /* server ignored the range */
            if (code != 200 && code != 206) {
                Log.w(TAG, "download " + code + " " + path);
                return false;
            }
            in = c.getInputStream();
            fos = new FileOutputStream(tmp, have > 0);
            byte[] buf = new byte[32768];
            int n;
            while ((n = in.read(buf)) > 0) fos.write(buf, 0, n);
            fos.close();
            fos = null;
            return tmp.renameTo(out);
        } catch (Throwable t) {
            Log.w(TAG, "download failed " + path + ": " + t);
            return false;
        } finally {
            try { if (fos != null) fos.close(); } catch (Throwable ignored) { }
            try { if (in != null) in.close(); } catch (Throwable ignored) { }
            if (c != null) c.disconnect();
        }
    }
}
