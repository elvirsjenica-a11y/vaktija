package ba.dubnice.elvirtv;

import android.content.Context;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Drži učitane kanale i osvježava listu. */
public class Repo {

    public interface Done { void done(boolean ok, String msg); }

    public static List<Channel> all = new ArrayList<>();
    /** Filmovi i epizode serija iz M3U liste. */
    public static List<Channel> m3uMovies = new ArrayList<>();
    public static List<Channel> m3uSeries = new ArrayList<>();

    private static void split(List<Channel> l) {
        List<Channel> live = new ArrayList<>(), mov = new ArrayList<>(), ser = new ArrayList<>();
        for (Channel c : l) {
            if ("movie".equals(c.kind)) mov.add(c);
            else if ("series".equals(c.kind)) ser.add(c);
            else live.add(c);
        }
        all = live; m3uMovies = mov; m3uSeries = ser;
    }
    /** Lista kroz koju se prebacuje gore/dolje u plejeru. */
    public static List<Channel> current = new ArrayList<>();

    private static final Pattern XC = Pattern.compile("^(https?://.+?)/(?:live/)?([^/]+)/([^/]+)/(\\d+)(\\.[a-z0-9]+)?$");

    public static File cacheFile(Context c) { return new File(c.getFilesDir(), "playlist.m3u"); }

    public static volatile boolean loading = false;

    /** Učitaj sačuvanu listu u pozadini (velike Xtream liste znaju imati desetine hiljada stavki). */
    public static void loadCacheAsync(Context ctx, Runnable done) {
        final Context c = ctx.getApplicationContext();
        final Handler h = new Handler(Looper.getMainLooper());
        loading = true;
        new Thread(() -> {
            List<Channel> l = new ArrayList<>();
            try {
                File f = cacheFile(c);
                if (f.exists()) {
                    byte[] b;
                    try (InputStream in = new java.io.FileInputStream(f)) { b = Http.readAll(in); }
                    l = Playlist.parse(new String(b, "UTF-8"));
                    applyArchive(c, l);
                }
            } catch (Throwable ignored) { }
            final List<Channel> fl = l;
            h.post(() -> { if (!fl.isEmpty()) split(fl); loading = false; done.run(); });
        }).start();
    }

    /** Brzo učitavanje zadnje sačuvane liste. */
    public static void loadCache(Context c) {
        try {
            File f = cacheFile(c);
            if (!f.exists()) return;
            byte[] b;
            try (InputStream in = new java.io.FileInputStream(f)) { b = Http.readAll(in); }
            List<Channel> l = Playlist.parse(new String(b, "UTF-8"));
            applyArchive(c, l);
            split(l);
        } catch (Exception ignored) { }
    }

    static String enc(String v) {
        try { return URLEncoder.encode(v, "UTF-8").replace("+", "%20"); } catch (Exception e) { return v; }
    }

    static String apiUrl(String[] c) { return c[0] + "/player_api.php?username=" + enc(c[1]) + "&password=" + enc(c[2]); }

    private static String explain(Throwable e) {
        if (e instanceof java.net.UnknownHostException) return "Adresa servera ne postoji ili nema interneta. Provjerite adresu.";
        if (e instanceof java.net.SocketTimeoutException) return "Server ne odgovara. Provjerite adresu i port, pa pokušajte ponovo.";
        if (e instanceof java.net.ConnectException) return "Veza sa serverom nije uspjela. Provjerite adresu i port.";
        if (e instanceof javax.net.ssl.SSLException) return "Sigurna veza nije uspjela. Pokušajte adresu sa http:// umjesto https://.";
        if (e instanceof OutOfMemoryError) return "Lista je prevelika za ovaj uređaj.";
        return e.getMessage() == null ? e.toString() : e.getMessage();
    }

