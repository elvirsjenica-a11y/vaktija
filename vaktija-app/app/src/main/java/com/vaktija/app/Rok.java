package com.vaktija.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Reminders (note, recording, date): stored here so alarms survive a restart of the phone. */
public class Rok extends BroadcastReceiver {
    static final String PLAY = "com.vaktija.app.PLAY";
    static final String STOP = "com.vaktija.app.STOP";

    @Override
    public void onReceive(Context c, Intent i) {
        Intent s = new Intent(c, Svirac.class).setAction(PLAY).putExtra("id", i.getIntExtra("id", 0));
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
            else c.startService(s);
        } catch (Throwable e) {
            try {
                JSONObject o = find(c, i.getIntExtra("id", 0));
                if (o != null) post(c, 1000 + o.optInt("id"), notice(c, o));
            } catch (Throwable ignored) {
            }
        }
    }

    static synchronized JSONArray all(Context c) {
        try {
            return new JSONArray(c.getSharedPreferences("rok", 0).getString("list", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    private static void write(Context c, JSONArray a) {
        c.getSharedPreferences("rok", 0).edit().putString("list", a.toString()).apply();
    }

    static JSONObject find(Context c, int id) {
        JSONArray a = all(c);
        for (int n = 0; n < a.length(); n++) {
            JSONObject o = a.optJSONObject(n);
            if (o != null && o.optInt("id") == id) return o;
        }
        return null;
    }

    static File file(Context c, String name) {
        return new File(c.getFilesDir(), new File(name).getName());
    }

    static synchronized void add(Context c, String json) throws JSONException {
        JSONObject o = new JSONObject(json);
        JSONArray a = all(c);
        a.put(o);
        write(c, a);
        schedule(c, o);
        summary(c);
    }

    static synchronized void remove(Context c, int id) {
        JSONArray a = all(c);
        JSONArray keep = new JSONArray();
        for (int n = 0; n < a.length(); n++) {
            JSONObject o = a.optJSONObject(n);
            if (o == null) continue;
            if (o.optInt("id") != id) {
                keep.put(o);
                continue;
            }
            ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(alarm(c, id));
            if (o.optString("f").length() > 0) file(c, o.optString("f")).delete();
        }
        write(c, keep);
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(1000 + id);
        summary(c);
    }

    static synchronized void fired(Context c, int id) {
        JSONArray a = all(c);
        for (int n = 0; n < a.length(); n++) {
            JSONObject o = a.optJSONObject(n);
            if (o != null && o.optInt("id") == id) {
                try {
                    o.put("fired", true);
                } catch (JSONException ignored) {
                }
            }
        }
        write(c, a);
        summary(c);
    }

    private static PendingIntent alarm(Context c, int id) {
        return PendingIntent.getBroadcast(c, id, new Intent(c, Rok.class).putExtra("id", id),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static void schedule(Context c, JSONObject o) {
        long at = o.optLong("at");
        long now = System.currentTimeMillis();
        // missed while the phone was off: ring now if it is less than a day old
        if (at <= 0 || o.optBoolean("fired") || at < now - 86400000L) return;
        if (at <= now) at = now + 2000;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = alarm(c, o.optInt("id"));
        try {
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, Tick.open(c)), p);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        }
    }

    static void scheduleAll(Context c) {
        JSONArray a = all(c);
        for (int n = 0; n < a.length(); n++) {
            JSONObject o = a.optJSONObject(n);
            if (o != null) schedule(c, o);
        }
        summary(c);
    }

    private static String when(long at) {
        return new SimpleDateFormat("d.M.yyyy. 'u' HH:mm", Locale.ROOT).format(new Date(at));
    }

    static Notification.Builder builder(Context c, String id, String name, int importance) {
        if (Build.VERSION.SDK_INT < 26) return new Notification.Builder(c);
        NotificationChannel ch = new NotificationChannel(id, name, importance);
        ch.setSound(null, null);
        ch.enableVibration(importance >= NotificationManager.IMPORTANCE_HIGH);
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).createNotificationChannel(ch);
        return new Notification.Builder(c, id);
    }

    static Notification notice(Context c, JSONObject o) {
        int id = o.optInt("id");
        String title = o.optString("t", "Podsjetnik");
        String text = o.optString("n");
        if (text.length() == 0) text = when(o.optLong("at"));
        if (o.optString("p").length() > 0) text = "📞 " + o.optString("p") + "\n" + text;
        Notification.Builder b = builder(c, "podsjetnik", "Podsjetnici", NotificationManager.IMPORTANCE_HIGH);
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("🔔 " + title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setCategory(Notification.CATEGORY_ALARM)
                .setPriority(Notification.PRIORITY_HIGH)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(Tick.open(c))
                .setDeleteIntent(service(c, STOP, id, 2));
        if (o.optString("f").length() > 0) {
            b.addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(c, R.drawable.ic_stat), "▶ Preslušaj", service(c, PLAY, id, 1)).build());
        }
        b.addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(c, R.drawable.ic_stat), "✓ Zaustavi", service(c, STOP, id, 2)).build());
        return b.build();
    }

    private static PendingIntent service(Context c, String action, int id, int kind) {
        Intent i = new Intent(c, Svirac.class).setAction(action).putExtra("id", id);
        int code = id * 4 + kind;
        int flags = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 26 && PLAY.equals(action)) {
            return PendingIntent.getForegroundService(c, code, i, flags);
        }
        return PendingIntent.getService(c, code, i, flags);
    }

    static void post(Context c, int id, Notification n) {
        try {
            ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(id, n);
        } catch (SecurityException ignored) {
        }
    }

    /** A quiet notification that lists the reminders still to come. */
    static void summary(Context c) {
        JSONArray a = all(c);
        StringBuilder s = new StringBuilder();
        int count = 0;
        for (int n = 0; n < a.length(); n++) {
            JSONObject o = a.optJSONObject(n);
            if (o == null || o.optBoolean("fired") || o.optLong("at") <= System.currentTimeMillis()) continue;
            if (count++ > 0) s.append('\n');
            s.append(when(o.optLong("at"))).append("  ").append(o.optString("t"));
            if (o.optString("f").length() > 0) s.append("  🎙");
        }
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (count == 0) {
            nm.cancel(2);
            return;
        }
        Notification.Builder b = builder(c, "zakazano", "Zakazani podsjetnici", NotificationManager.IMPORTANCE_LOW);
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Zakazani podsjetnici: " + count)
                .setContentText(s.toString().split("\n")[0])
                .setStyle(new Notification.BigTextStyle().bigText(s))
                .setOnlyAlertOnce(true)
                .setContentIntent(Tick.open(c));
        post(c, 2, b.build());
    }
}
