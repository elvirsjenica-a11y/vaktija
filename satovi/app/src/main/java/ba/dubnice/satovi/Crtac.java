package ba.dubnice.satovi;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Typeface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Locale;

/** Crta satove iz gotovih slika. Indeksi: 0-29 analogni, 30-79 digitalni. */
final class Crtac {
    static final int ANALOGNIH = 30, UKUPNO = 80;
    private static final String[] DANI = {"nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"};
    private static final String[] MJESECI = {"januar", "februar", "mart", "april", "maj", "juni", "juli", "august", "septembar", "oktobar", "novembar", "decembar"};
    private static JSONObject meta;
    private static final HashMap<Integer, Typeface> slova = new HashMap<>();

    static String kljuc(int i) {
        return i < ANALOGNIH ? String.format(Locale.US, "a%02d", i + 1) : String.format(Locale.US, "d%02d", i - ANALOGNIH + 1);
    }
    static int indeks(Class<?> k) {
        String n = k.getSimpleName();
        return Integer.parseInt(n.substring(1)) - 1 + (n.charAt(0) == 'A' ? 0 : ANALOGNIH);
    }
    static Class<?> klasa(int i) {
        try { return Class.forName("ba.dubnice.satovi.Vidzeti$" + kljuc(i).toUpperCase(Locale.US)); }
        catch (ClassNotFoundException e) { throw new IllegalStateException(e); }
    }
    static int res(Context c, String vrsta, String ime) { return c.getResources().getIdentifier(ime, vrsta, c.getPackageName()); }
    static String naziv(Context c, int i) { return c.getString(res(c, "string", kljuc(i))); }

    static synchronized JSONObject meta(Context c, int i) {
        try {
            if (meta == null) {
                try (InputStream u = c.getAssets().open("s.json")) {
                    ByteArrayOutputStream o = new ByteArrayOutputStream();
                    byte[] b = new byte[8192];
                    for (int n; (n = u.read(b)) > 0; ) o.write(b, 0, n);
                    meta = new JSONObject(o.toString("UTF-8"));
                }
            }
            return meta.getJSONArray("d").getJSONObject(i - ANALOGNIH);
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    private static Bitmap slika(Context c, String ime) {
        try (InputStream u = c.getAssets().open(ime)) { return BitmapFactory.decodeStream(u); }
        catch (Exception e) { throw new IllegalStateException(e); }
    }
    private static synchronized Typeface font(Context c, int n) {
        Typeface t = slova.get(n);
        if (t == null) { t = Typeface.createFromAsset(c.getAssets(), "f" + n + ".ttf"); slova.put(n, t); }
        return t;
    }
    static String datum(Calendar k) {
        return DANI[k.get(Calendar.DAY_OF_WEEK) - 1] + ", " + k.get(Calendar.DAY_OF_MONTH) + ". " + MJESECI[k.get(Calendar.MONTH)];
    }

    /** Jedan ucitan sat; crtaj() vraca istu sliku iznova iscrtanu. */
    static final class Sat {
        final int sirina, visina;
        private final boolean analogni;
        private Bitmap podloga, cifre, sahat, minuta, sekunda;
        private int[][] red, mjesto;
        private int[] datum;
        private final Paint p = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG);
        private final Paint pd = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        private final Rect iz = new Rect(), u = new Rect();
        private final Bitmap izlaz;
        private final Canvas platno;

        Sat(Context c, int i) {
            analogni = i < ANALOGNIH;
            String k = kljuc(i);
            if (analogni) {
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inScaled = false;
                o.inSampleSize = 2;
                podloga = BitmapFactory.decodeResource(c.getResources(), res(c, "drawable", k + "_d"), o);
                sahat = BitmapFactory.decodeResource(c.getResources(), res(c, "drawable", k + "_h"), o);
                minuta = BitmapFactory.decodeResource(c.getResources(), res(c, "drawable", k + "_m"), o);
                sekunda = BitmapFactory.decodeResource(c.getResources(), res(c, "drawable", k + "_s"), o);
                sirina = visina = podloga.getWidth();
            } else {
                JSONObject m = meta(c, i);
                podloga = slika(c, k + "_b.png");
                cifre = slika(c, k + "_s.png");
                sirina = m.optInt("w");
                visina = m.optInt("h");
                red = niz(m.optJSONArray("r"));
                mjesto = niz(m.optJSONArray("s"));
                JSONArray d = m.optJSONArray("dt");
                if (d != null) {
                    datum = new int[]{d.optInt(0), d.optInt(1), d.optInt(2)};
                    pd.setTypeface(font(c, m.optInt("df")));
                    pd.setTextSize(datum[2]);
                    pd.setTextAlign(Paint.Align.CENTER);
                    pd.setColor(Color.parseColor(m.optString("dc")));
                    if (m.optInt("dsh") == 1) pd.setShadowLayer(4, 2, 3, 0x99000000);
                }
            }
            izlaz = Bitmap.createBitmap(sirina, visina, Bitmap.Config.ARGB_8888);
            platno = new Canvas(izlaz);
        }
        private static int[][] niz(JSONArray a) {
            int[][] r = new int[a.length()][];
            for (int i = 0; i < r.length; i++) {
                JSONArray b = a.optJSONArray(i);
                r[i] = new int[b.length()];
                for (int j = 0; j < r[i].length; j++) r[i][j] = b.optInt(j);
            }
            return r;
        }
        private void kazaljka(Bitmap b, float ugao) {
            platno.save();
            platno.rotate(ugao, sirina / 2f, visina / 2f);
            platno.drawBitmap(b, (sirina - b.getWidth()) / 2f, (visina - b.getHeight()) / 2f, p);
            platno.restore();
        }
        Bitmap crtaj(Calendar k) {
            int h = k.get(Calendar.HOUR_OF_DAY), m = k.get(Calendar.MINUTE), s = k.get(Calendar.SECOND);
            izlaz.eraseColor(0);
            platno.drawBitmap(podloga, 0, 0, p);
            if (analogni) {
                kazaljka(sahat, (h % 12) * 30 + m / 2f);
                kazaljka(minuta, m * 6 + s / 10f);
                kazaljka(sekunda, s * 6);
            } else {
                int[] c = {h / 10, h % 10, m / 10, m % 10, s / 10, s % 10};
                for (int i = 0; i < 6; i++) {
                    int[] q = mjesto[i], r = red[q[0]];
                    iz.set(c[i] * r[1], r[0], (c[i] + 1) * r[1], r[0] + r[2]);
                    u.set(q[1], q[2], q[1] + r[1], q[2] + r[2]);
                    platno.drawBitmap(cifre, iz, u, p);
                }
                if (datum != null) platno.drawText(datum(k), datum[0], datum[1], pd);
            }
            return izlaz;
        }
        void uKvadrat(Canvas c, RectF r) {
            float z = Math.min(r.width() / sirina, r.height() / visina), w = sirina * z / 2, v = visina * z / 2;
            c.drawBitmap(izlaz, null, new RectF(r.centerX() - w, r.centerY() - v, r.centerX() + w, r.centerY() + v), p);
        }
    }
    private Crtac() {}
}
