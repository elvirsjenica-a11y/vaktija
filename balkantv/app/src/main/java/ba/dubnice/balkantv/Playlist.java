package ba.dubnice.balkantv;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Čita M3U listu i razvrstava kanale po kategorijama. */
public class Playlist {

    public static final String SRBIJA = "Srbija";
    public static final String BOSNA = "Bosna";
    public static final String HRVATSKA = "Hrvatska";
    public static final String CRNA_GORA = "Crna Gora";
    public static final String FILMSKI = "Filmski";
    public static final String OSTALO = "Ostalo";
    public static final String[] CATEGORIES = {SRBIJA, BOSNA, HRVATSKA, CRNA_GORA, FILMSKI, OSTALO};

    private static final Pattern ATTR = Pattern.compile("([A-Za-z0-9_-]+)=\"([^\"]*)\"");

    public static List<Channel> parse(String text) {
        List<Channel> list = new ArrayList<>();
        if (text == null) return list;
        Map<String, String> header = new HashMap<>();
        Channel cur = null;
        String extGroup = null;
        String[] lines = text.replace("\r", "").split("\n");
        for (String raw : lines) {
            String line = raw.trim();
            if (line.isEmpty()) continue;
            if (line.startsWith("\uFEFF")) line = line.substring(1);
            if (line.startsWith("#EXTM3U")) {
                header = attrs(line);
            } else if (line.startsWith("#EXTINF")) {
                cur = new Channel();
                Map<String, String> a = attrs(line);
                cur.name = nameOf(line);
                if (a.containsKey("tvg-name") && cur.name.isEmpty()) cur.name = a.get("tvg-name");
                cur.logo = val(a, "tvg-logo");
                cur.group = val(a, "group-title");
                cur.tvgId = val(a, "tvg-id");
                String ct = first(a, header, "catchup", "catchup-type");
                String cs = first(a, header, "catchup-source", null);
                String cd = first(a, header, "catchup-days", "tvg-rec");
                if (ct != null && !ct.isEmpty()) cur.catchupType = ct.toLowerCase(Locale.ROOT);
                cur.catchupSource = cs;
                cur.catchupDays = toInt(cd, cur.catchupType != null ? 7 : 0);
                if (cur.catchupType == null && cur.catchupDays > 0) cur.catchupType = "default";
                if (cur.catchupType == null && cs != null && !cs.isEmpty()) {
                    cur.catchupType = "default";
                    if (cur.catchupDays == 0) cur.catchupDays = 7;
                }
                extGroup = null;
            } else if (line.startsWith("#EXTGRP:")) {
                extGroup = line.substring(8).trim();
            } else if (line.startsWith("#EXTVLCOPT:")) {
                if (cur != null) {
                    String o = line.substring(11).trim();
                    if (o.startsWith("http-user-agent=")) cur.userAgent = o.substring(16);
                    else if (o.startsWith("http-referrer=")) cur.referer = o.substring(14);
                    else if (o.startsWith("http-referer=")) cur.referer = o.substring(13);
                }
            } else if (line.startsWith("#")) {
                // ostale oznake preskačemo
            } else {
                if (cur == null) {
                    cur = new Channel();
                    cur.name = line;
                }
                if (cur.group.isEmpty() && extGroup != null) cur.group = extGroup;
                cur.url = line;
                if (cur.name.isEmpty()) cur.name = "Kanal " + (list.size() + 1);
                cur.kind = kindOf(cur);
                if ("live".equals(cur.kind)) categorize(cur);
                list.add(cur);
                cur = null;
                extGroup = null;
            }
        }
        return list;
    }

    private static final Pattern VIDEO_EXT = Pattern.compile("\\.(mp4|mkv|avi|m4v|mov|wmv|flv|webm)$");
    private static final Pattern SERIES_WORD = Pattern.compile("\\b(serij|series|sezona|season|epizod)");
    private static final Pattern SXE = Pattern.compile("(?i)\\bS\\d{1,2}\\s?E\\d{1,3}\\b");

    /** Prepoznaje da li je stavka film ili epizoda serije (VOD), a ne kanal uživo. */
    public static String kindOf(Channel c) {
        String u = c.url.toLowerCase(Locale.ROOT);
        int q = u.indexOf('?');
        String path = q >= 0 ? u.substring(0, q) : u;
        if (path.contains("/series/")) return "series";
        if (path.contains("/movie/") || path.contains("/movies/")) return "movie";
        if (VIDEO_EXT.matcher(path).find()) {
            String g = norm(c.group + " " + c.name);
            if (SERIES_WORD.matcher(g).find() || SXE.matcher(c.name).find()) return "series";
            return "movie";
        }
        if (SXE.matcher(c.name).find()) return "series";
        return "live";
    }

    private static String val(Map<String, String> a, String k) {
        String v = a.get(k);
        return v == null ? "" : v.trim();
    }

    private static String first(Map<String, String> a, Map<String, String> h, String k1, String k2) {
        if (a.containsKey(k1)) return a.get(k1);
        if (k2 != null && a.containsKey(k2)) return a.get(k2);
        if (h.containsKey(k1)) return h.get(k1);
        if (k2 != null && h.containsKey(k2)) return h.get(k2);
        return null;
    }

