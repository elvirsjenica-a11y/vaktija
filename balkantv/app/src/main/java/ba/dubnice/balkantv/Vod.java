package ba.dubnice.balkantv;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Filmovi i serije: iz Xtream servera ili iz M3U liste. */
public class Vod {

    public static class Item {
        public String id = "", name = "", poster = "", category = "", url = "", rating = "", year = "";
    }

    public static class Episode {
        public String title = "", url = "";
        public int season, num;
    }

    public interface Got<T> { void got(T data, String error); }

    /** Kategorija -> stavke, redom kako ih server daje. */
    public static Map<String, List<Item>> movies;
    public static Map<String, List<Item>> series;

    private static final Handler main = new Handler(Looper.getMainLooper());

    // ---------------- Xtream pomoćno ----------------

    static boolean xtream(Store s) { return !s.xServer().isEmpty() && !s.xUser().isEmpty(); }

    static String base(Store s) {
        String srv = s.xServer().trim();
        if (!srv.startsWith("http")) srv = "http://" + srv;
        while (srv.endsWith("/")) srv = srv.substring(0, srv.length() - 1);
        return srv;
    }

    static String api(Store s, String action, String extra) throws Exception {
        return base(s) + "/player_api.php?username=" + URLEncoder.encode(s.xUser().trim(), "UTF-8")
                + "&password=" + URLEncoder.encode(s.xPass().trim(), "UTF-8") + "&action=" + action + (extra == null ? "" : extra);
    }

    static String enc(String v) {
        try { return URLEncoder.encode(v, "UTF-8").replace("+", "%20"); } catch (Exception e) { return v; }
    }

