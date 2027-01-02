package com.shababelmasih.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.IBinder;
import android.util.Log;
import android.webkit.WebView;

import java.lang.ref.WeakReference;

/**
 * Keeps the process alive while the page is playing audio, so a prayer or a hymn does not
 * stop when the phone goes in a pocket. Started from the page (window.AndroidTTS.audioPlaying)
 * and stopped when playback ends.
 */
public class PlaybackService extends Service {

    static final String TAG = "SMAPP";
    private static final String CHANNEL = "sm_play";
    private static final int NID = 1963;

    private static WeakReference<WebView> webRef = new WeakReference<WebView>(null);
    static volatile boolean running = false;

    static void attach(WebView web) { webRef = new WeakReference<WebView>(web); }

    static void start(Context c) {
        try {
            Intent i = new Intent(c, PlaybackService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Throwable t) {
            Log.w(TAG, "playback service start failed: " + t);
        }
    }

    static void stop(Context c) {
        try {
            c.stopService(new Intent(c, PlaybackService.class));
        } catch (Throwable ignored) { }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        running = true;
        try {
            startForeground(NID, build());
        } catch (Throwable t) {
            Log.w(TAG, "startForeground failed: " + t);
        }
        try {
            registerReceiver(pauseReceiver, new IntentFilter("com.shababelmasih.app.PAUSE"));
        } catch (Throwable ignored) { }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        running = false;
        try { unregisterReceiver(pauseReceiver); } catch (Throwable ignored) { }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    private final BroadcastReceiver pauseReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            try {
                WebView web = webRef.get();
                if (web != null) {
                    web.evaluateJavascript(
                        "(function(){try{var m=document.querySelectorAll('audio,video');"
                        + "for(var i=0;i<m.length;i++){try{m[i].pause()}catch(e){}}}catch(e){}})()", null);
                }
            } catch (Throwable t) {
                Log.w(TAG, "pause broadcast failed: " + t);
            }
            stopSelf();
        }
    };

    private Notification build() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "تشغيل الصوت", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            ch.setSound(null, null);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(this, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(this, 1964, open, flags);

        Intent pause = new Intent("com.shababelmasih.app.PAUSE");
        PendingIntent stopPi = PendingIntent.getBroadcast(this, 1965, pause, flags);

        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(this, CHANNEL);
        else b = new Notification.Builder(this);
        b.setContentTitle("برنامج شباب المسيح")
         .setContentText("الصوت شغّال في الخلفية")
         .setSmallIcon(android.R.drawable.ic_media_play)
         .setOngoing(true)
         .setAutoCancel(false)
         .setContentIntent(pi);
        if (Build.VERSION.SDK_INT >= 21) b.setCategory(Notification.CATEGORY_TRANSPORT);
        b.addAction(0, "إيقاف", stopPi);
        return b.build();
    }
}
