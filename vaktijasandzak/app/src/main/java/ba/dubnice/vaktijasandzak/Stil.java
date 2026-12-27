package ba.dubnice.vaktijasandzak;

import android.app.Activity;
import android.app.Dialog;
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
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.widget.BaseAdapter;
import android.widget.Button;
import android.widget.GridView;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Izgled: 100 fontova, 100 boja, 100 stilova (3D i drugi) za svaki namaz, posebno slova i brojevi; pozadina u 100 boja i vise oblika. */
public final class Stil {
    static final String[] FONTOVI = {"Carlito (kao Calibri)","Caladea (kao Cambria)","Arimo (kao Arial)","Tinos (kao Times)","Cousine (kao Courier)","Gelasio (kao Georgia)","Comic Neue (kao Comic Sans)","Anton (kao Impact)","Open Sans","Roboto","Lobster","Pacifico","Oswald","Bebas Neue","Bangers","Righteous","Baloo 2","Luckiest Guy","Titan One","Bungee","Bungee Shade","Bungee Inline","Monoton","Audiowide","Rubik","Rubik Mono One","Rubik Glitch","Rubik Bubbles","Rubik Wet Paint","Rubik Puddles","Rubik Moonrocks","Rubik Burned","Rubik Distressed","Rubik Iso","Rubik Beastly","Rubik Gemstones","Rubik Vinyl","Rubik 80s Fade","Rubik Spray Paint","Eater","Grenze Gotisch","Cinzel","Cinzel Decorative","Marcellus","Playfair Display","Abril Fatface","Yeseva One","Limelight","Faster One","Racing Sans One","Dancing Script","Great Vibes","Parisienne","Kaushan Script","Courgette","Caveat","Sacramento","Allura","Alex Brush","Pinyon Script","Italianno","Marck Script","Bad Script","Playball","Norican","Arizonia","Press Start 2P","VT323","Shojumaru","Sancreek","Smokum","Diplomata","MedievalSharp","Uncial Antiqua","Ribeye","Ribeye Marrow","Galindo","Kelly Slab","Russo One","Black Ops One","Poiret One","Comfortaa","Quicksand","Josefin Sans","Raleway","Montserrat","Merriweather","Lora","Bitter","Ultra","Alfa Slab One","Paytone One","Modak","Rammetto One","Sigmar One","Oi","Climate Crisis","DynaPuff","Gluten","Grandstander"};
    static final String[] NAMAZI = {"Svi", "Zora", "Sabah", "Izlazak", "Podne", "Ikindija", "Akšam", "Jacija"};
    /** Kako su namazi oznaceni u podesavanjima: 6 je sabah. */
    static final int[] BROJ = {-1, 0, 6, 1, 2, 3, 4, 5};
    static final String[] VRSTE = {"Prelaz", "3D dolje", "3D gore", "Obris", "Neon", "Metal", "Sjenka", "Reljef", "3D obris", "Duga"};
    static final String[] OBLICI = {"Bez šare", "Zvijezda 8", "Zvijezda 6", "Zvijezda 12", "Krugovi", "Prstenovi", "Romb", "Saće",
            "Trouglovi", "Talasi", "Cik-cak", "Mreža", "Kocke 3D", "Osmougao", "Cvijet 6", "Cvijet 8", "Latice", "Mihrab",
            "Kupole", "Polumjesec", "Mjesec i zvijezda", "Munare", "Tačke", "Crte", "Karo", "Cigle", "Krljušt", "Pletenica",
            "Sunce", "Zvjezdano nebo"};

    /** Aplikacija koja koristi izbornik. */
    public interface Domacin {
        void osvjezi();
        int dodatnih();            // pozadine koje je aplikacija vec imala
        void izaberiDodatnu(int i);
        void crtajDodatnu(Canvas c, int i, int w, int h);
    }

    private static final Typeface[] kes = new Typeface[100];
    static Context ctx;

    static SharedPreferences p() { return ctx.getSharedPreferences("stil", 0); }

    static Typeface font(int i) {
        if (kes[i] == null) {
            try { kes[i] = Typeface.createFromAsset(ctx.getAssets(), "fontovi/f" + i + ".ttf"); }
            catch (RuntimeException e) { kes[i] = Typeface.DEFAULT_BOLD; }
        }
        return kes[i];
    }

