package com.vaktija.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.net.Uri;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

/** 10 digital 3D clocks and 10 transparent clocks (5 digital, 5 analogue), all with seconds. A tap opens the settings. */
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

    static final int[] TV_ANALOG_LAYOUT = {R.layout.tv6, R.layout.tv7, R.layout.tv8, R.layout.tv9, R.layout.tv10};
    static final String[] FONT_FAM = {"sans-serif-black", "sans-serif-condensed", "monospace", "serif", "sans-serif-thin", "sans-serif-light", "sans-serif-medium", "cursive", "casual", "serif-monospace", "sans-serif-condensed-light", "sans-serif"};
    static final String[] FONT_NAME = {"Crni (Arial Black)", "Uski (Arial Narrow)", "Mašinski (Courier)", "Serif (Times)", "Najtanji", "Laki (Calibri Light)", "Srednji (Calibri)", "Rukopis (Cursive)", "Razigrani (Comic)", "Serif mašinski (Consolas)", "Uski laki", "Obični (Arial)"};
    static final int[][] DIRS = {{1, 1}, {-1, 1}, {1, -1}, {-1, -1}, {0, 1}, {0, -1}, {1, 0}, {-1, 0}};
    static final String[] DIR_NAME = {"dolje desno", "dolje lijevo", "gore desno", "gore lijevo", "dolje", "gore", "desno", "lijevo"};
    static final String[] SHAPE_NAME = {"Pravougaonik", "Zaobljeni", "Tableta", "Elipsa", "Jako zaobljeni", "Kosi", "Šestougao", "Osmougao", "Strelica", "Dijamant", "Odsječeni uglovi", "List", "Blago zaobljeni", "Veliki radijus", "Jaje", "Brdo", "Tanka ploča", "Dvostruki okvir", "Isprekidani okvir", "Tačkasti okvir", "Debeli okvir", "Ridge okvir", "Groove okvir", "Tanki unutarnji okvir", "Svijetleći okvir", "Trapez", "Jastuk", "List 2", "Jezičak", "Staklo"};
    static final int[] DEF_FONT = {0, 1, 2, 3, 6, 11, 1, 3, 2, 0, 4, 5, 11, 1, 2};
    static final int[] DEF_FC = {0xFFFFFFFF, 0xFFFFE066, 0xFF7CFFB2, 0xFFFFB3D9, 0xFF9AD8FF, 0xFFFFD0A0, 0xFFE0C8FF, 0xFFFFFFFF, 0xFFB8FF6A, 0xFFFF9A8A, 0xFFFFFFFF, 0xFFFFE9A8, 0xFFBDF5FF, 0xFFFFD1E8, 0xFFC9FFC9};
    static final int[] DEF_SC = {0xFF2E3A8C, 0xFFB8580A, 0xFF0B7A4A, 0xFFA01E64, 0xFF12507E, 0xFF8A3E12, 0xFF5A2E9E, 0xFFB01E1E, 0xFF3E7A0A, 0xFF6E1010, 0xFF000000, 0xFF000000, 0xFF000000, 0xFF000000, 0xFF000000};
    static final int[] DEF_DIR = {0, 1, 0, 2, 3, 0, 4, 6, 1, 0, 0, 0, 0, 0, 0};

    /** Index 0-9 = Dv1-10, 10-14 = Tv1-5 (configurable digital), 15-19 = Tv6-10 (analogue). */
    static int typeOf(Context c, int id) {
        AppWidgetProviderInfo i = AppWidgetManager.getInstance(c).getAppWidgetInfo(id);
        if (i == null) return 0;
        String n = i.provider.getClassName();
        int p = n.lastIndexOf('$');
        String s = n.substring(p + 1);
        int k = Integer.parseInt(s.substring(2));
        if (s.startsWith("Dv")) return k - 1;
        return 9 + k;  /* Tv1-5 -> 10-14, Tv6-10 -> 15-19 */
    }

    static boolean analog(int t) { return t >= 15; }

    static final class Cfg {
        int font, fc, sc, bc, ba, shp, lvl, dir, dep, stp, wp, hp;

        static Cfg load(Context c, int id, int t) {
            SharedPreferences p = c.getSharedPreferences("novi", 0);
            Cfg g = new Cfg();
            String k = id + "_";
            int tt = Math.min(t, 14);
            g.font = p.getInt(k + "font", analog(t) ? 0 : DEF_FONT[tt]);
            g.fc = p.getInt(k + "fc", analog(t) ? 0xFFFFFFFF : DEF_FC[tt]);
            g.sc = p.getInt(k + "sc", analog(t) ? 0xFF000000 : DEF_SC[tt]);
            g.bc = p.getInt(k + "bc", 0xFF204060);
            g.ba = p.getInt(k + "ba", 0);
            g.shp = p.getInt(k + "shp", 2);
            g.lvl = p.getInt(k + "lvl", 5);
            g.dir = p.getInt(k + "dir", analog(t) ? 0 : DEF_DIR[tt]);
            g.dep = p.getInt(k + "dep", t < 10 ? 6 : 1);
            g.stp = p.getInt(k + "stp", 1);
            g.wp = p.getInt(k + "wp", 100);
            g.hp = p.getInt(k + "hp", 100);
            return g;
        }

        void save(Context c, int id) {
            c.getSharedPreferences("novi", 0).edit().putInt(id + "_font", font).putInt(id + "_fc", fc).putInt(id + "_sc", sc)
                    .putInt(id + "_bc", bc).putInt(id + "_ba", ba).putInt(id + "_shp", shp).putInt(id + "_lvl", lvl)
                    .putInt(id + "_dir", dir).putInt(id + "_dep", dep).putInt(id + "_stp", stp).putInt(id + "_wp", wp)
                    .putInt(id + "_hp", hp).apply();
        }
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { updateAll(c); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { updateAll(c); }

    @Override
    public void onDeleted(Context c, int[] ids) {
        SharedPreferences.Editor e = c.getSharedPreferences("novi", 0).edit();
        for (int id : ids) for (String s : new String[] {"font", "fc", "sc", "bc", "ba", "shp", "lvl", "dir", "dep", "stp", "wp", "hp"}) e.remove(id + "_" + s);
        e.apply();
    }

    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        Class<?>[] dv = {Dv1.class, Dv2.class, Dv3.class, Dv4.class, Dv5.class, Dv6.class, Dv7.class, Dv8.class, Dv9.class, Dv10.class};
        Class<?>[] tv = {Tv1.class, Tv2.class, Tv3.class, Tv4.class, Tv5.class, Tv6.class, Tv7.class, Tv8.class, Tv9.class, Tv10.class};
        for (Class<?> k : dv) for (int id : m.getAppWidgetIds(new ComponentName(c, k))) m.updateAppWidget(id, build(c, id, -1, -1));
        for (Class<?> k : tv) for (int id : m.getAppWidgetIds(new ComponentName(c, k))) m.updateAppWidget(id, build(c, id, -1, -1));
    }

    /** wDp/hDp -1 = take them from the launcher's size of this widget. */
    static RemoteViews build(Context c, int id, int wDp, int hDp) {
        Data d = Data.load(c);
        int t = typeOf(c, id);
        Cfg g = Cfg.load(c, id, t);
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (wDp < 0) {
            Bundle o = m.getAppWidgetOptions(id);
            wDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
            hDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
            if (wDp <= 0) wDp = 180;
            if (hDp <= 0) hDp = 70;
        }
        float den = c.getResources().getDisplayMetrics().density;
        RemoteViews v = new RemoteViews(c.getPackageName(), analog(t) ? TV_ANALOG_LAYOUT[t - 15] : R.layout.nw);
        float bw = wDp * g.wp / 100f, bh = hDp * g.hp / 100f;
        int pl = Math.round((wDp - bw) / 2 * den), pt = Math.round((hDp - bh) / 2 * den);
        v.setViewPadding(R.id.box, pl, pt, pl, pt);
        if (g.ba > 0) {
            v.setViewVisibility(R.id.bg, android.view.View.VISIBLE);
            v.setImageViewBitmap(R.id.bg, bgBitmap(wDp, hDp, g));
        } else v.setViewVisibility(R.id.bg, android.view.View.GONE);
        if (!analog(t)) {
            int n = Math.max(1, Math.min(6, g.dep)), f = Math.max(0, Math.min(11, g.font));
            v.setDisplayedChild(R.id.fl, f);
            float sp = Math.min(bw / 4.6f, bh / 1.25f) - (n > 1 ? 3 + g.stp * (n - 1) / 2f : 0);
            if (sp < 6) sp = 6;
            int[] dr = DIRS[g.dir % 8];
            for (int j = 0; j < 6; j++) {
                int lid = lid(f, j);
                if (j < 6 - n) { v.setViewVisibility(lid, android.view.View.GONE); continue; }
                v.setViewVisibility(lid, android.view.View.VISIBLE);
                v.setTextViewTextSize(lid, TypedValue.COMPLEX_UNIT_DIP, sp);
                v.setTextColor(lid, j == 5 ? g.fc : g.sc);
                if (d.tz != null && !d.tz.equals("device")) v.setString(lid, "setTimeZone", d.tz);
                int off = Math.round((5 - j) * g.stp * den * 0.7f);
                v.setViewPadding(lid, Math.max(0, dr[0] * off), Math.max(0, dr[1] * off), Math.max(0, -dr[0] * off), Math.max(0, -dr[1] * off));
            }
        }
        Intent open = new Intent(c, NoviPostavke.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
                .setData(Uri.parse("novi://" + id)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        return v;
    }

    static int lid(int f, int j) { return IDS[f][j]; }

    static final int[][] IDS = {{R.id.f0l0,R.id.f0l1,R.id.f0l2,R.id.f0l3,R.id.f0l4,R.id.f0l5},{R.id.f1l0,R.id.f1l1,R.id.f1l2,R.id.f1l3,R.id.f1l4,R.id.f1l5},{R.id.f2l0,R.id.f2l1,R.id.f2l2,R.id.f2l3,R.id.f2l4,R.id.f2l5},{R.id.f3l0,R.id.f3l1,R.id.f3l2,R.id.f3l3,R.id.f3l4,R.id.f3l5},{R.id.f4l0,R.id.f4l1,R.id.f4l2,R.id.f4l3,R.id.f4l4,R.id.f4l5},{R.id.f5l0,R.id.f5l1,R.id.f5l2,R.id.f5l3,R.id.f5l4,R.id.f5l5},{R.id.f6l0,R.id.f6l1,R.id.f6l2,R.id.f6l3,R.id.f6l4,R.id.f6l5},{R.id.f7l0,R.id.f7l1,R.id.f7l2,R.id.f7l3,R.id.f7l4,R.id.f7l5},{R.id.f8l0,R.id.f8l1,R.id.f8l2,R.id.f8l3,R.id.f8l4,R.id.f8l5},{R.id.f9l0,R.id.f9l1,R.id.f9l2,R.id.f9l3,R.id.f9l4,R.id.f9l5},{R.id.f10l0,R.id.f10l1,R.id.f10l2,R.id.f10l3,R.id.f10l4,R.id.f10l5},{R.id.f11l0,R.id.f11l1,R.id.f11l2,R.id.f11l3,R.id.f11l4,R.id.f11l5}};

    /** Background: 30 shapes x 10 levels of 3D. */
    static Bitmap bgBitmap(int wDp, int hDp, Cfg g) {
        float s = Math.min(2.5f, 500f / Math.max(wDp, hDp));
        int w = Math.max(40, Math.round(wDp * s)), h = Math.max(30, Math.round(hDp * s));
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        float mg = 3 + g.lvl * 1.2f;
        RectF r = new RectF(mg, mg, w - mg, h - mg - g.lvl * 0.8f);
        Path p = shape(g.shp, r);
        int col = Color.argb(g.shp == 29 ? Math.round(g.ba * 0.55f) : g.ba, Color.red(g.bc), Color.green(g.bc), Color.blue(g.bc));
        Paint f = new Paint(Paint.ANTI_ALIAS_FLAG);
        f.setColor(col);
        if (g.lvl > 0 && g.ba > 60) f.setShadowLayer(g.lvl * 1.4f + 1, 0, g.lvl * 0.9f + 1, Color.argb(Math.min(200, 60 + g.lvl * 14), 0, 0, 0));
        cv.drawPath(p, f);
        f.clearShadowLayer();
        if (g.lvl > 0) {
            Paint o = new Paint(Paint.ANTI_ALIAS_FLAG);
            int hi = Math.min(255, g.lvl * 20), lo = Math.min(255, g.lvl * 16);
            o.setShader(new LinearGradient(0, r.top, 0, r.bottom, new int[] {Color.argb(hi, 255, 255, 255), 0, Color.argb(lo, 0, 0, 0)}, new float[] {0f, 0.5f, 1f}, Shader.TileMode.CLAMP));
            cv.drawPath(p, o);
        }
        if (g.shp >= 17 && g.shp <= 24 || g.shp == 29) {
            Paint st = new Paint(Paint.ANTI_ALIAS_FLAG);
            st.setStyle(Paint.Style.STROKE);
            st.setColor(Color.argb(210, 255, 255, 255));
            st.setStrokeWidth(3);
            switch (g.shp) {
                case 17: st.setStrokeWidth(2); cv.drawPath(p, st); inner(cv, g, r, 7, st); break;
                case 18: st.setStrokeWidth(3); st.setPathEffect(new android.graphics.DashPathEffect(new float[] {12, 8}, 0)); cv.drawPath(p, st); break;
                case 19: st.setStrokeWidth(4); st.setStrokeCap(Paint.Cap.ROUND); st.setPathEffect(new android.graphics.DashPathEffect(new float[] {1, 9}, 0)); cv.drawPath(p, st); break;
                case 20: st.setStrokeWidth(6); cv.drawPath(p, st); break;
                case 21: st.setStrokeWidth(5); st.setColor(Color.argb(200, 255, 255, 255)); cv.drawPath(p, st); inner(cv, g, r, 5, dark(st)); break;
                case 22: st.setStrokeWidth(5); st.setColor(Color.argb(160, 0, 0, 0)); cv.drawPath(p, st); inner(cv, g, r, 5, light(st)); break;
                case 23: inner(cv, g, r, 8, st); break;
                case 24: st.setStrokeWidth(4); st.setShadowLayer(10, 0, 0, Color.WHITE); cv.drawPath(p, st); break;
                default: st.setStrokeWidth(2); cv.drawPath(p, st);
            }
        }
        return b;
    }

    private static Paint dark(Paint p) { Paint q = new Paint(p); q.setColor(Color.argb(160, 0, 0, 0)); return q; }
    private static Paint light(Paint p) { Paint q = new Paint(p); q.setColor(Color.argb(200, 255, 255, 255)); return q; }

    private static void inner(Canvas cv, Cfg g, RectF r, float in, Paint st) {
        RectF q = new RectF(r.left + in, r.top + in, r.right - in, r.bottom - in);
        cv.drawPath(shape(g.shp == 29 ? 13 : 12, q), st);
    }

    static Path shape(int k, RectF r) {
        Path p = new Path();
        float w = r.width(), h = r.height(), mn = Math.min(w, h);
        float[] rad;
        switch (k) {
            case 0: p.addRect(r, Path.Direction.CW); break;
            case 1: p.addRoundRect(r, mn * .16f, mn * .16f, Path.Direction.CW); break;
            case 2: p.addRoundRect(r, mn / 2, mn / 2, Path.Direction.CW); break;
            case 3: p.addOval(r, Path.Direction.CW); break;
            case 4: p.addRoundRect(r, mn * .35f, mn * .35f, Path.Direction.CW); break;
            case 5: poly(p, r, new float[] {.1f, 0, 1, 0, .9f, 1, 0, 1}); break;
            case 6: poly(p, r, new float[] {.12f, 0, .88f, 0, 1, .5f, .88f, 1, .12f, 1, 0, .5f}); break;
            case 7: poly(p, r, new float[] {.25f, 0, .75f, 0, 1, .25f, 1, .75f, .75f, 1, .25f, 1, 0, .75f, 0, .25f}); break;
            case 8: poly(p, r, new float[] {0, 0, .85f, 0, 1, .5f, .85f, 1, 0, 1}); break;
            case 9: poly(p, r, new float[] {.5f, 0, 1, .5f, .5f, 1, 0, .5f}); break;
            case 10: poly(p, r, new float[] {.1f, 0, .9f, 0, 1, .3f, 1, .7f, .9f, 1, .1f, 1, 0, .7f, 0, .3f}); break;
            case 11: rad = new float[] {mn * .5f, mn * .5f, 0, 0, mn * .5f, mn * .5f, 0, 0}; p.addRoundRect(r, rad, Path.Direction.CW); break;
            case 12: p.addRoundRect(r, mn * .06f, mn * .06f, Path.Direction.CW); break;
            case 13: p.addRoundRect(r, mn * .25f, mn * .25f, Path.Direction.CW); break;
            case 14: rad = new float[] {w * .35f, mn * .5f, w * .35f, mn * .5f, w * .2f, mn * .3f, w * .2f, mn * .3f}; p.addRoundRect(r, rad, Path.Direction.CW); break;
            case 15: rad = new float[] {mn * .6f, mn * .6f, mn * .6f, mn * .6f, 8, 8, 8, 8}; p.addRoundRect(r, rad, Path.Direction.CW); break;
            case 16: p.addRoundRect(new RectF(r.left, r.top + h * .15f, r.right, r.bottom - h * .15f), 6, 6, Path.Direction.CW); break;
            case 25: poly(p, r, new float[] {.1f, 0, .9f, 0, 1, 1, 0, 1}); break;
            case 26: p.addRoundRect(r, mn * .3f, mn * .3f, Path.Direction.CW); break;
            case 27: rad = new float[] {0, 0, mn * .5f, mn * .5f, 0, 0, mn * .5f, mn * .5f}; p.addRoundRect(r, rad, Path.Direction.CW); break;
            case 28: rad = new float[] {mn * .3f, mn * .3f, mn * .3f, mn * .3f, 4, 4, 4, 4}; p.addRoundRect(r, rad, Path.Direction.CW); break;
            default: p.addRoundRect(r, mn * (k >= 17 && k <= 24 ? .12f : .2f), mn * (k >= 17 && k <= 24 ? .12f : .2f), Path.Direction.CW);
        }
        return p;
    }

    private static void poly(Path p, RectF r, float[] xy) {
        for (int i = 0; i < xy.length; i += 2) {
            float x = r.left + xy[i] * r.width(), y = r.top + xy[i + 1] * r.height();
            if (i == 0) p.moveTo(x, y); else p.lineTo(x, y);
        }
        p.close();
    }
}