    /** Pamti do kada nalog važi (ako server to javlja). Vraća false ako su ime ili lozinka pogrešni. */
    private static Boolean accountInfo(Store s) {
        String[] c = s.creds();
        if (c == null) return null;
        try {
            JSONObject all = new JSONObject(Http.text(apiUrl(c), s.userAgent(), null));
            JSONObject si = all.optJSONObject("server_info");
            s.put("srvTz", si == null ? "" : si.optString("timezone", ""));
            JSONObject u = all.optJSONObject("user_info");
            if (u == null) return null;
            if (u.optInt("auth", 1) == 0) return false;
            String st = u.optString("status", "");
            long exp = u.optLong("exp_date", 0);
            String t = exp > 0 ? "Važi do " + new java.text.SimpleDateFormat("dd.MM.yyyy", java.util.Locale.ROOT).format(new java.util.Date(exp * 1000)) : "";
            if (!st.isEmpty() && !"Active".equalsIgnoreCase(st)) t = "Nalog nije aktivan (" + st + ")" + (t.isEmpty() ? "" : " · " + t);
            s.put("acc", t);
            return true;
        } catch (Exception e) { return null; }
    }

    private static String attr(String v) { return v == null || "null".equals(v) ? "" : v.replace("\"", "'").replace("\n", " ").replace("\r", " "); }

