package com.vaktija.app;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.os.Bundle;
import android.widget.RemoteViews;

/** Chosen widget background: colour, opacity, shape, style and text colour. Id 0 means all widgets. */
final class Izgled {
    static final String[] OBLICI = {"Zaobljen", "Pravougaonik", "Kapsula", "Elipsa", "Krug",
            "Osmougao", "Šestougao", "Mihrab", "Kupola", "List"};
    static final String[] STILOVI = {"Jednobojni", "Preliv", "Zlatni okvir", "Dupli okvir", "Islamska šara", "Staklo"};

    int boja = 0xff0b3d2e, prozirnost = 100, oblik = 0, stil = 0, tekst = 0;

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("vidzet", 0);
    }

    /** The choice for one widget, else the one for all widgets, else null (the original look). */
    static Izgled of(Context c, int id) {
        String s = prefs(c).getString("i" + id, null);
        if (s == null) s = prefs(c).getString("i0", null);
        if (s == null) return null;
        String[] p = s.split(",");
        if (p.length != 5) return null;
        Izgled z = new Izgled();
        try {
            z.boja = Integer.parseInt(p[0]);
            z.prozirnost = Integer.parseInt(p[1]);
            z.oblik = Integer.parseInt(p[2]);
            z.stil = Integer.parseInt(p[3]);
            z.tekst = Integer.parseInt(p[4]);
        } catch (NumberFormatException e) {
            return null;
        }
        return z;
    }

    String pack() {
        return boja + "," + prozirnost + "," + oblik + "," + stil + "," + tekst;
    }

    private static double light(int c) {
        return (0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c)) / 255;
    }

    int text() {
        if (tekst != 0) return tekst;
        return light(boja) > 0.6 ? 0xff1f140f : 0xffffffff;
    }

    int accent() {
        if (tekst != 0) return tekst;
        return light(boja) > 0.6 ? 0xff7a3b25 : 0xffffd978;
    }

    /** Draws the background to fit the widget's present size on the home screen. */
    Bitmap bitmap(Context c, int id, int defW, int defH) {
        int w = 0, h = 0;
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m != null && id > 0) {
            Bundle o = m.getAppWidgetOptions(id);
            w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
            h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        }
        if (w <= 0 || h <= 0) {
            w = defW;
            h = defH;
        }
        float k = Math.min(c.getResources().getDisplayMetrics().density, 480f / Math.max(w, h));
        return draw(Math.max(1, (int) (w * k)), Math.max(1, (int) (h * k)), k);
    }

    Bitmap draw(int w, int h, float dp) {
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        Path path = path(w, h, dp);
        int alpha = prozirnost * 255 / 100;
        if (stil == 5) alpha = alpha * 55 / 100;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(boja);
        p.setAlpha(alpha);
        if (stil == 1) {
            float[] hsv = new float[3];
            Color.colorToHSV(boja, hsv);
            hsv[0] = (hsv[0] + 35) % 360;
            hsv[2] = hsv[2] > 0.5f ? hsv[2] * 0.55f : Math.min(1f, hsv[2] + 0.35f);
            p.setShader(new LinearGradient(0, 0, w, h, boja, Color.HSVToColor(hsv), Shader.TileMode.CLAMP));
        }
        cv.drawPath(path, p);

        Paint line = new Paint(Paint.ANTI_ALIAS_FLAG);
        line.setStyle(Paint.Style.STROKE);
        if (stil == 4) {
            cv.save();
            cv.clipPath(path);
            line.setStrokeWidth(dp);
            line.setColor(text());
            line.setAlpha(40);
            float step = 34 * dp, r = 13 * dp;
            for (float y = step / 2; y < h + step; y += step) {
                for (float x = step / 2; x < w + step; x += step) {
                    cv.drawRect(x - r * .7f, y - r * .7f, x + r * .7f, y + r * .7f, line);
                    cv.save();
                    cv.rotate(45, x, y);
                    cv.drawRect(x - r * .7f, y - r * .7f, x + r * .7f, y + r * .7f, line);
                    cv.restore();
                }
            }
            cv.restore();
        }
        if (stil == 2 || stil == 3 || stil == 5) {
            line.setColor(stil == 5 ? 0xffffffff : 0xffd4af37);
            line.setAlpha(stil == 5 ? 150 : 255);
            line.setStrokeWidth((stil == 5 ? 1.5f : 3) * dp);
            cv.save();
            // half of the line falls outside the shape and is cut off
            cv.clipPath(path);
            line.setStrokeWidth(line.getStrokeWidth() * 2);
            cv.drawPath(path, line);
            if (stil == 3) {
                cv.scale((w - 14 * dp) / w, (h - 14 * dp) / h, w / 2f, h / 2f);
                line.setStrokeWidth(1.5f * dp);
                cv.drawPath(path, line);
            }
            cv.restore();
        }
        return b;
    }

    private Path path(float w, float h, float dp) {
        Path p = new Path();
        RectF all = new RectF(0, 0, w, h);
        float m = Math.min(w, h);
        switch (oblik) {
            case 1:
                p.addRect(all, Path.Direction.CW);
                break;
            case 2:
                p.addRoundRect(all, m / 2, m / 2, Path.Direction.CW);
                break;
            case 3:
                p.addOval(all, Path.Direction.CW);
                break;
            case 4:
                p.addCircle(w / 2, h / 2, m / 2, Path.Direction.CW);
                break;
            case 5: {
                float k = m * .28f;
                polygon(p, k, 0, w - k, 0, w, k, w, h - k, w - k, h, k, h, 0, h - k, 0, k);
                break;
            }
            case 6: {
                float k = Math.min(m * .4f, w * .2f);
                polygon(p, k, 0, w - k, 0, w, h / 2, w - k, h, k, h, 0, h / 2);
                break;
            }
            case 7: {
                float arch = Math.min(h * .38f, w * .5f);
                p.moveTo(0, h);
                p.lineTo(0, arch);
                p.cubicTo(0, arch * .35f, w * .35f, arch * .4f, w / 2, 0);
                p.cubicTo(w * .65f, arch * .4f, w, arch * .35f, w, arch);
                p.lineTo(w, h);
                p.close();
                break;
            }
            case 8: {
                float r = Math.min(h * .6f, w / 2);
                float s = 12 * dp;
                p.addRoundRect(all, new float[] {r, r, r, r, s, s, s, s}, Path.Direction.CW);
                break;
            }
            case 9: {
                float r = m * .48f;
                float s = 4 * dp;
                p.addRoundRect(all, new float[] {r, r, s, s, r, r, s, s}, Path.Direction.CW);
                break;
            }
            default:
                p.addRoundRect(all, 18 * dp, 18 * dp, Path.Direction.CW);
        }
        return p;
    }

    private static void polygon(Path p, float... xy) {
        p.moveTo(xy[0], xy[1]);
        for (int i = 2; i < xy.length; i += 2) p.lineTo(xy[i], xy[i + 1]);
        p.close();
    }

    /** Puts the chosen background into a widget whose layout has the bg image. */
    void apply(Context c, RemoteViews v, int id, int defW, int defH) {
        v.setViewVisibility(R.id.bg, android.view.View.VISIBLE);
        v.setImageViewBitmap(R.id.bg, bitmap(c, id, defW, defH));
        v.setInt(R.id.bg, "setColorFilter", 0);
    }
}
