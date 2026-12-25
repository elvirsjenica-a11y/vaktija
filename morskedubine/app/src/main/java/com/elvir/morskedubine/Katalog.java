package com.elvir.morskedubine;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/** Popis svega sto dolazi u aplikaciji. */
public class Katalog {
    public static class O { // osobine ribe
        String ime; float vel, brz, rep; char tip; float dolje;
        O(String i, float v, float b, float r, char t, float d) { ime = i; vel = v; brz = b; rep = r; tip = t; dolje = d; }
    }
    public static final Map<String, O> RIBE = new LinkedHashMap<>();
    static final O SLIKA = new O("Moja riba", .36f, .13f, 7, 's', .3f);
    private static void r(String k, String ime, double v, double b, double rep, char t, double d) { RIBE.put("riba/" + k, new O(ime, (float) v, (float) b, (float) rep, t, (float) d)); }
    static {
        r("klovn", "Klovn riba", .30, .12, 8, 'r', .45); r("crniklovn", "Crni klovn", .30, .12, 8, 'r', .45);
        r("plavihirurg", "Plavi hirurg", .36, .15, 7, 'r', .3); r("zutihirurg", "Žuti hirurg", .34, .14, 7, 'r', .3);
        r("carska", "Carska anđelka", .40, .11, 6, 'r', .35); r("kraljevska", "Kraljevska anđelka", .38, .11, 6, 'r', .35);
        r("skalar", "Skalar", .42, .09, 5, 'r', .3); r("leptirica", "Leptir riba", .34, .13, 7, 'r', .35);
        r("maurski", "Maurski idol", .42, .12, 6, 'r', .3); r("zlatna", "Zlatna ribica", .36, .10, 6, 'r', .3);
        r("koi", "Koi šaran", .48, .11, 5, 'r', .35); r("neon", "Neon tetra", .20, .19, 11, 'r', .3);
        r("papagaj", "Papagaj riba", .44, .13, 6, 'r', .4); r("napuhaca", "Napuhača", .36, .07, 7, 'r', .35);
        r("lav", "Riba lav", .46, .06, 3.5, 'r', .5); r("mandarinka", "Mandarinka", .28, .08, 7, 'r', .8);
        r("diskus", "Diskus", .38, .09, 5, 'r', .3); r("beta", "Beta borac", .36, .09, 5, 'r', .3);
        r("vojnik", "Riba vojnik", .32, .14, 7, 'r', .4); r("ciklid", "Plavi ciklid", .32, .14, 7, 'r', .35);
        r("duga", "Dugina riba", .32, .15, 7, 'r', .3); r("smaragd", "Smaragdna riba", .23, .17, 9, 'r', .3);
        r("grama", "Ljubičasto-žuta grama", .27, .13, 8, 'r', .45); r("antija", "Ružičasta antija", .27, .15, 8, 'r', .35);
        r("triger", "Triger (Pikaso)", .38, .13, 6, 'r', .4); r("kirnja", "Kirnja", .56, .08, 4, 'r', .75);
        r("pirana", "Pirana", .34, .17, 8, 'r', .35); r("skusa", "Skuša", .36, .24, 10, 'r', .2);
        r("srdela", "Srdela", .24, .22, 11, 'r', .2); r("tuna", "Tuna", .66, .27, 7, 'r', .2);
        r("barakuda", "Barakuda", .72, .20, 5, 'r', .25); r("ajkula", "Ajkula", 1.05, .16, 2.8, 'v', .3);
        r("tigrasta", "Tigrasta ajkula", 1.05, .15, 2.6, 'v', .35); r("delfin", "Delfin", .88, .24, 4, 'd', .12);
        r("orka", "Orka", 1.25, .17, 2.4, 'd', .2); r("kit", "Plavi kit", 1.7, .09, 1.2, 'd', .2);
        r("kornjaca", "Morska kornjača", .56, .08, 1.8, 'k', .3); r("raza", "Raža manta", .80, .11, 1.8, 'm', .4);
        r("konjic", "Morski konjić", .36, .03, 6, 'j', .6); r("hobotnica", "Hobotnica", .48, .05, 2.4, 'h', .7);
        r("murina", "Murina", .70, .08, 3.2, 'z', .9); r("udicarka", "Dubinska udičarka", .42, .06, 4, 'r', .85);
    }
    public static final String[][] MEDUZE = {{"meduze/mjesecna", "Mjesečeva"}, {"meduze/prugasta", "Prugasta"}, {"meduze/pjegava", "Pjegava"}, {"meduze/rebrasta", "Svijetleća"}};
    public static final String[][] KRUZICI = {{"kruzici/sjajni", "Sjajni"}, {"kruzici/prstenovi", "Prstenovi"}, {"kruzici/zraci", "Zraci"}};
    public static final String[][] BILJKE = {{"biljke/trava", "Morska trava"}, {"biljke/trava_roza", "Roza trava"}, {"biljke/trava_plava", "Plava trava"}, {"biljke/kelp", "Alga kelp"}, {"biljke/koral_crveni", "Crveni koral"}, {"biljke/koral_zuti", "Žuti koral"}, {"biljke/koral_ljubicasti", "Ljubičasti koral"}, {"biljke/koral_rozi", "Rozi koral"}, {"biljke/lepeza_ljubicasta", "Lepeza ljubičasta"}, {"biljke/lepeza_narandzasta", "Lepeza narandžasta"}, {"biljke/spuzva_ljubicasta", "Ljubičasta spužva"}, {"biljke/spuzva_zuta", "Žuta spužva"}, {"biljke/spuzva_plava", "Plava spužva"}, {"biljke/anemona", "Zelena anemona"}, {"biljke/anemona_roza", "Roza anemona"}, {"biljke/mozak_rozi", "Rozi mozak-koral"}, {"biljke/mozak_zeleni", "Zeleni mozak-koral"}, {"biljke/zvjezdasti", "Zvjezdasti koral"}, {"biljke/stijena", "Stijena"}, {"biljke/stijena_koralna", "Koralna stijena"}, {"biljke/stijena_siva", "Siva stijena"}, {"biljke/zvijezda", "Morska zvijezda"}, {"biljke/skoljka", "Školjka s biserom"}};
    public static final String[][] SANDUCI = {{"sanduk/drveni", "Drveni"}, {"sanduk/gusarski", "Gusarski"}, {"sanduk/kraljevski", "Kraljevski"}, {"sanduk/stari", "Potonuli"}};
    public static final String[][] SATOVI = {{"satovi/mesing", "Brodski"}, {"satovi/kameni", "Kameni"}, {"satovi/zlatni", "Zlatni"}, {"satovi/kormilo", "Kormilo"}, {"satovi/biserni", "Biserni"}, {"satovi/koralni", "Koralni"}, {"satovi/kompas", "Kompas"}, {"satovi/arapski", "Arapski brojevi"}, {"satovi/neon", "Neonski"}, {"satovi/moderni", "Moderni"}};
    public static final String[][] DNA = {{"dno/greben", "Koralni greben"}, {"dno/pijesak", "Pijesak"}, {"dno/grad", "Potonuli grad"}, {"dno/kamenje", "Kamenje"}, {"dno/vulkan", "Vulkan"}, {"dno/dubina", "Duboko dno"}};
    public static final String[][] POZADINE = {{"pozadine/plava", "Plava"}, {"pozadine/tirkizna", "Tirkizna"}, {"pozadine/kristalna", "Kristalna"}, {"pozadine/dubina", "Morska dubina"}, {"pozadine/ponoc", "Ponoćna"}, {"pozadine/zelena", "Zelena"}, {"pozadine/zalazak", "Zalazak"}, {"pozadine/ljubicasta", "Ljubičasta"}};
    public static final String[][] KITOVI = {{"riba/kit", "Plavi kit"}, {"riba/orka", "Orka"}, {"riba/ajkula", "Ajkula"}, {"riba/delfin", "Delfin"}, {"riba/raza", "Raža"}};

    public static O osobine(String k) { O o = RIBE.get(k); return o == null ? SLIKA : o; }

    /** x0 y0 x1 y1 (granice slike) r g b (prosjecna boja) px py ps (prsno peraje) */
    public final Map<String, float[]> meta = new HashMap<>();
    private static final float[] CIJELA = {0, 0, 1, 1, .1f, .4f, .6f, 0, 0, 0};
    public Katalog(InputStream in) throws IOException {
        BufferedReader b = new BufferedReader(new InputStreamReader(in)); String l;
        while ((l = b.readLine()) != null) { String[] q = l.trim().split(" "); if (q.length < 11) continue; float[] f = new float[10]; for (int i = 0; i < 10; i++) f[i] = Float.parseFloat(q[i + 1]); meta.put(q[0], f); }
        b.close();
    }
    public float[] m(String k) { float[] f = meta.get(k); return f == null ? CIJELA : f; }
}