    /** 0-9 posebne (bijela, siva, crna, zlatna...), 10-99 citav krug boja u 6 nijansi. */
    static int boja(int i) {
        int[] pos = {0xFFFFFFFF, 0xFFD0D5DA, 0xFF8A939B, 0xFF3A4147, 0xFF000000, 0xFFD4AF37, 0xFFC0C0C0, 0xFFCD7F32, 0xFFFFF4D6, 0xFF00003C};
        if (i < 10) return pos[i];
        i -= 10;
        float[][] n = {{.35f, 1f}, {.65f, 1f}, {1f, 1f}, {1f, .78f}, {.95f, .55f}, {.9f, .34f}};
        return Color.HSVToColor(new float[]{(i % 15) * 24f, n[i / 15][0], n[i / 15][1]});
    }

    static int mijesaj(int a, int b, float t) {
        return Color.rgb((int) (Color.red(a) + (Color.red(b) - Color.red(a)) * t),
                (int) (Color.green(a) + (Color.green(b) - Color.green(a)) * t),
                (int) (Color.blue(a) + (Color.blue(b) - Color.blue(a)) * t));
    }

    static float svjetlina(int c) { return (.299f * Color.red(c) + .587f * Color.green(c) + .114f * Color.blue(c)) / 255f; }

    // ---------- crtanje teksta ----------

    static int uzmi(int namaz, boolean broj, String sta) { return p().getInt(namaz + (broj ? "b" : "s") + sta, -1); }

    /** Crta tekst u izabranom stilu; maxW > 0 suzava slova da stanu. Bez izbora ostaju dati font i boja. */
    static void tekst(Canvas c, String t, float x, float y, float vel, Paint.Align a, Typeface tf, int boja, int namaz, boolean broj, float maxW) {
        int f = uzmi(namaz, broj, "f"), b = uzmi(namaz, broj, "b"), e = uzmi(namaz, broj, "e");
        crtaj(c, t, x, y, vel, a, f < 0 ? tf : font(f), b < 0 ? boja : boja(b), e, maxW);
    }

    static void crtaj(Canvas c, String t, float x, float y, float vel, Paint.Align a, Typeface tf, int boja, int e, float maxW) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        p.setTypeface(tf);
        p.setTextSize(vel);
        float w = p.measureText(t);
        if (maxW > 0 && w > maxW) {
            float k = Math.max(.6f, maxW / w); // prvo malo suzi, pa tek onda smanji
            p.setTextScaleX(k);
            w = p.measureText(t);
            if (w > maxW) { p.setTextSize(vel * maxW / w); vel = vel * maxW / w; }
            w = p.measureText(t);
        }
        if (a == Paint.Align.RIGHT) x -= w; else if (a == Paint.Align.CENTER) x -= w / 2;
        p.setTextAlign(Paint.Align.LEFT);
        p.setColor(boja);
        if (e < 0) { c.drawText(t, x, y, p); return; }

