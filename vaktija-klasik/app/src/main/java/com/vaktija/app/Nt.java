package com.vaktija.app;

import android.app.Notification;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.util.ArrayList;
import java.util.List;

/** The notification with all prayer times: own background, letters, 200 colours that change by themselves, shortcut to the Qur'an. */
final class Nt {
    static final String[] FONTOVI = {"Arial (običan)", "Tanki (Calibri Light)", "Najtanji", "Uski (Arial Narrow)",
            "Srednji (Calibri)", "Debeli (Arial Black)", "Times New Roman", "Courier New", "Rukopis (Brush Script)", "Veseli (Comic Sans)"};
    static final String[] FAMILIJE = {"sans-serif", "sans-serif-light", "sans-serif-thin", "sans-serif-condensed",
            "sans-serif-medium", "sans-serif-black", "serif", "monospace", "cursive", "casual"};
    static final String[] EFEKTI = {"Bez efekta", "Meka sjena", "3D sjena", "Duboka 3D sjena", "Reljef (svijetli rub)",
            "Bijeli sjaj", "Zlatni sjaj", "Neon plavi"};
    static final float[][] SJ = {{0, 0, 0}, {2, 3, 6}, {5, 5, 0.01f}, {10, 10, 0.01f}, {-3, -3, 0.01f}, {0, 0, 18}, {0, 0, 18}, {0, 0, 26}};
    static final int[] SJB = {0, 0xaa000000, 0xff000000, 0xff222222, 0xffffffff, 0xffffffff, 0xffffc928, 0xff00e5ff};

    /** One of 200 colours: 20 hues in ten tones, from open and light to closed and dark. */
    static int kolor(int i) {
        i = ((i % 200) + 200) % 200;
        float[][] tone = {{.25f, 1f}, {.45f, 1f}, {.65f, 1f}, {.85f, 1f}, {1f, 1f}, {1f, .85f}, {1f, .7f}, {1f, .55f}, {1f, .4f}, {1f, .28f}};
        return android.graphics.Color.HSVToColor(new float[] {(i % 20) * 18f, tone[i / 20][0], tone[i / 20][1]}) | 0xff000000;
    }

    static final int W = 864, RH = 46, TW = 720, BOTTOM = 40;
    /** Letters start half a circle away, so they never have the colour of the background when both change. */
    static final int LETTERS = 110;
    static final int[] NBF = {R.id.nbf0, R.id.nbf1, R.id.nbf2, R.id.nbf3};
    static final int[] NTF = {R.id.ntf0, R.id.ntf1, R.id.ntf2, R.id.ntf3};
    static final int[] INTERVAL = {1, 2, 4, 8};

    static final class Cfg {
        int on = 1, bgcol, bgcyc, bgspd = 1, txcol, txcyc, txspd = 1, font, fx, size = 100, kuran = 1;
        /** Full width of the notification; whole height and side margin in dp; width of the letters in %; countdown in the bottom row. */
        int full = 1, hdp = 330, rub = 16, sir = 100, odb = 1;

        static Cfg load(Context c, Data d) {
            SharedPreferences p = c.getSharedPreferences("nt", 0);
            Cfg g = new Cfg();
            g.on = p.getInt("on", 1);
            g.bgcol = p.getInt("bgcol", d.bg);
            g.bgcyc = p.getInt("bgcyc", 0);
            g.bgspd = p.getInt("bgspd", 1);
            g.txcol = p.getInt("txcol", d.tx);
            g.txcyc = p.getInt("txcyc", 0);
            g.txspd = p.getInt("txspd", 1);
            g.font = p.getInt("font", 0);
            g.fx = p.getInt("fx", 0);
            g.size = p.getInt("size", 100);
            g.kuran = p.getInt("kuran", 1);
            g.full = p.getInt("full", 1);
            g.hdp = Math.max(160, Math.min(350, p.getInt("hdp", 330)));
            g.rub = p.getInt("rub", 16);
            g.sir = p.getInt("sir", 100);
            g.odb = p.getInt("odb", 1);
            return g;
        }

        void save(Context c) {
            c.getSharedPreferences("nt", 0).edit().putInt("on", on).putInt("bgcol", bgcol).putInt("bgcyc", bgcyc)
                    .putInt("bgspd", bgspd).putInt("txcol", txcol).putInt("txcyc", txcyc).putInt("txspd", txspd)
                    .putInt("font", font).putInt("fx", fx).putInt("size", size).putInt("kuran", kuran)
                    .putInt("full", full).putInt("hdp", hdp).putInt("rub", rub).putInt("sir", sir).putInt("odb", odb).apply();
        }
    }

    static boolean on(Context c) {
        return c.getSharedPreferences("nt", 0).getInt("on", 1) == 1;
    }

