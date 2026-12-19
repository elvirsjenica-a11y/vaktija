package ba.dubnice.balkantv;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.HashSet;
import java.util.Set;

/** Sva podešavanja aplikacije. */
public class Store {
    public static final String DEFAULT_UA = "VLC/3.0.20 LibVLC/3.0.20";

    private final SharedPreferences p;

    public Store(Context c) {
        p = c.getApplicationContext().getSharedPreferences("balkantv", Context.MODE_PRIVATE);
    }

    public String get(String k, String def) { return p.getString(k, def); }
    public void put(String k, String v) { p.edit().putString(k, v).apply(); }
    public long getLong(String k, long def) { return p.getLong(k, def); }
    public void putLong(String k, long v) { p.edit().putLong(k, v).apply(); }
    public boolean getBool(String k, boolean def) { return p.getBoolean(k, def); }
    public void putBool(String k, boolean v) { p.edit().putBoolean(k, v).apply(); }

    public String playlistUrl() { return get("m3u", ""); }
    public String playlistFile() { return get("m3uFile", ""); }
    public String xServer() { return get("xServer", ""); }
    public String xUser() { return get("xUser", ""); }
    public String xPass() { return get("xPass", ""); }
    public String userAgent() {
        String ua = get("ua", "");
        return ua.trim().isEmpty() ? DEFAULT_UA : ua.trim();
    }
    public boolean autoplay() { return getBool("autoplay", true); }
    public boolean archiveAll() { return getBool("archiveAll", false); }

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
