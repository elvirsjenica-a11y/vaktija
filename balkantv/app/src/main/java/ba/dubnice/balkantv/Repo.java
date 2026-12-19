package ba.dubnice.balkantv;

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

    private static final Pattern XC = Pattern.compile("^(https?://[^/]+)/(?:live/)?([^/]+)/([^/]+)/(\\d+)(\\.[a-z0-9]+)?$");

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

    public static String xtreamM3u(Store s) {
        String srv = s.xServer().trim();
        if (srv.isEmpty()) return "";
        if (!srv.startsWith("http")) srv = "http://" + srv;
        while (srv.endsWith("/")) srv = srv.substring(0, srv.length() - 1);
        try {
            return srv + "/get.php?username=" + URLEncoder.encode(s.xUser().trim(), "UTF-8")
                    + "&password=" + URLEncoder.encode(s.xPass().trim(), "UTF-8") + "&type=m3u_plus&output=ts";
        } catch (Exception e) { return ""; }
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
                    String url = !s.xServer().isEmpty() ? xtreamM3u(s) : s.playlistUrl().trim();
                    if (url.isEmpty()) throw new Exception("Nije unesena lista kanala");
                    text = Http.text(url, s.userAgent(), null);
                }
                List<Channel> l = Playlist.parse(text);
                if (l.isEmpty()) throw new Exception("Lista je prazna ili nije M3U");
                try (FileOutputStream out = new FileOutputStream(cacheFile(c))) { out.write(text.getBytes("UTF-8")); }
                if (!s.xServer().isEmpty()) fetchXtreamArchive(c, s);
                applyArchive(c, l);
                final List<Channel> fl = l;
                h.post(() -> { split(fl); cb.done(true, "Kanala uživo: " + all.size()
                        + (m3uMovies.isEmpty() ? "" : " · filmova: " + m3uMovies.size())
                        + (m3uSeries.isEmpty() ? "" : " · epizoda: " + m3uSeries.size())); });
            } catch (Exception e) {
                final String m = e.getMessage() == null ? e.toString() : e.getMessage();
                h.post(() -> cb.done(false, m));
            }
        }).start();
    }

    /** Xtream server kaže koji kanali imaju arhivu i koliko dana. */
    private static void fetchXtreamArchive(Context c, Store s) {
        try {
            String srv = s.xServer().trim();
            if (!srv.startsWith("http")) srv = "http://" + srv;
            while (srv.endsWith("/")) srv = srv.substring(0, srv.length() - 1);
            String u = srv + "/player_api.php?username=" + URLEncoder.encode(s.xUser().trim(), "UTF-8")
                    + "&password=" + URLEncoder.encode(s.xPass().trim(), "UTF-8") + "&action=get_live_streams";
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

    private static void applyArchive(Context c, List<Channel> l) {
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
        for (Channel c : all) if (c.categories.contains(cat)) r.add(c);
        return r;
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