    /** Rows name/time; the index of the next prayer in [0]. Sample rows when the times are not stored yet. */
    static List<String[]> rows(Data d, int[] next) {
        List<String[]> r = new ArrayList<>();
        next[0] = -1;
        if (d.today != null && !d.today.isEmpty()) {
            for (Data.Vakat v : d.today) {
                if (d.next != null && v.at == d.next.at) next[0] = r.size();
                r.add(new String[] {v.name, v.time});
            }
        } else {
            String[][] s = {{"Zora", "05:27"}, {"Izlazak sunca", "07:05"}, {"Podne", "11:39"}, {"Ikindija", "13:47"}, {"Akšam", "16:09"}, {"Jacija", "17:37"}};
            for (String[] x : s) r.add(x);
            next[0] = 3;
        }
        return r;
    }

    private static Paint paint(Cfg g, float size, boolean bold, boolean shadow) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTypeface(Typeface.create(FAMILIJE[Math.max(0, Math.min(9, g.font))], bold ? Typeface.BOLD : Typeface.NORMAL));
        p.setTextSize(size);
        if (shadow) {
            int f = Math.max(0, Math.min(7, g.fx));
            p.setColor(SJB[f]);
            p.setShadowLayer(Math.max(0.5f, SJ[f][2] * 2f), SJ[f][0] * 2f, SJ[f][1] * 2f, SJB[f]);
        } else {
            p.setColor(0xffffffff);
        }
        return p;
    }

    /** Width of the notification card on this phone, in dp. */
    static float cardDp(Context c) {
        android.util.DisplayMetrics m = c.getResources().getDisplayMetrics();
        return Math.max(260, Math.min(m.widthPixels, m.heightPixels) / m.density - 28);
    }

    static boolean bottom(Cfg g) {
        return g.kuran == 1 || (g.full == 1 && g.odb == 1);
    }

    /** All prayer times one under another: white letters (mask) or the shadow of the letters. */
    static Bitmap table(Context c, Data d, Cfg g, boolean shadow) {
        int[] nx = new int[1];
        List<String[]> r = rows(d, nx);
        boolean f = g.full == 1;
        float k = TW / cardDp(c);
        int h = f ? Math.round((g.hdp - (bottom(g) ? BOTTOM : 0)) * k) : Math.round((r.size() * RH + 14) * TW / (float) W);
        float m = f ? g.rub * k : 26f * TW / W;
        float top = f ? 7 * k : 7f * TW / W;
        float rh = (h - 2 * top) / r.size();
        float ts = f ? Math.min(rh * 0.95f, rh * 0.68f * g.size / 100f) : 27f * TW / W * g.size / 100f;
        Bitmap b = Bitmap.createBitmap(TW, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        float sx = f ? g.sir / 100f : 1f;
        if (f) {
            for (int i = 0; i < r.size(); i++) {
                Paint p = paint(g, ts, true, false);
                float w = p.measureText((i == nx[0] ? "▶ " : "") + r.get(i)[0]) + p.measureText(r.get(i)[1]);
                sx = Math.min(sx, (TW - 2 * m - 12 * k) / w);
            }
        }
        for (int i = 0; i < r.size(); i++) {
            boolean n = i == nx[0];
            Paint p = paint(g, ts, n || f, shadow);
            p.setTextScaleX(sx);
            float y = top + i * rh + rh / 2f + ts * 0.35f;
            p.setTextAlign(Paint.Align.LEFT);
            cv.drawText((n ? "▶ " : "") + r.get(i)[0], m, y, p);
            p.setTextAlign(Paint.Align.RIGHT);
            cv.drawText(r.get(i)[1], TW - m, y, p);
        }
        return b;
    }

    /** The collapsed notification: the next prayer and its time. */
    static Bitmap title(Data d, Cfg g, boolean shadow) {
        int[] nx = new int[1];
        List<String[]> r = rows(d, nx);
        String[] v = r.get(Math.max(0, nx[0]));
        boolean f = g.full == 1;
        int h = f ? 150 : 72;
        Bitmap b = Bitmap.createBitmap(W, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        float ts = (f ? 56f : 34f) * g.size / 100f;
        Paint p = paint(g, ts, true, shadow);
        String t = v[0] + "  " + v[1];
        float m = f ? 40 : 26;
        if (f) p.setTextScaleX(Math.min(1f, (W - m - 340) / p.measureText(t)));
        cv.drawText(t, m, h / 2f + ts * 0.35f, p);
        return b;
    }

    private static void flip(Context c, RemoteViews v, int[] ids, Bitmap bm, boolean cyc, int spd, int stat, int from) {
        int sel = Math.max(0, Math.min(3, spd));
        for (int q = 0; q < 4; q++) {
            v.removeAllViews(ids[q]);
            v.setViewVisibility(ids[q], q == sel ? View.VISIBLE : View.GONE);
        }
        for (int q = 0; q < (cyc ? 200 : 1); q++) {
            RemoteViews ch = new RemoteViews(c.getPackageName(), R.layout.kim);
            ch.setImageViewBitmap(R.id.kim, bm);
            ch.setInt(R.id.kim, "setColorFilter", cyc ? kolor(q + from) : stat);
            v.addView(ids[sel], ch);
        }
    }

    private static void fill(Context c, RemoteViews v, Cfg g, Bitmap mask, Bitmap shade, Bitmap tiny) {
        v.setImageViewBitmap(R.id.nsz, mask);
        v.setInt(R.id.nsz, "setImageAlpha", 0);
        flip(c, v, NBF, tiny, g.bgcyc == 1, g.bgspd, g.bgcol | 0xff000000, 0);
        flip(c, v, NTF, mask, g.txcyc == 1, g.txspd, g.txcol | 0xff000000, LETTERS);
        if (shade != null) {
            v.setViewVisibility(R.id.nsh, View.VISIBLE);
            v.setImageViewBitmap(R.id.nsh, shade);
        } else {
            v.setViewVisibility(R.id.nsh, View.GONE);
        }
    }

    /** A little darker shade of the background, for the bottom row. */
    static int dark(int col) {
        return android.graphics.Color.rgb(android.graphics.Color.red(col) * 86 / 100, android.graphics.Color.green(col) * 86 / 100,
                android.graphics.Color.blue(col) * 86 / 100);
    }

    static PendingIntent kuran(Context c) {
        Intent i = new Intent(c, MainActivity.class).putExtra("otvori", "kuran")
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 2, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** Gives the builder the own look: small and big view. */
    static void style(Context c, Notification.Builder b, Data d) {
        Cfg g = Cfg.load(c, d);
        Bitmap tiny = Bitmap.createBitmap(4, 4, Bitmap.Config.ARGB_8888);
        tiny.eraseColor(0xffffffff);
        Bitmap mask = table(c, d, g, false);
        Bitmap shade = g.fx > 0 ? table(c, d, g, true) : null;
        RemoteViews big = new RemoteViews(c.getPackageName(), R.layout.nt_big);
        fill(c, big, g, mask, shade, tiny);
        big.setViewVisibility(R.id.nk, g.kuran == 1 ? View.VISIBLE : View.GONE);
        big.setTextColor(R.id.nk, g.txcyc == 1 ? 0xffffffff : (g.txcol | 0xff000000));
        long left = d.next != null ? d.next.at - System.currentTimeMillis() : 0;
        big.setViewVisibility(R.id.nbot, bottom(g) ? View.VISIBLE : View.GONE);
        big.setInt(R.id.nbot, "setBackgroundColor", g.full == 1 ? dark(g.bgcyc == 1 ? 0xff333333 : g.bgcol) : 0x40000000);
        big.setViewVisibility(R.id.nkc, g.full == 1 && g.odb == 1 ? View.VISIBLE : View.GONE);
        big.setTextColor(R.id.nkc, g.txcyc == 1 ? 0xffffffff : (g.txcol | 0xff000000));
        big.setChronometerCountDown(R.id.nkc, true);
        big.setChronometer(R.id.nkc, SystemClock.elapsedRealtime() + left, null, d.next != null);
        big.setOnClickPendingIntent(R.id.nk, kuran(c));

        RemoteViews small = new RemoteViews(c.getPackageName(), R.layout.nt_small);
        fill(c, small, g, title(d, g, false), g.fx > 0 ? title(d, g, true) : null, tiny);
        int[] ncf = {R.id.ncf0, R.id.ncf1, R.id.ncf2, R.id.ncf3};
        int sel = Math.max(0, Math.min(3, g.txspd));
        for (int q = 0; q < 4; q++) {
            small.removeAllViews(ncf[q]);
            small.setViewVisibility(ncf[q], q == sel ? View.VISIBLE : View.GONE);
        }
        for (int q = 0; q < (g.txcyc == 1 ? 200 : 1); q++) {
            RemoteViews ch = new RemoteViews(c.getPackageName(), NtRes.CD[Math.max(0, Math.min(9, g.font))][Math.max(0, Math.min(7, g.fx))]);
            ch.setTextColor(R.id.cd, g.txcyc == 1 ? kolor(q + LETTERS) : (g.txcol | 0xff000000));
            ch.setTextViewTextSize(R.id.cd, android.util.TypedValue.COMPLEX_UNIT_DIP, 22f * g.size / 100f);
            ch.setChronometerCountDown(R.id.cd, true);
            ch.setChronometer(R.id.cd, SystemClock.elapsedRealtime() + left, null, d.next != null);
            small.addView(ncf[sel], ch);
        }
        if (g.full != 1) b.setStyle(new Notification.DecoratedCustomViewStyle());
        b.setCustomContentView(small)
                .setCustomBigContentView(big);
    }
}
