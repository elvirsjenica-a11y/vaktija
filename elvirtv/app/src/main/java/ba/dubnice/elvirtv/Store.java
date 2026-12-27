package ba.dubnice.elvirtv;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.HashSet;
import java.util.Set;

/** Sva podešavanja aplikacije. */
public class Store {
    public static final String DEFAULT_UA = "VLC/3.0.20 LibVLC/3.0.20";

    /** Ako se aplikacija dijeli drugima, ovdje se unaprijed upiše adresa servera. */
    public static final String OP_SERVER = "";

    private final SharedPreferences p;

    public Store(Context c) {
        p = c.getApplicationContext().getSharedPreferences("elvirtv", Context.MODE_PRIVATE);
    }

    public String get(String k, String def) { return p.getString(k, def); }
    public void put(String k, String v) { p.edit().putString(k, v).apply(); }
    public long getLong(String k, long def) { return p.getLong(k, def); }
    public void putLong(String k, long v) { p.edit().putLong(k, v).apply(); }
    public boolean getBool(String k, boolean def) { return p.getBoolean(k, def); }
    public void putBool(String k, boolean v) { p.edit().putBoolean(k, v).apply(); }

    /** Server operatera: podesi se jednom, poslije se kucaju samo ime i lozinka. */
    public String opServer() { return get("opServer", OP_SERVER); }

    public String playlistUrl() { return get("m3u", ""); }
    public String playlistFile() { return get("m3uFile", ""); }
    public String xServer() { return get("xServer", ""); }
    public String xUser() { return get("xUser", ""); }
    public String xPass() { return get("xPass", ""); }
    public String userAgent() {
        String ua = get("ua", "");
        return ua.trim().isEmpty() ? DEFAULT_UA : ua.trim();
    }
    public boolean autoplay() { return getBool("autoplay", false); }
    public boolean archiveAll() { return getBool("archiveAll", false); }

    public boolean wifiOnly() { return getBool("wifiOnly", false); }
    public String epgUrl() { return get("epg", "").trim(); }

    /** Podaci za server: {adresa, korisnik, lozinka}; iz prijave ili iz get.php linka. Null ako ih nema. */
    public String[] creds() {
        if (!xServer().isEmpty()) return new String[]{cleanServer(xServer()), xUser().trim(), xPass().trim()};
        try {
            android.net.Uri u = android.net.Uri.parse(playlistUrl().trim());
            if (u.getPath() != null && u.getPath().endsWith("/get.php")) {
                String a = u.getQueryParameter("username"), b = u.getQueryParameter("password");
                String full = playlistUrl().trim();
                if (a != null && b != null) return new String[]{full.substring(0, full.indexOf("/get.php")), a, b};
            }
        } catch (Exception ignored) { }
        return null;
    }

    public static String cleanServer(String s) {
        s = s.trim();
        if (!s.toLowerCase(java.util.Locale.ROOT).startsWith("http")) s = "http://" + s;
        int i = s.indexOf('/', 8);
        String host = i > 0 ? s.substring(0, i) : s;
        String path = i > 0 ? s.substring(i) : "";
        int q = path.indexOf('?');
        if (q >= 0) path = path.substring(0, q);
        path = path.replaceAll("/(get|player_api|xmltv|panel_api)\\.php$", "").replaceAll("/c?/*$", "");
        return host + path;
    }

    /** Odjava: briše nalog, listu i zapamćeni kanal; omiljeni i snimci ostaju. */
    public void clearSource() {
        p.edit().remove("m3u").remove("m3uFile").remove("xServer").remove("xUser").remove("xPass")
                .remove("xArchive").remove("epg").remove("last").remove("acc").remove("srvTz").apply();
    }

    public String lastChannel() { return get("last", ""); }
    public void setLastChannel(String url) { put("last", url); }

    public Set<String> favorites() { return new HashSet<>(p.getStringSet("fav", new HashSet<>())); }
    public boolean isFavorite(String url) { return favorites().contains(url); }
    public boolean toggleFavorite(String url) {
        Set<String> f = favorites();
        boolean now;
        if (f.contains(url)) { f.remove(url); now = false; } else { f.add(url); now = true; }
        p.edit().putStringSet("fav", f).apply();
        return now;
    }

    public boolean hasSource() {
        return !playlistUrl().isEmpty() || !playlistFile().isEmpty()
                || (!xServer().isEmpty() && !xUser().isEmpty());
    }
}
