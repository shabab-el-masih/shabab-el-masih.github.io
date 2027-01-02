package com.shababelmasih.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

import java.util.Map;

/** Re-arms the alarms the app had scheduled, after a reboot or an app update. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        try {
            long now = System.currentTimeMillis();
            int armed = 0;
            for (Map.Entry<Integer, AlarmStore.Alarm> e : AlarmStore.all(context).entrySet()) {
                AlarmStore.Alarm a = e.getValue();
                if (a.at <= now) { AlarmStore.remove(context, a.id); continue; }
                if (AlarmScheduler.arm(context, a.id, a.at, a.type, a.playlist)) armed++;
            }
            Log.i("SMAPP", "BOOT_REARM " + armed);
        } catch (Throwable t) {
            Log.w("SMAPP", "boot rearm failed", t);
        }
    }
}