        int vrsta = e / 10, v = e % 10;
        // v 0-4: u izabranoj boji (razne jacine), 5-9: gotovi prelazi
        int[][] gotovi = {{0xFFFFF3B0, 0xFFD4AF37, 0xFF7A5200}, {0xFFFFFFFF, 0xFFB8C2CC, 0xFF4E5A66}, {0xFFFFE259, 0xFFFF5A1F, 0xFF7A0C00},
                {0xFFE0FBFF, 0xFF35B6FF, 0xFF063A7A}, {0xFFD8FFB0, 0xFF22B14C, 0xFF064D1E}};
        int g1, g2, tam;
        if (v < 5) {
            g1 = mijesaj(boja, Color.WHITE, .15f + .12f * v);
            g2 = mijesaj(boja, Color.BLACK, .05f + .08f * v);
            tam = mijesaj(boja, Color.BLACK, .62f);
            if (svjetlina(boja) < .16f) { g1 = mijesaj(boja, Color.WHITE, .3f + .1f * v); tam = mijesaj(boja, Color.WHITE, .55f); }
        } else { g1 = gotovi[v - 5][0]; g2 = gotovi[v - 5][1]; tam = gotovi[v - 5][2]; }
        float d = vel * (.05f + .022f * (v % 5)), vrh = y - vel * .75f;
        LinearGradient lg = new LinearGradient(0, vrh, 0, y + vel * .1f, g1, g2, Shader.TileMode.CLAMP);
        int korak = Math.max(3, Math.min(14, (int) (d / 1.2f)));
        switch (vrsta) {
            case 0:
                p.setShader(lg);
                c.drawText(t, x, y, p);
                break;
            case 1: case 2: { // istisnuta slova
                int s = vrsta == 1 ? 1 : -1;
                for (int i = korak; i > 0; i--) {
                    float o = d * 1.3f * i / korak;
                    p.setColor(mijesaj(tam, g2, .35f * (1 - (float) i / korak)));
                    c.drawText(t, x + (v % 2 == 0 ? o : -o * .8f), y + s * o, p);
                }
                p.setShader(lg);
                c.drawText(t, x, y, p);
                break;
            }
            case 3:
                obris(c, t, x, y, p, vel * (.05f + .025f * (v % 5)), v % 2 == 0 ? tam : Color.WHITE);
                p.setShader(lg);
                c.drawText(t, x, y, p);
                break;
            case 4: // neon
                p.setColor(g2);
                for (int i = 0; i < 2; i++) {
                    p.setShadowLayer(vel * (.12f + .05f * (v % 5)), 0, 0, g2);
                    c.drawText(t, x, y, p);
                }
                p.clearShadowLayer();
                p.setColor(mijesaj(g1, Color.WHITE, .55f));
                c.drawText(t, x, y, p);
                break;
            case 5: { // metal: svijetla pruga preko sredine
                for (int i = korak; i > 0; i--) { p.setColor(tam); c.drawText(t, x + d * .5f * i / korak, y + d * .7f * i / korak, p); }
                float m = .38f + .05f * (v % 5);
                p.setShader(new LinearGradient(0, vrh, 0, y, new int[]{g2, g1, Color.WHITE, tam, g2, g1},
                        new float[]{0, m - .12f, m, m + .06f, .8f, 1}, Shader.TileMode.CLAMP));
                c.drawText(t, x, y, p);
                break;
            }
            case 6:
                p.setShadowLayer(vel * (.05f + .03f * (v % 5)), d, d * 1.2f, 0xC0000000);
                p.setShader(lg);
                c.drawText(t, x, y, p);
                p.clearShadowLayer();
                break;
            case 7: { // reljef
                float o = Math.max(1.5f, d * .45f);
                p.setColor(mijesaj(g1, Color.WHITE, .7f));
                c.drawText(t, x - o, y - o, p);
                p.setColor(tam);
                c.drawText(t, x + o, y + o, p);
                p.setColor(mijesaj(g1, g2, .5f));
                c.drawText(t, x, y, p);
                break;
            }
            case 8: { // 3D sa obrisom
                float o = vel * .045f;
                for (int i = korak; i > 0; i--) obris(c, t, x + d * i / korak, y + d * 1.2f * i / korak, p, o * 2, tam);
                obris(c, t, x, y, p, o * 2, v % 2 == 0 ? Color.WHITE : 0xFF101010);
                p.setShader(lg);
                c.drawText(t, x, y, p);
                break;
            }
            default: { // duga
                int[] dug = new int[7];
                for (int i = 0; i < 7; i++) dug[i] = Color.HSVToColor(new float[]{(v * 36 + i * (v < 5 ? 50 : 20)) % 360, .85f, 1f});
                if (v % 2 == 1) for (int i = korak; i > 0; i--) { p.setColor(0xFF202020); c.drawText(t, x + d * i / korak, y + d * i / korak, p); }
                p.setShader(v < 5 ? new LinearGradient(x, 0, x + w, 0, dug, null, Shader.TileMode.CLAMP)
                        : new LinearGradient(x, vrh, x + w * .4f, y, dug, null, Shader.TileMode.MIRROR));
                c.drawText(t, x, y, p);
            }
        }
    }

    private static void obris(Canvas c, String t, float x, float y, Paint p, float deb, int boja) {
        p.setShader(null);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeJoin(Paint.Join.ROUND);
        p.setStrokeWidth(deb * 2);
        p.setColor(boja);
        c.drawText(t, x, y, p);
        p.setStyle(Paint.Style.FILL);
    }

    // ---------- pozadina ----------

    static int bojaPozadine() { return p().getInt("pozB", -1); }
    static int oblik() { return p().getInt("pozO", -1); }
    static boolean imaPozadinu() { return bojaPozadine() >= 0 || oblik() >= 0; }
    static int osnova() { return boja(bojaPozadine() < 0 ? 57 : bojaPozadine()); }
    static boolean tamna() { return svjetlina(osnova()) < .5f; }

    private static Bitmap slika;
    private static String slikaKljuc = "";

    static Bitmap pozadina(int w, int h) {
        String k = osnova() + "/" + oblik() + "/" + w + "/" + h;
        if (slika == null || !k.equals(slikaKljuc)) {
            slika = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
            crtajPozadinu(new Canvas(slika), w, h, osnova(), Math.max(0, oblik()), 72 * ctx.getResources().getDisplayMetrics().density);
            slikaKljuc = k;
        }
        return slika;
    }

    static void crtajPozadinu(Canvas c, int w, int h, int boja, int oblik, float k) {
        boolean tam = svjetlina(boja) < .5f;
        Paint q = new Paint(Paint.ANTI_ALIAS_FLAG);
        q.setShader(new LinearGradient(0, 0, w * .3f, h, mijesaj(boja, Color.WHITE, tam ? .14f : .3f), mijesaj(boja, Color.BLACK, tam ? .4f : .08f), Shader.TileMode.CLAMP));
        c.drawRect(0, 0, w, h, q);
        q.setShader(null);
        if (oblik == 0) return;
        int lin = (mijesaj(boja, tam ? Color.WHITE : Color.BLACK, .75f) & 0xFFFFFF) | (tam ? 0x3C000000 : 0x30000000);
        int pun = (lin & 0xFFFFFF) | 0x1A000000;
        q.setStrokeWidth(k / 45);
        float dy = oblik == 7 ? k * .866f : oblik == 26 ? k * .5f : oblik == 25 ? k * .5f : k;
        int red = 0;
        for (float y = 0; y < h + k; y += dy, red++)
            for (float x = (oblik == 7 || oblik == 25 || oblik == 26 || oblik == 22) && red % 2 == 1 ? k / 2 : 0; x < w + k; x += k)
                polje(c, q, oblik, x, y, k, lin, pun, red, Math.round(x / k));
    }

    private static Path zvijezda(float x, float y, int n, float r1, float r2, double rot) {
        Path z = new Path();
        for (int i = 0; i < n * 2; i++) {
            double a = Math.PI * i / n + rot;
            float r = i % 2 == 0 ? r1 : r2, px = x + (float) Math.cos(a) * r, py = y + (float) Math.sin(a) * r;
            if (i == 0) z.moveTo(px, py); else z.lineTo(px, py);
        }
        z.close();
        return z;
    }

    private static Path mjesec(float x, float y, float r) {
        Path a = new Path(), b = new Path();
        a.addCircle(x, y, r, Path.Direction.CW);
        b.addCircle(x + r * .42f, y - r * .12f, r * .82f, Path.Direction.CW);
        a.op(b, Path.Op.DIFFERENCE);
        return a;
    }

    /** Jedno polje sare; (x, y) je sredina, k velicina. */
    private static void polje(Canvas c, Paint q, int o, float x, float y, float k, int lin, int pun, int red, int kol) {
        q.setColor(lin);
        q.setStyle(Paint.Style.STROKE);
        float r = k / 2;
        Path z = new Path();
        switch (o) {
            case 1: c.drawPath(zvijezda(x, y, 8, r, r * .765f, 0), q); c.drawPath(zvijezda(x, y, 8, r * .5f, r * .38f, Math.PI / 8), q); break;
            case 2: c.drawPath(zvijezda(x, y, 6, r, r * .577f, Math.PI / 6), q); c.drawPath(zvijezda(x, y, 6, r * .5f, r * .29f, 0), q); break;
            case 3: c.drawPath(zvijezda(x, y, 12, r, r * .7f, 0), q); c.drawCircle(x, y, r * .4f, q); break;
            case 4: c.drawCircle(x, y, r * .98f, q); c.drawCircle(x + r, y + r, r * .98f, q); break;
            case 5: for (int i = 1; i < 5; i++) c.drawCircle(x, y, r * i / 4.2f, q); break;
            case 6: c.drawPath(zvijezda(x, y, 2, r, r, 0), q); c.drawPath(zvijezda(x, y, 2, r * .55f, r * .55f, 0), q); break;
            case 7: c.drawPath(zvijezda(x, y, 3, r * 1.155f / 1f * .5f * 2 * .5f, r * 1.155f * .5f, Math.PI / 6), q);
                c.drawPath(zvijezda(x, y, 3, r * 1.12f, r * 1.12f, Math.PI / 6), q); break;
            case 8: z.moveTo(x - r, y + r); z.lineTo(x, y - r); z.lineTo(x + r, y + r); z.close(); c.drawPath(z, q);
                if (red % 2 == 0) { q.setStyle(Paint.Style.FILL); q.setColor(pun); c.drawPath(z, q); } break;
            case 9: for (int i = 0; i < 3; i++) { z.reset(); float yy = y + i * k / 3; z.moveTo(x - r, yy); z.quadTo(x - r / 2, yy - r * .6f, x, yy); z.quadTo(x + r / 2, yy + r * .6f, x + r, yy); c.drawPath(z, q); } break;
            case 10: for (int i = 0; i < 3; i++) { float yy = y + i * k / 3; z.moveTo(x - r, yy); z.lineTo(x, yy - r * .5f); z.lineTo(x + r, yy); } c.drawPath(z, q); break;
            case 11: c.drawLine(x - r, y - r, x + r, y + r, q); c.drawLine(x + r, y - r, x - r, y + r, q); c.drawCircle(x, y, r * .2f, q); break;
            case 12: { float a = r * .866f; z.moveTo(x, y - r); z.lineTo(x + a, y - r / 2); z.lineTo(x + a, y + r / 2); z.lineTo(x, y + r); z.lineTo(x - a, y + r / 2); z.lineTo(x - a, y - r / 2); z.close();
                z.moveTo(x, y); z.lineTo(x, y + r); z.moveTo(x, y); z.lineTo(x + a, y - r / 2); z.moveTo(x, y); z.lineTo(x - a, y - r / 2); c.drawPath(z, q);
                Path l = new Path(); l.moveTo(x, y); l.lineTo(x + a, y - r / 2); l.lineTo(x + a, y + r / 2); l.lineTo(x, y + r); l.close(); q.setStyle(Paint.Style.FILL); q.setColor(pun); c.drawPath(l, q); break; }
            case 13: c.drawPath(zvijezda(x, y, 4, r * 1.08f, r * 1.08f, Math.PI / 8), q); c.drawPath(zvijezda(x + r, y + r, 2, r * .41f, r * .41f, 0), q); break;
            case 14: case 15: { int n = o == 14 ? 6 : 8; for (int i = 0; i < n; i++) { c.save(); c.rotate(360f * i / n, x, y); c.drawOval(new RectF(x - r * .19f, y - r * .95f, x + r * .19f, y - r * .15f), q); c.restore(); } c.drawCircle(x, y, r * .14f, q); break; }
            case 16: for (int i = 0; i < 4; i++) { c.save(); c.rotate(90 * i + 45, x, y); z.reset(); z.moveTo(x, y); z.quadTo(x + r * .6f, y - r * .7f, x, y - r * 1.4f); z.quadTo(x - r * .6f, y - r * .7f, x, y); c.drawPath(z, q); c.restore(); } break;
            case 17: for (int i = 0; i < 2; i++) { float s = r * (.9f - i * .25f); z.moveTo(x - s, y + r * .95f); z.lineTo(x - s, y - s * .1f); z.quadTo(x - s, y - s * .75f, x, y - s * 1.05f); z.quadTo(x + s, y - s * .75f, x + s, y - s * .1f); z.lineTo(x + s, y + r * .95f); } c.drawPath(z, q); break;
            case 18: z.moveTo(x - r * .8f, y + r * .6f); z.cubicTo(x - r * 1.1f, y - r * .3f, x - r * .2f, y - r * .4f, x, y - r * .85f); z.cubicTo(x + r * .2f, y - r * .4f, x + r * 1.1f, y - r * .3f, x + r * .8f, y + r * .6f); z.close(); c.drawPath(z, q);
                q.setStyle(Paint.Style.FILL); q.setColor(pun); c.drawPath(z, q); break;
            case 19: q.setStyle(Paint.Style.FILL); q.setColor(lin); c.drawPath(mjesec(x, y, r * .55f), q); break;
            case 20: q.setStyle(Paint.Style.FILL); if ((red + kol) % 2 == 0) c.drawPath(mjesec(x, y, r * .55f), q); else c.drawPath(zvijezda(x, y, 5, r * .42f, r * .18f, -Math.PI / 2), q); break;
            case 21: q.setStyle(Paint.Style.FILL); q.setColor(pun | 0x10000000); z.moveTo(x, y - r); z.lineTo(x + r * .14f, y - r * .55f); z.lineTo(x + r * .14f, y + r * .9f); z.lineTo(x - r * .14f, y + r * .9f); z.lineTo(x - r * .14f, y - r * .55f); z.close(); z.addRect(x - r * .24f, y - r * .2f, x + r * .24f, y - r * .1f, Path.Direction.CW); c.drawPath(z, q); break;
            case 22: q.setStyle(Paint.Style.FILL); c.drawCircle(x, y, r * .2f, q); break;
            case 23: for (int i = -2; i < 3; i++) c.drawLine(x + i * r / 2 - r, y + r, x + i * r / 2 + r, y - r, q); break;
            case 24: if ((red + kol) % 2 == 0) { q.setStyle(Paint.Style.FILL); q.setColor(pun | 0x08000000); c.drawRect(x - r, y - r, x + r, y + r, q); } break;
            case 25: c.drawRect(x - r, y - r / 2, x + r, y + r / 2, q); break;
            case 26: for (int i = 0; i < 2; i++) c.drawArc(new RectF(x - r + i * r * .3f, y - r + i * r * .3f, x + r - i * r * .3f, y + r - i * r * .3f), 0, 180, false, q); break;
            case 27: { q.setStrokeWidth(k / 14); q.setColor(pun | 0x10000000); boolean g = (red + kol) % 2 == 0; for (int i = -1; i < 2; i++) { if (g) c.drawLine(x - r * .95f, y + i * r * .55f, x + r * .95f, y + i * r * .55f, q); else c.drawLine(x + i * r * .55f, y - r * .95f, x + i * r * .55f, y + r * .95f, q); } q.setStrokeWidth(k / 45); break; }
            case 28: c.drawCircle(x, y, r * .32f, q); for (int i = 0; i < 16; i++) { double a = Math.PI * i / 8; float u = i % 2 == 0 ? .92f : .68f; c.drawLine(x + (float) Math.cos(a) * r * .42f, y + (float) Math.sin(a) * r * .42f, x + (float) Math.cos(a) * r * u, y + (float) Math.sin(a) * r * u, q); } break;
            default: { q.setStyle(Paint.Style.FILL); java.util.Random n = new java.util.Random(red * 7919L + kol * 104729L); for (int i = 0; i < 7; i++) { float s = r * (.03f + n.nextFloat() * .09f); c.drawPath(zvijezda(x - r + n.nextFloat() * k, y - r + n.nextFloat() * k, 4, s * 1.6f, s * .5f, 0), q); } }
        }
    }

    // ---------- izbornik ----------

    private static int namaz = 0, dio = 2, list = 0;

    /** broj = redni broj u NAMAZI (0 = svi). */
    static void otvori(final Activity a, final Domacin dom, int broj, int listPocetni) {
        namaz = broj;
        list = listPocetni;
        final float d = a.getResources().getDisplayMetrics().density;
        final Dialog g = new Dialog(a);
        g.requestWindowFeature(Window.FEATURE_NO_TITLE);
        final LinearLayout sve = new LinearLayout(a);
        sve.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable poz = new GradientDrawable();
        poz.setColor(0xFF1B2228);
        float r = 18 * d;
        poz.setCornerRadii(new float[]{r, r, r, r, 0, 0, 0, 0});
        sve.setBackground(poz);
        sve.setPadding((int) (8 * d), (int) (8 * d), (int) (8 * d), 0);
        final LinearLayout r1 = new LinearLayout(a), r2 = new LinearLayout(a), r3 = new LinearLayout(a);
        final GridView m = new GridView(a);
        m.setSelector(android.R.color.transparent);
        m.setVerticalSpacing((int) (6 * d));
        m.setHorizontalSpacing((int) (6 * d));
        final Runnable[] iznova = new Runnable[1];
        iznova[0] = () -> {
            boolean tekst = list < 3;
            r1.removeAllViews();
            r2.removeAllViews();
            r3.removeAllViews();
            String[] l = {"Font", "Boja slova", "3D stil", "Boja pozadine", "Oblik pozadine"};
            for (int i = 0; i < l.length; i++) { final int n = i; dugme(a, r1, l[i], list == i, d, () -> { list = n; iznova[0].run(); }); }
            r2.setVisibility(tekst ? View.VISIBLE : View.GONE);
            r3.setVisibility(tekst ? View.VISIBLE : View.GONE);
            for (int i = 0; i < NAMAZI.length; i++) { final int n = i; dugme(a, r2, NAMAZI[i], namaz == i, d, () -> { namaz = n; iznova[0].run(); }); }
            String[] s = {"Slova", "Brojevi", "Oboje"};
            for (int i = 0; i < 3; i++) { final int n = i; dugme(a, r3, s[i], dio == i, d, () -> { dio = n; iznova[0].run(); }); }
            m.setNumColumns(list == 0 ? 2 : list == 2 ? 3 : list == 4 ? 4 : 6);
            m.setAdapter(new Mreza(a, dom, d, iznova[0]));
        };
        for (LinearLayout x : new LinearLayout[]{r1, r2, r3}) {
            HorizontalScrollView h = new HorizontalScrollView(a);
            h.setHorizontalScrollBarEnabled(false);
            h.addView(x);
            sve.addView(h);
        }
        sve.addView(m, new LinearLayout.LayoutParams(-1, 0, 1));
        LinearLayout dole = new LinearLayout(a);
        Button vrati = new Button(a), kraj = new Button(a);
        vrati.setText("Vrati početno");
        kraj.setText("Gotovo");
        vrati.setAllCaps(false);
        kraj.setAllCaps(false);
        vrati.setOnClickListener(v -> {
            SharedPreferences.Editor e = p().edit();
            if (list >= 3) e.remove("pozB").remove("pozO");
            else for (String k : kljucevi("")) e.remove(k + "f").remove(k + "b").remove(k + "e");
            e.apply();
            dom.osvjezi();
            iznova[0].run();
        });
        kraj.setOnClickListener(v -> g.dismiss());
        dole.addView(vrati, new LinearLayout.LayoutParams(0, -2, 1));
        dole.addView(kraj, new LinearLayout.LayoutParams(0, -2, 1));
        sve.addView(dole);
        iznova[0].run();
        g.setContentView(sve);
        Window w = g.getWindow();
        w.setBackgroundDrawableResource(android.R.color.transparent);
        w.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND); // vaktija se vidi dok se bira
        android.util.DisplayMetrics dm = a.getResources().getDisplayMetrics();
        boolean polozeno = dm.widthPixels > dm.heightPixels;
        w.setLayout(polozeno ? dm.widthPixels / 2 : -1, polozeno ? -1 : (int) (dm.heightPixels * .46f));
        w.setGravity(polozeno ? Gravity.START : broj == 0 || broj < 5 ? Gravity.BOTTOM : Gravity.TOP);
        g.show();
    }

    private static void dugme(Context a, LinearLayout u, String t, boolean on, float d, final Runnable r) {
        TextView v = new TextView(a);
        v.setText(t);
        v.setTextSize(15);
        v.setTextColor(on ? 0xFF10202A : 0xFFE6EDF2);
        GradientDrawable g = new GradientDrawable();
        g.setCornerRadius(16 * d);
        g.setColor(on ? 0xFF6FE0D2 : 0xFF323C45);
        v.setBackground(g);
        v.setPadding((int) (13 * d), (int) (8 * d), (int) (13 * d), (int) (8 * d));
        v.setOnClickListener(x -> r.run());
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(-2, -2);
        l.setMargins(0, 0, (int) (6 * d), (int) (6 * d));
        u.addView(v, l);
    }

    private static java.util.List<String> kljucevi(String sta) {
        java.util.List<String> l = new java.util.ArrayList<>();
        for (int i = 1; i < BROJ.length; i++) {
            if (namaz != 0 && namaz != i) continue;
            if (dio != 1) l.add(BROJ[i] + "s" + sta);
            if (dio != 0) l.add(BROJ[i] + "b" + sta);
        }
        return l;
    }

    private static final class Mreza extends BaseAdapter {
        final Context a; final Domacin dom; final float d; final Runnable iznova;
        Mreza(Context a, Domacin dom, float d, Runnable iznova) { this.a = a; this.dom = dom; this.d = d; this.iznova = iznova; }
        @Override public int getCount() { return list == 4 ? OBLICI.length + dom.dodatnih() : 100; }
        @Override public Object getItem(int i) { return i; }
        @Override public long getItemId(int i) { return i; }
        @Override public View getView(int i, View v, ViewGroup g) {
            Polje f = v instanceof Polje ? (Polje) v : new Polje(a);
            f.i = i;
            f.m = this;
            int[] vis = {54, 46, 56, 46, 84};
            f.setLayoutParams(new GridView.LayoutParams(-1, (int) (vis[list] * d)));
            f.setContentDescription(list == 0 ? FONTOVI[i] : list == 4 ? "oblik " + i : list == 2 ? VRSTE[i / 10] + " " + (i % 10 + 1) : "boja " + (i + 1));
            f.setOnClickListener(x -> {
                SharedPreferences.Editor e = p().edit();
                if (list < 3) {
                    String s = list == 0 ? "f" : list == 1 ? "b" : "e";
                    for (String k : kljucevi(s)) e.putInt(k, i);
                } else if (list == 3) e.putInt("pozB", i);
                else if (i < OBLICI.length) e.putInt("pozO", i);
                else { e.remove("pozB").remove("pozO"); dom.izaberiDodatnu(i - OBLICI.length); }
                e.apply();
                dom.osvjezi();
                notifyDataSetChanged();
            });
            f.invalidate();
            return f;
        }
    }

    private static final class Polje extends View {
        int i; Mreza m;
        private final Paint q = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final RectF o = new RectF();
        Polje(Context a) { super(a); setClickable(true); }

        @Override protected void onDraw(Canvas c) {
            float d = m.d, w = getWidth(), h = getHeight();
            int na = list >= 3 ? 0 : BROJ[Math.max(1, namaz)];
            boolean broj = dio == 1;
            boolean on;
            o.set(d, d, w - d, h - d);
            q.setStyle(Paint.Style.FILL);
            q.setColor(0xFF2A333B);
            Path z = new Path();
            z.addRoundRect(o, 9 * d, 9 * d, Path.Direction.CW);
            if (list == 0) {
                on = uzmi(na, broj, "f") == i;
                c.drawPath(z, q);
                crtaj(c, broj ? "05:24" : NAMAZI[Math.max(1, namaz)] + " 05:24", w / 2, h * .54f, 21 * d, Paint.Align.CENTER, font(i), Color.WHITE, -1, w - 14 * d);
                q.setColor(0xFF9FB0BC);
                q.setTextSize(10 * d);
                q.setTextAlign(Paint.Align.CENTER);
                c.drawText(FONTOVI[i], w / 2, h - 7 * d, q);
            } else if (list == 1 || list == 3) {
                on = list == 1 ? uzmi(na, broj, "b") == i : bojaPozadine() == i;
                q.setColor(boja(i));
                c.drawPath(z, q);
            } else if (list == 2) {
                on = uzmi(na, broj, "e") == i;
                q.setColor(0xFF6B7883);
                c.drawPath(z, q);
                int f = uzmi(na, broj, "f"), b = uzmi(na, broj, "b");
                crtaj(c, broj ? "05:24" : "Aa 12", w / 2, h * .66f, 25 * d, Paint.Align.CENTER, f < 0 ? Typeface.DEFAULT_BOLD : font(f), b < 0 ? 0xFF2F80ED : boja(b), i, w - 14 * d);
            } else {
                boolean dod = i >= OBLICI.length;
                on = !dod && oblik() == i;
                c.save();
                c.clipPath(z);
                if (dod) m.dom.crtajDodatnu(c, i - OBLICI.length, (int) w, (int) h);
                else crtajPozadinu(c, (int) w, (int) h, osnova(), i, 34 * d);
                c.restore();
            }
            q.setStyle(Paint.Style.STROKE);
            q.setStrokeWidth(on ? 3.5f * d : d);
            q.setColor(on ? 0xFF6FE0D2 : 0xFF46535E);
            c.drawPath(z, q);
        }
    }
}
