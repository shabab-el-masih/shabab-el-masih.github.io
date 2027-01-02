package com.shababelmasih.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

/** Arms / disarms the system AlarmManager for one alarm id. */
final class AlarmScheduler {

    private static final String TAG = "SMAPP";

    static PendingIntent intentFor(Context c, int id, long at, String type, String playlist) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction("com.shababelmasih.app.ALARM");
        i.putExtra("id", id);
        i.putExtra("type", type);
        i.putExtra("playlist", playlist);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(c, id, i, flags);
    }

    static boolean arm(Context c, int id, long at, String type, String playlist) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return false;
        PendingIntent pi = intentFor(c, id, at, type, playlist);
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
            }
            return true;
        } catch (Throwable t) {
            Log.w(TAG, "exact alarm refused, using inexact: " + t);
            try {
                am.set(AlarmManager.RTC_WAKEUP, at, pi);
                return true;
            } catch (Throwable t2) {
                Log.w(TAG, "alarm failed: " + t2);
                return false;
            }
        }
    }

    static void disarm(Context c, int id) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try {
            am.cancel(intentFor(c, id, 0, "alarm", ""));
        } catch (Throwable ignored) { }
    }
}
