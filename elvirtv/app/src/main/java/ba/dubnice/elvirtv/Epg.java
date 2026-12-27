package ba.dubnice.elvirtv;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.Xml;

import org.json.JSONArray;
import org.json.JSONObject;
import org.xmlpull.v1.XmlPullParser;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.zip.GZIPInputStream;

/** TV program (EPG): XMLTV sa servera ili iz liste, a po potrebi i pojedinačno za kanal. */
public class Epg {

    public static class Prog {
        public long start, end;   // sekunde
        public String title = "", icon = "";
    }

    private static volatile Map<String, List<Prog>> byId = new HashMap<>();
    private static volatile Map<String, String> nameToId = new HashMap<>();
    /** Program dohvaćen za jedan kanal direktno sa servera. */
    private static final Map<String, List<Prog>> single = Collections.synchronizedMap(new HashMap<>());
    private static volatile boolean busy = false;
    private static final Handler main = new Handler(Looper.getMainLooper());

    private static File file(Context c) { return new File(c.getFilesDir(), "epg.dat"); }

    static void clear(Context c) {
        byId = new HashMap<>(); nameToId = new HashMap<>(); single.clear();
        file(c).delete();
        new Store(c).putLong("epgAt", 0);
    }

    static String key(String name) {
        String t = " " + Playlist.plain(name) + " ";
        t = t.replaceAll(" (fhd|uhd|hd|sd|4k|hevc|h265|raw|rs|srb|ba|bih|hr|cro|me|mne|ex yu|exyu|backup)(?= )", "");
        return t.replace(" ", "");
    }

    public static String url(Store s) {
        if (!s.epgUrl().isEmpty()) return s.epgUrl();
        String[] c = s.creds();
        if (c != null) return c[0] + "/xmltv.php?username=" + Repo.enc(c[1]) + "&password=" + Repo.enc(c[2]);
        return Playlist.epgFromList;
    }

    /** Učitava program u pozadini; sa mreže najviše na svakih 6 sati, osim kad je force. */
    public static void load(Context ctx, boolean force, Runnable done) {
        if (busy) return;
        busy = true;
        final Context c = ctx.getApplicationContext();
        final List<Channel> chans = new ArrayList<>(Repo.all);
        new Thread(() -> {
            try {
                Store s = new Store(c);
                File f = file(c);
                String u = url(s);
                boolean old = System.currentTimeMillis() - s.getLong("epgAt", 0) > 6 * 3600000L;
                if (f.exists() && !force && byId.isEmpty()) {
                    parse(f, chans);
                    main.post(done);
                }
                if (!u.isEmpty() && (force || old || !f.exists())) {
                    File tmp = new File(c.getCacheDir(), "epg.tmp");
                    HttpURLConnection con = Http.open(u, s.userAgent(), null);
                    try (InputStream in = con.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                        byte[] b = new byte[65536];
                        int n;
                        while ((n = in.read(b)) > 0) out.write(b, 0, n);
                    } finally { con.disconnect(); }
                    if (parse(tmp, chans)) {
                        f.delete();
                        tmp.renameTo(f);
                        s.putLong("epgAt", System.currentTimeMillis());
                    } else tmp.delete();
                }
            } catch (Throwable ignored) {
            } finally {
                busy = false;
                main.post(done);
            }
        }).start();
    }

    private static boolean parse(File f, List<Channel> chans) {
        Set<String> ids = new HashSet<>(), names = new HashSet<>();
        for (Channel c : chans) {
            if (!c.tvgId.isEmpty()) ids.add(c.tvgId.toLowerCase(Locale.ROOT));
            names.add(key(c.name));
        }
        Map<String, List<Prog>> m = new HashMap<>();
        Map<String, String> al = new HashMap<>();
        int back = 7;
        for (Channel c : chans) if (c.hasArchive()) back = Math.max(back, Math.min(31, c.catchupDays));
        long now = System.currentTimeMillis() / 1000, lo = now - (back + 1) * 86400L, hi = now + 3 * 86400;
        try (BufferedInputStream raw = new BufferedInputStream(new FileInputStream(f), 65536)) {
            raw.mark(4);
            boolean gz = raw.read() == 0x1f && raw.read() == 0x8b;
            raw.reset();
            XmlPullParser x = Xml.newPullParser();
            x.setFeature(XmlPullParser.FEATURE_PROCESS_NAMESPACES, false);
            x.setInput(gz ? new BufferedInputStream(new GZIPInputStream(raw), 65536) : raw, null);
            String chId = null;
            Prog p = null;
            for (int e = x.next(); e != XmlPullParser.END_DOCUMENT; e = x.next()) {
                if (e == XmlPullParser.START_TAG) {
                    String t = x.getName();
                    if (t.equals("channel")) {
                        chId = low(x.getAttributeValue(null, "id"));
                    } else if (t.equals("display-name") && chId != null) {
                        String k = key(x.nextText());
                        if (names.contains(k)) { ids.add(chId); if (!al.containsKey(k)) al.put(k, chId); }
                    } else if (t.equals("programme")) {
                        p = null;
                        String id = low(x.getAttributeValue(null, "channel"));
                        if (!ids.contains(id)) continue;
                        long a = time(x.getAttributeValue(null, "start")), b = time(x.getAttributeValue(null, "stop"));
                        if (a < lo || a > hi) continue;
                        p = new Prog();
                        p.start = a; p.end = b;
                        List<Prog> l = m.get(id);
                        if (l == null) { l = new ArrayList<>(); m.put(id, l); }
                        l.add(p);
                    } else if (p != null && t.equals("title")) {
                        String v = x.nextText().trim();
                        if (p.title.isEmpty()) p.title = v;
                    } else if (p != null && t.equals("icon")) {
                        String v = x.getAttributeValue(null, "src");
                        if (v != null) p.icon = v;
                    }
                } else if (e == XmlPullParser.END_TAG) {
                    if (x.getName().equals("programme")) p = null;
                    else if (x.getName().equals("channel")) chId = null;
                }
            }
        } catch (Exception ignored) { /* oštećen kraj fajla: zadrži što je pročitano */ }
        if (m.isEmpty()) return false;
        for (List<Prog> l : m.values()) tidy(l);
        nameToId = al;
        byId = m;
        return true;
    }

