package ba.dubnice.vaktijasandzak;

import java.util.Calendar;
import java.util.TimeZone;

/** Isti proracun kao u originalnom programu (bez Android klasa, da se moze provjeriti zasebno). */
final class Proracun {
    static final TimeZone ZONA = TimeZone.getTimeZone("Europe/Belgrade");
    static final String[] NAZIVI = {"Zora", "Izlazak sunca", "Podne", "Ikindija", "Akšam", "Jacija", "Sabah"};
    /** Sabah je dodat kasnije pa nosi broj 6 (stara podesavanja ostaju); ovo je red na ekranu. */
    static final int SABAH = 6;
    static final int[] RED = {0, SABAH, 1, 2, 3, 4, 5};
    /** 1. januar, Novi Pazar, zimsko vrijeme, u minutama od ponoci. */
    private static final int[] OSNOVA = {323, 427, 720, 833, 977, 1069};

    static final int AUTO = 0, ZIMSKO = 1, LJETNO = 2;

    /** Postavke koje ulaze u proracun. */
    static final class Mjesto {
        int razlika;      // minute u odnosu na Novi Pazar
        int korekcija;    // minute, za sva vremena
        int racunanje;    // AUTO / ZIMSKO / LJETNO
        long satKorekcija; // ms
        int sabahVrijeme = -1; // rucno upisano, minuta od ponoci; -1 = racuna se od izlaska
        int sabahPrije = 20; // minuta prije izlaska sunca
        int[] posebno = new int[7]; // korekcija svakog vremena posebno
    }

    static final class Dogadjaj {
        int namaz;      // 0..6
        long vrijeme;   // trenutak po (korigovanom) satu
        boolean opomena; // zvono prije namaza
    }

    static Calendar kal(long ms) {
        Calendar c = Calendar.getInstance(ZONA);
        c.setTimeInMillis(ms);
        return c;
    }

    static boolean ljetno(int g, int m, int d, int racunanje) {
        if (racunanje != AUTO) return racunanje == LJETNO;
        Calendar c = Calendar.getInstance(ZONA);
        c.clear();
        c.set(g, m - 1, d, 12, 0, 0);
        return ZONA.inDaylightTime(c.getTime());
    }

    /** Vremena (redoslijed kao NAZIVI) u minutama od ponoci za dati dan. */
    static int[] dan(int g, int m, int d, Mjesto p) {
        int pomak = p.korekcija + (ljetno(g, m, d, p.racunanje) ? 60 : 0);
        int[] r = new int[7];
        for (int i = 0, k = 0; i < 6; i++) {
            if (i == 2) r[i] = OSNOVA[i] + pomak;  // podne je, kao u originalu, isto za sve gradove
            else r[i] = OSNOVA[i] + Tabela.T[m - 1][k++][d - 1] + p.razlika + pomak;
        }
        r[SABAH] = r[1] + p.posebno[1] - p.sabahPrije;
        for (int i = 0; i < 7; i++) r[i] += p.posebno[i];
        // rucno vrijeme vazi samo dok je izmedju zore i izlaska sunca tog dana
        if (p.sabahVrijeme > r[0] && p.sabahVrijeme < r[1]) r[SABAH] = p.sabahVrijeme;
        return r;
    }

    static int[] dan(Calendar c, Mjesto p) {
        return dan(c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH), p);
    }

    static long trenutak(Calendar dan, int minute) {
        Calendar c = Calendar.getInstance(ZONA);
        c.clear();
        c.set(dan.get(Calendar.YEAR), dan.get(Calendar.MONTH), dan.get(Calendar.DAY_OF_MONTH), 0, 0, 0);
        c.set(Calendar.HOUR_OF_DAY, Math.floorDiv(minute, 60));
        c.set(Calendar.MINUTE, Math.floorMod(minute, 60));
        return c.getTimeInMillis();
    }

    /** Prvi namaz (ili opomena prije njega) strogo poslije trenutka "sad". */
    static Dogadjaj sljedeci(long sad, Mjesto p, int[] opomena) {
        Dogadjaj naj = null;
        Calendar c = kal(sad);
        c.add(Calendar.DAY_OF_MONTH, -1); // korekcija moze prebaciti vrijeme preko ponoci
        for (int dan = 0; dan < 4; dan++) {
            int[] v = dan(c, p);
            for (int i = 0; i < 7; i++) {
                long t = trenutak(c, v[i]);
                for (int o = 0; o < (opomena != null && opomena[i] > 0 ? 2 : 1); o++) {
                    long x = o == 0 ? t : t - opomena[i] * 60000L;
                    if (x > sad && (naj == null || x < naj.vrijeme)) {
                        naj = new Dogadjaj();
                        naj.namaz = i;
                        naj.vrijeme = x;
                        naj.opomena = o == 1;
                    }
                }
            }
            c.add(Calendar.DAY_OF_MONTH, 1);
        }
        return naj;
    }

    /** {polovina noci, pocetak zadnje trecine} u minutama od ponoci; noc = aksam - zora. */
    static int[] noc(int[] v) {
        int duzina = 1440 - v[4] + v[0];
        return new int[]{(v[4] + duzina / 2) % 1440, ((v[0] - duzina / 3) % 1440 + 1440) % 1440};
    }

    static String hm(int min) {
        min = ((min % 1440) + 1440) % 1440;
        return (min / 60 < 10 ? "0" : "") + min / 60 + ":" + (min % 60 < 10 ? "0" : "") + min % 60;
    }
}
