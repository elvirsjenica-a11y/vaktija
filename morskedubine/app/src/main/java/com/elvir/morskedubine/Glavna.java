package com.elvir.morskedubine;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.WallpaperManager;
import android.content.ComponentName;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.view.*;
import android.widget.*;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Pregled podmorja i sve postavke. */
public class Glavna extends Activity {
    interface F { void d(float x); } interface S { void d(String s); } interface B { void d(boolean b); } interface I { void d(int i); }
    static final int TAMNA = 0xff04162c, PLOCA = 0xff0b2a4a, SVIJETLA = 0xff16b8d8, TEKST = 0xffeaf8ff, SIVA = 0xff9cc4d8;
    Model m; Nit nit; LinearLayout korijen, donji, kart, sad; FrameLayout gornji; ScrollView skrol; int jez = 0; boolean puni, vidi; Button bPuni;
    static final String[] KART = {"🐠 Ribe", "🎐 Meduze", "🔵 Kružići", "💰 Sanduk", "🕰 Sat", "🏝 Dno", "🌊 Pozadina", "🌿 Biljke", "🐋 Kit", "🔊 Zvuk", "⚙ Ostalo"};

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); m = Spremi.citaj(this); setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        try { nit = new Nit(this); } catch (java.io.IOException e) { throw new RuntimeException(e); } nit.start();
        if (b != null) jez = b.getInt("jez");
        korijen = new LinearLayout(this); korijen.setBackgroundColor(TAMNA); gornji = new FrameLayout(this);
        SurfaceView sv = new SurfaceView(this); sv.getHolder().addCallback(new SurfaceHolder.Callback() {
            public void surfaceCreated(SurfaceHolder h) {} public void surfaceChanged(SurfaceHolder h, int f, int w, int v) { nit.povrsina(h.getSurface(), w, v); } public void surfaceDestroyed(SurfaceHolder h) { nit.bezPovrsine(); }
        });
        sv.setOnTouchListener((v, e) -> { int a = e.getActionMasked(); if (a == MotionEvent.ACTION_DOWN || a == MotionEvent.ACTION_MOVE) { float x = e.getX(), y = e.getY(); nit.uradi(() -> nit.sc.dodir(x, y, a == MotionEvent.ACTION_DOWN)); } return true; });
        gornji.addView(sv, new FrameLayout.LayoutParams(-1, -1));
        bPuni = dugme("⛶ Cijeli ekran", 0x99062038, v -> { puni = !puni; raspored(); }); FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(-2, dp(40), Gravity.TOP | Gravity.END); lp.setMargins(dp(8), dp(8), dp(8), 0); gornji.addView(bPuni, lp);
        donji = new LinearLayout(this); donji.setOrientation(LinearLayout.VERTICAL);
        HorizontalScrollView hs = new HorizontalScrollView(this); hs.setHorizontalScrollBarEnabled(false); kart = new LinearLayout(this); kart.setPadding(dp(6), dp(6), dp(6), dp(6)); hs.addView(kart); donji.addView(hs);
        for (int i = 0; i < KART.length; i++) { int k = i; Button t = dugme(KART[i], PLOCA, v -> { jez = k; prikazi(); }); LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, dp(42)); p.setMargins(dp(3), 0, dp(3), 0); kart.addView(t, p); }
        skrol = new ScrollView(this); sad = new LinearLayout(this); sad.setOrientation(LinearLayout.VERTICAL); sad.setPadding(dp(12), dp(4), dp(12), dp(20)); skrol.addView(sad); donji.addView(skrol, new LinearLayout.LayoutParams(-1, 0, 1));
        Button z = dugme("📱 Postavi kao pozadinu telefona", 0xff0f9a68, v -> pozadinaTel()); z.setTextSize(16); LinearLayout.LayoutParams zp = new LinearLayout.LayoutParams(-1, dp(52)); zp.setMargins(dp(10), dp(6), dp(10), dp(8)); donji.addView(z, zp);
        korijen.addView(gornji); korijen.addView(donji); setContentView(korijen); raspored(); prikazi();
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putInt("jez", jez); }
    @Override protected void onResume() { super.onResume(); vidi = true; nit.vidljivo(true); }
    @Override protected void onPause() { super.onPause(); vidi = false; nit.vidljivo(false); }
    @Override protected void onDestroy() { nit.zavrsi(); super.onDestroy(); }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); raspored(); }
    @Override public void onBackPressed() { if (puni) { puni = false; raspored(); } else super.onBackPressed(); }
    void raspored() {
        boolean pol = getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE; korijen.setOrientation(pol ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL); donji.setVisibility(puni ? View.GONE : View.VISIBLE); bPuni.setText(puni ? "✕" : "⛶ Cijeli ekran");
        gornji.setLayoutParams(pol ? new LinearLayout.LayoutParams(0, -1, 1.15f) : new LinearLayout.LayoutParams(-1, 0, 1)); donji.setLayoutParams(pol ? new LinearLayout.LayoutParams(0, -1, 1) : new LinearLayout.LayoutParams(-1, 0, 1.05f));
        getWindow().getDecorView().setSystemUiVisibility(puni ? View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY : 0); if (puni) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    void pozadinaTel() {
        Spremi.pisi(this, m); try { startActivity(new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER).putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT, new ComponentName(this, Pozadina.class))); }
        catch (Exception e) { try { startActivity(new Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER)); } catch (Exception f) { poruka("Ovaj telefon nema žive pozadine. Podmorje možeš gledati preko cijelog ekrana."); } }
    }
    /** sacuvaj i odmah prikazi u pregledu */
    void sacuvaj() { Spremi.pisi(this, m); try { nit.postavi(Spremi.izTeksta(Spremi.uTekst(m))); } catch (Exception e) { throw new RuntimeException(e); } }
    void poruka(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

    // -------------------------------------------------- stranice
    void prikazi() {
        for (int i = 0; i < kart.getChildCount(); i++) kart.getChildAt(i).setBackground(obl(i == jez ? 0xff0e86a8 : PLOCA, 21)); View iz = kart.getChildAt(jez); kart.post(() -> ((HorizontalScrollView) kart.getParent()).smoothScrollTo(Math.max(0, iz.getLeft() - dp(110)), 0)); sad.removeAllViews();
        switch (jez) {
            case 0: popis(m.ribe, "ribu", ribeLista(), "Dodirni broj da upišeš koliko god hoćeš riba. Kada dodirneš ribu u moru, ona pobjegne."); break;
            case 1: popis(m.meduze, "meduzu", Katalog.MEDUZE, "Meduzama možeš mijenjati boju i staviti sliku u njih (tri tačke)."); break;
            case 2: popis(m.kruzici, "kružić", Katalog.KRUZICI, "U kružić možeš staviti boju, svoju sliku ili tekst (tri tačke)."); break;
            case 3: sanduk(); break; case 4: sat(); break; case 5: dno(); break; case 6: voda(); break;
            case 7: popis(m.biljke, "biljku", Katalog.BILJKE, "Trava, korali, spužve, stijene i školjke na dnu."); break;
            case 8: kit(); break; case 9: zvuk(); break; default: ostalo();
        }
    }
    static String[][] ribeLista() { String[][] a = new String[Katalog.RIBE.size()][]; int i = 0; for (Map.Entry<String, Katalog.O> e : Katalog.RIBE.entrySet()) a[i++] = new String[]{e.getKey(), e.getValue().ime}; return a; }
    static String ime(String v, String[][] l) { for (String[] s : l) if (s[0].equals(v)) return s[1]; return "Moja slika"; }
    void popis(List<Model.Stavka> l, String sta, String[][] kat, String opis) {
        LinearLayout r = red(); r.addView(dugme("＋ Iz aplikacije", SVIJETLA, v -> izAplikacije(l, kat, sta)), tez()); r.addView(dugme("🖼 Iz telefona", 0xff7a4ad8, v -> izTelefona(slikaZa(l), u -> { l.add(new Model.Stavka(u, 1)); promjena(); })), tez()); sad.addView(r);
        int uk = 0; for (Model.Stavka s : l) uk += s.kol; nota(opis + "\nUkupno: " + uk);
        for (Model.Stavka s : new ArrayList<>(l)) {
            LinearLayout k = ploca(); k.setGravity(Gravity.CENTER_VERTICAL); ImageView i = new ImageView(this); i.setImageBitmap(sl(s.v)); if (s.boja != 0 && !s.v.startsWith("file:")) i.setColorFilter(s.boja, PorterDuff.Mode.MULTIPLY); k.addView(i, new LinearLayout.LayoutParams(dp(58), dp(46)));
            TextView t = tekst(ime(s.v, kat) + (s.tekst.isEmpty() ? "" : "\n„" + s.tekst + "“"), 15, TEKST); t.setPadding(dp(8), 0, dp(4), 0); k.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
            Button mi = mali("−", v -> { if (s.kol <= 1) l.remove(s); else s.kol--; promjena(); }), br = mali("" + s.kol, v -> broj("Koliko komada?", s.kol, n -> { if (n <= 0) l.remove(s); else s.kol = Math.min(n, 9999); if (n > 300) poruka("Toliko riba može usporiti slabiji telefon."); promjena(); })), pl = mali("+", v -> { s.kol++; promjena(); }), vi = mali("⋮", v -> opcije(l, s, kat)); mi.setContentDescription("manje"); pl.setContentDescription("više"); vi.setContentDescription("opcije");
            for (Button b : new Button[]{mi, br, pl, vi}) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(b == br ? -2 : dp(40), dp(40)); p.setMargins(dp(2), 0, dp(2), 0); if (b == br) b.setMinWidth(dp(42)); k.addView(b, p); } sad.addView(k);
        }
        if (!l.isEmpty()) sad.addView(dugme("Ukloni sve", 0xff7a2a3a, v -> pitaj("Ukloniti sve sa ovog popisa?", () -> { l.clear(); promjena(); })), siro());
    }
    int slikaZa(List<Model.Stavka> l) { return l == m.kruzici ? 2 : 0; }
    void promjena() { sacuvaj(); int y = skrol.getScrollY(); prikazi(); skrol.post(() -> skrol.scrollTo(0, y)); }
    void opcije(List<Model.Stavka> l, Model.Stavka s, String[][] kat) {
        LinearLayout o = new LinearLayout(this); o.setOrientation(LinearLayout.VERTICAL); o.setPadding(dp(16), dp(8), dp(16), dp(8)); ScrollView sk = new ScrollView(this); sk.addView(o); LinearLayout st = sad; sad = o;
        klizac("Veličina", .3f, 3, s.vel, "%", 100, x -> s.vel = x); if (l != m.biljke) klizac("Brzina", .2f, 3, s.brz, "%", 100, x -> s.brz = x); sad = st;
        AlertDialog[] d = new AlertDialog[1]; o.addView(dugme(l == m.kruzici && !s.tekst.isEmpty() ? "🎨 Boja (kružić i tekst)" : "🎨 Boja", PLOCA, v -> boje(s.boja, true, c -> { s.boja = c; promjena(); })), siro());
        if (l == m.meduze || l == m.kruzici) { o.addView(dugme(s.slika.isEmpty() ? "🖼 Stavi sliku unutra" : "🖼 Promijeni sliku unutra", PLOCA, v -> { d[0].dismiss(); izTelefona(1, u -> { s.slika = u; promjena(); }); }), siro()); if (!s.slika.isEmpty()) o.addView(dugme("Ukloni sliku", 0xff7a2a3a, v -> { s.slika = ""; d[0].dismiss(); promjena(); }), siro()); }
        if (l == m.kruzici) o.addView(dugme("✍ Tekst u kružiću", PLOCA, v -> upis("Tekst u kružiću", s.tekst, x -> { s.tekst = x; promjena(); })), siro());
        if (l == m.ribe && s.v.startsWith("file:")) { CheckBox c = new CheckBox(this); c.setText("Riba na slici gleda ulijevo"); c.setTextColor(TEKST); c.setChecked(s.okreni); c.setOnCheckedChangeListener((q, b) -> { s.okreni = b; sacuvaj(); }); o.addView(c); }
        o.addView(dugme("🗑 Ukloni", 0xff7a2a3a, v -> { l.remove(s); d[0].dismiss(); promjena(); }), siro()); d[0] = dijalog(ime(s.v, kat), sk, "Gotovo", this::promjena);
    }
    void izAplikacije(List<Model.Stavka> l, String[][] kat, String sta) {
        GridLayout g = new GridLayout(this); int kol = 3; g.setColumnCount(kol); int sir = Math.min(getResources().getDisplayMetrics().widthPixels, dp(460)) / kol - dp(26);
        for (String[] k : kat) { LinearLayout c = new LinearLayout(this); c.setOrientation(LinearLayout.VERTICAL); c.setGravity(Gravity.CENTER_HORIZONTAL); c.setPadding(dp(4), dp(8), dp(4), dp(6)); c.setBackground(obl(PLOCA, 14)); ImageView i = new ImageView(this); i.setImageBitmap(sl(k[0])); c.addView(i, new LinearLayout.LayoutParams(sir - dp(8), dp(66))); TextView t = tekst("", 12, TEKST); t.setGravity(Gravity.CENTER); t.setMinLines(2); c.addView(t, new LinearLayout.LayoutParams(-1, -2));
            Runnable osv = () -> { int n = 0; for (Model.Stavka s : l) if (s.v.equals(k[0])) n += s.kol; t.setText(k[1] + (n > 0 ? "\n✓ " + n : "\n")); }; osv.run(); c.setContentDescription(k[1]);
            c.setOnClickListener(v -> { Model.Stavka n = null; for (Model.Stavka s : l) if (s.v.equals(k[0])) n = s; if (n != null) n.kol++; else { n = new Model.Stavka(k[0], 1); if (l == m.meduze) n.boja = PALETA[(int) (Math.random() * PALETA.length)]; l.add(n); } sacuvaj(); osv.run(); }); GridLayout.LayoutParams p = new GridLayout.LayoutParams(); p.width = sir; p.setMargins(dp(4), dp(4), dp(4), dp(4)); g.addView(c, p); }
        ScrollView s = new ScrollView(this); s.setPadding(dp(8), 0, dp(8), 0); s.addView(g); dijalog("Dodirni " + sta + " da je dodaš", s, "Gotovo", this::promjena);
    }
    void sanduk() {
        prekidac("Sanduk se otvara i zatvara", m.sanduk, b -> m.sanduk = b); sad.addView(dugme("Otvori sanduk sada", SVIJETLA, v -> nit.uradi(() -> nit.sc.otvoriSanduk())), siro());
        traka("Izgled sanduka", Katalog.SANDUCI, m.sandukStil, 0, s -> m.sandukStil = s); klizac("Veličina", .4f, 2.2f, m.sandukVel, "%", 100, x -> m.sandukVel = x); klizac("Lijevo – desno", 0, 1, m.sandukX, "%", 100, x -> m.sandukX = x); klizac("Dalje – bliže", 0, 1, m.sandukY, "%", 100, x -> m.sandukY = x); klizac("Pauza između otvaranja", 3, 120, m.sandukRazmak, " s", 1, x -> m.sandukRazmak = Math.round(x)); zvukRed("Zvuk sanduka", "sanduk", m.zSanduk, x -> m.zSanduk = x, m.fSanduk, s -> m.fSanduk = s); nota("Sanduk se otvori i kada ga dodirneš.");
    }
    void sat() {
        prekidac("Analogni sat na dnu mora", m.sat, b -> m.sat = b); prekidac("Sekundara", m.satSekunde, b -> m.satSekunde = b); traka("Izgled sata", Katalog.SATOVI, m.satStil, 3, s -> { m.satStil = s; if (!s.startsWith("file:")) m.satKazaljke = s; }); traka("Kazaljke", Katalog.SATOVI, m.satKazaljke, -1, s -> m.satKazaljke = s);
        klizac("Veličina", .4f, 2.2f, m.satVel, "%", 100, x -> m.satVel = x); klizac("Lijevo – desno", 0, 1, m.satX, "%", 100, x -> m.satX = x); klizac("Gore – dolje", -3.2f, 1, m.satY, null, 1, x -> m.satY = x);
    }
    void dno() { traka("Morsko dno", Katalog.DNA, m.dno, 4, s -> m.dno = s); sad.addView(dugme("Bez dna (samo voda)", PLOCA, v -> { m.dno = ""; promjena(); }), siro()); klizac("Visina dna", .5f, 1.8f, m.dnoVel, "%", 100, x -> m.dnoVel = x); nota("Umjesto morskog dna možeš staviti sliku iz galerije."); }
    void voda() {
        traka("Pozadina mora", Katalog.POZADINE, m.pozadina, 4, s -> m.pozadina = s); naslov("Sam izaberi boje vode"); LinearLayout r = red(); Button a = dugme("Boja gore", m.bojaGore, v -> boje(m.bojaGore, false, c -> { m.bojaGore = c; m.pozadina = "boje"; promjena(); })), b = dugme("Boja dolje", m.bojaDolje, v -> boje(m.bojaDolje, false, c -> { m.bojaDolje = c; m.pozadina = "boje"; promjena(); })); r.addView(a, tez()); r.addView(b, tez()); sad.addView(r);
        nota("Ako staviš svoju sliku i želiš da se vidi cijela, u kartici „Dno“ izaberi „Bez dna“.");
    }
    void kit() { prekidac("Kit pliva u pozadini", m.kit, b -> m.kit = b); sad.addView(dugme("Pusti kita sada", SVIJETLA, v -> nit.uradi(() -> nit.sc.pozoviKita())), siro()); traka("Ko prolazi u pozadini", Katalog.KITOVI, m.kitVrsta, 0, s -> m.kitVrsta = s); klizac("Veličina", .3f, 2, m.kitVel, "%", 100, x -> m.kitVel = x); klizac("Pauza između prolaza", 5, 300, m.kitRazmak, " s", 1, x -> m.kitRazmak = Math.round(x)); zvukRed("Pjesma kita", "kit", m.zKit, x -> m.zKit = x, m.fKit, s -> m.fKit = s); }
    void zvuk() {
        prekidac("Zvuk mora uključen", m.zvuk, b -> m.zvuk = b); prekidac("Utišaj ako već svira muzika", m.tisinaUzMuziku, b -> m.tisinaUzMuziku = b);
        zvukRed("Žubor mora", "more", m.zMore, x -> m.zMore = x, m.fMore, s -> m.fMore = s); zvukRed("Mjehurići", "mjehurici", m.zMjehurici, x -> m.zMjehurici = x, m.fMjehurici, s -> m.fMjehurici = s); zvukRed("Sanduk", "sanduk", m.zSanduk, x -> m.zSanduk = x, m.fSanduk, s -> m.fSanduk = s); zvukRed("Kit", "kit", m.zKit, x -> m.zKit = x, m.fKit, s -> m.fKit = s); zvukRed("Dodir vode", "dodir", m.zDodir, x -> m.zDodir = x, m.fDodir, s -> m.fDodir = s); nota("Zvuk se čuje dok je pozadina vidljiva. Jačinu mijenjaš i dugmadima za muziku na telefonu.");
    }
    void ostalo() {
        prekidac("Ribe bježe na dodir", m.bjezi, b -> m.bjezi = b); prekidac("Mjehurići", m.mjehuri, b -> m.mjehuri = b); prekidac("Sunčeve zrake", m.zrake, b -> m.zrake = b); prekidac("Svjetlucanje po dnu", m.kaustika, b -> m.kaustika = b); prekidac("Sitne čestice u vodi", m.plankton, b -> m.plankton = b); klizac("Glatkoća slike (manje štedi bateriju)", 15, 60, m.fps, " sl/s", 1, x -> m.fps = Math.round(x));
        sad.addView(dugme("Vrati početne postavke", 0xff7a2a3a, v -> pitaj("Vratiti sve na početak?", () -> { m = Model.pocetni(); promjena(); })), siro()); nota("Morske dubine 1.0\nElvir Fijuljanin · elvirfijuljanin@hotmail.com");
    }

    // -------------------------------------------------- dijelovi stranice
    void zvukRed(String ime, String v, float j, F f, String fajl, S s) {
        LinearLayout k = ploca(); k.setOrientation(LinearLayout.VERTICAL); LinearLayout st = sad; sad = k; klizac(ime, 0, 1, j, "%", 100, f); sad = st; TextView t = tekst(fajl.isEmpty() ? "Zvuk iz aplikacije" : "Moj zvuk iz telefona", 12, SIVA); t.setPadding(dp(4), 0, 0, dp(4)); k.addView(t); LinearLayout r = red();
        if (!v.equals("more")) r.addView(dugme("▶ Čuj", 0xff0e86a8, x -> { nit.zvuk.pusti(v, 1, 0); }), tez()); r.addView(dugme("🎵 Iz telefona", 0xff7a4ad8, x -> birajZvuk(u -> { s.d(u); promjena(); })), tez()); if (!fajl.isEmpty()) r.addView(dugme("Iz aplikacije", PLOCA, x -> { s.d(""); promjena(); }), tez()); k.addView(r); sad.addView(k);
    }
    /** vodoravna traka sa slicicama; nacin: vrsta uvoza, -1 = bez telefona */
    void traka(String nas, String[][] kat, String izb, int nacin, S s) {
        naslov(nas); HorizontalScrollView h = new HorizontalScrollView(this); h.setHorizontalScrollBarEnabled(false); LinearLayout r = new LinearLayout(this); h.addView(r); View[] iz = new View[1];
        if (nacin >= 0) { TextView t = tekst("🖼\nIz\ntelefona", 13, TEKST); t.setGravity(Gravity.CENTER); t.setBackground(obl(0xff7a4ad8, 14)); t.setOnClickListener(v -> izTelefona(nacin, u -> { s.d(u); promjena(); })); r.addView(t, sli()); if (izb.startsWith("file:")) { LinearLayout c = kar(izb, "Moja slika", true); r.addView(c, sli()); iz[0] = c; } }
        for (String[] k : kat) { LinearLayout c = kar(k[0], k[1], k[0].equals(izb)); if (k[0].equals(izb)) iz[0] = c; c.setOnClickListener(v -> { s.d(k[0]); promjena(); }); r.addView(c, sli()); } sad.addView(h); h.post(() -> { if (iz[0] != null) h.scrollTo(Math.max(0, iz[0].getLeft() - dp(100)), 0); });
    }
    LinearLayout.LayoutParams sli() { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(dp(92), dp(104)); p.setMargins(dp(4), dp(4), dp(4), dp(8)); return p; }
    LinearLayout kar(String v, String ime, boolean iz) { LinearLayout c = new LinearLayout(this); c.setOrientation(LinearLayout.VERTICAL); GradientDrawable g = obl(PLOCA, 14); if (iz) g.setStroke(dp(3), 0xffffd860); c.setBackground(g); c.setPadding(dp(6), dp(6), dp(6), dp(4)); ImageView i = new ImageView(this); i.setImageBitmap(sl(v)); c.addView(i, new LinearLayout.LayoutParams(-1, 0, 1)); TextView t = tekst(ime, 11, TEKST); t.setGravity(Gravity.CENTER); t.setMaxLines(1); c.addView(t); c.setContentDescription(ime); return c; }
    void klizac(String ime, float a, float b, float v, String jed, float k, F f) {
        TextView t = tekst("", 14, TEKST); t.setPadding(dp(4), dp(8), 0, 0); F p = x -> t.setText(ime + (jed == null ? "" : ": " + Math.round(x * k) + jed)); p.d(v); SeekBar s = new SeekBar(this); s.setMax(1000); s.setProgress(Math.round((v - a) / (b - a) * 1000)); s.setContentDescription(ime); s.getProgressDrawable().setTint(SVIJETLA); s.getThumb().setTint(0xffffd860);
        s.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() { public void onProgressChanged(SeekBar q, int n, boolean kor) { if (kor) { float x = a + (b - a) * n / 1000f; f.d(x); p.d(x); sacuvaj(); } } public void onStartTrackingTouch(SeekBar q) {} public void onStopTrackingTouch(SeekBar q) {} }); sad.addView(t); sad.addView(s, new LinearLayout.LayoutParams(-1, dp(38)));
    }
    void prekidac(String ime, boolean v, B f) { Switch s = new Switch(this); s.setText(ime); s.setTextColor(TEKST); s.setTextSize(15); s.setChecked(v); s.setPadding(dp(6), dp(10), dp(6), dp(10)); s.setOnCheckedChangeListener((q, b) -> { f.d(b); sacuvaj(); }); sad.addView(s, new LinearLayout.LayoutParams(-1, -2)); }
    void naslov(String s) { TextView t = tekst(s, 15, 0xffffd860); t.setTypeface(Typeface.DEFAULT_BOLD); t.setPadding(dp(4), dp(10), 0, dp(4)); sad.addView(t); }
    void nota(String s) { TextView t = tekst(s, 13, SIVA); t.setPadding(dp(4), dp(8), dp(4), dp(8)); sad.addView(t); }
    LinearLayout red() { LinearLayout r = new LinearLayout(this); r.setPadding(0, dp(4), 0, dp(4)); return r; }
    LinearLayout ploca() { LinearLayout k = new LinearLayout(this); k.setBackground(obl(PLOCA, 14)); k.setPadding(dp(8), dp(6), dp(6), dp(6)); LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.setMargins(0, dp(3), 0, dp(3)); k.setLayoutParams(p); return k; }
    LinearLayout.LayoutParams tez() { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(46), 1); p.setMargins(dp(3), 0, dp(3), 0); return p; }
    LinearLayout.LayoutParams siro() { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, dp(46)); p.setMargins(dp(3), dp(5), dp(3), dp(5)); return p; }
    TextView tekst(String s, float v, int c) { TextView t = new TextView(this); t.setText(s); t.setTextSize(v); t.setTextColor(c); return t; }
    Button dugme(String s, int c, View.OnClickListener l) { Button b = new Button(this); b.setText(s); b.setAllCaps(false); b.setTextSize(14); b.setTextColor(0xffffffff); b.setShadowLayer(3, 0, 1, 0x88000000); b.setBackground(obl(c, 21)); b.setPadding(dp(14), 0, dp(14), 0); b.setMinWidth(0); b.setMinimumWidth(0); b.setStateListAnimator(null); b.setOnClickListener(l); return b; }
    Button mali(String s, View.OnClickListener l) { Button b = dugme(s, 0xff14466e, l); b.setTextSize(17); b.setPadding(dp(6), 0, dp(6), 0); return b; }
    GradientDrawable obl(int c, int r) { GradientDrawable g = new GradientDrawable(); g.setColor(c); g.setCornerRadius(dp(r)); return g; }
    int dp(float x) { return Math.round(x * getResources().getDisplayMetrics().density); }
    final Map<String, Bitmap> sls = new HashMap<>();
    Bitmap sl(String v) {
        Bitmap b = sls.get(v); if (b != null) return b; try { BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; otvori(v, o); int s = 1; while (Math.max(o.outWidth, o.outHeight) / s > (v.startsWith("sanduk/") ? 700 : 256)) s *= 2; o.inJustDecodeBounds = false; o.inSampleSize = s; b = otvori(v, o); int w = b.getWidth(), h = b.getHeight(); if (v.startsWith("riba/")) b = Bitmap.createBitmap(b, 0, 0, w, h * 3 / 4); else if (v.startsWith("sanduk/")) b = Bitmap.createBitmap(b, w / 2, h / 3, w / 4, h / 3); else if (v.startsWith("dno/")) b = Bitmap.createBitmap(b, w / 4, 0, w / 2, h); else if (v.startsWith("pozadine/")) b = Bitmap.createBitmap(b, 0, 0, w, h * 2 / 3); } catch (Exception e) { b = Bitmap.createBitmap(8, 8, Bitmap.Config.ARGB_8888); } sls.put(v, b); return b;
    }
    Bitmap otvori(String v, BitmapFactory.Options o) throws java.io.IOException { if (v.startsWith("file:")) return BitmapFactory.decodeFile(v.substring(5), o); try (InputStream i = getAssets().open(v + ".webp")) { return BitmapFactory.decodeStream(i, null, o); } }

    // -------------------------------------------------- dijalozi
    AlertDialog dijalog(String nas, View v, String ok, Runnable posl) { AlertDialog d = new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle(nas).setView(v).setPositiveButton(ok, null).create(); d.setOnDismissListener(x -> { if (posl != null && !isFinishing()) posl.run(); }); d.show(); if (d.getWindow() != null) { d.getWindow().setBackgroundDrawable(obl(0xff061e3a, 22)); d.getWindow().setDimAmount(.35f); } return d; }
    void pitaj(String s, Runnable da) { new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert).setMessage(s).setPositiveButton("Da", (d, i) -> da.run()).setNegativeButton("Ne", null).show(); }
    void broj(String nas, int v, I f) { EditText e = new EditText(this); e.setInputType(InputType.TYPE_CLASS_NUMBER); e.setText("" + v); e.setTextColor(TEKST); e.selectAll(); new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle(nas).setView(e).setPositiveButton("U redu", (d, i) -> { try { f.d(Integer.parseInt(e.getText().toString().trim())); } catch (NumberFormatException x) { poruka("Upiši broj."); } }).setNegativeButton("Odustani", null).show(); }
    void upis(String nas, String v, S f) { EditText e = new EditText(this); e.setText(v); e.setTextColor(TEKST); e.setHint("npr. Elvir"); new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle(nas).setView(e).setPositiveButton("U redu", (d, i) -> f.d(e.getText().toString().trim())).setNegativeButton("Odustani", null).show(); }
    static final int[] PALETA = {0xffff5a5a, 0xffff8a3a, 0xffffc83a, 0xfff8f05a, 0xffa8f05a, 0xff4ae08a, 0xff3af0d0, 0xff5ad8ff, 0xff5a9aff, 0xff8a7aff, 0xffc87aff, 0xffff7ad8};
    void boje(int sada, boolean prirodna, I f) {
        LinearLayout o = new LinearLayout(this); o.setOrientation(LinearLayout.VERTICAL); o.setPadding(dp(12), dp(8), dp(12), 0); AlertDialog[] d = new AlertDialog[1]; int n = 8, s = (Math.min(getResources().getDisplayMetrics().widthPixels, dp(440)) - dp(96)) / n; GridLayout g = new GridLayout(this); g.setColumnCount(n);
        for (int r = 0; r < 9; r++) for (int i = 0; i < n; i++) { float hu = (r % 8) * 45 + i * 45f / n; int c = r == 8 ? Color.HSVToColor(new float[]{0, 0, 1 - i / 8f}) : Color.HSVToColor(new float[]{r * 45f, i < 4 ? .25f + i * .25f : 1, i < 4 ? 1 : 1 - (i - 3) * .19f}); View v = new View(this); GradientDrawable q = obl(c, 10); if (c == sada) q.setStroke(dp(3), 0xffffffff); v.setBackground(q); v.setOnClickListener(x -> { d[0].dismiss(); f.d(c); }); GridLayout.LayoutParams p = new GridLayout.LayoutParams(); p.width = s; p.height = s; p.setMargins(dp(2), dp(2), dp(2), dp(2)); g.addView(v, p); }
        o.addView(g); if (prirodna) o.addView(dugme("Prirodna boja", PLOCA, v -> { d[0].dismiss(); f.d(0); }), siro()); ScrollView sk = new ScrollView(this); sk.addView(o); d[0] = dijalog("Izaberi boju", sk, "Zatvori", null);
    }

    // -------------------------------------------------- iz telefona
    S ceka; int cekaNacin;
    /** nacin 0: pitaj kako, 1/2: krug, 3: sat, 4: velika */
    void izTelefona(int nacin, S s) { ceka = s; cekaNacin = nacin; otvoriBirac("image/*", 1); }
    void birajZvuk(S s) { ceka = s; otvoriBirac("audio/*", 2); }
    void otvoriBirac(String t, int kod) { try { startActivityForResult(Intent.createChooser(new Intent(Intent.ACTION_GET_CONTENT).setType(t).addCategory(Intent.CATEGORY_OPENABLE), "Izaberi"), kod); } catch (Exception e) { poruka("Nema aplikacije za biranje fajlova."); } }
    @Override protected void onActivityResult(int kod, int r, Intent i) {
        if (r != RESULT_OK || i == null || i.getData() == null || ceka == null) return; Uri u = i.getData(); S s = ceka;
        if (kod == 2) { new Thread(() -> { try { String f = Uvoz.zvuk(this, u); runOnUiThread(() -> s.d(f)); } catch (Throwable e) { runOnUiThread(() -> poruka("Ovaj zvuk se ne može otvoriti.")); } }).start(); return; }
        int n = cekaNacin; new Thread(() -> { try { Bitmap b = Uvoz.ucitaj(this, u, n == 4 ? 2048 : 512); if (n != 0) zavrsi(b, n == 4 ? Uvoz.VELIKA : n == 3 ? Uvoz.SAT : Uvoz.KRUG, s); else if (Uvoz.prozirna(b)) zavrsi(b, Uvoz.CIJELA, s); else runOnUiThread(() -> new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle("Kako da ubacim sliku?").setItems(new String[]{"✂ Izreži – ukloni jednobojnu pozadinu", "🐟 U obliku ribe", "⚪ U krugu", "🖼 Cijela slika"}, (d, k) -> new Thread(() -> { try { zavrsi(b, new int[]{Uvoz.BEZ_POZADINE, Uvoz.RIBA, Uvoz.KRUG, Uvoz.CIJELA}[k], s); } catch (Throwable e) { greska(); } }).start()).show()); } catch (Throwable e) { greska(); } }).start();
    }
    void greska() { runOnUiThread(() -> poruka("Ova slika se ne može otvoriti.")); }
    void zavrsi(Bitmap b, int nacin, S s) throws java.io.IOException { String f = Uvoz.slika(this, b, nacin); runOnUiThread(() -> s.d(f)); }
}