    private static Map<String, String> categories(Store s, String action) {
        Map<String, String> m = new LinkedHashMap<>();
        try {
            JSONArray a = new JSONArray(Http.text(api(s, action, null), s.userAgent(), null));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                m.put(o.optString("category_id"), o.optString("category_name", "Ostalo"));
            }
        } catch (Exception ignored) { }
        return m;
    }

    private static void add(Map<String, List<Item>> m, String cat, Item it) {
        List<Item> l = m.get(cat);
        if (l == null) { l = new ArrayList<>(); m.put(cat, l); }
        l.add(it);
    }

    // ---------------- filmovi ----------------

    public static void loadMovies(Context ctx, boolean force, Got<Map<String, List<Item>>> cb) {
        if (movies != null && !force) { cb.got(movies, null); return; }
        Store s = new Store(ctx);
        new Thread(() -> {
            Map<String, List<Item>> m = new LinkedHashMap<>();
            String err = null;
            try {
                if (xtream(s)) {
                    Map<String, String> cats = categories(s, "get_vod_categories");
                    JSONArray a = new JSONArray(Http.text(api(s, "get_vod_streams", null), s.userAgent(), null));
                    for (int i = 0; i < a.length(); i++) {
                        JSONObject o = a.getJSONObject(i);
                        Item it = new Item();
                        it.id = o.optString("stream_id");
                        it.name = o.optString("name");
                        it.poster = o.optString("stream_icon");
                        it.rating = o.optString("rating", "");
                        String ext = o.optString("container_extension", "mp4");
                        it.url = base(s) + "/movie/" + enc(s.xUser().trim()) + "/" + enc(s.xPass().trim()) + "/" + it.id + "." + ext;
                        String c = cats.get(o.optString("category_id"));
                        it.category = c == null ? "Ostalo" : c;
                        add(m, it.category, it);
                    }
                } else {
                    for (Channel c : Repo.m3uMovies) {
                        Item it = new Item();
                        it.name = c.name; it.poster = c.logo; it.url = c.url;
                        it.category = c.group.isEmpty() ? "Filmovi" : c.group;
                        add(m, it.category, it);
                    }
                }
                if (m.isEmpty()) err = "Vaš IPTV paket nema filmova (VOD), ili ih lista ne sadrži.";
            } catch (Exception e) {
                err = "Filmovi se nisu učitali: " + e.getMessage();
            }
            final String fe = err;
            main.post(() -> { if (fe == null) movies = m; cb.got(m, fe); });
        }).start();
    }

    // ---------------- serije ----------------

    private static final Pattern SE = Pattern.compile("(?i)^(.*?)[\\s._-]*S(\\d{1,2})[\\s._-]?E(\\d{1,3})(.*)$");
    /** M3U: naziv serije -> epizode */
    private static Map<String, List<Episode>> m3uEpisodes = new LinkedHashMap<>();

    public static void loadSeries(Context ctx, boolean force, Got<Map<String, List<Item>>> cb) {
        if (series != null && !force) { cb.got(series, null); return; }
        Store s = new Store(ctx);
        new Thread(() -> {
            Map<String, List<Item>> m = new LinkedHashMap<>();
            String err = null;
            try {
                if (xtream(s)) {
                    Map<String, String> cats = categories(s, "get_series_categories");
                    JSONArray a = new JSONArray(Http.text(api(s, "get_series", null), s.userAgent(), null));
                    for (int i = 0; i < a.length(); i++) {
                        JSONObject o = a.getJSONObject(i);
                        Item it = new Item();
                        it.id = o.optString("series_id");
                        it.name = o.optString("name");
                        it.poster = o.optString("cover");
                        it.rating = o.optString("rating", "");
                        String c = cats.get(o.optString("category_id"));
                        it.category = c == null ? "Ostalo" : c;
                        add(m, it.category, it);
                    }
                } else {
                    Map<String, List<Episode>> eps = new LinkedHashMap<>();
                    Map<String, Item> shows = new LinkedHashMap<>();
                    for (Channel c : Repo.m3uSeries) {
                        Matcher mt = SE.matcher(c.name);
                        String show = c.name;
                        Episode e = new Episode();
                        e.url = c.url;
                        e.title = c.name;
                        if (mt.matches()) {
                            show = mt.group(1).trim();
                            e.season = Integer.parseInt(mt.group(2));
                            e.num = Integer.parseInt(mt.group(3));
                            String rest = mt.group(4).replaceAll("^[\\s._-]+", "").trim();
                            e.title = "Epizoda " + e.num + (rest.isEmpty() ? "" : " · " + rest);
                        } else {
                            e.season = 1;
                            e.num = eps.containsKey(show) ? eps.get(show).size() + 1 : 1;
                        }
                        if (show.isEmpty()) show = c.group.isEmpty() ? "Serija" : c.group;
                        List<Episode> l = eps.get(show);
                        if (l == null) { l = new ArrayList<>(); eps.put(show, l); }
                        l.add(e);
                        if (!shows.containsKey(show)) {
                            Item it = new Item();
                            it.id = show; it.name = show; it.poster = c.logo;
                            it.category = c.group.isEmpty() ? "Serije" : c.group;
                            shows.put(show, it);
                            add(m, it.category, it);
                        }
                    }
                    m3uEpisodes = eps;
                }
                if (m.isEmpty()) err = "Vaš IPTV paket nema serija, ili ih lista ne sadrži.";
            } catch (Exception e) {
                err = "Serije se nisu učitale: " + e.getMessage();
            }
            final String fe = err;
            main.post(() -> { if (fe == null) series = m; cb.got(m, fe); });
        }).start();
    }

    /** Sezona -> epizode za jednu seriju. */
    public static void loadEpisodes(Context ctx, Item show, Got<Map<Integer, List<Episode>>> cb) {
        Store s = new Store(ctx);
        new Thread(() -> {
            Map<Integer, List<Episode>> bySeason = new java.util.TreeMap<>();
            String err = null;
            try {
                if (xtream(s)) {
                    JSONObject o = new JSONObject(Http.text(api(s, "get_series_info", "&series_id=" + show.id), s.userAgent(), null));
                    JSONObject eps = o.optJSONObject("episodes");
                    if (eps != null) {
                        JSONArray keys = eps.names();
                        for (int k = 0; keys != null && k < keys.length(); k++) {
                            String season = keys.getString(k);
                            JSONArray arr = eps.getJSONArray(season);
                            for (int i = 0; i < arr.length(); i++) {
                                JSONObject e = arr.getJSONObject(i);
                                Episode ep = new Episode();
                                ep.season = parse(season, e.optInt("season", 1));
                                ep.num = e.optInt("episode_num", i + 1);
                                String t = e.optString("title", "");
                                ep.title = "Epizoda " + ep.num + (t.isEmpty() ? "" : " · " + t);
                                ep.url = base(s) + "/series/" + enc(s.xUser().trim()) + "/" + enc(s.xPass().trim()) + "/"
                                        + e.optString("id") + "." + e.optString("container_extension", "mp4");
                                put(bySeason, ep);
                            }
                        }
                    }
                } else {
                    List<Episode> l = m3uEpisodes.get(show.id);
                    if (l != null) for (Episode ep : l) put(bySeason, ep);
                }
                for (List<Episode> l : bySeason.values()) Collections.sort(l, (a, b) -> Integer.compare(a.num, b.num));
                if (bySeason.isEmpty()) err = "Nema epizoda za ovu seriju.";
            } catch (Exception e) {
                err = "Epizode se nisu učitale: " + e.getMessage();
            }
            final String fe = err;
            main.post(() -> cb.got(bySeason, fe));
        }).start();
    }

    private static void put(Map<Integer, List<Episode>> m, Episode e) {
        List<Episode> l = m.get(e.season);
        if (l == null) { l = new ArrayList<>(); m.put(e.season, l); }
        l.add(e);
    }

    private static int parse(String s, int def) {
        try { return Integer.parseInt(s.trim()); } catch (Exception e) { return def; }
    }

    public static void clear() { movies = null; series = null; }
}
