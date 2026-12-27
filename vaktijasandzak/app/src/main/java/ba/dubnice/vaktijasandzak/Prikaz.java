package ba.dubnice.vaktijasandzak;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.view.View;

import java.util.Calendar;

/** Glavni ekran: sat i datum gore, slika sa odbrojavanjem, pa vremena. */
public class Prikaz extends View {
    private static final String[] DANI = {"", "nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"};
    private static final int BG = 0xFF0E1418;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final Typeface obicno = Typeface.create("sans-serif-medium", Typeface.NORMAL);
    private final Typeface debelo = Typeface.create("sans-serif", Typeface.BOLD);
    private Bitmap slika;
    private int ucitana = -1;
    Calendar izabrani; // null = danas
    private float lijevo, vrhRedova, visinaReda, zupLijevo, dodirX, dodirY;
    private Bitmap saraB;
    private int saraBroj = -1;

    private static int tbZup(boolean svoja, boolean kor) {
        if (svoja && !Stil.tamna()) return kor ? 0xFF000000 : 0xFF3A4752;
        return kor ? 0xFFFFFFFF : 0xFFB9CBCB;
    }

    /** Red (0 = nije namaz, inace redni broj u Stil.NAMAZI) koji je dodirnut. */
    int dodirnutRed() {
        if (visinaReda <= 0 || dodirX < lijevo || dodirY < vrhRedova) return 0;
        int i = (int) ((dodirY - vrhRedova) / visinaReda);
        return i < 7 ? i + 1 : 0;
    }

    /** Sta je dodirnuto: 0..6 = zupcanik tog vremena, -1 = ostatak ekrana. */
    int dodirnuto() {
        if (visinaReda <= 0 || dodirX < zupLijevo || dodirY < vrhRedova) return -1;
        int i = (int) ((dodirY - vrhRedova) / visinaReda);
        return i < 7 ? Proracun.RED[i] : -1;
    }

    @Override
    public boolean onTouchEvent(android.view.MotionEvent e) {
        dodirX = e.getX();
        dodirY = e.getY();
        return super.onTouchEvent(e);
    }

    private void zupcanik(Canvas c, float x, float y, float r, int boja) {
        Path z = new Path();
        z.setFillType(Path.FillType.EVEN_ODD);
        for (int i = 0; i < 32; i++) { // 8 zubaca
            double a = Math.PI * 2 * (i - .5) / 32;
            float k = (i % 4 < 2) ? r : r * .74f;
            float px = x + (float) Math.cos(a) * k, py = y + (float) Math.sin(a) * k;
            if (i == 0) z.moveTo(px, py); else z.lineTo(px, py);
        }
        z.close();
        z.addCircle(x, y, r * .34f, Path.Direction.CW);
        p.setColor(boja);
        c.drawPath(z, p);
    }

    /** Osmokraka zvijezda u mrezi, preko prelaza dvije boje; crta se jednom pa pamti. */
    Bitmap sara(int koja, int w, int h) {
        if (saraB != null && saraBroj == koja && saraB.getWidth() == w && saraB.getHeight() == h) return saraB;
        int[] b = Postavke.SARA[koja];
        saraB = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        saraBroj = koja;
        Canvas c = new Canvas(saraB);
        Paint q = new Paint(Paint.ANTI_ALIAS_FLAG);
        q.setShader(new LinearGradient(0, 0, 0, h, b[0], b[1], Shader.TileMode.CLAMP));
        c.drawRect(0, 0, w, h, q);
        q.setShader(null);
        q.setStyle(Paint.Style.STROKE);
        float k = 64 * getResources().getDisplayMetrics().density, r = k * .5f;
        q.setStrokeWidth(k / 50);
        q.setColor((b[2] & 0xFFFFFF) | 0x38000000);
        for (float y = k / 2; y < h + k; y += k)
            for (float x = k / 2; x < w + k; x += k) {
                Path z = new Path();
                for (int i = 0; i < 16; i++) {
                    double a = Math.PI * i / 8;
                    float s = i % 2 == 0 ? r : r * .765f;
                    float px = x + (float) Math.cos(a) * s, py = y + (float) Math.sin(a) * s;
                    if (i == 0) z.moveTo(px, py); else z.lineTo(px, py);
                }
                z.close();
                c.drawPath(z, q);
                c.save();
                c.rotate(22.5f, x, y);
                c.drawRect(x - r * .42f, y - r * .42f, x + r * .42f, y + r * .42f, q);
                c.rotate(45, x, y);
                c.drawRect(x - r * .42f, y - r * .42f, x + r * .42f, y + r * .42f, q);
                c.restore();
            }
        return saraB;
    }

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
        Proracun.Dogadjaj sl = Proracun.sljedeci(sad, m, null);
        int boja = Postavke.BOJA[po.boja()];
        float W = getWidth(), H = getHeight(), d = getResources().getDisplayMetrics().density;
        boolean polozeno = W > H;

        float traka = Math.min(60 * d, H * .13f), rub = 18 * d;
        c.drawColor(BG);
        boolean svoja = Stil.imaPozadinu();
        int sara = svoja ? 0 : po.slika() - Postavke.SLIKE.length;
        if (svoja) c.drawBitmap(Stil.pozadina((int) W, (int) H), 0, 0, null);
        else if (sara >= 0) c.drawBitmap(sara(sara, (int) W, (int) H), 0, 0, null);
        p.setColor(sara >= 0 ? 0x66000000 : 0xFF16302F);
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

        nacrtajSliku(c, s, sara >= 0 ? 0 : po.slika(), polozeno);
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
        float red = (l.height() - grad) / 7;
        float zup = Math.min(red * .56f, 34 * d);
        lijevo = l.left; vrhRedova = l.top; visinaReda = red; zupLijevo = l.right - rub - zup * 1.5f;
        boolean isti = izabrani == null && Proracun.kal(sl.vrijeme).get(Calendar.DAY_OF_YEAR) == danas.get(Calendar.DAY_OF_YEAR);
        for (int k = 0; k < 7; k++) {
            int i = Proracun.RED[k];
            float y = l.top + k * red;
            boolean on = isti && sl.namaz == i;
            if (on) {
                p.setColor((boja & 0xFFFFFF) | 0x33000000);
                c.drawRect(l.left, y, l.right, y + red, p);
            }
            float vel = Math.min(red * .46f, 32 * d), yy = y + red / 2 + vel * .36f;
            int tb = svoja && !Stil.tamna() ? 0xFF00003C : boja;
            Stil.tekst(c, Proracun.NAZIVI[i], l.left + rub, yy, vel, Paint.Align.LEFT, on ? debelo : obicno, tb, i, false, l.width() * .47f);
            Stil.tekst(c, Proracun.hm(v[i]), l.right - rub - zup * 1.45f, yy, vel * 1.1f, Paint.Align.RIGHT, debelo, on && tb == boja ? 0xFFFFFFFF : tb, i, true, l.width() * .32f);
            zupcanik(c, l.right - rub - zup / 2, y + red / 2, zup / 2, tbZup(svoja, po.korekcija(i) != 0));
            p.setColor((boja & 0xFFFFFF) | 0x80000000);
            c.drawRect(l.left, y + red - d, l.right, y + red, p);
        }
        tekst(c, "Grad: " + po.grad(), l.centerX(), l.bottom - grad * .32f, Math.min(grad * .46f, 19 * d), svoja && !Stil.tamna() ? 0xFF00003C : 0xFFD5E0E0, Paint.Align.CENTER, obicno, l.width() - 2 * rub);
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
