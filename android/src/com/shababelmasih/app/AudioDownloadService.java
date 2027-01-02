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

/**
 * Keeps the audio download alive while the phone is in a pocket or the user leaves the app,
 * and shows progress with a stop button. Started from AudioDownloader.start(), stopped when
 * the worker finishes or the user presses stop.
 */
public class AudioDownloadService extends Service {

    static final String TAG = "SMAPP";
    private static final String CHANNEL = "sm_dl";
    private static final int NID = 1966;
    static volatile boolean running = false;

    static void start(Context c) {
        try {
            Intent i = new Intent(c, AudioDownloadService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Throwable t) {
            Log.w(TAG, "download service start failed: " + t);
        }
    }

    static void stop(Context c) {
        try {
            c.stopService(new Intent(c, AudioDownloadService.class));
        } catch (Throwable ignored) { }
    }

    static void progress(Context c, int done, int total) {
        try {
            if (!running) return;
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(NID, build(c, done, total));
        } catch (Throwable t) {
            Log.w(TAG, "download notify failed: " + t);
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        running = true;
        try {
            startForeground(NID, build(this, AudioDownloader.done.get(), AudioDownloader.total.get()));
        } catch (Throwable t) {
            Log.w(TAG, "download startForeground failed: " + t);
        }
        try {
            registerReceiver(stopReceiver, new IntentFilter("com.shababelmasih.app.DLSTOP"));
        } catch (Throwable ignored) { }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        running = false;
        try { unregisterReceiver(stopReceiver); } catch (Throwable ignored) { }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    private final BroadcastReceiver stopReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            try {
                AudioDownloader.stop();
            } catch (Throwable t) {
                Log.w(TAG, "download stop failed: " + t);
            }
            stopSelf();
        }
    };

    private static Notification build(Context c, int done, int total) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "تنزيل الصوت", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            ch.setSound(null, null);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(c, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(c, 1967, open, flags);

        Intent stop = new Intent("com.shababelmasih.app.DLSTOP");
        PendingIntent stopPi = PendingIntent.getBroadcast(c, 1968, stop, flags);

        String label = AudioDownloader.label;
        String text;
        if (total <= 0) text = "بننزّل الصوت — استنى شوية";
        else if (done >= total) text = "خلص — " + done + " ملف";
        else text = done + " من " + total + " ملف";
        if (label != null && label.length() > 0) text = label + " — " + text;

        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(c, CHANNEL);
        else b = new Notification.Builder(c);
        b.setContentTitle("برنامج شباب المسيح")
         .setContentText(text)
         .setSmallIcon(android.R.drawable.stat_sys_download)
         .setOngoing(true)
         .setAutoCancel(false)
         .setContentIntent(pi);
        if (Build.VERSION.SDK_INT >= 21 && total > 0) b.setProgress(total, done, false);
        b.addAction(0, "إيقاف", stopPi);
        return b.build();
    }
}
