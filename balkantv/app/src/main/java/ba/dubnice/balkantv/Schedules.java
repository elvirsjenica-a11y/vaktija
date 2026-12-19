package ba.dubnice.balkantv;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/** Zakazana snimanja (čuvaju se u podešavanjima). */
public class Schedules {

    public static class Item {
        public long id;
        public String url, name, ua, ref;
        public long start;   // ms
        public int minutes;
    }

    public static List<Item> all(Context c) {
        List<Item> l = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(new Store(c).get("schedules", "[]"));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                Item it = new Item();
                it.id = o.getLong("id");
                it.url = o.getString("url");
                it.name = o.optString("name");
                it.ua = o.optString("ua", null);
                it.ref = o.optString("ref", null);
                it.start = o.getLong("start");
                it.minutes = o.getInt("min");
                l.add(it);
            }
        } catch (Exception ignored) { }
        java.util.Collections.sort(l, (x, y) -> Long.compare(x.start, y.start));
        return l;
    }

    private static void save(Context c, List<Item> l) {
        JSONArray a = new JSONArray();
        try {
            for (Item it : l) {
                JSONObject o = new JSONObject();
                o.put("id", it.id); o.put("url", it.url); o.put("name", it.name);
                if (it.ua != null) o.put("ua", it.ua);
                if (it.ref != null) o.put("ref", it.ref);
                o.put("start", it.start); o.put("min", it.minutes);
                a.put(o);
            }
        } catch (Exception ignored) { }
        new Store(c).put("schedules", a.toString());
    }

    public static void add(Context c, Channel ch, long start, int minutes) {
        List<Item> l = all(c);
        Item it = new Item();
        it.id = System.currentTimeMillis();
        it.url = ch.url;
        it.name = ch.name;
        it.ua = ch.userAgent != null ? ch.userAgent : new Store(c).userAgent();
        it.ref = ch.referer;
        it.start = start;
        it.minutes = minutes;
        l.add(it);
        save(c, l);
        arm(c, it);
    }

    public static void remove(Context c, long id) {
        List<Item> l = all(c);
        for (int i = l.size() - 1; i >= 0; i--) {
            if (l.get(i).id == id) {
                cancel(c, l.get(i));
                l.remove(i);
            }
        }
        save(c, l);
    }

    public static Item get(Context c, long id) {
        for (Item it : all(c)) if (it.id == id) return it;
        return null;
    }

    private static PendingIntent pi(Context c, Item it) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.putExtra("id", it.id);
        return PendingIntent.getBroadcast(c, (int) (it.id % Integer.MAX_VALUE), i,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    public static void arm(Context c, Item it) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = pi(c, it);
        long t = Math.max(it.start, System.currentTimeMillis() + 2000);
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
            } else {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
            }
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
        }
    }

    private static void cancel(Context c, Item it) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        am.cancel(pi(c, it));
    }

    /** Poslije paljenja uređaja ponovo postavi sve buduće alarme. */
    public static void rearm(Context c) {
        List<Item> keep = new ArrayList<>();
        long now = System.currentTimeMillis();
        for (Item it : all(c)) {
            if (it.start + it.minutes * 60000L > now) { keep.add(it); arm(c, it); }
        }
        save(c, keep);
    }
}
