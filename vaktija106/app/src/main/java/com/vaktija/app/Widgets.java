package com.vaktija.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.SystemClock;
import android.widget.RemoteViews;

/** Five widget sizes, all drawn from the same stored times. */
public final class Widgets {
    public static class Base extends AppWidgetProvider {
        @Override
        public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
            Tick.refresh(c);
        }

        @Override
        public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle options) {
            Tick.refresh(c);
        }

        @Override
        public void onDeleted(Context c, int[] ids) {
            SharedPreferences.Editor e = Izgled.prefs(c).edit();
            for (int id : ids) e.remove("i" + id);
            e.apply();
        }
    }

    public static class Mali extends Base {}
    public static class Red extends Base {}
    public static class Kvadrat extends Base {}
    public static class Srednji extends Base {}
    public static class Veliki extends Base {}
    public static class Duga extends Base {}
    public static class Zora extends Base {}
    public static class More extends Base {}
    public static class Sat1 extends Base {}
    public static class Sat2 extends Base {}
    public static class Sat3 extends Base {}
    public static class Sat4 extends Base {}
    public static class Sat5 extends Base {}
    public static class An1 extends Base {}
    public static class An2 extends Base {}
    public static class An3 extends Base {}
    public static class An4 extends Base {}
    public static class An5 extends Base {}
    public static class An6 extends Base {}
    public static class An7 extends Base {}
    public static class An8 extends Base {}
    public static class An9 extends Base {}
    public static class An10 extends Base {}


    static void updateAll(Context c, Data d) {
        update(c, d, Mali.class, R.layout.w1);
        update(c, d, Red.class, R.layout.w2);
        update(c, d, Kvadrat.class, R.layout.w3);
        update(c, d, Srednji.class, R.layout.w4);
        update(c, d, Veliki.class, R.layout.w5);
        update(c, d, Duga.class, R.layout.v1);
        update(c, d, Zora.class, R.layout.v2);
        update(c, d, More.class, R.layout.v3);
        clock(c, d, Sat1.class, R.layout.c1);
        clock(c, d, Sat2.class, R.layout.c2);
        clock(c, d, Sat3.class, R.layout.c3);
        clock(c, d, Sat4.class, R.layout.c4);
        clock(c, d, Sat5.class, R.layout.c5);
        analog(c, d, An1.class, R.layout.a1);
        analog(c, d, An2.class, R.layout.a2);
        analog(c, d, An3.class, R.layout.a3);
        analog(c, d, An4.class, R.layout.a4);
        analog(c, d, An5.class, R.layout.a5);
        analog(c, d, An6.class, R.layout.a6);
        analog(c, d, An7.class, R.layout.a7);
        analog(c, d, An8.class, R.layout.a8);
        analog(c, d, An9.class, R.layout.a9);
        analog(c, d, An10.class, R.layout.a10);
        Prozirni.updateAll(c, d);
        Dvo.updateAll(c, d);
        Kal.updateAll(c, d);
        Novi.updateAll(c);
    }

    private static void analog(Context c, Data d, Class<?> type, int layout) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        int[] ids = m.getAppWidgetIds(new ComponentName(c, type));
        if (ids.length == 0) return;
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), layout);
            Izgled z = Izgled.of(c, id);
            if (z != null) z.apply(c, v, id, 110, 110);
            else v.setViewVisibility(R.id.bg, android.view.View.GONE);
            if (!d.tz.equals("device")) v.setString(R.id.ac, "setTimeZone", d.tz);
            v.setOnClickPendingIntent(R.id.ac, Tick.open(c));
            m.updateAppWidget(id, v);
        }
    }

    private static void clock(Context c, Data d, Class<?> type, int layout) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        int[] ids = m.getAppWidgetIds(new ComponentName(c, type));
        if (ids.length == 0) return;
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), layout);
            Izgled z = Izgled.of(c, id);
            if (z != null) {
                z.apply(c, v, id, 180, 110);
            } else {
                v.setImageViewResource(R.id.bg, R.drawable.bg);
                v.setInt(R.id.bg, "setColorFilter", d.bg);
            }
            v.setOnClickPendingIntent(R.id.root, Tick.open(c));
            v.setTextColor(R.id.clk, z != null ? z.text() : d.tx);
            if (!d.tz.equals("device")) v.setString(R.id.clk, "setTimeZone", d.tz);
            if (layout != R.layout.c1 && layout != R.layout.c2) {
                v.setTextColor(R.id.dt, z != null ? z.accent() : d.acc);
                if (!d.tz.equals("device")) v.setString(R.id.dt, "setTimeZone", d.tz);
            }
            m.updateAppWidget(id, v);
        }
    }

    private static void update(Context c, Data d, Class<?> type, int layout) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        int[] ids = m.getAppWidgetIds(new ComponentName(c, type));
        if (ids.length == 0) return;
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), layout);
            // the colour-changing widgets keep their own background, with light text
            boolean fade = layout == R.layout.v1 || layout == R.layout.v2 || layout == R.layout.v3;
            Izgled z = fade ? new Izgled() : Izgled.of(c, id);
            int tx = z != null ? z.text() : d.tx;
            int acc = z != null ? z.accent() : d.acc;
            int act = z != null ? (z.text() & 0x00ffffff) | 0x40000000 : d.act;
            if (z != null) {
                z.apply(c, v, id, 250, layout == R.layout.w5 || layout == R.layout.v3 ? 250 : 110);
            } else {
                v.setImageViewResource(R.id.bg, R.drawable.bg);
                v.setInt(R.id.bg, "setColorFilter", d.bg);
            }
            v.setOnClickPendingIntent(R.id.root, Tick.open(c));
            boolean single = layout == R.layout.w1 || layout == R.layout.w3 || layout == R.layout.v1;
            if (single || layout == R.layout.w4 || layout == R.layout.w5 || layout == R.layout.v2 || layout == R.layout.v3) {
                if (d.next != null) {
                    String name = d.next.name.toUpperCase();
                    v.setTextViewText(R.id.name, single ? name : name + "  " + d.next.time);
                    v.setTextColor(R.id.name, acc);
                } else {
                    v.setTextViewText(R.id.name, "Otvorite Vaktiju");
                    v.setTextColor(R.id.name, tx);
                }
            }
            if (single) {
                v.setTextViewText(R.id.time, d.next == null ? "--:--" : d.next.time);
                v.setTextColor(R.id.time, tx);
            }
            if (layout == R.layout.w3 || layout == R.layout.w4 || layout == R.layout.w5 || layout == R.layout.v1 || layout == R.layout.v2 || layout == R.layout.v3) {
                long left = d.next == null ? 0 : d.next.at - System.currentTimeMillis();
                v.setChronometerCountDown(R.id.cd, true);
                v.setChronometer(R.id.cd, SystemClock.elapsedRealtime() + left, null, d.next != null);
                v.setTextColor(R.id.cd, tx);
            }
            if (layout == R.layout.w2 || layout == R.layout.w4 || layout == R.layout.v2) {
                v.removeAllViews(R.id.cols);
                for (Data.Vakat x : d.today) {
                    if (x.minor) continue;
                    RemoteViews col = new RemoteViews(c.getPackageName(), R.layout.col);
                    int color = d.next != null && x.at == d.next.at ? acc : tx;
                    col.setTextViewText(R.id.n, x.name);
                    col.setTextViewText(R.id.t, x.time);
                    col.setTextColor(R.id.n, color);
                    col.setTextColor(R.id.t, color);
                    v.addView(R.id.cols, col);
                }
            }
            if (layout == R.layout.w5 || layout == R.layout.v3) {
                v.setTextViewText(R.id.date, d.date);
                v.setTextColor(R.id.date, tx);
                v.removeAllViews(R.id.list);
                for (Data.Vakat x : d.today) {
                    RemoteViews row = new RemoteViews(c.getPackageName(), R.layout.row);
                    boolean now = d.next != null && x.at == d.next.at;
                    row.setTextViewText(R.id.n, x.name);
                    row.setTextViewText(R.id.t, x.time);
                    row.setTextColor(R.id.n, tx);
                    row.setTextColor(R.id.t, tx);
                    if (now) row.setInt(R.id.line, "setBackgroundColor", act);
                    v.addView(R.id.list, row);
                }
            }
            m.updateAppWidget(id, v);
        }
    }
}
