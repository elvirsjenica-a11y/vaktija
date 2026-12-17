package com.vaktija.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

/** Transparent digital clocks: only the digits. A tap changes their size. */
public class Prozirni extends AppWidgetProvider {
    private static final String ZOOM = "com.vaktija.app.ZOOM";
    static final float[] SIZES = {0.55f, 0.7f, 0.85f, 1f, 0.4f};

    public static class P1 extends Prozirni {}
    public static class P2 extends Prozirni {}
    public static class P3 extends Prozirni {}
    public static class P4 extends Prozirni {}
    public static class P5 extends Prozirni {}
    public static class S1 extends Prozirni {}
    public static class S2 extends Prozirni {}
    public static class S3 extends Prozirni {}
    public static class S4 extends Prozirni {}
    public static class S5 extends Prozirni {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("satovi", 0);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (ZOOM.equals(i.getAction())) {
            int id = i.getIntExtra("id", 0);
            int next = (prefs(c).getInt("v" + id, 1) + 1) % SIZES.length;
            prefs(c).edit().putInt("v" + id, next).apply();
            updateAll(c, Data.load(c));
            return;
        }
        super.onReceive(c, i);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        updateAll(c, Data.load(c));
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle options) {
        updateAll(c, Data.load(c));
    }

    @Override
    public void onDeleted(Context c, int[] ids) {
        SharedPreferences.Editor e = prefs(c).edit();
        SharedPreferences.Editor looks = Izgled.prefs(c).edit();
        for (int id : ids) {
            e.remove("v" + id).remove("c" + id);
            looks.remove("i" + id);
        }
        e.apply();
        looks.apply();
    }

    static void updateAll(Context c, Data d) {
        update(c, d, P1.class, R.layout.p1, false);
        update(c, d, P2.class, R.layout.p2, false);
        update(c, d, P3.class, R.layout.p3, false);
        update(c, d, P4.class, R.layout.p4, false);
        update(c, d, P5.class, R.layout.p5, false);
        update(c, d, S1.class, R.layout.s1, true);
        update(c, d, S2.class, R.layout.s2, true);
        update(c, d, S3.class, R.layout.s3, true);
        update(c, d, S4.class, R.layout.s4, true);
        update(c, d, S5.class, R.layout.s5, true);
    }

    private static void update(Context c, Data d, Class<?> type, int layout, boolean seconds) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        for (int id : m.getAppWidgetIds(new ComponentName(c, type))) {
            RemoteViews v = new RemoteViews(c.getPackageName(), layout);
            if (!d.tz.equals("device")) v.setString(R.id.clk, "setTimeZone", d.tz);
            Izgled z = Izgled.of(c, id);
            if (z != null) {
                z.apply(c, v, id, 180, 70);
                v.setTextColor(R.id.clk, z.text());
            } else {
                v.setViewVisibility(R.id.bg, android.view.View.GONE);
            }
            if (prefs(c).contains("c" + id)) v.setTextColor(R.id.clk, prefs(c).getInt("c" + id, -1));
            Bundle o = m.getAppWidgetOptions(id);
            int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
            int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
            if (w > 0 && h > 0) {
                float max = Math.min(w / (seconds ? 5.0f : 3.1f), h / 1.3f);
                v.setTextViewTextSize(R.id.clk, TypedValue.COMPLEX_UNIT_DIP,
                        max * SIZES[prefs(c).getInt("v" + id, 1) % SIZES.length]);
            }
            Intent zoom = new Intent(c, type).setAction(ZOOM).putExtra("id", id)
                    .setData(Uri.parse("sat://" + id));
            v.setOnClickPendingIntent(R.id.root, PendingIntent.getBroadcast(c, id, zoom,
                    PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
            m.updateAppWidget(id, v);
        }
    }
}
