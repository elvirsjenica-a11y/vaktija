package ba.dubnice.vaktija33;

import android.content.Context;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

/** Prayer times handed over by the web page, stored so they work while the app is closed. */
final class Data {
    static final class Vakat {
        String name, time;
        long at;
        boolean minor;
    }

    int bg = 0xfff5f1ea, tx = 0xff4a2418, acc = 0xffc0714b, act = 0xfff1dccf;
    boolean notify = true;
    String tz = "device";
    List<Vakat> today = new ArrayList<>();
    Vakat next;
    String date = "";

    static void save(Context c, String json) {
        c.getSharedPreferences("vakat", 0).edit().putString("json", json).apply();
    }

    static Data load(Context c) {
        Data d = new Data();
        try {
            JSONObject o = new JSONObject(c.getSharedPreferences("vakat", 0).getString("json", "{}"));
            d.bg = color(o, "bg", d.bg);
            d.tx = color(o, "tx", d.tx);
            d.acc = color(o, "acc", d.acc);
            d.act = color(o, "act", d.act);
            d.notify = o.optBoolean("notify", true);
            String zone = o.optString("tz", "device");
            d.tz = zone;
            TimeZone tz = zone.equals("device") ? TimeZone.getDefault() : TimeZone.getTimeZone(zone);
            JSONObject days = o.getJSONObject("days");
            long now = System.currentTimeMillis();
            Calendar day = Calendar.getInstance(tz);
            d.today = read(days, day);
            d.date = day.get(Calendar.DAY_OF_MONTH) + "." + (day.get(Calendar.MONTH) + 1) + "." + day.get(Calendar.YEAR) + ".";
            for (Vakat v : d.today) {
                if (v.at > now) {
                    d.next = v;
                    break;
                }
            }
            if (d.next == null) {
                day.add(Calendar.DAY_OF_MONTH, 1);
                List<Vakat> tomorrow = read(days, day);
                if (!tomorrow.isEmpty()) d.next = tomorrow.get(0);
            }
        } catch (Exception ignored) {
        }
        return d;
    }

    private static int color(JSONObject o, String key, int fallback) {
        try {
            return android.graphics.Color.parseColor(o.getString(key));
        } catch (Exception e) {
            return fallback;
        }
    }

    private static List<Vakat> read(JSONObject days, Calendar day) throws Exception {
        List<Vakat> out = new ArrayList<>();
        int y = day.get(Calendar.YEAR), m = day.get(Calendar.MONTH), dd = day.get(Calendar.DAY_OF_MONTH);
        JSONArray rows = days.optJSONArray(y + "-" + (m + 1) + "-" + dd);
        if (rows == null) return out;
        for (int i = 0; i < rows.length(); i++) {
            JSONArray r = rows.getJSONArray(i);
            int min = r.getInt(1);
            Calendar t = (Calendar) day.clone();
            t.set(y, m, dd, min / 60, min % 60, 0);
            t.set(Calendar.MILLISECOND, 0);
            Vakat v = new Vakat();
            v.name = r.getString(0);
            v.time = String.format(java.util.Locale.ROOT, "%02d:%02d", min / 60, min % 60);
            v.minor = r.getInt(2) == 1;
            v.at = t.getTimeInMillis();
            out.add(v);
        }
        return out;
    }
}
