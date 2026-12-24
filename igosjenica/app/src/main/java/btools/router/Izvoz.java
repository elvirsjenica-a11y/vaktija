package btools.router;

import btools.mapaccess.OsmNode;
import java.io.File;
import java.util.*;

/** Ruta izračunata na telefonu, bez interneta, u obliku koji čita app.js. */
public class Izvoz {
    static int broj(String v) {
        if (v == null) return 0;
        if (v.endsWith(":urban") || v.equals("urban")) return 50;
        if (v.equals("DE:rural") || v.equals("AT:rural")) return 100;
        if (v.endsWith(":rural") || v.equals("rural")) return 80;
        try { return v.contains("mph") ? (int) Math.round(Integer.parseInt(v.replaceAll("[^0-9]", "")) * 1.609) : Integer.parseInt(v); }
        catch (NumberFormatException e) { return 0; }
    }

    /** Vraća {ogranicenje, procjena 0/1}; 0 = nepoznato. */
    static int[] limit(String tagovi) {
        Map<String, String> m = new HashMap<>();
        if (tagovi != null) for (String t : tagovi.split(" ")) { int i = t.indexOf('='); if (i > 0) m.put(t.substring(0, i), t.substring(i + 1)); }
        int v = broj(m.get("maxspeed"));
        if (v > 0) return new int[]{v, 0};
        String h = m.containsKey("highway") ? m.get("highway") : "";
        if (h.equals("motorway")) return new int[]{130, 1};
        if (h.equals("residential")) return new int[]{50, 1};
        if (h.equals("living_street")) return new int[]{10, 1};
        return new int[]{0, 1};
    }

    static String vrsta(int c) {
        switch (c) {
            case VoiceHint.TL: return "lijevo"; case VoiceHint.TSLL: return "blago lijevo"; case VoiceHint.TSHL: return "ostro lijevo";
            case VoiceHint.TR: return "desno"; case VoiceHint.TSLR: return "blago desno"; case VoiceHint.TSHR: return "ostro desno";
            case VoiceHint.KL: return "drzi lijevo"; case VoiceHint.KR: return "drzi desno";
            case VoiceHint.EL: return "izlaz lijevo"; case VoiceHint.ER: return "izlaz desno";
            case VoiceHint.TLU: case VoiceHint.TRU: case VoiceHint.TU: return "polukruzno";
            case VoiceHint.RNDB: case VoiceHint.RNLB: return "kruzni";
            case VoiceHint.END: return "kraj";
            default: return null;
        }
    }

    /** tacke: {lon, lat} redom od polaska do cilja. */
    public static String ruta(File podaci, File profil, double[][] tacke, int alternativa, int memorija, boolean bezAutoputa, boolean bezPutarine) {
        RoutingContext rc = new RoutingContext();
        rc.localFunction = profil.getAbsolutePath();
        rc.keyValues = new HashMap<>(); rc.keyValues.put("vmax", "110");
        if (bezAutoputa) rc.keyValues.put("avoid_motorways", "1");
        if (bezPutarine) rc.keyValues.put("avoid_toll", "1");
        rc.turnInstructionMode = 3; // bez ovoga ruta nema skretanja
        rc.memoryclass = memorija; rc.alternativeIdx = alternativa;
        List<OsmNodeNamed> w = new ArrayList<>();
        for (int i = 0; i < tacke.length; i++) {
            OsmNodeNamed n = new OsmNodeNamed(new OsmNode((int) Math.round((tacke[i][0] + 180) * 1e6), (int) Math.round((tacke[i][1] + 90) * 1e6)));
            n.name = i == 0 ? "from" : i == tacke.length - 1 ? "to" : "via" + i; w.add(n);
        }
        RoutingEngine e = new RoutingEngine(null, null, podaci, w, rc);
        e.quite = true; e.doRun(0);
        OsmTrack t = e.getFoundTrack();
        if (e.getErrorMessage() != null || t == null) return "{\"greska\":true}";
        StringBuilder pts = new StringBuilder(), lim = new StringBuilder(), sem = new StringBuilder(), kor = new StringBuilder();
        int pv = -1, pp = -1;
        for (int i = 0; i < t.nodes.size(); i++) {
            OsmPathElement n = t.nodes.get(i);
            if (i > 0) pts.append(',');
            pts.append(String.format(Locale.US, "[%.6f,%.6f]", n.getILon() / 1e6 - 180, n.getILat() / 1e6 - 90));
            MessageData d = n.message; if (d == null || i == 0) continue;
            int[] l = limit(d.wayKeyValues);
            if (l[0] != pv || l[1] != pp) { if (lim.length() > 0) lim.append(','); lim.append('[').append(i - 1).append(',').append(l[0]).append(',').append(l[1]).append(']'); pv = l[0]; pp = l[1]; }
            if (d.nodeKeyValues != null && d.nodeKeyValues.contains("traffic_signals")) { if (sem.length() > 0) sem.append(','); sem.append(i); }
        }
        if (t.voiceHints != null) for (VoiceHint h : t.voiceHints.list) {
            String v = vrsta(h.cmd); if (v == null) continue;
            if (kor.length() > 0) kor.append(',');
            kor.append('[').append(h.indexInTrack).append(",\"").append(v).append("\",").append(Math.abs(h.getExitNumber())).append(']');
        }
        return "{\"pts\":[" + pts + "],\"koraci\":[" + kor + "],\"lim\":[" + lim + "],\"semafori\":[" + sem + "],\"m\":" + t.distance + ",\"s\":" + t.getTotalSeconds() + "}";
    }

    /** Proba s računara: podaci profil lon lat lon lat ... */
    public static void main(String[] a) {
        double[][] p = new double[(a.length - 2) / 2][];
        for (int i = 0; i < p.length; i++) p[i] = new double[]{Double.parseDouble(a[2 + 2 * i]), Double.parseDouble(a[3 + 2 * i])};
        long t = System.currentTimeMillis();
        System.out.println(ruta(new File(a[0]), new File(a[1]), p, 0, 128, false, false));
        System.err.println((System.currentTimeMillis() - t) + " ms");
    }
}
