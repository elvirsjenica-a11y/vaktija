package com.elvir.morskedubine;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

/** Cijelo podmorje: kretanje i crtanje. Ne zavisi od Androida. */
public class Scena {
    static final float PI = (float) Math.PI, TP = 2 * PI;
    final Katalog kat; final Random R = new Random(); Zvucnik zv;
    Model m; float w = 1, h = 1, U = 1, t = 0, dt = 0, pomak = .5f, magR = .1f, magG = .4f, magB = .6f;
    float dnoV, dnoS, dnoX, dnoG; // dno: visina, sirina, x, gornja ivica vidljivog
    boolean imaDno; float dnoOmjer = 560f / 1600;
    final List<Riba> ribe = new ArrayList<>(); final List<Meduza> meduze = new ArrayList<>(); final List<Krug> krugovi = new ArrayList<>(); final List<Predmet> predmeti = new ArrayList<>();
    final List<Plivac> prednji = new ArrayList<>();
    final Mjehur[] mjeh = new Mjehur[260]; int mj = 0;
    final float[][] plank = new float[70][5]; final float[][] talas = new float[6][3]; int ti = 0;
    final List<Jato> jata = new ArrayList<>();
    // sanduk
    float sOtv = 0; int sFaza = 0; float sVr = 0, sx, sy, sS;
    // kit
    Riba kit; float kVr = 6; boolean kPjesma;
    float mjZvuk = 3, izvorVr = 0;

    public Scena(Katalog k, Zvucnik z) {
        kat = k; zv = z;
        for (int i = 0; i < mjeh.length; i++) mjeh[i] = new Mjehur();
        for (float[] p : plank) { p[0] = R.nextFloat(); p[1] = R.nextFloat(); p[2] = R.nextFloat(); p[3] = R.nextFloat() * TP; p[4] = R.nextFloat(); }
        for (float[] a : talas) a[2] = 9;
    }

