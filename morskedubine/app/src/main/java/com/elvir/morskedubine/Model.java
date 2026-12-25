package com.elvir.morskedubine;

import java.util.ArrayList;
import java.util.List;

/** Sve sto korisnik moze podesiti. */
public class Model {
    public static class Stavka {
        public String v;            // "riba/klovn" ili "file:/..."
        public int kol = 1;
        public float vel = 1, brz = 1;
        public int boja = 0;        // 0 = prirodna boja
        public String slika = "";   // slika unutar meduze / kruzica
        public String tekst = "";   // tekst unutar kruzica
        public boolean okreni;      // slika iz telefona gleda ulijevo
        public Stavka() {}
        public Stavka(String v, int kol) { this.v = v; this.kol = kol; }
        public Stavka b(int c) { boja = c; return this; }
        public Stavka s(float x) { vel = x; return this; }
    }
    public String pozadina = "pozadine/plava";
    public int bojaGore = 0xff2ab8f0, bojaDolje = 0xff06205a;
    public String dno = "dno/greben";
    public float dnoVel = 1;
    public List<Stavka> ribe = new ArrayList<>(), meduze = new ArrayList<>(), kruzici = new ArrayList<>(), biljke = new ArrayList<>();

    public boolean sanduk = true;
    public String sandukStil = "sanduk/drveni";
    public float sandukX = .27f, sandukY = .62f, sandukVel = 1;
    public int sandukRazmak = 12;

    public boolean sat = true, satSekunde = true;
    public String satStil = "satovi/mesing", satKazaljke = "satovi/mesing";
    public float satX = .70f, satY = .42f, satVel = 1;

    public boolean kit = true;
    public String kitVrsta = "riba/kit";
    public int kitRazmak = 45;
    public float kitVel = 1;

    public boolean zvuk = true, tisinaUzMuziku = true;
    public float zMore = .55f, zMjehurici = .6f, zSanduk = .8f, zKit = .7f, zDodir = .5f;
    public String fMore = "", fMjehurici = "", fSanduk = "", fKit = "", fDodir = "";

    public boolean zrake = true, kaustika = true, plankton = true, mjehuri = true, bjezi = true;
    public int fps = 30;

    public static Model pocetni() {
        Model m = new Model();
        String[] r = {"klovn:2", "plavihirurg:2", "zutihirurg:3", "carska:1", "neon:8", "leptirica:2", "maurski:1", "papagaj:1", "lav:1", "kornjaca:1", "smaragd:5", "delfin:1", "konjic:1"};
        for (String s : r) { String[] q = s.split(":"); m.ribe.add(new Stavka("riba/" + q[0], Integer.parseInt(q[1]))); }
        m.meduze.add(new Stavka("meduze/mjesecna", 1).b(0xff8fd8ff));
        m.meduze.add(new Stavka("meduze/rebrasta", 1).b(0xffff7ad0));
        m.kruzici.add(new Stavka("kruzici/sjajni", 2).b(0xff7fe8ff));
        String[] b = {"trava:3", "koral_crveni:1", "koral_zuti:1", "spuzva_ljubicasta:1", "anemona_roza:1", "lepeza_narandzasta:1", "mozak_zeleni:1", "stijena_koralna:1", "zvijezda:1", "skoljka:1"};
        for (String s : b) { String[] q = s.split(":"); m.biljke.add(new Stavka("biljke/" + q[0], Integer.parseInt(q[1]))); }
        return m;
    }
}
