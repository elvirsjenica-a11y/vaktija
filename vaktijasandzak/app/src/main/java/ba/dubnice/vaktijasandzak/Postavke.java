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
    static final int[] SLIKA = {0, R.drawable.slika1, R.drawable.slika2, R.drawable.slika3,
            R.drawable.slika4, R.drawable.slika5, R.drawable.slika6};
    static final int BEZ_ZVUKA = 0, EZAN = 1, TON = 2, AUTOALARM = 3;
    static final String[] ZVUCI = {"Bez zvuka", "Ezan", "Ton", "Autoalarm"};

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

    void stavi(String k, int v) { p.edit().putInt(k, v).apply(); }

    void grad(String ime, int razlika) {
        p.edit().putString("grad", ime).putInt("razlika", razlika).apply();
    }

    Proracun.Mjesto mjesto() {
        Proracun.Mjesto m = new Proracun.Mjesto();
        m.razlika = razlika();
        m.korekcija = korekcija();
        m.racunanje = racunanje();
        m.satKorekcija = sat() * 3600000L;
        return m;
    }

    /** Trenutno vrijeme sa korekcijom sata. */
    long sad() { return System.currentTimeMillis() + sat() * 3600000L; }

    static int resurs(int zvuk) {
        return zvuk == EZAN ? R.raw.ezan : zvuk == TON ? R.raw.ton : R.raw.autoalarm;
    }
}
