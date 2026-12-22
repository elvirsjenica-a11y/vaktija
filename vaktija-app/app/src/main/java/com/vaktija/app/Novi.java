package com.vaktija.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

/** 10 digital 3D clocks and 10 transparent clocks (5 digital, 5 analogue), all with seconds. */
public class Novi extends AppWidgetProvider {
    public static class Dv1 extends Novi {}
    public static class Tv1 extends Novi {}
    public static class Dv2 extends Novi {}
    public static class Tv2 extends Novi {}
    public static class Dv3 extends Novi {}
    public static class Tv3 extends Novi {}
    public static class Dv4 extends Novi {}
    public static class Tv4 extends Novi {}
    public static class Dv5 extends Novi {}
    public static class Tv5 extends Novi {}
    public static class Dv6 extends Novi {}
    public static class Tv6 extends Novi {}
    public static class Dv7 extends Novi {}
    public static class Tv7 extends Novi {}
    public static class Dv8 extends Novi {}
    public static class Tv8 extends Novi {}
    public static class Dv9 extends Novi {}
    public static class Tv9 extends Novi {}
    public static class Dv10 extends Novi {}
    public static class Tv10 extends Novi {}

    static final int[] DV = {R.layout.dv1, R.layout.dv2, R.layout.dv3, R.layout.dv4, R.layout.dv5, R.layout.dv6, R.layout.dv7, R.layout.dv8, R.layout.dv9, R.layout.dv10};
    static final int[] TV = {R.layout.tv1, R.layout.tv2, R.layout.tv3, R.layout.tv4, R.layout.tv5, R.layout.tv6, R.layout.tv7, R.layout.tv8, R.layout.tv9, R.layout.tv10};
    static final int[] L = {R.id.l0, R.id.l1, R.id.l2, R.id.l3, R.id.l4, R.id.l5};
    static final float[] DS = {.8f, .8f, .8f, .8f, .8f, .8f, .8f, .8f, .8f, .8f};

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { updateAll(c); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { updateAll(c); }

    @SuppressWarnings("unchecked")
    static void updateAll(Context c) {
        Data d = Data.load(c);
        Class<?>[] dv = {Dv1.class, Dv2.class, Dv3.class, Dv4.class, Dv5.class, Dv6.class, Dv7.class, Dv8.class, Dv9.class, Dv10.class};
        Class<?>[] tv = {Tv1.class, Tv2.class, Tv3.class, Tv4.class, Tv5.class, Tv6.class, Tv7.class, Tv8.class, Tv9.class, Tv10.class};
        for (int i = 0; i < 10; i++) {
            upd(c, d, dv[i], DV[i], 6, true);
            upd(c, d, tv[i], TV[i], i < 5 ? 1 : 0, i < 5);
        }
    }

    private static void upd(Context c, Data d, Class<?> type, int layout, int layers, boolean text) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        for (int id : m.getAppWidgetIds(new ComponentName(c, type))) {
            RemoteViews v = new RemoteViews(c.getPackageName(), layout);
            if (text) {
                Bundle o = m.getAppWidgetOptions(id);
                int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
                int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
                for (int j = 0; j < layers; j++) {
                    if (d.tz != null && !d.tz.equals("device")) v.setString(L[j], "setTimeZone", d.tz);
                    if (w > 0 && h > 0)
                        v.setTextViewTextSize(L[j], TypedValue.COMPLEX_UNIT_DIP, Math.min(w / 4.6f, h / 1.25f) - (layers > 1 ? 4 : 0));
                }
            }
            Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
            m.updateAppWidget(id, v);
        }
    }
}
