package ba.dubnice.vaktijasandzak;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DatePickerDialog;
import android.content.DialogInterface;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.InputType;
import android.view.View;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Calendar;

public class Glavna extends Activity {
    interface Izbor { void uradi(int i); }

    private Postavke p;
    /** Izbornik izgleda: fontovi, boje, 3D stilovi, pozadine. */
    private final Stil.Domacin dom = new Stil.Domacin() {
        private final android.graphics.Bitmap[] mala = new android.graphics.Bitmap[Postavke.SLIKA.length];
        @Override public void osvjezi() { Glavna.this.osvjezi(); }
        @Override public int dodatnih() { return Postavke.pozadine().length; }
        @Override public void izaberiDodatnu(int i) { p.stavi("slika", i); }
        @Override public void crtajDodatnu(android.graphics.Canvas c, int i, int w, int h) {
            int n = Postavke.SLIKA.length;
            if (i >= n) { Stil.crtajPozadinu(c, w, h, Postavke.SARA[i - n][0], 1, w / 3f); return; }
            c.drawColor(0xFF0E1418);
            if (i == 0) return;
            if (mala[i] == null) mala[i] = android.graphics.BitmapFactory.decodeResource(getResources(), Postavke.SLIKA[i]);
            c.drawBitmap(mala[i], null, new android.graphics.Rect(0, 0, w, h), null);
        }
    };
    private Prikaz prikaz;
    private Button danas;
    private MediaPlayer proba;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable otkucaj = new Runnable() {
        @Override public void run() {
            prikaz.invalidate();
            h.postDelayed(this, 1000 - System.currentTimeMillis() % 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        p = new Postavke(this);
        Stil.ctx = getApplicationContext();
        prikaz = new Prikaz(this);
        LinearLayout sve = new LinearLayout(this);
        sve.setOrientation(LinearLayout.VERTICAL);
        sve.addView(prikaz, new LinearLayout.LayoutParams(-1, 0, 1));
        LinearLayout dole = new LinearLayout(this);
        danas = dugme("Danas", v -> { prikaz.izabrani = null; osvjezi(); });
        dole.addView(danas, new LinearLayout.LayoutParams(0, -2, 1));
        dole.addView(dugme("Meni", v -> meni()), new LinearLayout.LayoutParams(0, -2, 1));
        sve.addView(dole, new LinearLayout.LayoutParams(-1, -2));
        setContentView(sve);
        prikaz.setOnClickListener(v -> {
            int i = prikaz.dodirnuto();
            if (i >= 0) { namaz(i); return; }
            int red = prikaz.dodirnutRed();
            Stil.otvori(this, dom, red, red > 0 ? 0 : 4);
        });
        prikaz.setContentDescription("Vaktija. Dodir otvara izgled.");
        if (p.p.contains("grad")) { Raspored.zakazi(this); dozvola(); } else dobrodosli();
        osvjezi();
    }

    private Button dugme(String t, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(t);
        b.setAllCaps(false);
        b.setTextSize(17);
        b.setOnClickListener(l);
        return b;
    }

    @Override protected void onResume() { super.onResume(); h.post(otkucaj); }
    @Override protected void onPause() { h.removeCallbacks(otkucaj); stani(); super.onPause(); }

    private void osvjezi() {
        danas.setVisibility(prikaz.izabrani == null ? View.GONE : View.VISIBLE);
        prikaz.invalidate();
    }

    private void promijenjeno() {
        if (p.p.contains("grad")) Raspored.zakazi(this);
        osvjezi();
    }

    private void dozvola() {
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0)
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
    }

    // ---- prvo pokretanje, redom kao u originalu ----

    private void dobrodosli() {
        new AlertDialog.Builder(this).setTitle("Dobro došli!").setCancelable(false)
                .setMessage("Es-selamu alejkum!\n\nPodesite početnu konfiguraciju. Podešavanja uvijek možete promijeniti preko dugmeta Meni.\n\nZupčanik pored namaza: korekcija za taj namaz.\nDodir na namaz ili ekran: fontovi, boje, 3D slova i pozadine.")
                .setPositiveButton("Naprijed", (d, w) -> grad(() -> boja(() -> slika(() -> {
                    promijenjeno();
                    dozvola();
                })))).show();
    }

    // ---- meni ----

    private void lista(String naslov, String[] s, Izbor i) {
        new AlertDialog.Builder(this).setTitle(naslov).setItems(s, (d, w) -> i.uradi(w))
                .setNegativeButton("Nazad", null).show();
    }

    /** Izbor jedne stavke; "poslije" (ako nije null) vodi na sljedeci korak prvog pokretanja. */
    private void jedan(String naslov, String[] s, int sad, Izbor i, Runnable poslije) {
        AlertDialog.Builder b = new AlertDialog.Builder(this).setTitle(naslov)
                .setSingleChoiceItems(s, sad, (d, w) -> { d.dismiss(); i.uradi(w); });
        if (poslije == null) b.setNegativeButton("Nazad", null); else b.setCancelable(false);
        b.show();
    }

    private void meni() {
        lista("Meni", new String[]{"Izgled: fontovi, boje, 3D, pozadina", "Dijelovi noći", "Datum…", "Podešavanja", "Info", "Izađi"}, i -> {
            if (i == 0) Stil.otvori(this, dom, 0, 0);
            else if (i == 1) noc();
            else if (i == 2) datum();
            else if (i == 3) podesavanja();
            else if (i == 4) info();
            else finish();
        });
    }

    private void podesavanja() {
        lista("Podešavanja", new String[]{"Boja slova", "Slika pozadine", "Podešavanje grada", "Korekcija sata",
                "Ljetno / zimsko vrijeme", "Zvuk opomene", "Vrijeme opomene", "Korekcija namaskih vremena", "Resetuj sve"}, i -> {
            switch (i) {
                case 0: boja(null); break;
                case 1: slika(null); break;
                case 2: grad(null); break;
                case 3: sat(); break;
                case 4: jedan("Ljetno / zimsko računanje vremena", new String[]{"Automatsko", "Zimsko vrijeme", "Ljetno vrijeme"},
                        p.racunanje(), x -> { p.stavi("racunanje", x); promijenjeno(); }, null); break;
                case 5: zvuk(); break;
                case 6: broj("Vrijeme opomene", "Koliko minuta prije namaza želite zvučno upozorenje (0 = isključeno):",
                        p.opomena(), 0, 60, x -> {
                            android.content.SharedPreferences.Editor e = p.p.edit().putInt("opomena", x);
                            for (int k = 0; k < 7; k++) e.remove("opo" + k); // opste vazi za sve
                            e.apply();
                            promijenjeno();
                        }); break;
                case 7: broj("Korekcija namaskih vremena", "Unesite razliku u minutama (može i sa minusom):",
                        p.korekcija(), -120, 120, x -> { p.stavi("korekcija", x); promijenjeno(); }); break;
                default:
                    new AlertDialog.Builder(this).setMessage("Vratiti sva podešavanja na početak?")
                            .setPositiveButton("Resetuj", (d, w) -> { p.p.edit().clear().commit(); Stil.p().edit().clear().commit(); recreate(); })
                            .setNegativeButton("Nazad", null).show();
            }
        });
    }

    private void grad(Runnable poslije) {
        int n = Postavke.GRADOVI.length, sad = -1;
        String[] s = new String[n + 1];
        for (int i = 0; i < n; i++) {
            s[i] = Postavke.GRADOVI[i];
            if (p.p.contains("grad") && s[i].equals(p.grad())) sad = i;
        }
        s[n] = "Dodaj novi…";
        jedan("Odaberi grad", s, sad, i -> {
            if (i == n) { noviGrad(poslije); return; }
            p.grad(Postavke.GRADOVI[i], Postavke.RAZLIKE[i]);
            promijenjeno();
            if (poslije != null) poslije.run();
        }, poslije);
    }

    private void noviGrad(Runnable poslije) {
        EditText ime = polje("Ime grada", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        EditText raz = polje("Razlika prema Novom Pazaru (min)", InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_SIGNED);
        forma("Novi grad", "Upišite ime i za koliko su minuta vremena kasnija (npr. 3) ili ranija (npr. -3) nego u Novom Pazaru.",
                () -> {
                    String t = ime.getText().toString().trim();
                    Integer r = citaj(raz, -120, 120);
                    if (t.isEmpty()) { ime.setError("Upišite ime"); return false; }
                    if (r == null) return false;
                    p.grad(t, r);
                    promijenjeno();
                    if (poslije != null) poslije.run();
                    return true;
                }, poslije == null ? null : () -> grad(poslije), ime, raz);
    }

    private void boja(Runnable poslije) {
        jedan("Boja slova", Postavke.BOJE, p.boja(), i -> {
            p.stavi("boja", i);
            osvjezi();
            if (poslije != null) poslije.run();
        }, poslije);
    }

    private void slika(Runnable poslije) {
        jedan("Slika pozadine", Postavke.pozadine(), p.slika(), i -> {
            p.stavi("slika", i);
            Stil.p().edit().remove("pozB").remove("pozO").apply();
            osvjezi();
            if (poslije != null) poslije.run();
        }, poslije);
    }

    private void sat() {
        String[] s = new String[10];
        for (int i = 0; i < 10; i++) {
            Calendar c = Proracun.kal(System.currentTimeMillis() + (i - 3) * 3600000L);
            s[i] = Proracun.hm(c.get(Calendar.HOUR_OF_DAY) * 60 + c.get(Calendar.MINUTE)) + (i == 3 ? "  (bez korekcije)" : "");
        }
        jedan("Odaberi trenutno vrijeme", s, p.sat() + 3, i -> { p.stavi("sat", i - 3); promijenjeno(); }, null);
    }

    private void zvuk() {
        final int[] iz = {p.zvuk()};
        AlertDialog d = new AlertDialog.Builder(this).setTitle("Zvuk opomene")
                .setSingleChoiceItems(Postavke.ZVUCI, iz[0], (x, w) -> { iz[0] = w; stani(); })
                .setPositiveButton("Sačuvaj", (x, w) -> { p.stavi("zvuk", iz[0]); promijenjeno(); })
                .setNeutralButton("Preslušaj", null)
                .setNegativeButton("Nazad", null)
                .setOnDismissListener(x -> stani()).show();
        d.getButton(DialogInterface.BUTTON_NEUTRAL).setOnClickListener(v -> {
            boolean svira = proba != null;
            stani();
            if (svira || iz[0] == Postavke.BEZ_ZVUKA) return;
            try {
                proba = Zvuk.pustac(this, iz[0]);
                proba.setOnCompletionListener(m -> stani());
                proba.start();
            } catch (Exception e) {
                Toast.makeText(this, "Zvuk se ne može pustiti", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void stani() {
        if (proba != null) { proba.release(); proba = null; }
    }

    /** Zupcanik pored namaza. */
    private void namaz(int i) {
        if (i == Proracun.SABAH) { sabah(); return; }
        EditText kor = polje("", InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_SIGNED);
        kor.setText(String.valueOf(p.korekcija(i)));
        EditText opo = polje("", InputType.TYPE_CLASS_NUMBER);
        opo.setText(String.valueOf(p.opomena(i)));
        CheckBox ogl = new CheckBox(this);
        ogl.setText(i == 1 ? "Oglasi se u to vrijeme" : "Ezan / zvuk kad nastupi");
        ogl.setTextSize(17);
        ogl.setChecked(p.oglasi(i));
        LinearLayout red = new LinearLayout(this);
        red.addView(dugme("− 1", v -> pomjeri(kor, -1)), new LinearLayout.LayoutParams(0, -2, 1));
        red.addView(kor, new LinearLayout.LayoutParams(0, -2, 1));
        red.addView(dugme("+ 1", v -> pomjeri(kor, 1)), new LinearLayout.LayoutParams(0, -2, 1));
        kor.setGravity(android.view.Gravity.CENTER);
        forma(Proracun.NAZIVI[i], null, () -> {
            Integer k = citaj(kor, -120, 120), o = citaj(opo, 0, 60);
            if (k == null || o == null) return false;
            p.namaz(i, k, o, ogl.isChecked());
            promijenjeno();
            return true;
        }, null, natpis("Korekcija u minutama:"), red, natpis("Opomena prije (minuta, 0 = bez):"), opo, ogl);
    }

    /** Sabah: upisuje se tacno vrijeme u koliko se klanja. */
    private void sabah() {
        int i = Proracun.SABAH;
        int[] v = Proracun.dan(Proracun.kal(p.sad()), p.mjesto());
        EditText sat = polje("sat", InputType.TYPE_CLASS_NUMBER), min = polje("minut", InputType.TYPE_CLASS_NUMBER);
        String[] sad = Proracun.hm(v[i]).split(":");
        sat.setText(sad[0]);
        min.setText(sad[1]);
        EditText opo = polje("", InputType.TYPE_CLASS_NUMBER);
        opo.setText(String.valueOf(p.opomena(i)));
        CheckBox ogl = new CheckBox(this);
        ogl.setText("Ezan / zvuk kad nastupi");
        ogl.setTextSize(17);
        ogl.setChecked(p.oglasi(i));
        LinearLayout red = new LinearLayout(this);
        for (EditText e : new EditText[]{sat, min}) {
            e.setTextSize(24);
            e.setGravity(android.view.Gravity.CENTER);
            e.setSelectAllOnFocus(true);
        }
        red.addView(sat, new LinearLayout.LayoutParams(0, -2, 1));
        TextView dvije = natpis(":");
        dvije.setTextSize(24);
        dvije.setPadding(0, 0, 0, 0);
        red.addView(dvije);
        red.addView(min, new LinearLayout.LayoutParams(0, -2, 1));
        forma("Sabah", null, () -> {
            Integer h = citaj(sat, 0, 23), m = citaj(min, 0, 59), o = citaj(opo, 0, 60);
            if (h == null || m == null || o == null) return false;
            int t = h * 60 + m;
            if (t <= v[0] || t >= v[1]) {
                Toast.makeText(this, "Sabah mora biti između zore (" + Proracun.hm(v[0]) + ") i izlaska sunca ("
                        + Proracun.hm(v[1]) + ").", Toast.LENGTH_LONG).show();
                return false;
            }
            p.stavi("sabahVrijeme", t);
            p.namaz(i, 0, o, ogl.isChecked());
            promijenjeno();
            return true;
        }, null, natpis("U koliko se klanja (sat : minut):"), red, natpis("Opomena prije (minuta, 0 = bez):"), opo, ogl);
    }

    private static void pomjeri(EditText e, int za) {
        int x = 0;
        try { x = Integer.parseInt(e.getText().toString().trim()); } catch (NumberFormatException ignored) { }
        e.setText(String.valueOf(Math.max(-120, Math.min(120, x + za))));
    }

    private TextView natpis(String t) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setTextSize(16);
        v.setPadding(0, 20, 0, 0);
        return v;
    }

    private void noc() {
        Calendar c = prikaz.izabrani != null ? prikaz.izabrani : Proracun.kal(p.sad());
        int[] n = Proracun.noc(Proracun.dan(c, p.mjesto()));
        poruka("Dijelovi noći", "Polovina noći:  " + Proracun.hm(n[0]) + "\n\nZadnja trećina noći počinje:  " + Proracun.hm(n[1]));
    }

    private void datum() {
        Calendar c = prikaz.izabrani != null ? prikaz.izabrani : Proracun.kal(p.sad());
        new DatePickerDialog(this, (v, g, m, d) -> {
            Calendar x = Calendar.getInstance(Proracun.ZONA);
            x.clear();
            x.set(g, m, d, 12, 0, 0);
            prikaz.izabrani = x;
            osvjezi();
        }, c.get(Calendar.YEAR), c.get(Calendar.MONTH), c.get(Calendar.DAY_OF_MONTH)).show();
    }

    private void info() {
        poruka("O programu", "Vaktija – namaska vremena\n\nAutor originalnog programa:\nEdin Bishevac\n\n"
                + "Android verzija:\nElvir Fijuljanin\nelvirfijuljanin@hotmail.com\n\n"
                + "Vremena su po tabeli iz originalnog programa, za Novi Pazar, sa razlikom u minutama za ostale gradove.");
    }

    private void poruka(String n, String t) {
        new AlertDialog.Builder(this).setTitle(n).setMessage(t).setPositiveButton("U redu", null).show();
    }

    // ---- unos ----

    interface Provjera { boolean ok(); }

    private EditText polje(String hint, int tip) {
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setInputType(tip);
        e.setSingleLine();
        return e;
    }

    private Integer citaj(EditText e, int min, int max) {
        try {
            int x = Integer.parseInt(e.getText().toString().trim());
            if (x >= min && x <= max) return x;
        } catch (NumberFormatException ignored) { }
        e.setError("Broj od " + min + " do " + max);
        return null;
    }

    private void broj(String naslov, String opis, int sad, int min, int max, Izbor i) {
        EditText e = polje("", InputType.TYPE_CLASS_NUMBER | (min < 0 ? InputType.TYPE_NUMBER_FLAG_SIGNED : 0));
        e.setText(String.valueOf(sad));
        e.selectAll();
        forma(naslov, opis, () -> {
            Integer x = citaj(e, min, max);
            if (x != null) i.uradi(x);
            return x != null;
        }, null, e);
    }

    private void forma(String naslov, String opis, Provjera pr, Runnable nazad, View... polja) {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        int r = (int) (20 * getResources().getDisplayMetrics().density);
        l.setPadding(r, r / 2, r, 0);
        for (View e : polja) l.addView(e, new FrameLayout.LayoutParams(-1, -2));
        AlertDialog d = new AlertDialog.Builder(this).setTitle(naslov).setMessage(opis).setView(l).setCancelable(nazad == null)
                .setPositiveButton("Sačuvaj", null)
                .setNegativeButton("Nazad", (x, w) -> { if (nazad != null) nazad.run(); }).show();
        d.getButton(DialogInterface.BUTTON_POSITIVE).setOnClickListener(v -> { if (pr.ok()) d.dismiss(); });
    }
}