    private static void tidy(List<Prog> l) {
        Collections.sort(l, (a, b) -> Long.compare(a.start, b.start));
        for (int i = l.size() - 1; i > 0; i--) if (l.get(i).start == l.get(i - 1).start) l.remove(i);
        for (int i = 0; i < l.size(); i++) {
            Prog p = l.get(i);
            if (p.end <= p.start) p.end = i + 1 < l.size() ? l.get(i + 1).start : p.start + 3600;
            if (p.title.isEmpty()) p.title = "Program";
        }
    }

    private static String low(String s) { return s == null ? "" : s.trim().toLowerCase(Locale.ROOT); }

    /** "20261224185700 +0100" u unix sekunde. */
    static long time(String s) {
        try {
            s = s.trim();
            int y = num(s, 0, 4), mo = num(s, 4, 6), d = num(s, 6, 8), h = num(s, 8, 10), mi = num(s, 10, 12);
            int sec = s.length() >= 14 && Character.isDigit(s.charAt(12)) ? num(s, 12, 14) : 0;
            int yy = mo <= 2 ? y - 1 : y;
            int era = yy / 400, yoe = yy - era * 400;
            int doy = (153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5 + d - 1;
            int doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
            long t = (era * 146097L + doe - 719468) * 86400 + h * 3600L + mi * 60 + sec;
            int z = Math.max(s.indexOf('+'), s.indexOf('-'));
            if (z > 0) {
                String o = s.substring(z + 1).replace(":", "");
                int off = num(o, 0, 2) * 3600 + num(o, 2, 4) * 60;
                t += s.charAt(z) == '+' ? -off : off;
            }
            return t;
        } catch (Exception e) { return 0; }
    }

    private static int num(String s, int a, int b) { return Integer.parseInt(s.substring(a, b)); }

    public static List<Prog> all(Channel c) {
        List<Prog> l = single.get(c.url);
        if (l != null) return l;
        l = byId.get(low(c.tvgId));
        if (l == null) { String id = nameToId.get(key(c.name)); if (id != null) l = byId.get(id); }
        return l == null ? Collections.<Prog>emptyList() : l;
    }

    public static Prog now(Channel c) { return at(c, System.currentTimeMillis() / 1000); }

    public static Prog at(Channel c, long t) {
        for (Prog p : all(c)) if (p.start <= t && p.end > t) return p;
        return null;
    }

    public static Prog after(Channel c, Prog q) {
        for (Prog p : all(c)) if (p.start >= q.end) return p;
        return null;
    }

    /** Ako kanala nema u zajedničkom programu, pitaj server samo za njega. */
    public static void loadOne(Context ctx, Channel ch, Runnable done) {
        Store s = new Store(ctx);
        String[] c = s.creds();
        java.util.regex.Matcher m = Repo.xc(ch.url);
        if (c == null || m == null) { done.run(); return; }
        String id = m.group(4);
        new Thread(() -> {
            try {
                JSONArray a = new JSONObject(Http.text(Repo.apiUrl(c) + "&action=get_simple_data_table&stream_id=" + id, s.userAgent(), null)).getJSONArray("epg_listings");
                List<Prog> l = new ArrayList<>();
                for (int i = 0; i < a.length(); i++) {
                    JSONObject o = a.getJSONObject(i);
                    Prog p = new Prog();
                    p.start = o.optLong("start_timestamp"); p.end = o.optLong("stop_timestamp");
                    p.title = new String(Base64.decode(o.optString("title"), Base64.DEFAULT), "UTF-8").trim();
                    if (p.start > 0) l.add(p);
                }
                tidy(l);
                if (!l.isEmpty()) {
                    // dopuni onim što već imamo iz zajedničkog programa
                    long a0 = l.get(0).start, z0 = l.get(l.size() - 1).end;
                    for (Prog p : all(ch)) if (p.end <= a0 || p.start >= z0) l.add(p);
                    tidy(l);
                    single.put(ch.url, l);
                }
            } catch (Exception ignored) { }
            main.post(done);
        }).start();
    }

    public static String hm(long sec) { return new SimpleDateFormat("HH:mm", Locale.ROOT).format(new Date(sec * 1000)); }

    public static int percent(Prog p) {
        long t = System.currentTimeMillis() / 1000;
        if (t <= p.start) return 0;
        if (t >= p.end) return 100;
        return (int) ((t - p.start) * 100 / (p.end - p.start));
    }
}