    private static int toInt(String s, int def) {
        if (s == null) return def;
        try { return Integer.parseInt(s.trim()); } catch (Exception e) { return def; }
    }

    private static Map<String, String> attrs(String line) {
        Map<String, String> m = new HashMap<>();
        Matcher mt = ATTR.matcher(line);
        while (mt.find()) m.put(mt.group(1).toLowerCase(Locale.ROOT), mt.group(2));
        return m;
    }

    /** Ime kanala je iza prvog zareza koji nije unutar navodnika. */
    private static String nameOf(String line) {
        boolean q = false;
        for (int i = 0; i < line.length(); i++) {
            char ch = line.charAt(i);
            if (ch == '"') q = !q;
            else if (ch == ',' && !q) return line.substring(i + 1).trim();
        }
        return "";
    }

    // ---------------- kategorije ----------------

    private static final String[] RS = {"srbija", "serbia", "srpski", "srpska tv", "rs", "srb", "ser",
            "rts", "rts1", "rts2", "rts3", "pink", "prva", "b92", "nova s", "o2", "happy", "kurir",
            "informer", "superstar", "k1", "euronews srbija", "tv most", "vojvodina", "rtv1", "rtv2", "zona plus"};
    private static final String[] BA = {"bosna", "bosnia", "bih", "ba", "bh", "bhrt", "bht", "bht1", "ftv",
            "rtrs", "obn", "hayat", "face tv", "face", "tvsa", "tv sa", "nova bh", "atv", "bn", "bn tv",
            "o kanal", "alfa", "tk", "rtv tk", "rtv usk", "rtv zenica", "elta", "al jazeera balkans"};
    private static final String[] HR = {"hrvatska", "croatia", "hr", "cro", "hrt", "hrt1", "hrt2", "hrt3",
            "hrt4", "rtl", "rtl2", "rtl kockica", "nova tv", "doma", "doma tv", "cmc", "z1", "kapital",
            "otv", "sptv", "plava televizija", "tv jadran"};
    private static final String[] ME = {"crna gora", "montenegro", "me", "mne", "cg", "rtcg", "rtcg1",
            "rtcg2", "vijesti", "prva cg", "nova m", "adria tv", "tv e", "gradska"};
    private static final String[] FILM = {"film", "filmski", "filmovi", "movie", "movies", "cinema", "kino",
            "hbo", "hbo2", "hbo3", "cinemax", "cinemax2", "cinestar", "filmbox", "fox movies", "star movies",
            "star life", "amc", "axn", "epic drama", "diva", "klasik", "action", "premiere", "sky cinema",
            "paramount", "tcm", "film klub", "film plus", "pink film", "pink action", "pink movies",
            "pink thriller", "pink premium", "pink romance", "pink sci fi", "pink western", "pink classic",
            "pink horror", "pink crime", "pink comedy", "pink family", "pink fashion", "nova cinema",
            "arena cinema", "cinemania", "kinoman", "kino tv", "vod"};

    public static void categorize(Channel c) {
        c.categories.clear();
        String g = " " + norm(c.group) + " ";
        String n = " " + norm(c.name) + " ";
        String all = g + n;
        if (has(g, RS) || has(n, RS)) add(c, SRBIJA);
        if (has(g, BA) || has(n, BA)) add(c, BOSNA);
        if (has(g, HR) || has(n, HR)) add(c, HRVATSKA);
        if (has(g, ME) || has(n, ME)) add(c, CRNA_GORA);
        // ako grupa jasno kaže državu, ime kanala ne smije dodati drugu državu
        if (has(g, RS) || has(g, BA) || has(g, HR) || has(g, ME)) {
            c.categories.clear();
            if (has(g, RS)) add(c, SRBIJA);
            if (has(g, BA)) add(c, BOSNA);
            if (has(g, HR)) add(c, HRVATSKA);
            if (has(g, ME)) add(c, CRNA_GORA);
        }
        if (has(all, FILM)) add(c, FILMSKI);
        if (c.categories.isEmpty()) add(c, OSTALO);
    }

    private static void add(Channel c, String cat) {
        if (!c.categories.contains(cat)) c.categories.add(cat);
    }

    private static boolean has(String padded, String[] words) {
        for (String w : words) if (padded.contains(" " + w + " ")) return true;
        return false;
    }

    private static final Pattern MARKS = Pattern.compile("\\p{M}");
    private static final Pattern NONALNUM = Pattern.compile("[^a-z0-9]+");
    private static final Pattern JOIN = Pattern.compile("([a-z]) ([0-9])");

    public static String norm(String s) {
        if (s == null || s.isEmpty()) return "";
        String t = s.toLowerCase(Locale.ROOT).replace("đ", "dj");
        t = MARKS.matcher(Normalizer.normalize(t, Normalizer.Form.NFD)).replaceAll("");
        t = NONALNUM.matcher(t).replaceAll(" ").trim();
        // spoji brojeve uz naziv (rts 1 -> rts1) da bi i to bilo prepoznato
        return t + " " + JOIN.matcher(t).replaceAll("$1$2");
    }
}
