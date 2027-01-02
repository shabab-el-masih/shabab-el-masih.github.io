package com.shababelmasih.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Vibrator;
import android.util.Log;

/** Fires when a scheduled alarm is due: notification + vibration; tapping opens the app. */
public class AlarmReceiver extends BroadcastReceiver {

    private static final String TAG = "SMAPP";
    private static final String CHANNEL = "sm_alarms";

    @Override
    public void onReceive(Context context, Intent intent) {
        try {
            int id = intent.getIntExtra("id", 0);
            String type = intent.getStringExtra("type");
            AlarmStore.remove(context, id);
            Log.i(TAG, "ALARM_FIRED id=" + id + " type=" + type);
            notify(context, id, type);
            vibrate(context);
        } catch (Throwable t) {
            Log.w(TAG, "alarm fire failed", t);
        }
    }

    private void notify(Context context, int id, String type) {
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "منبهات البرنامج", NotificationManager.IMPORTANCE_HIGH);
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(context, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(context, id, open, flags);

        String line = "دوس تفتح البرنامج";
        if ("verse".equals(type)) line = "آية النهارده — دوس تفتح البرنامج";
        else if ("gospel".equals(type)) line = "كلمة النهارده — دوس تفتح البرنامج";
        else if ("alarm".equals(type)) line = "واجبك النهارده — دوس تفتح البرنامج";

        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(context, CHANNEL);
        else b = new Notification.Builder(context);
        b.setContentTitle("برنامج شباب المسيح")
         .setContentText(line)
         .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
         .setAutoCancel(true)
         .setContentIntent(pi);
        if (Build.VERSION.SDK_INT >= 21) b.setCategory(Notification.CATEGORY_REMINDER);
        nm.notify(id, b.build());
    }

    private void vibrate(Context context) {
        try {
            Vibrator v = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null) v.vibrate(600);
        } catch (Throwable ignored) { }
    }
}
