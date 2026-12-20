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
    static final int N = 49;
    static final float ASP = 800f / 304f;

    /** All the choices of one widget, kept as plain numbers. */
    static final class Cfg {
        static Cfg ofKDefault() {
            Cfg g = new Cfg();
            g.v[KX] = 50;
            g.v[KY] = 50;
            g.v[KS] = 92;
            return g;
        }

        Cfg() {}

        Cfg(Cfg o) {
            v = o.v.clone();
        }

        int[] v = {0xff0f1822, 100, 0, 0,
                0xff1b2a3a, 100, 0, 0xffffffff, 5, 1, 100,
                0xff1565d8, 100, 0, 0xffffffff, 4, 1, 100,
                0xffe02424, 5, 1, 54, 62, 6, 100,
                1, 50, 83, 34, 0, 100, 1, 2, 1, 60,
                0, 1, 0, 1,
                0, 2632, 6, 1,
                0, 1, 0, 1, 0, 1};
        static final int BG = 0, BP = 1, BO = 2, BS = 3, L = 4, R = 11, AC = 18, AM = 19, SEC = 20, SPL = 21, HP = 22, MAR = 23, ZOOM = 24,
                KON = 25, KX = 26, KY = 27, KS = 28, KR = 29, KO = 30, KC = 31, KCOL = 32, KSP = 33, KGL = 34, TL = 35, TLS = 36, TR = 37, TRS = 38,
                KSRC = 39, KASP = 40, KFNT = 41, KBLD = 42,
                BCYC = 43, BSPD = 44, LCYC = 45, LSPD = 46, RCYC = 47, RSPD = 48;
        String key = "d0";
        // field offsets inside L or R
        static final int COL = 0, OP = 1, SHAPE = 2, TXT = 3, FONT = 4, FX = 5, SIZE = 6;

        String pack() {
            StringBuilder s = new StringBuilder();
            for (int i = 0; i < N; i++) s.append(i > 0 ? "," : "").append(v[i]);
            return s.toString();
        }

        static Cfg of(Context c, int id) {
            return of(c, "d" + id, new Cfg());
        }

        static Cfg ofQ(Context c, int id) {
            Cfg g = ofKDefault();
            g.v[KSRC] = 1;
            g.v[KASP] = 2344;
            g.v[KS] = 80;
            return of(c, "q" + id, g);
        }

        void saveAs(Context c) {
            prefs(c).edit().putString(key, pack()).apply();
        }

        static Cfg defaultsFor(String key) {
            Cfg g = key.startsWith("q") ? ofQDefault() : key.startsWith("k") ? ofKDefault() : new Cfg();
            g.key = key;
            return g;
        }

        static Cfg ofQDefault() {
            Cfg g = ofKDefault();
            g.v[KSRC] = 1;
            g.v[KASP] = 2344;
            g.v[KS] = 80;
            return g;
        }

        static Cfg ofK(Context c, int id) {
            Cfg g = new Cfg();
            g.v[KX] = 50;
            g.v[KY] = 50;
            g.v[KS] = 92;
            return of(c, "k" + id, g);
        }

        static Cfg of(Context c, String key, Cfg g) {
            String s = prefs(c).getString(key, null);
            if (s == null) {
                g.key = key;
                return g;
            }
            g = new Cfg(g);
            g.key = key;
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

        void saveK(Context c, int id) {
            prefs(c).edit().putString("k" + id, pack()).apply();
        }

        /** Left and right box as l,t,r,b in dp. */
        float[] rects(float w, float h) {
            float m = v[MAR], gap = 6;
            float ph = (h - 2 * m) * v[HP] / 100f;
            float t = (h - ph) / 2;
            if (v[KON] == 1 && v[HP] < 100) t = m;
            float b = t + ph;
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

    /** One of 200 colours: 20 hues in ten tones, from open and light to closed and dark. */
    static int kolor(int i) {
        i = ((i % 200) + 200) % 200;
        float[][] tone = {{.25f, 1f}, {.45f, 1f}, {.65f, 1f}, {.85f, 1f}, {1f, 1f}, {1f, .85f}, {1f, .7f}, {1f, .55f}, {1f, .4f}, {1f, .28f}};
        return android.graphics.Color.HSVToColor(new float[] {(i % 20) * 18f, tone[i / 20][0], tone[i / 20][1]}) | 0xff000000;
    }

    /** Colour sequence of the letters: 60 of the 200 colours (20 hues in three tones). */
    static int tkolor(int q) {
        return kolor((2 + 3 * ((q / 20) % 3)) * 20 + q % 20);
    }

    /** Box of the calligraphy inside the widget: left, top, width, height, and the size before turning (dp). */
    static float[] kbox(Cfg g, float w, float h) {
        float sw = g.v[Cfg.KS] / 100f * w, sh = sw / (g.v[Cfg.KASP] / 1000f);
        double th = Math.toRadians(g.v[Cfg.KR]);
        float cs = (float) Math.abs(Math.cos(th)), sn = (float) Math.abs(Math.sin(th));
        float bw = sw * cs + sh * sn, bh = sw * sn + sh * cs;
        float f = Math.min(1f, Math.min(w / bw, h / bh));
        sw *= f; sh *= f; bw *= f; bh *= f;
        float cx = Math.max(bw / 2, Math.min(w - bw / 2, g.v[Cfg.KX] / 100f * w));
        float cy = Math.max(bh / 2, Math.min(h - bh / 2, g.v[Cfg.KY] / 100f * h));
        return new float[] {cx - bw / 2, cy - bh / 2, bw, bh, sw, sh};
    }

    /** The picture of the chosen writing: white with transparency (or the shading of it); null when there is none. */
    static Bitmap source(Context c, Cfg g, boolean shade) {
        int src = g.v[Cfg.KSRC];
        android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options();
        o.inScaled = false;
        if (src == 2) {
            if (shade) return null;
            Bitmap b = android.graphics.BitmapFactory.decodeFile(new java.io.File(c.getFilesDir(), "ku" + g.key + ".png").getPath(), o);
            if (b != null) return maskify(b);
        } else if (src == 3) {
            if (shade) return null;
            String t = prefs(c).getString("kt" + g.key, "");
            if (t.trim().length() > 0) return textBitmap(t, g.v[Cfg.KFNT], g.v[Cfg.KBLD] == 1);
        } else if (src == 1) {
            return shade ? null : android.graphics.BitmapFactory.decodeResource(c.getResources(), R.drawable.kal2_mask, o);
        }
        if (src != 0) g.v[Cfg.KASP] = 2632;
        return android.graphics.BitmapFactory.decodeResource(c.getResources(), shade ? R.drawable.kal_shade : R.drawable.kal_mask, o);
    }

    /** A picture from the phone becomes a mask: its own transparency, else everything unlike its corner colour. */
    static Bitmap maskify(Bitmap b) {
        int w = b.getWidth(), h = b.getHeight();
        if (Math.max(w, h) > 900) {
            float f = 900f / Math.max(w, h);
            b = Bitmap.createScaledBitmap(b, Math.max(1, Math.round(w * f)), Math.max(1, Math.round(h * f)), true);
            w = b.getWidth();
            h = b.getHeight();
        }
        int[] px = new int[w * h];
        b.getPixels(px, 0, w, 0, 0, w, h);
        boolean alpha = false;
        for (int p : px) if ((p >>> 24) < 250) {
            alpha = true;
            break;
        }
        int bg = px[0];
        for (int i = 0; i < px.length; i++) {
            int p = px[i], a;
            if (alpha) {
                a = p >>> 24;
            } else {
                int d = Math.abs(((p >> 16) & 255) - ((bg >> 16) & 255)) + Math.abs(((p >> 8) & 255) - ((bg >> 8) & 255)) + Math.abs((p & 255) - (bg & 255));
                a = Math.min(255, d * 2);
            }
            px[i] = (a << 24) | 0xffffff;
        }
        Bitmap out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        out.setPixels(px, 0, w, 0, 0, w, h);
        return out;
    }

    /** Typed text drawn in white, lines centred. */
    static Bitmap textBitmap(String t, int font, boolean bold) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTypeface(Typeface.create(FAMILIJE[Math.max(0, Math.min(9, font))], bold ? Typeface.BOLD : Typeface.NORMAL));
        p.setTextSize(200);
        p.setColor(0xffffffff);
        p.setTextAlign(Paint.Align.CENTER);
        String[] lines = t.split("\n");
        float lh = p.descent() - p.ascent(), mw = 10;
        for (String l : lines) mw = Math.max(mw, p.measureText(l));
        int w = (int) Math.ceil(mw + 40), h = (int) Math.ceil(lh * lines.length + 20);
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        for (int i = 0; i < lines.length; i++) cv.drawText(lines[i], w / 2f, 10 - p.ascent() + i * lh, p);
        return b;
    }

    static float aspectOf(Bitmap b) {
        return b == null ? 2.632f : (float) b.getWidth() / b.getHeight();
    }

    /** The writing turned and sized to fit its box. */
    static Bitmap glyph(Context c, Cfg g, boolean shade, float[] b, float k, int deg) {
        Bitmap src = source(c, g, shade);
        if (src == null) return null;
        Bitmap out = Bitmap.createBitmap(Math.max(1, Math.round(b[2] * k)), Math.max(1, Math.round(b[3] * k)), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(out);
        cv.translate(out.getWidth() / 2f, out.getHeight() / 2f);
        cv.rotate(deg);
        Paint p = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG);
        cv.drawBitmap(src, null, new android.graphics.RectF(-b[4] * k / 2, -b[5] * k / 2, b[4] * k / 2, b[5] * k / 2), p);
        src.recycle();
        return out;
    }

    static void drawGlyph(Canvas cv, Context c, Cfg g, float w, float h, float k, int colour) {
        if (g.v[Cfg.KON] != 1) return;
        float[] b = kbox(g, w, h);
        Paint p = new Paint(Paint.FILTER_BITMAP_FLAG);
        p.setAlpha(g.v[Cfg.KO] * 255 / 100);
        p.setColorFilter(new android.graphics.PorterDuffColorFilter(colour, android.graphics.PorterDuff.Mode.SRC_ATOP));
        Bitmap m = glyph(c, g, false, b, k, g.v[Cfg.KR]);
        if (m != null) cv.drawBitmap(m, b[0] * k, b[1] * k, p);
        Bitmap sh = g.v[Cfg.KGL] > 0 ? glyph(c, g, true, b, k, g.v[Cfg.KR]) : null;
        if (sh != null) {
            Paint q = new Paint(Paint.FILTER_BITMAP_FLAG);
            q.setAlpha(g.v[Cfg.KO] * g.v[Cfg.KGL] * 255 / 10000);
            cv.drawBitmap(sh, b[0] * k, b[1] * k, q);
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
        return bitmap(g, wdp, hdp, k, alert, false);
    }

    /** White shape of the widget background (0) or of a box (1 left, 2 right), for the colour-changing layers. */
    static Bitmap shape(Cfg g, int which, float wdp, float hdp, float k) {
        int w = Math.max(1, (int) (wdp * k)), h = Math.max(1, (int) (hdp * k));
        Izgled z = new Izgled();
        z.boja = 0xffffffff;
        z.prozirnost = 100;
        if (which == 0) {
            z.oblik = g.v[Cfg.BO];
            return z.draw(w, h, k);
        }
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        float[] r = g.rects(wdp, hdp);
        int i = which - 1;
        z.oblik = g.v[(i == 0 ? Cfg.L : Cfg.R) + Cfg.SHAPE];
        int pw = Math.max(1, (int) ((r[4 * i + 2] - r[4 * i]) * k)), ph = Math.max(1, (int) ((r[4 * i + 3] - r[4 * i + 1]) * k));
        new Canvas(b).drawBitmap(z.draw(pw, ph, k), r[4 * i] * k, r[4 * i + 1] * k, null);
        return b;
    }

    static Bitmap bitmap(Cfg g, float wdp, float hdp, float k, boolean alert, boolean live) {
        int w = Math.max(1, (int) (wdp * k)), h = Math.max(1, (int) (hdp * k));
        Izgled bg = new Izgled();
        bg.boja = g.v[Cfg.BG];
        bg.prozirnost = g.v[Cfg.BP];
        bg.oblik = g.v[Cfg.BO];
        bg.stil = g.v[Cfg.BS];
        Bitmap b = (live && g.v[Cfg.BCYC] == 1) ? Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888) : bg.draw(w, h, k);
        Canvas cv = new Canvas(b);
        float[] r = g.rects(wdp, hdp);
        for (int i = 0; i < 2; i++) {
            if (live && g.v[i == 0 ? Cfg.LCYC : Cfg.RCYC] == 1 && !(i == 1 && alert)) continue;
            Izgled z = g.box(i == 0 ? Cfg.L : Cfg.R);
            if (i == 1 && alert) z.boja = g.v[Cfg.AC];
            int pw = Math.max(1, (int) ((r[4 * i + 2] - r[4 * i]) * k)), ph = Math.max(1, (int) ((r[4 * i + 3] - r[4 * i + 1]) * k));
            cv.drawBitmap(z.draw(pw, ph, k), r[4 * i] * k, r[4 * i + 1] * k, null);
        }
        return b;
    }

    /** The picture of the whole widget with sample text, for the editor. */
    static Bitmap preview(Context ctx, Cfg g, float wdp, float hdp, float k, boolean alert, String clock, String cd, String name, int kcol, int kcol2) {
        Cfg pc = new Cfg(g);
        if (g.v[Cfg.BCYC] == 1) pc.v[Cfg.BG] = kolor(kcol2);
        if (g.v[Cfg.LCYC] == 1) pc.v[Cfg.L + Cfg.COL] = kolor(kcol2 + 40);
        if (g.v[Cfg.RCYC] == 1) pc.v[Cfg.R + Cfg.COL] = kolor(kcol2 + 80);
        Bitmap b = bitmap(pc, wdp, hdp, k, alert);
        Canvas cv = new Canvas(b);
        float[] r = g.rects(wdp, hdp);
        for (int i = 0; i < 2; i++) {
            int o = i == 0 ? Cfg.L : Cfg.R;
            float bw = r[4 * i + 2] - r[4 * i], bh = r[4 * i + 3] - r[4 * i + 1];
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            p.setTypeface(Typeface.create(FAMILIJE[g.v[o + Cfg.FONT]], Typeface.NORMAL));
            p.setColor(g.v[i == 0 ? Cfg.TL : Cfg.TR] == 1 ? tkolor(kcol2) : g.v[o + Cfg.TXT]);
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
        drawGlyph(cv, ctx, g, wdp, hdp, k, kcol);
        return b;
    }

    static Bitmap previewK(Context ctx, Cfg g, float w, float h, float k, int colour) {
        Bitmap b = Bitmap.createBitmap(Math.max(1, (int) (w * k)), Math.max(1, (int) (h * k)), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        cv.drawColor(0xff2b3440);
        drawGlyph(cv, ctx, g, w, h, k, colour);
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

    static void glyphViews(Context c, RemoteViews v, Cfg g, float w, float h, float dens, PendingIntent click) {
            int[] kf = {R.id.kf0, R.id.kf1, R.id.kf2, R.id.kf3};
            int sel = Math.max(0, Math.min(3, g.v[Cfg.KSP]));
            boolean kon = g.v[Cfg.KON] == 1;
            v.setViewVisibility(R.id.kbox, kon ? android.view.View.VISIBLE : android.view.View.GONE);
            for (int q = 0; q < 4; q++) {
                v.removeAllViews(kf[q]);
                v.setViewVisibility(kf[q], q == sel ? android.view.View.VISIBLE : android.view.View.GONE);
            }
            if (kon) {
                float[] kb = kbox(g, w, h);
                v.setViewPadding(R.id.kbox, px(kb[0], dens), px(kb[1], dens), px(w - kb[0] - kb[2], dens), px(h - kb[1] - kb[3], dens));
                float kk = Math.min(dens, 420f / Math.max(kb[2], kb[3]));
                Bitmap mask = glyph(c, g, false, kb, kk, g.v[Cfg.KR]);
                boolean cyc = g.v[Cfg.KC] == 1;
                for (int q = 0; q < (cyc ? 200 : 1); q++) {
                    RemoteViews ch = new RemoteViews(c.getPackageName(), R.layout.kim);
                    ch.setImageViewBitmap(R.id.kim, mask);
                    ch.setInt(R.id.kim, "setColorFilter", kolor(cyc ? q : g.v[Cfg.KCOL]));
                    ch.setInt(R.id.kim, "setImageAlpha", g.v[Cfg.KO] * 255 / 100);
                    v.addView(kf[sel], ch);
                }
                Bitmap shadeBmp = g.v[Cfg.KGL] > 0 ? glyph(c, g, true, kb, kk, g.v[Cfg.KR]) : null;
                if (shadeBmp != null) {
                    v.setViewVisibility(R.id.ksh, android.view.View.VISIBLE);
                    v.setImageViewBitmap(R.id.ksh, shadeBmp);
                    v.setInt(R.id.ksh, "setImageAlpha", g.v[Cfg.KO] * g.v[Cfg.KGL] * 255 / 10000);
                } else {
                    v.setViewVisibility(R.id.ksh, android.view.View.GONE);
                }
                    v.setOnClickPendingIntent(kf[sel], click);
            }
    }

    /** A colour-changing layer: the same white shape tinted 200 ways, shown one after another. */
    static void layer(Context c, RemoteViews v, Cfg g, float w, float h, float k, int which, int[] ids, boolean on, int spd, int op, int unused) {
        int sel = Math.max(0, Math.min(3, spd));
        for (int q = 0; q < 4; q++) {
            v.removeAllViews(ids[q]);
            v.setViewVisibility(ids[q], on && q == sel ? android.view.View.VISIBLE : android.view.View.GONE);
        }
        if (!on) return;
        Bitmap shape = shape(g, which, w, h, k);
        for (int q = 0; q < 200; q++) {
            RemoteViews ch = new RemoteViews(c.getPackageName(), R.layout.kim);
            ch.setImageViewBitmap(R.id.kim, shape);
            ch.setInt(R.id.kim, "setColorFilter", kolor(q));
            ch.setInt(R.id.kim, "setImageAlpha", op * 255 / 100);
            v.addView(ids[sel], ch);
        }
    }

    static RemoteViews clockView(Context c, Data d, Cfg g, float lw, float lh, int color) {
        RemoteViews a = new RemoteViews(c.getPackageName(), DvoRes.CLK[g.v[Cfg.L + Cfg.FONT]][g.v[Cfg.L + Cfg.FX]]);
        a.setTextColor(R.id.clk, color);
        a.setTextViewTextSize(R.id.clk, TypedValue.COMPLEX_UNIT_DIP, fs(g, true, lw, lh));
        String f = g.v[Cfg.SEC] == 1 ? "HH:mm:ss" : "HH:mm";
        a.setCharSequence(R.id.clk, "setFormat24Hour", f);
        a.setCharSequence(R.id.clk, "setFormat12Hour", f);
        if (!d.tz.equals("device")) a.setString(R.id.clk, "setTimeZone", d.tz);
        return a;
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
            RemoteViews v = new RemoteViews(c.getPackageName(), DvoRes.TOP[g.v[Cfg.R + Cfg.FONT]][g.v[Cfg.R + Cfg.FX]]);
            v.setViewPadding(R.id.root, px(v0[0], dens), px(v0[1], dens), px(v0[0], dens), px(v0[1], dens));
            float k = Math.min(dens, 480f / Math.max(w, h));
            v.setImageViewBitmap(R.id.bg, bitmap(g, w, h, k, alert, true));
            layer(c, v, g, w, h, k, 0, new int[] {R.id.bf0, R.id.bf1, R.id.bf2, R.id.bf3}, g.v[Cfg.BCYC] == 1, g.v[Cfg.BSPD], g.v[Cfg.BP], g.v[Cfg.BG]);
            layer(c, v, g, w, h, k, 1, new int[] {R.id.pf0, R.id.pf1, R.id.pf2, R.id.pf3}, g.v[Cfg.LCYC] == 1, g.v[Cfg.LSPD], g.v[Cfg.L + Cfg.OP], g.v[Cfg.L + Cfg.COL]);
            layer(c, v, g, w, h, k, 2, new int[] {R.id.qf0, R.id.qf1, R.id.qf2, R.id.qf3}, g.v[Cfg.RCYC] == 1 && !alert, g.v[Cfg.RSPD], g.v[Cfg.R + Cfg.OP], g.v[Cfg.R + Cfg.COL]);
            float[] r = g.rects(w, h);
            v.setViewPadding(R.id.lbox, px(r[0], dens), px(r[1], dens), px(w - r[2], dens), px(h - r[3], dens));
            v.setViewPadding(R.id.rbox, px(r[4], dens), px(r[5], dens), px(w - r[6], dens), px(h - r[7], dens));
            float lw = r[2] - r[0], lh = r[3] - r[1], rw = r[6] - r[4], rh = r[7] - r[5];

            int[] lf = {R.id.lf0, R.id.lf1, R.id.lf2, R.id.lf3}, rf = {R.id.rf0, R.id.rf1, R.id.rf2, R.id.rf3};
            boolean tl = g.v[Cfg.TL] == 1, tr = g.v[Cfg.TR] == 1;
            int sl = Math.max(0, Math.min(3, g.v[Cfg.TLS])), sr = Math.max(0, Math.min(3, g.v[Cfg.TRS]));
            v.removeAllViews(R.id.lp);
            v.setViewVisibility(R.id.lp, tl ? android.view.View.GONE : android.view.View.VISIBLE);
            for (int q = 0; q < 4; q++) {
                v.removeAllViews(lf[q]);
                v.setViewVisibility(lf[q], tl && q == sl ? android.view.View.VISIBLE : android.view.View.GONE);
                v.removeAllViews(rf[q]);
                v.setViewVisibility(rf[q], tr && q == sr ? android.view.View.VISIBLE : android.view.View.GONE);
            }
            if (tl) {
                for (int q = 0; q < 60; q++) v.addView(lf[sl], clockView(c, d, g, lw, lh, tkolor(q)));
            } else {
                v.addView(R.id.lp, clockView(c, d, g, lw, lh, g.v[Cfg.L + Cfg.TXT]));
            }

            long left = d.next == null ? 0 : d.next.at - now;
            v.setViewVisibility(R.id.cd, tr ? android.view.View.GONE : android.view.View.VISIBLE);
            v.setTextColor(R.id.cd, g.v[Cfg.R + Cfg.TXT]);
            v.setTextViewTextSize(R.id.cd, TypedValue.COMPLEX_UNIT_DIP, fs(g, false, rw, rh));
            v.setChronometerCountDown(R.id.cd, true);
            v.setChronometer(R.id.cd, SystemClock.elapsedRealtime() + left, null, d.next != null);
            if (tr) {
                for (int q = 0; q < 60; q++) {
                    RemoteViews b = new RemoteViews(c.getPackageName(), DvoRes.CD[g.v[Cfg.R + Cfg.FONT]][g.v[Cfg.R + Cfg.FX]]);
                    b.setTextColor(R.id.cd, tkolor(q));
                    b.setTextViewTextSize(R.id.cd, TypedValue.COMPLEX_UNIT_DIP, fs(g, false, rw, rh));
                    b.setChronometerCountDown(R.id.cd, true);
                    b.setChronometer(R.id.cd, SystemClock.elapsedRealtime() + left, null, d.next != null);
                    v.addView(rf[sr], b);
                }
            }
            v.setTextViewText(R.id.nm, d.next == null ? "Vaktija" : d.next.name.toUpperCase());
            v.setTextColor(R.id.nm, g.v[Cfg.R + Cfg.TXT]);
            v.setTextViewTextSize(R.id.nm, TypedValue.COMPLEX_UNIT_DIP, rh * 0.18f);

            Intent i = new Intent(c, DvoPostavke.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
                    .setData(Uri.parse("vaktija://dvo/" + id));
            v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, id, i,
                    PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
            Intent ke = new Intent(c, DvoPostavke.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
                    .putExtra("tab", 5).setData(Uri.parse("vaktija://dvo/" + id + "/k"));
            glyphViews(c, v, g, w, h, dens, PendingIntent.getActivity(c, id + 100000, ke,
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
