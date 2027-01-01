package com.vaktija.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** Keeps the list of announcements and registers them with the system alarm clock. */
final class Alarms {
    private static final int MAX = 400;
    private static final int TEST = 1000;

    static synchronized void schedule(Context c, String json) {
        c.getSharedPreferences("alarms", 0).edit().putString("list", json).apply();
        restore(c);
    }

    static synchronized void restore(Context c) {
        SharedPreferences prefs = c.getSharedPreferences("alarms", 0);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < prefs.getInt("count", 0); i++) {
            am.cancel(pending(c, i, new Intent(c, AlarmReceiver.class)));
        }
        int n = 0;
        try {
            JSONArray list = new JSONArray(prefs.getString("list", "[]"));
            for (int i = 0; i < list.length() && n < MAX; i++) {
                JSONObject o = list.getJSONObject(i);
                long at = o.getLong("at");
                if (at <= System.currentTimeMillis()) continue;
                set(c, n++, at, najava(o));
            }
        } catch (Exception ignored) {
        }
        prefs.edit().putInt("count", n).apply();
    }

    static void test(Context c, int clip, String text) {
        set(c, TEST, System.currentTimeMillis() + 60000,
                new Intent().putExtra("clip", clip).putExtra("text", text));
    }

    /** Jedna najava: glas = snimci redom ("15,aksam"), dalje = ostatak koji izgovara glas telefona. */
    static Intent najava(JSONObject o) {
        return new Intent().putExtra("clip", o.optInt("clip")).putExtra("text", o.optString("text"))
                .putExtra("voice", o.optString("voice")).putExtra("pitch", (float) o.optDouble("pitch", 1))
                .putExtra("glas", o.optString("glas")).putExtra("dalje", o.optString("dalje"))
                .putExtra("ezan", o.optBoolean("ezan")).putExtra("key", o.optString("key"));
    }

    private static void set(Context c, int id, long at, Intent najava) {
        Intent i = new Intent(c, AlarmReceiver.class).putExtras(najava);
        PendingIntent show = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        try {
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), pending(c, id, i));
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(c, id, i));
        }
    }

    private static PendingIntent pending(Context c, int id, Intent i) {
        return PendingIntent.getBroadcast(c, id, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