    /** Prijava korisničkim imenom i lozinkom: kanali sa servera, prepisani u oblik M3U liste. */
    private static String fromServer(Store s) throws Exception {
        String[] c = s.creds();
        Boolean ok = accountInfo(s);
        if (Boolean.FALSE.equals(ok)) throw new Exception("Pogrešno korisničko ime ili lozinka.");
        try {
            Map<String, String> cats = new HashMap<>();
            try {
                JSONArray ca = new JSONArray(Http.text(apiUrl(c) + "&action=get_live_categories", s.userAgent(), null));
                for (int i = 0; i < ca.length(); i++) cats.put(ca.getJSONObject(i).optString("category_id"), ca.getJSONObject(i).optString("category_name"));
            } catch (Exception ignored) { }
            JSONArray a = new JSONArray(Http.text(apiUrl(c) + "&action=get_live_streams", s.userAgent(), null));
            StringBuilder sb = new StringBuilder("#EXTM3U\n");
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                String g = cats.get(o.optString("category_id"));
                sb.append("#EXTINF:-1 tvg-id=\"").append(attr(o.optString("epg_channel_id")))
                        .append("\" tvg-logo=\"").append(attr(o.optString("stream_icon")))
                        .append("\" group-title=\"").append(attr(g)).append("\",").append(attr(o.optString("name"))).append('\n')
                        .append(c[0]).append("/live/").append(enc(c[1])).append('/').append(enc(c[2])).append('/')
                        .append(o.optLong("stream_id")).append(".ts\n");
            }
            if (a.length() > 0) return sb.toString();
        } catch (Exception e) {
            if (e instanceof java.net.UnknownHostException || e instanceof java.net.ConnectException) throw e;
        }
        // stariji serveri: obična M3U lista
        return Http.text(c[0] + "/get.php?username=" + enc(c[1]) + "&password=" + enc(c[2]) + "&type=m3u_plus&output=ts", s.userAgent(), null);
    }

    public static void refresh(Context ctx, Done cb) {
        final Context c = ctx.getApplicationContext();
        final Handler h = new Handler(Looper.getMainLooper());
        new Thread(() -> {
            Store s = new Store(c);
            try {
                String text;
                if (!s.playlistFile().isEmpty() && s.playlistUrl().isEmpty() && s.xServer().isEmpty()) {
                    try (InputStream in = c.getContentResolver().openInputStream(Uri.parse(s.playlistFile()))) {
                        text = new String(Http.readAll(in), "UTF-8");
                    }
                } else {
                    if (!s.xServer().isEmpty()) {
                        text = fromServer(s);
                    } else {
                        String url = s.playlistUrl().trim();
                        if (url.isEmpty()) throw new Exception("Nije unesena lista kanala");
                        if (!url.toLowerCase(java.util.Locale.ROOT).startsWith("http")) url = "http://" + url;
                        text = Http.text(url, s.userAgent(), null);
                        accountInfo(s);
                    }
                }
                List<Channel> l = Playlist.parse(text);
                if (l.isEmpty()) throw new Exception("Lista je prazna ili nije M3U");
                try (FileOutputStream out = new FileOutputStream(cacheFile(c))) { out.write(text.getBytes("UTF-8")); }
                s.put("xArchive", "{}");
                if (s.creds() != null) fetchXtreamArchive(c, s);
                applyArchive(c, l);
                final List<Channel> fl = l;
                h.post(() -> { split(fl); Vod.clear(); cb.done(true, "Kanala uživo: " + all.size()
                        + (m3uMovies.isEmpty() ? "" : " · filmova: " + m3uMovies.size())
                        + (m3uSeries.isEmpty() ? "" : " · epizoda: " + m3uSeries.size())); });
            } catch (Throwable e) {
                final String m = explain(e);
                h.post(() -> cb.done(false, m));
            }
        }).start();
    }

    /** Xtream server kaže koji kanali imaju arhivu i koliko dana. */
    private static void fetchXtreamArchive(Context c, Store s) {
        try {
            String u = apiUrl(s.creds()) + "&action=get_live_streams";
            JSONArray arr = new JSONArray(Http.text(u, s.userAgent(), null));
            JSONObject out = new JSONObject();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.getJSONObject(i);
                if (o.optInt("tv_archive", 0) == 1) {
                    out.put(String.valueOf(o.optLong("stream_id")), o.optInt("tv_archive_duration", 7));
                }
            }
            s.put("xArchive", out.toString());
        } catch (Exception ignored) { }
    }

    /** Vremenska zona servera: po njoj se traže prošle emisije. */
    static volatile java.util.TimeZone serverTz = java.util.TimeZone.getDefault();

    private static void applyArchive(Context c, List<Channel> l) {
        String z = new Store(c).get("srvTz", "");
        serverTz = z.isEmpty() ? java.util.TimeZone.getDefault() : java.util.TimeZone.getTimeZone(z);
        Store s = new Store(c);
        Map<String, Integer> days = new HashMap<>();
        try {
            JSONObject o = new JSONObject(s.get("xArchive", "{}"));
            JSONArray names = o.names();
            if (names != null) for (int i = 0; i < names.length(); i++) days.put(names.getString(i), o.getInt(names.getString(i)));
        } catch (Exception ignored) { }
        boolean tryAll = s.archiveAll();
        for (Channel ch : l) {
            Matcher m = XC.matcher(ch.url);
            if (!m.matches()) continue;
            Integer d = days.get(m.group(4));
            if (d != null && d > 0) {
                ch.catchupType = "xc";
                ch.catchupDays = d;
            } else if (tryAll && !ch.hasArchive()) {
                ch.catchupType = "xc";
                ch.catchupDays = 7;
            } else if (ch.hasArchive() && ch.catchupSource == null && "default".equals(ch.catchupType)) {
                ch.catchupType = "xc";
            }
        }
    }

    public static List<Channel> filter(String cat, Store s) {
        List<Channel> r = new ArrayList<>();
        if (cat == null || cat.equals("Sve")) { r.addAll(all); return r; }
        if (cat.equals("Omiljeni")) {
            java.util.Set<String> f = s.favorites();
            for (Channel c : all) if (f.contains(c.url)) r.add(c);
            return r;
        }
        if (cat.equals("Arhiva")) {
            for (Channel c : all) if (c.hasArchive()) r.add(c);
            return r;
        }
        for (Channel c : all) if (c.group.equals(cat) || c.categories.contains(cat)) r.add(c);
        return r;
    }

    /** Grupe redom iz liste. */
    public static List<String> groups() {
        java.util.LinkedHashSet<String> g = new java.util.LinkedHashSet<>();
        for (Channel c : all) if (!c.group.isEmpty()) g.add(c.group);
        return new ArrayList<>(g);
    }

    public static void logout(Context c) {
        new Store(c).clearSource();
        cacheFile(c).delete();
        all = new ArrayList<>(); m3uMovies = new ArrayList<>(); m3uSeries = new ArrayList<>(); current = new ArrayList<>();
        Vod.clear();
        Epg.clear(c);
    }

    public static Channel byUrl(String url) {
        for (Channel c : all) if (c.url.equals(url)) return c;
        return null;
    }

    public static Matcher xc(String url) {
        Matcher m = XC.matcher(url);
        return m.matches() ? m : null;
    }
}
