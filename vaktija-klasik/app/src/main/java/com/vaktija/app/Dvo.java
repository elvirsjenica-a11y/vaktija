package com.vaktija.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.widget.RemoteViews;

/** Widget 4x2: live clock on the left, countdown to the next prayer on the right (blue, red shortly before the prayer). */
public class Dvo extends AppWidgetProvider {
    static final String[] FONTOVI = {"Arial (običan)", "Tanki (Calibri Light)", "Najtanji", "Uski (Arial Narrow)",
            "Srednji (Calibri)", "Debeli (Arial Black)", "Times New Roman", "Courier New", "Rukopis (Brush Script)", "Veseli (Comic Sans)"};
    static final String[] FAMILIJE = {"sans-serif", "sans-serif-light", "sans-serif-thin", "sans-serif-condensed",
            "sans-serif-medium", "sans-serif-black", "serif", "monospace", "cursive", "casual"};
    static final String[] EFEKTI = {"Bez efekta", "Meka sjena", "3D sjena", "Duboka 3D sjena", "Reljef (svijetli rub)",
            "Bijeli sjaj", "Zlatni sjaj", "Neon plavi"};
    // dx, dy, radius, colour: the same numbers as in the layout files
    static final float[][] SJ = {{0, 0, 0}, {2, 3, 6}, {5, 5, 0.01f}, {10, 10, 0.01f}, {-3, -3, 0.01f}, {0, 0, 18}, {0, 0, 18}, {0, 0, 26}};
    static final int[] SJB = {0, 0xaa000000, 0xff000000, 0xff222222, 0xffffffff, 0xffffffff, 0xffffc928, 0xff00e5ff};
    static final int N = 25;

    /** All the choices of one widget, kept as plain numbers. */
    static final class Cfg {
        int[] v = {0xff0f1822, 100, 0, 0,
                0xff1b2a3a, 100, 0, 0xffffffff, 5, 1, 100,
                0xff1565d8, 100, 0, 0xffffffff, 4, 1, 100,
                0xffe02424, 5, 1, 54, 100, 6, 100};
        static final int BG = 0, BP = 1, BO = 2, BS = 3, L = 4, R = 11, AC = 18, AM = 19, SEC = 20, SPL = 21, HP = 22, MAR = 23, ZOOM = 24;
        // field offsets inside L or R
        static final int COL = 0, OP = 1, SHAPE = 2, TXT = 3, FONT = 4, FX = 5, SIZE = 6;

        String pack() {
            StringBuilder s = new StringBuilder();
            for (int i = 0; i < N; i++) s.append(i > 0 ? "," : "").append(v[i]);
            return s.toString();
        }

        static Cfg of(Context c, int id) {
            Cfg g = new Cfg();
            String s = prefs(c).getString("d" + id, null);
            if (s == null) return g;
            String[] p = s.split(",");
            try {
                for (int i = 0; i < N && i < p.length; i++) g.v[i] = Integer.parseInt(p[i]);
            } catch (NumberFormatException e) {
                return new Cfg();
            }
            return g;
        }

        void save(Context c, int id) {
            prefs(c).edit().putString("d" + id, pack()).apply();
        }

        /** Left and right box as l,t,r,b in dp. */
        float[] rects(float w, float h) {
            float m = v[MAR], gap = 6;
            float ph = (h - 2 * m) * v[HP] / 100f;
            float t = (h - ph) / 2, b = t + ph;
            float lw = (w - 2 * m - gap) * v[SPL] / 100f;
            return new float[] {m, t, m + lw, b, m + lw + gap, t, w - m, b};
        }

