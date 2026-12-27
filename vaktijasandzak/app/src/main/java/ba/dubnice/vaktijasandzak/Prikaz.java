package ba.dubnice.vaktijasandzak;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.view.View;

import java.util.Calendar;

/** Glavni ekran: sat i datum gore, slika sa odbrojavanjem, pa sest vremena. */
public class Prikaz extends View {
    private static final String[] DANI = {"", "nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"};
    private static final int BG = 0xFF0E1418;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final Typeface obicno = Typeface.create("sans-serif-medium", Typeface.NORMAL);
    private final Typeface debelo = Typeface.create("sans-serif", Typeface.BOLD);
    private Bitmap slika;
    private int ucitana = -1;
    Calendar izabrani; // null = danas

    public Prikaz(Context c) { super(c); }

    private void tekst(Canvas c, String s, float x, float y, float vel, int boja, Paint.Align a, Typeface t, float max) {
        p.setTypeface(t);
        p.setTextSize(vel);
        float w = p.measureText(s);
        if (w > max) p.setTextSize(vel * max / w);
        p.setColor(boja);
        p.setTextAlign(a);
        c.drawText(s, x, y, p);
    }

    @Override
    protected void onDraw(Canvas c) {
        Postavke po = new Postavke(getContext());
        Proracun.Mjesto m = po.mjesto();
        long sad = po.sad();
        Calendar danas = Proracun.kal(sad);
        Calendar dan = izabrani != null ? izabrani : danas;
        int[] v = Proracun.dan(dan, m);
        Proracun.Dogadjaj sl = Proracun.sljedeci(sad, m, 0);
        int boja = Postavke.BOJA[po.boja()];
        float W = getWidth(), H = getHeight(), d = getResources().getDisplayMetrics().density;
        boolean polozeno = W > H;

        float traka = Math.min(60 * d, H * .13f), rub = 18 * d;
        c.drawColor(BG);
        p.setColor(0xFF16302F);
        c.drawRect(0, 0, W, traka, p);
        p.setColor(0xFF4E9C9C);
        c.drawRect(0, traka, W, traka + 2 * d, p);
        float osn = traka * .5f;
        tekst(c, Proracun.hm(danas.get(Calendar.HOUR_OF_DAY) * 60 + danas.get(Calendar.MINUTE)),
                rub, osn + traka * .22f, traka * .62f, 0xFFFFFFFF, Paint.Align.LEFT, debelo, W / 2);
        String datum = dan.get(Calendar.DAY_OF_MONTH) + ". " + (dan.get(Calendar.MONTH) + 1) + ". " + dan.get(Calendar.YEAR) + ".";
        tekst(c, datum, W - rub, osn - traka * .02f, traka * .32f, izabrani != null ? boja : 0xFFFFFFFF, Paint.Align.RIGHT, debelo, W / 2);
        tekst(c, DANI[dan.get(Calendar.DAY_OF_WEEK)], W - rub, osn + traka * .32f, traka * .26f, 0xFFB9CBCB, Paint.Align.RIGHT, obicno, W / 2);

        float vrh = traka + 2 * d;
        RectF s = polozeno ? new RectF(0, vrh, W * .44f, H) : new RectF(0, vrh, W, vrh + (H - vrh) * .38f);
        RectF l = polozeno ? new RectF(W * .44f, vrh, W, H) : new RectF(0, s.bottom, W, H);

        nacrtajSliku(c, s, po.slika(), polozeno);
        p.setShadowLayer(6 * d, 0, d, 0xFF000000);
        float cx = s.centerX(), sh = s.height(), sir = s.width() - 2 * rub;
        tekst(c, "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", cx, s.top + Math.min(sh * .2f, 60 * d), Math.min(sh * .12f, 30 * d), 0xFFFFFFFF,
                Paint.Align.CENTER, Typeface.DEFAULT, sir);
        if (izabrani == null) {
            // kao original: minut koji tece racuna se kao cijeli
            int min = (int) ((sl.vrijeme - sad + 59999) / 60000);
            tekst(c, sl.namaz == 1 ? "Do izlaska sunca" : "Do namaza · " + Proracun.NAZIVI[sl.namaz], cx, s.top + sh * .52f, Math.min(sh * .1f, 24 * d), 0xFFFFFFFF, Paint.Align.CENTER, obicno, sir);
            tekst(c, Proracun.hm(min), cx, s.top + sh * .78f, Math.min(sh * .27f, 76 * d), 0xFFFFFFFF, Paint.Align.CENTER, debelo, sir);
        } else {
            tekst(c, "Vaktija za izabrani datum", cx, s.top + sh * .6f, Math.min(sh * .11f, 24 * d), 0xFFFFFFFF, Paint.Align.CENTER, obicno, sir);
        }
        p.clearShadowLayer();

        float grad = Math.min(l.height() * .13f, 46 * d);
        float red = (l.height() - grad) / 6;
        boolean isti = izabrani == null && Proracun.kal(sl.vrijeme).get(Calendar.DAY_OF_YEAR) == danas.get(Calendar.DAY_OF_YEAR);
        for (int i = 0; i < 6; i++) {
            float y = l.top + i * red;
            boolean on = isti && sl.namaz == i;
            if (on) {
                p.setColor((boja & 0xFFFFFF) | 0x33000000);
                c.drawRect(l.left, y, l.right, y + red, p);
            }
            float vel = Math.min(red * .46f, 32 * d), yy = y + red / 2 + vel * .36f;
            tekst(c, Proracun.NAZIVI[i], l.left + rub, yy, vel, boja, Paint.Align.LEFT, on ? debelo : obicno, l.width() * .58f);
            tekst(c, Proracun.hm(v[i]), l.right - rub, yy, vel * 1.1f, on ? 0xFFFFFFFF : boja, Paint.Align.RIGHT, debelo, l.width() * .35f);
            p.setColor((boja & 0xFFFFFF) | 0x80000000);
            c.drawRect(l.left, y + red - d, l.right, y + red, p);
        }
        tekst(c, "Grad: " + po.grad(), l.centerX(), l.bottom - grad * .32f, Math.min(grad * .46f, 19 * d), 0xFFD5E0E0, Paint.Align.CENTER, obicno, l.width() - 2 * rub);
    }

    private void nacrtajSliku(Canvas c, RectF s, int koja, boolean polozeno) {
        if (koja != ucitana) {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inScaled = false;
            slika = koja == 0 ? null : BitmapFactory.decodeResource(getResources(), Postavke.SLIKA[koja], o);
            ucitana = koja;
        }
        if (slika == null) return;
        float k = Math.max(s.width() / slika.getWidth(), s.height() / slika.getHeight());
        int iw = Math.round(s.width() / k), ih = Math.round(s.height() / k);
        int x = (slika.getWidth() - iw) / 2, y = (slika.getHeight() - ih) / 2;
        p.setColor(0xFF000000);
        c.drawBitmap(slika, new Rect(x, y, x + iw, y + ih), s, p);
        p.setColor(0x59000000);
        c.drawRect(s, p);
        if (!polozeno) {
            float g = s.bottom - s.height() * .25f;
            p.setColor(0xFF000000);
            p.setShader(new LinearGradient(0, g, 0, s.bottom, BG & 0xFFFFFF, BG, Shader.TileMode.CLAMP));
            c.drawRect(s.left, g, s.right, s.bottom, p);
            p.setShader(null);
        }
    }
}