    static float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
    static float ss(float a, float b, float x) { float q = cl((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }
    static float sin(float x) { return (float) Math.sin(x); }
    static float cos(float x) { return (float) Math.cos(x); }
    float rr(float a, float b) { return a + (b - a) * R.nextFloat(); }

    // ------------------------------------------------------------ postavljanje
    public void velicina(int W, int H) { boolean prvi = w <= 1; float ow = w, oh = h; w = Math.max(2, W); h = Math.max(2, H); U = Math.min(w, h * .84f); mjere(); if (m != null) { sx = m.sandukX * w; } if (!prvi) for (Plivac p : svi()) { p.x *= w / ow; p.y *= h / oh; } if (m != null) postavi(m); }
    List<Plivac> svi() { List<Plivac> l = new ArrayList<>(); l.addAll(ribe); l.addAll(meduze); l.addAll(krugovi); return l; }
    void mjere() {
        float dv = m == null ? 1 : m.dnoVel;
        dnoV = Math.min(.36f, .36f * h / Math.max(h, 1)) * h * dv; if (w > h) dnoV = .46f * h * dv;
        dnoS = Math.max(w * 1.22f, dnoV / dnoOmjer); dnoG = h - Math.min(dnoV, dnoS * dnoOmjer);
    }
    public void postavi(Model n) {
        m = n; imaDno = m.dno != null && !m.dno.isEmpty(); mjere();
        if (m.pozadina.equals("boje")) { int a = m.bojaGore, b = m.bojaDolje; magR = ((a >> 16 & 255) + (b >> 16 & 255)) / 510f; magG = ((a >> 8 & 255) + (b >> 8 & 255)) / 510f; magB = ((a & 255) + (b & 255)) / 510f; }
        else { float[] q = kat.m(m.pozadina); magR = q[4]; magG = q[5]; magB = q[6]; }
        Map<String, ArrayDeque<Plivac>> stari = new HashMap<>();
        for (Plivac p : svi()) { ArrayDeque<Plivac> d = stari.get(p.kljuc()); if (d == null) stari.put(p.kljuc(), d = new ArrayDeque<>()); d.add(p); }
        ribe.clear(); meduze.clear(); krugovi.clear(); jata.clear(); predmeti.clear();
        for (Model.Stavka s : m.ribe) {
            Katalog.O o = Katalog.osobine(s.v); Jato j = null;
            for (int i = 0; i < s.kol; i++) {
                if (s.kol >= 4 && o.tip == 'r' && i % 14 == 0) { j = new Jato(); jata.add(j); }
                Plivac p = uzmi(stari, "r" + s.v); Riba r = p != null ? (Riba) p : new Riba(); r.novo(s, o, p == null); r.jato = j; ribe.add(r);
            }
        }
        for (Model.Stavka s : m.meduze) for (int i = 0; i < s.kol; i++) { Plivac p = uzmi(stari, "m" + s.v); Meduza r = p != null ? (Meduza) p : new Meduza(); r.novo(s, p == null); meduze.add(r); }
        for (Model.Stavka s : m.kruzici) for (int i = 0; i < s.kol; i++) { Plivac p = uzmi(stari, "k" + s.v); Krug r = p != null ? (Krug) p : new Krug(); r.novo(s, p == null); krugovi.add(r); }
        int uk = 0; for (Model.Stavka s : m.biljke) uk += s.kol; int n0 = 0;
        for (Model.Stavka s : m.biljke) for (int i = 0; i < s.kol; i++) {
            Random q = new Random(s.v.hashCode() * 31L + i * 977L); Predmet p = new Predmet(); p.s = s; p.k = 'b';
            p.x = ((n0 * .618034f + .13f) % 1) * 1.02f - .01f + (q.nextFloat() - .5f) * .05f; p.d = cl(q.nextFloat() * .75f, 0, 1); if (!imaDno) p.d = 1; p.faza = q.nextFloat() * TP; p.zrcalo = q.nextBoolean();
            if (s.v.endsWith("zvijezda") || s.v.endsWith("skoljka")) p.d = .55f + q.nextFloat() * .35f;
            // ne zaklanjaj sat i sanduk
            float sir = .30f * s.vel * U / w, z1 = .24f * m.satVel * U / w, z2 = .24f * m.sandukVel * U / w;
            if (m.sat && m.satY > -.2f && p.d > m.satY - .03f && Math.abs(p.x - m.satX) < z1 + sir * .55f) p.d = Math.max(0, m.satY - rr(.06f, .3f));
            if (m.sanduk && p.d > m.sandukY - .03f && Math.abs(p.x - m.sandukX) < z2 + sir * .35f) p.d = Math.max(0, m.sandukY - rr(.06f, .4f));
            predmeti.add(p); n0++;
        }
        if (m.sanduk) { Predmet p = new Predmet(); p.k = 's'; p.x = m.sandukX; p.d = m.sandukY; predmeti.add(p); }
        if (m.sat) { Predmet p = new Predmet(); p.k = 't'; p.x = m.satX; p.d = m.satY; predmeti.add(p); }
        Collections.sort(predmeti, (a, b) -> Float.compare(a.d + (a.k != 'b' ? .02f : 0), b.d + (b.k != 'b' ? .02f : 0)));
        if (!m.kit) kit = null; else if (kit != null && !kit.s.v.equals(m.kitVrsta)) { kit = null; kVr = 1; }
    }
    static Plivac uzmi(Map<String, ArrayDeque<Plivac>> a, String k) { ArrayDeque<Plivac> d = a.get(k); return d == null || d.isEmpty() ? null : d.poll(); }
    /** odmah pusti kita (dugme u postavkama) */
    public void pozoviKita() { if (m.kit) { kit = null; kVr = 0; } }
    public void otvoriSanduk() { if (m.sanduk && sFaza == 0) sVr = 0; }

    // ------------------------------------------------------------ dodir
    public void dodir(float X, float Y, boolean pocetak) {
        if (m == null) return;
        if (pocetak) {
            talas[ti][0] = X; talas[ti][1] = Y; talas[ti][2] = 0; ti = (ti + 1) % talas.length;
            if (m.mjehuri) for (int i = 0; i < 7; i++) mjehur(X + rr(-.03f, .03f) * U, Y + rr(-.02f, .02f) * U, rr(.006f, .017f) * U);
            zv.pusti("dodir", 1, X / w * 2 - 1);
            if (m.sanduk && Math.abs(X - sx) < sS * .45f && Y > sy - sS * .75f && Y < sy + sS * .1f) otvoriSanduk();
            if (kit != null && Math.abs(X - kit.x) < kit.S * .4f && Math.abs(Y - kit.y) < kit.S * .15f) zv.pusti("kit", 1, X / w * 2 - 1);
        }
        if (!m.bjezi) return;
        for (Riba r : ribe) r.uplasi(X, Y); for (Meduza r : meduze) r.uplasi(X, Y); for (Krug r : krugovi) r.uplasi(X, Y);
    }

    // ------------------------------------------------------------ korak
    public void korak(float d) {
        dt = cl(d, 0, .1f); t += dt;
        for (Jato j : jata) j.korak();
        for (Riba r : ribe) r.korak(); for (Meduza r : meduze) r.korak(); for (Krug r : krugovi) r.korak();
        for (Mjehur b : mjeh) if (b.r > 0) { b.st += dt; b.vy += (b.r * 5.5f + .10f * U - b.vy) * Math.min(1, dt * 2.2f); b.y -= b.vy * dt; b.x += sin(b.st * 5 + b.f) * b.r * .9f * dt * 2; b.r *= 1 + .06f * dt; if (b.y < -b.r * 2) b.r = 0; }
        for (float[] a : talas) a[2] += dt;
        if (m.sanduk) sandukKorak();
        if (m.mjehuri) {
            izvorVr -= dt; if (izvorVr < 0) { izvorVr = rr(.12f, .4f); if (t % 9 < 3.2f) mjehur(w * .9f + rr(-.01f, .01f) * U, dnoG + (h - dnoG) * .5f, rr(.004f, .011f) * U); if ((t + 4) % 13 < 3f) mjehur(w * .08f + rr(-.01f, .01f) * U, dnoG + (h - dnoG) * .7f, rr(.004f, .012f) * U); }
            mjZvuk -= dt; if (mjZvuk < 0) { mjZvuk = rr(5, 12); zv.pusti("mjehurici", rr(.35f, .8f), rr(-.8f, .8f)); }
        }
        if (m.kit) kitKorak();
    }
    void mjehur(float x, float y, float r) { Mjehur b = mjeh[mj]; mj = (mj + 1) % mjeh.length; b.x = x; b.y = y; b.r = r; b.vy = 0; b.st = 0; b.f = R.nextFloat() * TP; }
    void sandukKorak() {
        sVr -= dt; float st = sx / w * 2 - 1;
        if (sFaza == 0) { sOtv = 0; if (sVr <= 0) { sFaza = 1; sVr = 1.35f; zv.pusti("sanduk", 1, st); } }
        else if (sFaza == 1) { sOtv = ss(0, 1, 1 - sVr / 1.35f); if (sOtv > .25f) izSanduka(26); if (sVr <= 0) { sFaza = 2; sVr = 5; } }
        else if (sFaza == 2) { sOtv = 1 - .03f * (1 + sin(t * 2.2f)); izSanduka(sVr > 2.2f ? 30 : 10); if (sVr <= 0) { sFaza = 3; sVr = .8f; zv.pusti("zatvori", 1, st); } }
        else { float q = cl(1 - sVr / .8f, 0, 1); sOtv = 1 - q * q; if (sVr <= 0) { sFaza = 0; sVr = Math.max(2, m.sandukRazmak) * rr(.85f, 1.2f); } }
    }
    float ost = 0;
    void izSanduka(float naSek) { ost += naSek * dt; while (ost > 1) { ost--; if (m.mjehuri || sFaza > 0) mjehur(sx + rr(-.26f, .24f) * sS, sy - sS * rr(.40f, .46f), (float) Math.pow(R.nextFloat(), 2) * .020f * U + .004f * U); } }
    void kitKorak() {
        if (kit == null) {
            kVr -= dt; if (kVr > 0) return;
            Model.Stavka s = new Model.Stavka(m.kitVrsta, 1); Katalog.O o = Katalog.osobine(m.kitVrsta); kit = new Riba(); kit.novo(s, o, true); kit.jeKit = true; kit.S = 1.75f * U * m.kitVel; kit.z = .04f;
            boolean desno = R.nextBoolean(); kit.yaw = kit.cYaw = desno ? 0 : PI; kit.x = desno ? -kit.S * .55f : w + kit.S * .55f; kit.y = kit.ty = rr(.20f, .46f) * h; kPjesma = false; zv.pusti("kit", .75f, desno ? -.8f : .8f);
        }
        float sm = Math.abs(kit.yaw) < 1.5f ? 1 : -1; float v = (w + kit.S) / 24f; kit.x += sm * v * dt; kit.y = kit.ty + sin(t * .25f) * .03f * h; kit.faza += dt * 1.7f; kit.pit = cos(t * .25f) * .05f * sm;
        if (!kPjesma && (sm > 0 ? kit.x > w * .55f : kit.x < w * .45f)) { kPjesma = true; zv.pusti("kit", 1, 0); }
        if (sm > 0 ? kit.x > w + kit.S * .56f : kit.x < -kit.S * .56f) { kit = null; kVr = Math.max(3, m.kitRazmak) * rr(.8f, 1.2f); }
    }

    // ------------------------------------------------------------ bica
    static class Mjehur { float x, y, r, vy, st, f; }
    static class Predmet { char k; Model.Stavka s; float x, d, faza; boolean zrcalo; }
    class Jato { float x = rr(.1f, .9f), y = rr(.12f, .55f), cx = x, cy = y, vr = rr(3, 8); void korak() { vr -= dt; if (vr < 0) { vr = rr(6, 13); cx = R.nextBoolean() ? rr(-.35f, .3f) : rr(.7f, 1.35f); cy = rr(.12f, .70f); } x += (cx - x) * dt * .16f; y += (cy - y) * dt * .15f; } }

    abstract class Plivac { float x, y, z, S, strah; Model.Stavka s; abstract void korak(); abstract void crtaj(Platno p); abstract String kljuc(); }

    class Riba extends Plivac {
        Katalog.O o; float yaw, cYaw, pit, vy, brz, faza, tx, ty, vr, ox, oy, okr; Jato jato; boolean jeKit; float bx, by;
        String kljuc() { return "r" + s.v; }
        void novo(Model.Stavka st, Katalog.O os, boolean prvi) {
            s = st; o = os;
            if (prvi) { z = R.nextFloat(); if (o.vel > .8f) z = rr(.05f, .55f); x = rr(-.05f, 1.05f) * w; y = rr(.08f, .72f) * h; yaw = cYaw = R.nextBoolean() ? 0 : PI; faza = R.nextFloat() * TP; ox = rr(-.17f, .17f); oy = rr(-.09f, .09f); okr = rr(.85f, 1.15f); cilj(); }
            S = o.vel * U * s.vel * (.50f + .62f * z) * okr * .98f;
        }
        void cilj() { vr = rr(5, 14); tx = rr(-.25f, 1.25f) * w; float g = .07f * h, d = Math.min(h * .90f, dnoG + (h - dnoG) * .35f); float q = cl(o.dolje + rr(-.38f, .55f), 0, 1); ty = g + (d - g) * q; }
        void uplasi(float X, float Y) { float dx = x - X, dy = y - Y, r = (float) Math.hypot(dx, dy), D = .30f * U + S * .42f; if (r < D && strah < 1.6f) { strah = rr(1.7f, 2.6f); cYaw = dx >= 0 ? 0 : PI; if (Math.abs(dx) < S * .12f) cYaw = Math.abs(yaw) < 1.5f ? 0 : PI; vy = dy / (r + 1) * .55f * U; tx = x + (cYaw == 0 ? 1 : -1) * w * .7f; ty = cl(y + dy * 1.6f, .06f * h, .9f * h); vr = 4; } }
        void korak() {
            vr -= dt; strah = Math.max(0, strah - dt); float bj = Math.min(1, strah);
            if (strah <= 0) { if (jato != null) { tx = (jato.x + ox) * w; ty = cl((jato.y + oy) * h, .05f * h, .88f * h); } else if (vr < 0 || Math.abs(tx - x) < S * .2f) cilj(); }
            float dx = tx - x; if (dx > S * .30f) cYaw = 0; else if (dx < -S * .30f) cYaw = PI;
            if (o.tip == 'h') cYaw = 0;
            float br = 2.3f + bj * 7; if (yaw < cYaw) yaw = Math.min(cYaw, yaw + br * dt); else yaw = Math.max(cYaw, yaw - br * dt);
            float cil = o.brz * s.brz * U * (.62f + .5f * z) * okr; if (jato != null) cil *= .55f + Math.min(1.3f, Math.abs(dx) / (.25f * w)); else cil *= .75f + .35f * sin(t * .5f + ox * 40);
            cil = cil * (1 + bj * 5.2f) + bj * .30f * U; brz += (cil - brz) * Math.min(1, dt * (bj > 0 ? 7 : 1.4f));
            float smjer = o.tip == 'h' ? cl(dx / (.2f * U), -1, 1) : cos(yaw);
            x += smjer * brz * dt; float cvy = cl((ty - y) * .45f, -.10f * U, .10f * U) * (o.tip == 'j' ? .6f : 1); vy += (cvy - vy) * Math.min(1, dt * 1.5f); y += vy * dt;
            if (o.tip == 'j' || o.tip == 'h') y += sin(t * 1.3f + ox * 30) * .02f * U * dt;
            float cp = (float) Math.atan2(vy, Math.abs(brz) + .02f * U) * .6f * (cos(yaw) >= 0 ? 1 : -1); pit += (cl(cp, -.5f, .5f) - pit) * Math.min(1, dt * 3);
            faza += dt * o.rep * (.75f + .9f * brz / (o.brz * U + 1) * .5f) * (1 + bj * .9f);
        }
        void tacka(float lx, float ly, float lz, float th) { float c = cos(th), n = sin(th); float X = lx * c - lz * n, Z = lx * n + lz * c, p = 1 / (1 + Z / (S * 3.4f)); X *= p; float Y = ly * p; float cp = cos(pit), sp = sin(pit); bx = x + pmx + X * cp - Y * sp; by = y + X * sp + Y * cp; }
        float pmx;
        void crtaj(Platno p) {
            int tx_ = p.tex(s.v, WH); if (tx_ == 0) return; boolean sl = o.tip == 's'; char k = o.tip;
            float vis = sl ? S * WH[1] / Math.max(1, WH[0]) : S * .75f, vk = sl ? 1 : .75f; if (sl && vis > S * 1.3f) { vis = S * 1.3f; } float sir = sl ? vis * WH[0] / Math.max(1, WH[1]) : S;
            pmx = (pomak - .5f) * -w * .10f * (.3f + z); if (x + pmx < -S * .8f || x + pmx > w + S * .8f) return;
            float th = yaw + (yaw < PI / 2 ? .30f : -.30f) * (k == 'h' || k == 'j' ? .3f : 1); float mg = jeKit ? .50f : cl((1 - z) * .50f - .03f, 0, .6f), sj = jeKit ? .95f : .82f + .22f * z;
            int C = 13, Rw = k == 'm' ? 7 : k == 'h' ? 9 : 3; int n = 0; float amp = (k == 'v' ? .085f : k == 'd' ? .0f : k == 'z' ? .075f : k == 'k' || k == 'j' || k == 'h' || k == 'm' ? 0 : .10f) * S * (1 + Math.min(1, strah) * .45f);
            for (int r = 0; r < Rw; r++) for (int c = 0; c < C; c++) {
                float u = c / (C - 1f), v = r / (Rw - 1f), lx = (u - .5f) * sir, ly = (v - .5f) * vis, lz = 0; float rep = 1 - u;
                if (amp > 0) { float a = k == 'z' ? .35f + .65f * rep : .06f + rep * rep * 1.15f; lz = amp * a * sin(faza + (k == 'z' ? 9 : 3.6f) * u); if (k == 'z') ly += amp * .55f * a * sin(faza + 9 * u); }
                if (k == 'd') ly += S * .085f * rep * rep * sin(faza + 2.6f * u) - S * .012f * sin(faza + 2.6f);
                if (k == 'm') { float q = Math.abs(v - .5f) * 2, f = sin(faza - 1.6f * (1 - u)); lz = -S * .16f * q * q * f; ly = ly * (.80f + .12f * cos(faza)) - S * .055f * q * q * f; }
                if (k == 'h') { float q = ss(.45f, 1, v), f = sin(faza); lx *= 1 + q * .16f * f; ly += q * S * .045f * f + S * .012f * q * sin(faza * 1.7f + u * 12); lx += q * S * .02f * sin(t * 1.5f + v * 5); }
                if (k == 'j') { lx += S * .02f * sin(faza * .25f + v * 4); }
                tacka(lx, ly, lz, th); float uu = s.okreni ? 1 - u : u; float g = sj; if (s.boja != 0) tint(s.boja, g); else { tr = tg = tb = g; }
                n = tk(n, bx, by, uu, v * vk, tr, tg, tb, 1, mg);
            }
            p.crtaj(tx_, V, n, mreza(C, Rw), brM, false);
            float[] mt = kat.m(s.v);
            if (mt[9] > 0) { // prsno peraje
                float ax = (mt[7] - .5f) * S, ay = (mt[8] - .5f) * S * .75f, u = mt[7], rep = 1 - u, f = sin(faza * (k == 'k' ? 1 : .55f)); float az = amp * (.06f + rep * rep * 1.15f) * sin(faza + 3.6f * u) ; if (k == 'd') ay += S * .085f * rep * rep * sin(faza + 2.6f * u) - S * .012f * sin(faza + 2.6f);
                float a = k == 'k' ? .55f + .75f * f : k == 'v' || k == 'd' ? .75f + .12f * f : .45f + .38f * f, L = S * .135f * mt[9], W_ = L * .5f * (k == 'v' || k == 'd' ? .8f : .75f + .25f * cos(faza * .55f)), ca = cos(a), sa = sin(a); n = 0;
                for (int r = 0; r < 2; r++) for (int c = 0; c < 2; c++) { float q = 1 - c, g = r - .5f; tacka(ax - ca * L * q + sa * W_ * g * .9f, ay + sa * L * q + ca * W_ * g, az - S * .03f - q * S * .05f, th); n = tk(n, bx, by, c * .5f, .75f + .25f * r, sj, sj, sj, 1, mg); }
                p.crtaj(tx_, V, n, mreza(2, 2), brM, false);
            }
            if (s.v.endsWith("udicarka")) { tacka(S * .31f, -S * .235f, 0, th); sjaj(p, bx, by, S * .30f, .25f, .95f, .85f, .55f + .25f * sin(t * 3 + ox * 20)); }
        }
    }

    class Meduza extends Plivac {
        float faza, vx, vy, nag, tx, ty, vr, okr = 1;
        String kljuc() { return "m" + s.v; }
        void novo(Model.Stavka st, boolean prvi) { s = st; if (prvi) { z = rr(.25f, .95f); x = rr(.12f, .88f) * w; y = rr(.12f, .55f) * h; faza = R.nextFloat() * TP; okr = rr(.85f, 1.15f); cilj(); } S = .40f * U * s.vel * (.55f + .6f * z) * okr; }
        void cilj() { vr = rr(8, 18); tx = rr(.05f, .95f) * w; ty = rr(.10f, .58f) * h; }
        void uplasi(float X, float Y) { float dx = x - X, dy = y - Y, r = (float) Math.hypot(dx, dy); if (r < .22f * U + S * .5f) { strah = 1.8f; vx += dx / (r + 1) * .30f * U; vy += dy / (r + 1) * .22f * U; tx = cl(x + dx * 2, .05f * w, .95f * w); ty = cl(y + dy * 2, .1f * h, .6f * h); vr = 6; } }
        void korak() {
            vr -= dt; strah = Math.max(0, strah - dt); if (vr < 0) cilj(); float b = s.brz * (1 + Math.min(1, strah) * 1.6f); faza += dt * 2.1f * b; float pu = Math.max(0, sin(faza)); float gore = cl((y - ty) / (.12f * h), -.6f, 1.4f);
            vy += (-pu * pu * .15f * U * (.55f + .5f * gore) + .030f * U - vy * .9f) * dt * b; vx += (cl((tx - x) * .12f, -.03f * U, .03f * U) - vx) * dt * .9f; x += vx * dt * b; y += vy * dt; if (y < .06f * h) vy += .1f * U * dt; if (y > .75f * h) vy -= .1f * U * dt; nag += (cl(vx / (.09f * U), -.5f, .5f) + .07f * sin(t * .7f + okr * 30) - nag) * dt * 1.5f;
        }
        void crtaj(Platno p) {
            int T = p.tex(s.v, WH); if (T == 0) return; boolean sl = s.v.startsWith("file:"); float mg = (1 - z) * .35f, px = x + (pomak - .5f) * -w * .1f * z; tint(s.boja == 0 ? 0xffffffff : s.boja, 1); float cr = tr, cg = tg, cb = tb; float pu = sin(faza), sk = 1 - .10f * pu, vs = 1 + .07f * pu, c = cos(nag), n_ = sin(nag);
            sjaj(p, px, y + S * .02f, S * 1.25f, cr, cg, cb, .20f + .06f * pu);
            int kr = p.tex("razno/krak", WH), pi = p.tex("razno/pipak", WH); float dno = S * .14f * vs;
            for (int i = 0; i < 4; i++) traka(p, kr, px, c, n_, (i - 1.5f) * .11f * S * sk, dno - S * .10f, S * (.85f + .12f * (i % 2)), S * .060f, i * 1.7f, .10f, cr, cg, cb, .75f, mg);
            for (int i = 0; i < 13; i++) { float q = (i / 12f - .5f) * 2; traka(p, pi, px, c, n_, q * .385f * S * sk, dno + S * .02f * (1 - q * q), S * (1.15f + .45f * sin(i * 2.4f)), S * .013f, i * .9f, .085f, cr, cg, cb, .85f, mg); }
            T = p.tex(s.v, WH); int n = 0; for (int r = 0; r < 7; r++) for (int q = 0; q < 9; q++) { float u = q / 8f, v = r / 6f, a = (u - .5f) * S * (1 + (sk - 1) * 1.6f * v), b = (v - .5f) * S * (.95f * vs) + (sl ? 0 : S * .06f); float g = .95f; n = tk(n, px + a * c - b * n_, y + a * n_ + b * c, u, v, sl ? 1 : cr * g, sl ? 1 : cg * g, sl ? 1 : cb * g, 1, mg); }
            p.crtaj(T, V, n, mreza(9, 7), brM, false);
            if (!sl) p.crtaj(T, tamni(n, .28f), n, mreza(9, 7), brM, true);
            if (!s.slika.isEmpty()) { int q = p.tex(s.slika, WH); if (q != 0) kvad(p, q, px + S * .04f * n_, y - S * .05f, S * .36f, S * .36f, nag, 1, 1, 1, .85f, mg, false); }
        }
        void traka(Platno p, int T, float px, float c, float s_, float ax, float ay, float L, float sir, float f, float am, float cr, float cg, float cb, float al, float mg) {
            int N = 12, n = 0; for (int i = 0; i < N; i++) { float q = i / (N - 1f), a = ax * (1 - .25f * q) + S * am * q * sin(faza * .5f + f - q * 4.2f) - vx * q * q * .9f, b = ay + L * q * (1 - .05f * sin(faza - q * 3)); float ww = sir * (1 + .5f * sin(q * 9 + f)); for (int e = 0; e < 2; e++) { float A = a + (e - .5f) * 2 * ww; n = tk(n, px + A * c - b * s_, y + A * s_ + b * c, e, q, cr * al, cg * al, cb * al, al, mg); } }
            p.crtaj(T, V, n, mreza(2, N), brM, false);
        }
    }

    /** svijetleci kruzic u kojem moze biti slika ili tekst */
    class Krug extends Plivac {
        float vx, vy, f, okr = 1, tx, ty, vr; String kljuc() { return "k" + s.v; }
        void novo(Model.Stavka st, boolean prvi) { s = st; if (prvi) { z = R.nextFloat(); x = rr(.12f, .88f) * w; y = rr(.1f, .6f) * h; f = R.nextFloat() * TP; okr = rr(.75f, 1.2f); } S = .30f * U * s.vel * okr * (.6f + .5f * z); if (!s.tekst.isEmpty() || !s.slika.isEmpty()) S = .36f * U * s.vel; }
        void uplasi(float X, float Y) { float dx = x - X, dy = y - Y, r = (float) Math.hypot(dx, dy); if (r < .15f * U + S * .5f) { vx += dx / (r + 1) * .5f * U; vy += dy / (r + 1) * .5f * U; } }
        void korak() { vr -= dt; if (vr < 0) { vr = rr(6, 14); tx = rr(.1f, .9f) * w; ty = rr(.08f, .62f) * h; } vx += (cl((tx - x) * .08f, -.035f * U, .035f * U) * s.brz - vx) * dt * .8f; vy += (cl((ty - y) * .08f, -.035f * U, .035f * U) * s.brz - vy) * dt * .8f; x += vx * dt; y += vy * dt + sin(t * .8f + f) * .012f * U * dt; }
        void crtaj(Platno p) {
            tint(s.boja == 0 ? 0xff9fe8ff : s.boja, 1); float cr = tr, cg = tg, cb = tb, q = S * (1 + .03f * sin(t * 1.6f + f)), px = x + (pomak - .5f) * -w * .1f * z; sjaj(p, px, y, q * 1.6f, cr, cg, cb, .13f + .05f * sin(t * 1.1f + f));
            if (!s.slika.isEmpty()) { int T = p.tex(s.slika, WH); if (T != 0) kvad(p, T, px, y, q * .78f, q * .78f, .05f * sin(t * .6f + f), 1, 1, 1, .92f, 0, false); }
            int T = p.tex(s.v, WH); if (T != 0) { boolean sl = s.v.startsWith("file:"); kvad(p, T, px, y, q, q, sl ? 0 : t * .12f + f, sl ? 1 : cr, sl ? 1 : cg, sl ? 1 : cb, sl ? 1 : .85f, 0, false); if (!sl) kvad(p, T, px, y, q, q, -t * .09f + f, cr, cg, cb, .16f, 0, true); }
            if (!s.tekst.isEmpty()) { T = p.tex("tekst:" + s.boja + ":" + s.tekst, WH); if (T != 0) kvad(p, T, px, y, q * .86f, q * .86f * WH[1] / Math.max(1, WH[0]), .04f * sin(t * .8f + f), 1, 1, 1, 1, 0, false); }
        }
    }

    // ------------------------------------------------------------ crtanje
    final int[] WH = new int[2]; final float[] V = new float[9 * 700], V2 = new float[9 * 700]; int brM; float tr, tg, tb; final Map<Integer, short[]> MR = new HashMap<>();
    short[] mreza(int C, int Rw) { brM = (C - 1) * (Rw - 1) * 6; short[] a = MR.get(C * 1000 + Rw); if (a != null) return a; a = new short[brM]; int n = 0; for (int r = 0; r < Rw - 1; r++) for (int c = 0; c < C - 1; c++) { int i = r * C + c; a[n++] = (short) i; a[n++] = (short) (i + 1); a[n++] = (short) (i + C); a[n++] = (short) (i + 1); a[n++] = (short) (i + C + 1); a[n++] = (short) (i + C); } MR.put(C * 1000 + Rw, a); return a; }
    int tk(int n, float x, float y, float u, float v, float r, float g, float b, float a, float mg) { int i = n * 9; V[i] = x; V[i + 1] = y; V[i + 2] = u; V[i + 3] = v; V[i + 4] = r; V[i + 5] = g; V[i + 6] = b; V[i + 7] = a; V[i + 8] = mg; return n + 1; }
    float[] tamni(int n, float k) { System.arraycopy(V, 0, V2, 0, n * 9); for (int i = 0; i < n; i++) for (int j = 4; j < 8; j++) V2[i * 9 + j] *= k; return V2; }
    void tint(int c, float g) { tr = (c >> 16 & 255) / 255f * g; tg = (c >> 8 & 255) / 255f * g; tb = (c & 255) / 255f * g; }
    void kvad(Platno p, int T, float x, float y, float sw, float sh, float ug, float r, float g, float b, float a, float mg, boolean sv) { kvadUV(p, T, x, y, sw, sh, ug, 0, 0, 1, 1, r, g, b, a, mg, sv); }
    void kvadUV(Platno p, int T, float x, float y, float sw, float sh, float ug, float u0, float v0, float u1, float v1, float r, float g, float b, float a, float mg, boolean sv) {
        float c = cos(ug), s = sin(ug); int n = 0; for (int i = 0; i < 4; i++) { float X = ((i & 1) - .5f) * sw, Y = ((i >> 1) - .5f) * sh; n = tk(n, x + X * c - Y * s, y + X * s + Y * c, (i & 1) == 0 ? u0 : u1, (i >> 1) == 0 ? v0 : v1, r * a, g * a, b * a, a, mg); } p.crtaj(T, V, n, mreza(2, 2), brM, sv);
    }
    void sjaj(Platno p, float x, float y, float s, float r, float g, float b, float a) { kvad(p, p.tex("razno/sjaj", WH), x, y, s, s, 0, r, g, b, a, 0, true); }
    void sjena(Platno p, float x, float y, float sw, float sh, float a) { kvad(p, p.tex("razno/sjaj", WH), x, y, sw, sh, 0, 0, 0, 0, a, 0, false); }

    float pomakDna() { return (.5f - pomak) * Math.min((dnoS - w) * .85f, .10f * w); }
    float dnoLijevo() { return (w - dnoS) * .5f + pomakDna(); }
    float px(float x) { return x * w + pomakDna(); }
    float zemlja(float d) { return dnoG + (h - dnoG) * (.40f + .56f * d); }

    public void crtaj(Platno p) {
        if (m == null) return; p.magla(magR, magG, magB);
        // voda
        if (m.pozadina.equals("boje")) { int B = p.tex("bijela", WH); int n = 0; for (int i = 0; i < 4; i++) { tint((i >> 1) == 0 ? m.bojaGore : m.bojaDolje, 1); n = tk(n, (i & 1) * w, (i >> 1) * h, .5f, .5f, tr, tg, tb, 1, 0); } p.crtaj(B, V, n, mreza(2, 2), brM, false); }
        else {
            int B = p.tex(m.pozadina, WH); if (B == 0) B = p.tex("pozadine/plava", WH); boolean sl = m.pozadina.startsWith("file:"); float ar = WH[0] / (float) Math.max(1, WH[1]), W = w * 1.06f, H = h; if (sl) { H = Math.max(h * 1.02f, W / ar); W = Math.max(W, H * ar); } int n = 0;
            float x0 = (w - W) * .5f + (.5f - pomak) * (W - w) * .9f, y0 = sl ? (h - H) * .5f : 0; float ta = sl ? .0022f : .006f; // blago talasanje vode
            for (int r = 0; r < 13; r++) for (int c = 0; c < 9; c++) { float u = c / 8f, v = r / 12f; boolean iv = c == 0 || r == 0 || c == 8 || r == 12; n = tk(n, x0 + u * W, y0 + v * H, u + (iv ? 0 : ta * sin(t * .8f + v * 11 + u * 3)), v + (iv ? 0 : ta * .6f * sin(t * .7f + u * 9)), 1, 1, 1, 1, 0); }
            p.crtaj(B, V, n, mreza(9, 13), brM, false);
        }
        if (m.zrake) zrake(p, .30f, 0);
        if (m.plankton) plankton(p);
        if (kit != null) kit.crtaj(p);
        prednji.clear(); for (Plivac q : ribe) prednji.add(q); for (Plivac q : meduze) prednji.add(q); for (Plivac q : krugovi) prednji.add(q); Collections.sort(prednji, (a, b) -> Float.compare(a.z, b.z));
        int i = 0; for (; i < prednji.size() && prednji.get(i).z < .30f; i++) prednji.get(i).crtaj(p);
        if (imaDno) dno(p);
        for (Predmet q : predmeti) predmet(p, q);
        for (; i < prednji.size(); i++) prednji.get(i).crtaj(p);
        int T = p.tex("razno/mjehur", WH); for (Mjehur b : mjeh) if (b.r > 0) { float g = 1 + .10f * sin(b.st * 9 + b.f); kvad(p, T, b.x, b.y, b.r * 2 * g, b.r * 2 / g, 0, .92f, 1, 1, .95f * ss(0, .15f, b.st), 0, false); }
        for (float[] a : talas) if (a[2] < 1.1f) { float q = a[2] / 1.1f; float s = U * (.08f + .5f * (1 - (1 - q) * (1 - q))); kvad(p, T, a[0], a[1], s, s, 0, .7f, .95f, 1, (1 - q) * .45f, 0, true); }
        if (m.zrake) zrake(p, .12f, 3);
    }
    void zrake(Platno p, float jac, int f) {
        int T = p.tex("razno/zraka", WH); for (int i = 0; i < 5; i++) { float q = i / 4f, a = (.45f + .55f * sin(t * (.23f + .06f * i) + i * 2.1f + f)) * jac; if (a <= 0) continue; float nag = .30f - .60f * q + .05f * sin(t * .17f + i + f), x = w * (.06f + .88f * q) + sin(t * .11f + i * 2) * .05f * w, sw = U * (.34f + .16f * sin(i * 3.1f + f)), L = h * (.72f + .12f * sin(i * 1.7f)); int n = 0; float dx = sin(nag) * L;
            n = tk(n, x - sw * .35f, -h * .02f, 0, 0, a * .75f, a, a, a, 0); n = tk(n, x + sw * .35f, -h * .02f, 1, 0, a * .75f, a, a, a, 0); n = tk(n, x - dx - sw * .9f, L, 0, 1, a * .6f, a, a, a, 0); n = tk(n, x - dx + sw * .9f, L, 1, 1, a * .6f, a, a, a, 0); p.crtaj(T, V, n, mreza(2, 2), brM, true); }
    }
    void plankton(Platno p) { int T = p.tex("razno/sjaj", WH); for (float[] a : plank) { float x = ((a[0] + .012f * t * (a[4] - .4f) + .01f * sin(t * .4f + a[3])) % 1 + 1) % 1, y = ((a[1] + .008f * t * (.3f + a[2])) % 1 + 1) % 1, s = U * (.005f + .014f * a[2] * a[2]); kvad(p, T, x * w, y * h, s, s, 0, .8f, 1, 1, .20f + .20f * sin(t * 1.2f + a[3]), 0, true); } }
    void dno(Platno p) {
        int T = p.tex(m.dno, WH); if (T == 0) { imaDno = false; return; } boolean sl = m.dno.startsWith("file:"); float x0 = dnoLijevo(), H = dnoS * dnoOmjer; int n = 0; int RW = 5, C = 2; float H2 = sl ? h - dnoG : H, vk = 1, u0 = 0, u1 = 1;
        if (sl) { float ar = WH[0] / (float) WH[1], ar2 = dnoS / H2; if (ar > ar2) { float q = ar2 / ar; u0 = (1 - q) / 2; u1 = 1 - u0; } else vk = ar / ar2; }
        float[] rv = {0, sl ? .12f : .2f, .45f, .7f, 1}; for (int r = 0; r < RW; r++) for (int c = 0; c < C; c++) { float v = rv[r], a = sl && r == 0 ? 0 : 1, sj = 1 - .22f * ss(.55f, 1, v); n = tk(n, x0 + c * dnoS, dnoG + v * H2, c == 0 ? u0 : u1, 1 - vk + v * vk, a * sj, a * sj, a * sj, a, .10f * (1 - v)); }
        p.crtaj(T, V, n, mreza(C, RW), brM, false);
        if (m.kaustika) { int K = p.tex("razno/kaustika", WH); for (int l = 0; l < 2; l++) { n = 0; float g0 = dnoG + (h - dnoG) * .30f; for (int r = 0; r < 6; r++) for (int c = 0; c < 7; c++) { float v = r / 5f, u = c / 6f - .5f, d = 1 / (.32f + v * .9f), a = (l == 0 ? .20f : .15f) * ss(0, .3f, v) * (1 + .25f * sin(t + c)); n = tk(n, x0 + dnoS * (u + .5f), g0 + v * (h - g0), u * dnoS / U * 1.5f * d + (l == 0 ? t * .035f : -t * .028f) + 40, d * 1.9f + (l == 0 ? t * .02f : t * .031f) + l * .37f, a, a, a * .92f, a, 0); } p.crtaj(K, V, n, mreza(7, 6), brM, true); } }
    }
    /** pijesak preko donjeg ruba predmeta, da izgleda ukopan */
    void ukopaj(Platno p, float x, float sir, float y0, float y1) {
        if (!imaDno || m.dno.startsWith("file:")) return; int T = p.tex(m.dno, WH); if (T == 0) return; float X0 = dnoLijevo(), H = dnoS * dnoOmjer; float[] a = {0, 1, 1, 0}, b = {0, .9f, 1, 0}, yy = {y0, y0 + (y1 - y0) * .55f, y1, y1 + (y1 - y0) * .5f}; int n = 0; for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) { float X = x + (c / 3f - .5f) * sir, A = a[c] * b[r], Y = yy[r] + (c == 1 || c == 2 ? 0 : 0), v = (Y - dnoG) / H, sj = A * (1 - .22f * ss(.55f, 1, v)); n = tk(n, X, Y, (X - X0) / dnoS, v, sj, sj, sj, A, 0); } p.crtaj(T, V, n, mreza(4, 4), brM, false);
    }
    void predmet(Platno p, Predmet q) {
        float X = px(q.x), Y = zemlja(cl(q.d, -3.3f, 1)), sk = .62f + .48f * cl(q.d, 0, 1), mg = .20f * (1 - cl(q.d, 0, 1));
        if (q.k == 'b') {
            int T = p.tex(q.s.v, WH); if (T == 0) return; boolean sl = q.s.v.startsWith("file:"); float[] g = kat.m(q.s.v); String v = q.s.v; float vis = v.contains("trava") ? .46f : v.contains("kelp") ? .66f : v.contains("lepeza") ? .46f : v.contains("anemona") ? .36f : v.contains("spuzva") ? .40f : v.contains("koral_") ? .42f : v.contains("stijena") ? .44f : v.contains("zvijezda") ? .26f : v.contains("skoljka") ? .28f : .34f; float S = vis * U * sk * q.s.vel, H = sl ? S * WH[1] / Math.max(1, WH[0]) : S;
            float nj = v.contains("trava") ? .13f : v.contains("kelp") ? .12f : v.contains("anemona") ? .06f : v.contains("lepeza") ? .035f : sl ? .03f : v.contains("spuzva") ? .012f : 0; sjena(p, X, Y - H * .01f, S * (g[2] - g[0]) * 1.25f, S * .16f, .55f); int n = 0;
            for (int r = 0; r < 8; r++) for (int c = 0; c < 2; c++) { float vv = r / 7f, u = c, gore = 1 - vv, nx = nj * H * gore * gore * (sin(t * 1.1f + q.faza + gore * 2.2f) + .4f * sin(t * 2.3f + q.faza * 2 + gore * 3)); tint(q.s.boja == 0 ? 0xffffffff : q.s.boja, .94f); n = tk(n, X + (u - .5f) * S + nx, Y + (vv - g[3]) * H + H * .02f, q.zrcalo ? 1 - u : u, vv, tr, tg, tb, 1, mg); }
            p.crtaj(T, V, n, mreza(2, 8), brM, false); if (g[3] - g[1] > .2f) ukopaj(p, X, S * (g[2] - g[0]) * 1.1f, Y - H * .045f, Y + H * .03f);
        } else if (q.k == 's') {
            float S = .52f * U * sk * m.sandukVel; sx = X; sy = Y; sS = S; int T = p.tex(m.sandukStil, WH); if (T == 0) return; sjena(p, X, Y - S * .05f, S * 1.35f, S * .30f, .7f);
            if (m.sandukStil.startsWith("file:")) { float H = S * WH[1] / Math.max(1, WH[0]); float tr_ = sFaza == 1 || sFaza == 3 ? .03f * sin(t * 40) : 0; kvad(p, T, X, Y - H * .5f, S * (1 + .04f * sOtv), H * (1 + .04f * sOtv), tr_, 1, 1, 1, 1, mg, false); if (sOtv > 0) sjaj(p, X, Y - H * .6f, S * 1.2f, 1, .8f, .35f, .5f * sOtv); return; }
            float[] g = kat.m(m.sandukStil); int f = Math.round(sOtv * 11); float u0 = (f % 4) / 4f, v0 = (f / 4) / 3f, e = .002f; float dno = g[3] * 3 % 1; if (dno < .3f) dno = .9f; float cy = Y + S * (.5f - .93f); kvadUV(p, T, X, cy, S, S, 0, u0 + e, v0 + e, u0 + .25f - e, v0 + 1 / 3f - e, 1, 1, 1, 1, mg * .6f, false); ukopaj(p, X, S * 1.0f, Y - S * .055f, Y + S * .02f);
            if (sOtv > .05f) { sjaj(p, X - S * .02f, Y - S * .46f, S * 1.1f, 1, .78f, .30f, .42f * sOtv * (.9f + .1f * sin(t * 5))); for (int i = 0; i < 5; i++) { float b = Math.max(0, sin(t * 2.6f + i * 2.3f)); b *= b * b; sjaj(p, X + S * (-.26f + .125f * i), Y - S * (.42f + .02f * (i % 2)), S * .13f * b, 1, .95f, .7f, b * sOtv); } }
        } else sat(p, X, Y, sk, mg);
    }
    final Calendar kal = Calendar.getInstance();
    void sat(Platno p, float X, float Y, float sk, float mg) {
        float S = .50f * U * sk * m.satVel, nag = -.05f + .012f * sin(t * .6f), cy = Y - S * .455f; int T = p.tex(m.satStil, WH); if (T == 0) return; if (m.satY >= -.2f) sjena(p, X, Y, S * 1.2f, S * .24f, .75f);
        kvad(p, T, X, cy, S, S, nag, 1, 1, 1, 1, mg * .4f, false);
        kal.setTimeInMillis(System.currentTimeMillis()); float sek = kal.get(Calendar.SECOND) + kal.get(Calendar.MILLISECOND) / 1000f, min = kal.get(Calendar.MINUTE) + sek / 60, sat = kal.get(Calendar.HOUR) + min / 60; float sf = sek - (float) Math.floor(sek); sek = (float) Math.floor(sek) - 1 + ss(0, .22f, sf); // sekundara kuca
        int K = p.tex(m.satKazaljke + "_k", WH); if (K == 0) K = p.tex("satovi/moderni_k", WH); float v = S * (m.satStil.endsWith("kormilo") ? .42f : m.satStil.endsWith("neon") || m.satStil.endsWith("moderni") ? .56f : .50f);
        kaz(p, K, 0, X, cy, v, nag + sat / 12 * TP); kaz(p, K, 1, X, cy, v, nag + min / 60 * TP); if (m.satSekunde) kaz(p, K, 2, X, cy, v, nag + sek / 60 * TP);
        if (m.satY >= -.2f) ukopaj(p, X, S * .95f, Y - S * .06f, Y + S * .03f);
    }
    void kaz(Platno p, int K, int i, float x, float y, float v, float ug) { float L = v, W = v / 3, d = L * (800f / 1024 - .5f); kvadUV(p, K, x + sin(ug) * d, y - cos(ug) * d, W, L, ug, i / 3f + .002f, 0, (i + 1) / 3f - .002f, 1, 1, 1, 1, 1, 0, false); }
}