        Izgled box(int o) {
            Izgled z = new Izgled();
            z.boja = v[o + COL];
            z.prozirnost = v[o + OP];
            z.oblik = v[o + SHAPE];
            return z;
        }
    }

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("dvo", 0);
    }

    /** Text size in dp that fits the box. */
    static float fs(Cfg g, boolean clock, float bw, float bh) {
        float k = g.v[(clock ? Cfg.L : Cfg.R) + Cfg.SIZE] / 100f;
        if (clock) {
            float chars = g.v[Cfg.SEC] == 1 ? 8 : 5;
            return Math.min(bh * 0.6f, bw * 0.94f / (chars * 0.6f)) * k;
        }
        return Math.min(bh * 0.52f, bw * 0.94f / (7 * 0.6f)) * k;
    }

    static Bitmap bitmap(Cfg g, float wdp, float hdp, float k, boolean alert) {
        int w = Math.max(1, (int) (wdp * k)), h = Math.max(1, (int) (hdp * k));
        Izgled bg = new Izgled();
        bg.boja = g.v[Cfg.BG];
        bg.prozirnost = g.v[Cfg.BP];
        bg.oblik = g.v[Cfg.BO];
        bg.stil = g.v[Cfg.BS];
        Bitmap b = bg.draw(w, h, k);
        Canvas cv = new Canvas(b);
        float[] r = g.rects(wdp, hdp);
        for (int i = 0; i < 2; i++) {
            Izgled z = g.box(i == 0 ? Cfg.L : Cfg.R);
            if (i == 1 && alert) z.boja = g.v[Cfg.AC];
            int pw = Math.max(1, (int) ((r[4 * i + 2] - r[4 * i]) * k)), ph = Math.max(1, (int) ((r[4 * i + 3] - r[4 * i + 1]) * k));
            cv.drawBitmap(z.draw(pw, ph, k), r[4 * i] * k, r[4 * i + 1] * k, null);
        }
        return b;
    }

    /** The picture of the whole widget with sample text, for the editor. */
    static Bitmap preview(Cfg g, float wdp, float hdp, float k, boolean alert, String clock, String cd, String name) {
        Bitmap b = bitmap(g, wdp, hdp, k, alert);
        Canvas cv = new Canvas(b);
        float[] r = g.rects(wdp, hdp);
        for (int i = 0; i < 2; i++) {
            int o = i == 0 ? Cfg.L : Cfg.R;
            float bw = r[4 * i + 2] - r[4 * i], bh = r[4 * i + 3] - r[4 * i + 1];
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            p.setTypeface(Typeface.create(FAMILIJE[g.v[o + Cfg.FONT]], Typeface.NORMAL));
            p.setColor(g.v[o + Cfg.TXT]);
            p.setTextAlign(Paint.Align.CENTER);
            float size = fs(g, i == 0, bw, bh);
            p.setTextSize(size * k);
            int fx = g.v[o + Cfg.FX];
            if (fx > 0) p.setShadowLayer(SJ[fx][2] * k / 2.75f, SJ[fx][0] * k / 2.75f, SJ[fx][1] * k / 2.75f, SJB[fx]);
            float cx = (r[4 * i] + r[4 * i + 2]) / 2 * k, top = r[4 * i + 1] * k;
            if (i == 0) {
                cv.drawText(clock, cx, top + bh * k / 2 + size * k * 0.35f, p);
            } else {
                float ns = bh * 0.18f;
                Paint q = new Paint(p);
                q.setShadowLayer(0, 0, 0, 0);
                q.setTextSize(ns * k);
                cv.drawText(name, cx, top + ns * k * 1.15f, q);
                float hh = bh - ns * 1.3f;
                cv.drawText(cd, cx, top + ns * 1.3f * k + hh * k / 2 + size * k * 0.35f, p);
            }
        }
        return b;
    }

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
        SharedPreferences.Editor e = prefs(c).edit();
        for (int id : ids) e.remove("d" + id);
        e.apply();
    }

    /** When the box should turn red (the earliest of all widgets), or 0. */
    static long alertAt(Context c, Data d) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null || d.next == null) return 0;
        long best = 0, now = System.currentTimeMillis();
        for (int id : m.getAppWidgetIds(new ComponentName(c, Dvo.class))) {
            long t = d.next.at - Cfg.of(c, id).v[Cfg.AM] * 60000L;
            if (t > now + 1000 && (best == 0 || t < best)) best = t;
        }
        return best;
    }

    static void updateAll(Context c, Data d) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        float dens = c.getResources().getDisplayMetrics().density;
        for (int id : m.getAppWidgetIds(new ComponentName(c, Dvo.class))) {
            Cfg g = Cfg.of(c, id);
            float[] v0;
            float w = 250, h = 110;
            Bundle o = m.getAppWidgetOptions(id);
            if (o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) > 0) {
                w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
                h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
            }
            float full = w, fullH = h;
            w = full * g.v[Cfg.ZOOM] / 100f;
            h = fullH * g.v[Cfg.ZOOM] / 100f;
            v0 = new float[] {(full - w) / 2, (fullH - h) / 2};
            long now = System.currentTimeMillis();
            boolean alert = d.next != null && d.next.at > now && d.next.at - now <= g.v[Cfg.AM] * 60000L;
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.dvo);
            v.setViewPadding(R.id.root, px(v0[0], dens), px(v0[1], dens), px(v0[0], dens), px(v0[1], dens));
            float k = Math.min(dens, 480f / Math.max(w, h));
            v.setImageViewBitmap(R.id.bg, bitmap(g, w, h, k, alert));
            float[] r = g.rects(w, h);
            v.setViewPadding(R.id.lbox, px(r[0], dens), px(r[1], dens), px(w - r[2], dens), px(h - r[3], dens));
            v.setViewPadding(R.id.rbox, px(r[4], dens), px(r[5], dens), px(w - r[6], dens), px(h - r[7], dens));
            float lw = r[2] - r[0], lh = r[3] - r[1], rw = r[6] - r[4], rh = r[7] - r[5];

            RemoteViews a = new RemoteViews(c.getPackageName(), DvoRes.CLK[g.v[Cfg.L + Cfg.FONT]][g.v[Cfg.L + Cfg.FX]]);
            a.setTextColor(R.id.clk, g.v[Cfg.L + Cfg.TXT]);
            a.setTextViewTextSize(R.id.clk, TypedValue.COMPLEX_UNIT_DIP, fs(g, true, lw, lh));
            String f = g.v[Cfg.SEC] == 1 ? "HH:mm:ss" : "HH:mm";
            a.setCharSequence(R.id.clk, "setFormat24Hour", f);
            a.setCharSequence(R.id.clk, "setFormat12Hour", f);
            if (!d.tz.equals("device")) a.setString(R.id.clk, "setTimeZone", d.tz);
            v.removeAllViews(R.id.lh);
            v.addView(R.id.lh, a);

            RemoteViews b = new RemoteViews(c.getPackageName(), DvoRes.CD[g.v[Cfg.R + Cfg.FONT]][g.v[Cfg.R + Cfg.FX]]);
            b.setTextColor(R.id.cd, g.v[Cfg.R + Cfg.TXT]);
            b.setTextViewTextSize(R.id.cd, TypedValue.COMPLEX_UNIT_DIP, fs(g, false, rw, rh));
            long left = d.next == null ? 0 : d.next.at - now;
            b.setChronometerCountDown(R.id.cd, true);
            b.setChronometer(R.id.cd, SystemClock.elapsedRealtime() + left, null, d.next != null);
            v.removeAllViews(R.id.rh);
            v.addView(R.id.rh, b);
            v.setTextViewText(R.id.nm, d.next == null ? "Vaktija" : d.next.name.toUpperCase());
            v.setTextColor(R.id.nm, g.v[Cfg.R + Cfg.TXT]);
            v.setTextViewTextSize(R.id.nm, TypedValue.COMPLEX_UNIT_DIP, rh * 0.18f);

            Intent i = new Intent(c, DvoPostavke.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
                    .setData(Uri.parse("vaktija://dvo/" + id));
            v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, id, i,
                    PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
            v.setViewPadding(R.id.gbox, px((r[2] + r[4]) / 2 - 15, dens), 0, 0, px(h - r[3] + 2, dens));
            v.setOnClickPendingIntent(R.id.gear, Tick.open(c));
            m.updateAppWidget(id, v);
        }
    }

    private static int px(float dp, float dens) {
        return Math.max(0, Math.round(dp * dens));
    }
}
