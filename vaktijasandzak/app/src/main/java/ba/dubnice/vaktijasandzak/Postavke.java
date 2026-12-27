package ba.dubnice.vaktijasandzak;

import android.content.Context;
import android.content.SharedPreferences;

/** Sve sto je original cuvao u set1.dat. */
final class Postavke {
    static final String[] GRADOVI = {"Bijelo Polje", "Gusinje", "Niš", "Nova Varoš", "Novi Pazar", "Plav",
            "Pljevlja", "Priboj", "Prijepolje", "Rožaje", "Sjenica", "Tutin"};
    static final int[] RAZLIKE = {3, 2, -5, 3, 0, 2, 5, 4, 4, 1, 2, 2};
    static final String[] BOJE = {"Crvena", "Plava", "Zelena (svijetla)", "Zelena (tamna)", "Žuta"};
    /** Iste boje, malo svjetlije da se citaju na tamnoj podlozi. */
    static final int[] BOJA = {0xFFFF5A4D, 0xFF6AA8FF, 0xFF3DF55A, 0xFF3FA65A, 0xFFFFE83D};
    static final String[] SLIKE = {"Bez slike", "Slika 1", "Slika 2", "Slika 3", "Slika 4", "Slika 5", "Slika 6"};
    static final String[] SARE = {"Zelena", "Plava", "Bordo", "Ljubičasta", "Tirkizna", "Zlatna", "Siva", "Ponoćna"};
    /** Boje sare: gore, dole, linije. */
    static final int[][] SARA = {{0xFF0E4D32, 0xFF04150E, 0xFF7FE0B0}, {0xFF123F7A, 0xFF050F22, 0xFF8FC0FF},
            {0xFF6A1430, 0xFF1C050D, 0xFFFFA8BE}, {0xFF45226F, 0xFF110720, 0xFFCDA8FF}, {0xFF0B5A66, 0xFF03171B, 0xFF7FEAF2},
            {0xFF5E430C, 0xFF1A1203, 0xFFFFD87A}, {0xFF3C444B, 0xFF101316, 0xFFD5DEE6}, {0xFF1B1B4B, 0xFF05050F, 0xFFFFE9A0}};
    static final int[] SLIKA = {0, R.drawable.slika1, R.drawable.slika2, R.drawable.slika3,
            R.drawable.slika4, R.drawable.slika5, R.drawable.slika6};
    static final int BEZ_ZVUKA = 0, EZAN = 1, TON = 2, AUTOALARM = 3;
    static final String[] ZVUCI = {"Bez zvuka", "Ezan", "Ton", "Autoalarm"};

    static String[] pozadine() {
        String[] r = new String[SLIKE.length + SARE.length];
        for (int i = 0; i < r.length; i++) r[i] = i < SLIKE.length ? SLIKE[i] : "Šara – " + SARE[i - SLIKE.length].toLowerCase();
        return r;
    }

    final SharedPreferences p;

    Postavke(Context c) { p = c.getSharedPreferences("vaktija", Context.MODE_PRIVATE); }

    String grad() { return p.getString("grad", "Novi Pazar"); }
    int razlika() { return p.getInt("razlika", 0); }
    int boja() { return p.getInt("boja", 4); }
    int slika() { return p.getInt("slika", 1); }
    int sat() { return p.getInt("sat", 0); }
    int racunanje() { return p.getInt("racunanje", Proracun.AUTO); }
    int zvuk() { return p.getInt("zvuk", EZAN); }
    int opomena() { return p.getInt("opomena", 0); }
    int korekcija() { return p.getInt("korekcija", 0); }

    int korekcija(int namaz) { return p.getInt("kor" + namaz, 0); }
    int sabahPrije() { return p.getInt("sabahPrije", 20); }
    /** Opomena za jedan namaz; dok nije posebno podesena, vazi opsta. */
    int opomena(int namaz) { return p.getInt("opo" + namaz, opomena()); }
    boolean oglasi(int namaz) { return p.getBoolean("ogl" + namaz, namaz != Proracun.SABAH); }

    int[] opomene() {
        int[] r = new int[7];
        for (int i = 0; i < 7; i++) r[i] = opomena(i);
        return r;
    }

    void namaz(int i, int kor, int opo, boolean oglasi) {
        SharedPreferences.Editor e = p.edit().putInt("kor" + i, kor).putBoolean("ogl" + i, oglasi);
        if (opo != opomena(i)) e.putInt("opo" + i, opo);
        e.apply();
    }

    void stavi(String k, int v) { p.edit().putInt(k, v).apply(); }

    void grad(String ime, int razlika) {
        p.edit().putString("grad", ime).putInt("razlika", razlika).apply();
    }

    Proracun.Mjesto mjesto() {
        Proracun.Mjesto m = new Proracun.Mjesto();
        m.razlika = razlika();
        m.korekcija = korekcija();
        m.racunanje = racunanje();
        m.sabahPrije = sabahPrije();
        m.sabahVrijeme = p.getInt("sabahVrijeme", -1);
        for (int i = 0; i < 7; i++) m.posebno[i] = korekcija(i);
        m.satKorekcija = sat() * 3600000L;
        return m;
    }

    /** Trenutno vrijeme sa korekcijom sata. */
    long sad() { return System.currentTimeMillis() + sat() * 3600000L; }

    static int resurs(int zvuk) {
        return zvuk == EZAN ? R.raw.ezan : zvuk == TON ? R.raw.ton : R.raw.autoalarm;
    }
}
