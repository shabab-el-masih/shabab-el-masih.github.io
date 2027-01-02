package com.shababelmasih.app;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.LinkedHashMap;
import java.util.Map;

/** Keeps the alarms the app scheduled so they survive a reboot and can be cancelled. */
final class AlarmStore {

    private static final String PREFS = "sm_alarms";
    private static final String NEXT_ID = "next_id";

    static final class Alarm {
        final int id;
        final long at;
        final String type;
        final String playlist;
        Alarm(int id, long at, String type, String playlist) {
            this.id = id; this.at = at; this.type = type; this.playlist = playlist;
        }
    }

    private static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static synchronized int nextId(Context c) {
        SharedPreferences p = prefs(c);
        int next = p.getInt(NEXT_ID, 100) + 1;
        p.edit().putInt(NEXT_ID, next).apply();
        return next;
    }

    static synchronized void put(Context c, Alarm a) {
        prefs(c).edit().putString("a" + a.id, a.at + "|" + a.type + "|" + a.playlist).apply();
    }

    static synchronized void remove(Context c, int id) {
        prefs(c).edit().remove("a" + id).apply();
    }

    static synchronized Map<Integer, Alarm> all(Context c) {
        Map<Integer, Alarm> out = new LinkedHashMap<Integer, Alarm>();
        for (Map.Entry<String, ?> e : prefs(c).getAll().entrySet()) {
            String key = e.getKey();
            if (!key.startsWith("a")) continue;
            try {
                int id = Integer.parseInt(key.substring(1));
                String[] parts = String.valueOf(e.getValue()).split("\\|", -1);
                out.put(id, new Alarm(id, Long.parseLong(parts[0]), parts[1], parts.length > 2 ? parts[2] : ""));
            } catch (Throwable ignored) { }
        }
        return out;
    }
}
