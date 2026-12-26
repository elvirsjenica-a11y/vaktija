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
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Call to prayer at prayer time: plays the full adhan (and the dua after it), only announces it, or stays silent, per prayer. */
public class Ezan extends BroadcastReceiver {
    static final String FIRE = "com.vaktija.app.EZAN";

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (FIRE.equals(a)) {
            fire(c, i.getStringExtra("id"));
        } else {
            scheduleAll(c);
        }
    }

    static synchronized JSONArray list(Context c) {
        try {
            return new JSONArray(c.getSharedPreferences("ezan", 0).getString("list", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    private static void save(Context c, JSONArray a) {
        c.getSharedPreferences("ezan", 0).edit().putString("list", a.toString()).apply();
    }

    /** From the web page: [{id,label,at(ms),mode(ezan|obavijest|off),dova(bool),zora(bool)}]. */
    static synchronized void set(Context c, String json) {
        try {
            JSONArray a = new JSONArray(json);
            save(c, a);
            scheduleAll(c);
        } catch (JSONException ignored) {
        }
    }

    private static PendingIntent pi(Context c, String id) {
        return PendingIntent.getBroadcast(c, 7000 + Math.abs(id.hashCode() % 900), new Intent(c, Ezan.class).setAction(FIRE).putExtra("id", id),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static synchronized void scheduleAll(Context c) {
        JSONArray a = list(c);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        long now = System.currentTimeMillis();
        for (int n = 0; n < a.length(); n++) {
            JSONObject o = a.optJSONObject(n);
            if (o == null) continue;
            String id = o.optString("id");
            long at = o.optLong("at");
            while (at < now - 20000) at += 86400000L;
            try {
                o.put("at", at);
            } catch (JSONException ignored) {
            }
            PendingIntent p = pi(c, id);
            if ("off".equals(o.optString("mode"))) {
                am.cancel(p);
                continue;
            }
            try {
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, Tick.open(c)), p);
            } catch (SecurityException e) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            }
        }
        save(c, a);
    }

    static synchronized void fire(Context c, String id) {
        try {
            fire2(c, id);
        } catch (RuntimeException e) {
            notice(c, "Greška ezana: " + e, false);
        }
    }

    private static void fire2(Context c, String id) {
        JSONArray a = list(c);
        JSONObject o = null;
        for (int n = 0; n < a.length(); n++) {
            JSONObject x = a.optJSONObject(n);
            if (x != null && id != null && id.equals(x.optString("id"))) o = x;
        }
        if (o == null) return;
        String mode = o.optString("mode");
        try {
            o.put("at", o.optLong("at") + 86400000L);   // the same prayer again tomorrow, until the app refreshes the times
        } catch (JSONException ignored) {
        }
        save(c, a);
        scheduleAll(c);
        if ("ezan".equals(mode)) {
            Intent s = new Intent(c, EzanSvirac.class).putExtra("label", o.optString("label"))
                    .putExtra("dova", o.optBoolean("dova")).putExtra("zora", o.optBoolean("zora"));
            try {
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
                else c.startService(s);
                return;
            } catch (RuntimeException e) {
                // fall through to the plain announcement
            }
        }
        if (!"off".equals(mode)) notice(c, o.optString("label"), true);
    }

    static String info(Context c) {
        JSONArray a = list(c);
        StringBuilder sb = new StringBuilder();
        java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("dd.MM. HH:mm", java.util.Locale.getDefault());
        for (int n = 0; n < a.length(); n++) {
            JSONObject o = a.optJSONObject(n);
            if (o != null) sb.append(o.optString("label")).append(": ").append(f.format(new java.util.Date(o.optLong("at")))).append(" (").append(o.optString("mode")).append(")\n");
        }
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED)
            sb.append("Obavijesti nisu dozvoljene za aplikaciju!\n");
        return sb.length() == 0 ? "Nema zakazanih ezana." : sb.toString();
    }

    static void test(Context c, boolean dova, boolean zora) {
        Intent s = new Intent(c, EzanSvirac.class).putExtra("label", "proba").putExtra("dova", dova).putExtra("zora", zora);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
            else c.startService(s);
        } catch (RuntimeException e) {
            android.widget.Toast.makeText(c, "Ezan nije mogao krenuti: " + e, android.widget.Toast.LENGTH_LONG).show();
        }
    }

    static void channel(Context c, String id, String name, int imp) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm.getNotificationChannel(id) == null) {
                NotificationChannel ch = new NotificationChannel(id, name, imp);
                if (imp <= NotificationManager.IMPORTANCE_LOW) ch.setSound(null, null);
                nm.createNotificationChannel(ch);
            }
        }
    }

    static Notification.Builder builder(Context c, String chan) {
        return Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, chan) : new Notification.Builder(c);
    }

    static void notice(Context c, String label, boolean sound) {
        channel(c, "ezan_vrijeme", "Vrijeme namaza", NotificationManager.IMPORTANCE_HIGH);
        Notification.Builder b = builder(c, "ezan_vrijeme");
        b.setSmallIcon(R.drawable.ic_stat).setContentTitle("Nastupilo je vrijeme: " + label).setContentText("Vrijeme je za namaz")
                .setContentIntent(Tick.open(c)).setAutoCancel(true);
        if (Build.VERSION.SDK_INT < 26 && sound) b.setDefaults(Notification.DEFAULT_SOUND);
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(5000 + Math.abs(label.hashCode() % 500), b.build());
    }
}
