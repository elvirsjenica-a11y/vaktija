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
import android.widget.RemoteViews;

/** The calligraphy as a widget of its own: it can be placed and resized anywhere on the home screen. */
public class Kal extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        Tick.refresh(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        Tick.refresh(c);
    }

    @Override
    public void onDeleted(Context c, int[] ids) {
        SharedPreferences.Editor e = Dvo.prefs(c).edit();
        for (int id : ids) {
            e.remove("k" + id);
            new java.io.File(c.getFilesDir(), "kuk" + id + ".png").delete();
        }
        e.apply();
    }

    public static class Dva extends Kal {
        @Override
        public void onDeleted(Context c, int[] ids) {
            SharedPreferences.Editor e = Dvo.prefs(c).edit();
            for (int id : ids) {
                e.remove("q" + id);
                new java.io.File(c.getFilesDir(), "kuq" + id + ".png").delete();
            }
            e.apply();
        }
    }

    static void updateAll(Context c, Data d) {
        run(c, Kal.class, false);
        run(c, Dva.class, true);
    }

    private static void run(Context c, Class<?> cls, boolean q) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        float dens = c.getResources().getDisplayMetrics().density;
        for (int id : m.getAppWidgetIds(new ComponentName(c, cls))) {
            Dvo.Cfg g = q ? Dvo.Cfg.ofQ(c, id) : Dvo.Cfg.ofK(c, id);
            float w = 180, h = 70;
            Bundle o = m.getAppWidgetOptions(id);
            if (o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) > 0) {
                w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
                h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
            }
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.kal);
            Intent e = new Intent(c, DvoPostavke.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
                    .putExtra("kal", true).putExtra("q", q).setData(Uri.parse("vaktija://" + (q ? "kal2/" : "kal/") + id));
            PendingIntent click = PendingIntent.getActivity(c, id + (q ? 300000 : 200000), e,
                    PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            Dvo.glyphViews(c, v, g, w, h, dens, click);
            v.setOnClickPendingIntent(R.id.root, click);
            m.updateAppWidget(id, v);
        }
    }
}
