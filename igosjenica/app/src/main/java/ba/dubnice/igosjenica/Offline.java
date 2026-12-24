package ba.dubnice.igosjenica;

import android.app.DownloadManager;
import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.StatFs;
import org.json.*;
import org.mapsforge.core.graphics.TileBitmap;
import org.mapsforge.core.model.*;
import org.mapsforge.map.android.graphics.AndroidGraphicFactory;
import org.mapsforge.map.datastore.*;
import org.mapsforge.map.layer.cache.InMemoryTileCache;
import org.mapsforge.map.layer.renderer.*;
import org.mapsforge.map.model.DisplayModel;
import org.mapsforge.map.reader.MapFile;
import org.mapsforge.map.rendertheme.internal.MapsforgeThemes;
import org.mapsforge.map.rendertheme.rule.RenderThemeFuture;
import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;

/**
 * Karte država (mapsforge) i podaci za rute (BRouter) na telefonu.
 * Paket "europe/serbia" = jedna karta + kvadrati od 5° za rute koje ta karta pokriva.
 */
class Offline {
    static final String KARTE = "https://download.mapsforge.org/maps/v5/", RUTE = "https://brouter.de/brouter/segments4/";
    static final long MJESEC = 30L * 86400000;
    final Glavna g; final File dir, rute, profil; final SharedPreferences pref; final DownloadManager dm;
    final ScheduledExecutorService posao = Executors.newSingleThreadScheduledExecutor();
    final ExecutorService racun = Executors.newSingleThreadExecutor();
    JSONObject st; // {paketi:{id:{datum,rd:[..]}}, rd:{E15_N40:datum}, dl:{fajl:{id,datum,paket}}}; mijenja ga samo nit "posao"
    MultiMapDataStore karta; DatabaseRenderer crtac; RenderThemeFuture tema; DisplayModel model;
    volatile List<String[]> mjesta; volatile boolean kartaOk; boolean prati;

    Offline(Glavna g) {
        this.g = g;
        File e = g.getExternalFilesDir(null); if (e == null) e = g.getFilesDir();
        dir = new File(e, "karte"); rute = new File(e, "rute"); dir.mkdirs(); rute.mkdirs();
        File p = new File(g.getFilesDir(), "profili/p"); p.mkdirs(); profil = new File(p, "car-vario.brf");
        pref = g.getSharedPreferences("offline", 0); dm = (DownloadManager) g.getSystemService(Context.DOWNLOAD_SERVICE);
        try { st = new JSONObject(pref.getString("st", "{}")); } catch (JSONException x) { st = new JSONObject(); }
        posao.execute(() -> {
            for (String n : new String[]{"car-vario.brf", "lookups.dat"})
                try (FileOutputStream o = new FileOutputStream(new File(p, n))) { o.write(Kes.sve(g.getAssets().open("profili/" + n))); } catch (IOException x) { /* pokušava opet pri idućem otvaranju */ }
            otvori(); if (o("dl").length() > 0) pokreniPracenje();
        });
    }
    JSONObject o(String k) {
        JSONObject x = st.optJSONObject(k);
        if (x == null) { x = new JSONObject(); try { st.put(k, x); } catch (JSONException e) { /* ključ nije null */ } }
        return x;
    }
    static List<String> kljucevi(JSONObject x) { List<String> l = new ArrayList<>(); for (Iterator<String> i = x.keys(); i.hasNext(); ) l.add(i.next()); return l; }
    void snimi() { pref.edit().putString("st", st.toString()).apply(); }
    static String ime(String id) { return id.replace('/', '~'); }
    File fajl(String id) { return new File(dir, ime(id) + ".map"); }

    // ---------- nazivi latinicom ----------
    static final String C = "абвгдђежзијклљмнњопрстћуфхцчџшщъыьэюяйё";
    static final String[] L = "a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š šč _ i _ e ju ja j jo".split(" ");
    static String lat(String s) {
        StringBuilder b = null;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i), m = Character.toLowerCase(c); int k = C.indexOf(m);
            if (k >= 0 && b == null) b = new StringBuilder(s.substring(0, i));
            if (b == null) continue;
            if (k < 0) b.append(c);
            else if (!L[k].equals("_")) b.append(c == m ? L[k] : Character.toUpperCase(L[k].charAt(0)) + L[k].substring(1));
        }
        return b == null ? s : b.toString();
    }
    static List<Tag> lat(List<Tag> t) {
        List<Tag> r = null;
        for (int i = 0; i < t.size(); i++) {
            Tag x = t.get(i); if (!"name".equals(x.key) || x.value == null) continue;
            String n = lat(x.value); if (n.equals(x.value)) continue;
            if (r == null) r = new ArrayList<>(t);
            r.set(i, new Tag("name", n));
        }
        return r == null ? t : r;
    }
    static MapReadResult lat(MapReadResult r) {
        if (r == null) return null;
        for (int i = 0; i < r.pois.size(); i++) { PointOfInterest p = r.pois.get(i); List<Tag> t = lat(p.tags); if (t != p.tags) r.pois.set(i, new PointOfInterest(p.layer, t, p.position)); }
        for (int i = 0; i < r.ways.size(); i++) { Way w = r.ways.get(i); List<Tag> t = lat(w.tags); if (t != w.tags) r.ways.set(i, new Way(w.layer, t, w.latLongs, w.labelPosition)); }
        return r;
    }
    static class Latinica extends MapFile {
        Latinica(File f) { super(f); }
        @Override public MapReadResult readMapData(Tile t) { return lat(super.readMapData(t)); }
        @Override public MapReadResult readMapData(Tile a, Tile b) { return lat(super.readMapData(a, b)); }
    }

    // ---------- crtanje karte ----------
    synchronized void otvori() {
        if (karta != null) try { karta.close(); } catch (Exception e) { /* već zatvorena */ }
        karta = null; kartaOk = false;
        MultiMapDataStore m = new MultiMapDataStore(MultiMapDataStore.DataPolicy.DEDUPLICATE); int n = 0;
        for (String id : kljucevi(o("paketi"))) { File f = fajl(id); if (f.exists()) try { m.addMapDataStore(new Latinica(f), false, false); n++; } catch (Exception e) { android.util.Log.w("IgoSjenica", "karta " + id, e); } }
        if (n > 0) {
            if (model == null) {
                AndroidGraphicFactory.createInstance(g.getApplication());
                model = new DisplayModel(); model.setFixedTileSize(512); model.setUserScaleFactor(1.7f);
                tema = new RenderThemeFuture(AndroidGraphicFactory.INSTANCE, MapsforgeThemes.DEFAULT, model); new Thread(tema).start();
            }
            karta = m; crtac = new DatabaseRenderer(m, AndroidGraphicFactory.INSTANCE, new InMemoryTileCache(24), null, true, false, null); kartaOk = true;
        }
        mjesta = null; stanje();
    }

    synchronized byte[] plocica(int z, int x, int y) {
        if (karta == null) return null;
        try {
            Tile t = new Tile(x, y, (byte) z, 512); if (!karta.supportsTile(t)) return null;
            TileBitmap b = crtac.executeJob(new RendererJob(t, karta, tema, model, 1f, false, false)); if (b == null) return null;
            ByteArrayOutputStream s = new ByteArrayOutputStream(); b.compress(s); b.decrementRefCount(); return s.toByteArray();
        } catch (Throwable e) { android.util.Log.w("IgoSjenica", "plocica", e); return null; }
    }

    // ---------- traženje mjesta bez interneta ----------
    static String norma(String s) {
        return java.text.Normalizer.normalize(lat(s).toLowerCase(Locale.ROOT).replace("đ", "dj"), java.text.Normalizer.Form.NFD).replaceAll("\\p{M}", "");
    }
    static int tx(double lon, int z) { return (int) Math.floor((lon + 180) / 360 * (1 << z)); }
    static int ty(double lat, int z) { double r = Math.toRadians(lat); return (int) Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * (1 << z)); }
    static final List<String> VRSTE = Arrays.asList("city", "town", "village", "suburb", "hamlet", "locality");

    void popisi(String id) {
        File t = new File(dir, ime(id) + ".mjesta"); Set<String> vec = new HashSet<>(); MapFile m = null;
        try (Writer w = new OutputStreamWriter(new BufferedOutputStream(new FileOutputStream(t)), "UTF-8")) {
            m = new MapFile(fajl(id)); BoundingBox b = m.boundingBox(); byte z = 14; int K = 16;
            int x0 = tx(b.minLongitude, z), x1 = tx(b.maxLongitude, z), y0 = ty(b.maxLatitude, z), y1 = ty(b.minLatitude, z);
            for (int x = x0; x <= x1; x += K) for (int y = y0; y <= y1; y += K) {
                MapReadResult r;
                try { r = m.readPoiData(new Tile(x, y, z, 256), new Tile(Math.min(x + K - 1, x1), Math.min(y + K - 1, y1), z, 256)); } catch (Exception e) { continue; }
                if (r == null) continue;
                for (PointOfInterest p : r.pois) {
                    String n = null, v = null; for (Tag q : p.tags) { if ("name".equals(q.key)) n = q.value; else if ("place".equals(q.key)) v = q.value; }
                    int c = v == null ? -1 : VRSTE.indexOf(v); if (n == null || c < 0) continue;
                    String red = String.format(Locale.US, "%s\t%d\t%.5f\t%.5f\n", lat(n).replaceAll("[\t\n]", " "), c, p.position.latitude, p.position.longitude);
                    if (vec.add(red)) w.write(red);
                }
            }
        } catch (Exception e) { android.util.Log.w("IgoSjenica", "popis", e); } finally { if (m != null) m.close(); }
        mjesta = null;
    }

    List<String[]> mjesta() {
        List<String[]> l = mjesta; if (l != null) return l;
        l = new ArrayList<>(); File[] a = dir.listFiles((d, n) -> n.endsWith(".mjesta"));
        if (a != null) for (File f : a) try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), "UTF-8"))) {
            String s; while ((s = r.readLine()) != null) { String[] p = s.split("\t"); if (p.length == 4) l.add(new String[]{p[0], p[1], p[2], p[3], norma(p[0])}); }
        } catch (IOException e) { /* bez ovog popisa */ }
        return mjesta = l;
    }
    static JSONArray mj(String[] m) throws JSONException { return new JSONArray().put(m[0]).put(Integer.parseInt(m[1])).put(Double.parseDouble(m[2])).put(Double.parseDouble(m[3])); }
    String trazi(String q, double lat, double lon) {
        String n = norma(q.trim()); if (n.isEmpty()) return "[]";
        List<Object[]> r = new ArrayList<>();
        for (String[] m : mjesta()) {
            int i = m[4].indexOf(n); if (i < 0) continue;
            double dy = Double.parseDouble(m[2]) - lat, dx = (Double.parseDouble(m[3]) - lon) * Math.cos(Math.toRadians(lat));
            r.add(new Object[]{(m[4].equals(n) ? 0 : i == 0 ? 2.5 : 6) + Integer.parseInt(m[1]) + Math.min(5, Math.hypot(dx, dy)), m});
        }
        Collections.sort(r, (x, y) -> Double.compare((Double) x[0], (Double) y[0])); JSONArray j = new JSONArray();
        try { for (int i = 0; i < Math.min(15, r.size()); i++) j.put(mj((String[]) r.get(i)[1])); } catch (JSONException e) { /* koordinate su brojevi */ }
        return j.toString();
    }
    /** Gradovi u pravougaoniku, za rute "preko" nekog mjesta. */
    String gradovi(double j, double z, double s, double i) {
        JSONArray a = new JSONArray();
        try {
            for (String[] m : mjesta()) { if (m[1].compareTo("1") > 0) continue; double la = Double.parseDouble(m[2]), lo = Double.parseDouble(m[3]); if (la >= j && la <= s && lo >= z && lo <= i) a.put(mj(m)); }
        } catch (JSONException e) { /* koordinate su brojevi */ }
        return a.toString();
    }

    // ---------- računanje rute ----------
    void ruta(String id, String tacke, int alt, boolean bezAutoputa, boolean bezPutarine) {
        racun.execute(() -> {
            String r;
            try {
                JSONArray a = new JSONArray(tacke); double[][] p = new double[a.length()][];
                for (int i = 0; i < p.length; i++) p[i] = new double[]{a.getJSONArray(i).getDouble(0), a.getJSONArray(i).getDouble(1)};
                int mem = ((android.app.ActivityManager) g.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryClass();
                r = btools.router.Izvoz.ruta(rute, profil, p, alt, Math.min(192, Math.max(64, mem / 2)), bezAutoputa, bezPutarine);
            } catch (Throwable e) { android.util.Log.w("IgoSjenica", "ruta", e); r = "{\"greska\":true}"; }
            g.js("rutaTelefon", id, r);
        });
    }

    // ---------- spisak država ----------
    static final Pattern VEZA = Pattern.compile("href=\"([a-z][a-z0-9-]*)(/|\\.map)\""), DATUM = Pattern.compile("\\d{4}-\\d\\d-\\d\\d"), VEL = Pattern.compile(">?\\s([\\d.]+\\s?[KMG])\\b");
    void spisak(String put) {
        g.kesPosao.execute(() -> {
            JSONArray a = new JSONArray(); Kes.Odg o = g.kes.uzmi(KARTE + put, 86400);
            if (o.kod == 200) {
                String t = new String(o.tijelo); Matcher m = VEZA.matcher(t); List<int[]> gr = new ArrayList<>(); List<String[]> im = new ArrayList<>();
                while (m.find()) { gr.add(new int[]{m.end()}); im.add(new String[]{m.group(1), m.group(2)}); }
                for (int i = 0; i < im.size(); i++) {
                    String red = t.substring(gr.get(i)[0], i + 1 < im.size() ? gr.get(i + 1)[0] : Math.min(t.length(), gr.get(i)[0] + 400)).replaceAll("<[^>]*>", " ");
                    Matcher d = DATUM.matcher(red); String dat = d.find() ? d.group() : ""; Matcher v = VEL.matcher(dat.isEmpty() ? "" : red.substring(d.end()));
                    try { a.put(new JSONObject().put("id", put + im.get(i)[0]).put("mapa", im.get(i)[1].equals("/")).put("datum", dat).put("vel", v.find() ? v.group(1) : "")); } catch (JSONException e) { /* nema null ključeva */ }
                }
            }
            g.js("spisakKarata", put, a.toString());
        });
    }

    // ---------- preuzimanje ----------
    /** {datum, bajtova}; datum -1 = nema tog fajla; null = nema interneta. */
    static long[] zaglavlje(String url) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection(); c.setRequestMethod("HEAD"); c.setConnectTimeout(8000); c.setReadTimeout(15000);
            c.setRequestProperty("User-Agent", "IgoSjenica/1.0 (Android)");
            int k = c.getResponseCode(); long[] r = k == 200 ? new long[]{c.getLastModified(), c.getContentLengthLong()} : k == 404 ? new long[]{-1, 0} : null;
            c.disconnect(); return r;
        } catch (IOException e) { return null; }
    }
    long slobodno() { return new StatFs(dir.getPath()).getAvailableBytes(); }
    boolean wifi() { return pref.getBoolean("wifi", false); }

    void skini(String id) { posao.execute(() -> {
        long[] z = zaglavlje(KARTE + id + ".map");
        if (z == null || z[0] < 0) { g.js("poruka", "Karta se ne može preuzeti. Provjerite internet."); return; }
        if (slobodno() < z[1] + 400000000L) { g.js("poruka", "Nema dovoljno mjesta na telefonu za ovu kartu"); return; }
        stavi(KARTE + id + ".map", ime(id) + ".map", id, z[0], "Karta: " + id.substring(id.lastIndexOf('/') + 1)); pokreniPracenje();
    }); }

    void stavi(String url, String f, String paket, long datum, String naslov) {
        if (o("dl").has(f)) return;
        File t = new File(dir, f + ".dio"); t.delete();
        try {
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url)).setTitle(naslov).setDescription("Igo Sjenica").setDestinationUri(Uri.fromFile(t))
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE).setAllowedOverMetered(!wifi()).addRequestHeader("User-Agent", "IgoSjenica/1.0 (Android)");
            o("dl").put(f, new JSONObject().put("id", dm.enqueue(r)).put("datum", datum).put("paket", paket)); snimi(); stanje();
        } catch (Exception e) { android.util.Log.w("IgoSjenica", "preuzimanje", e); g.js("poruka", "Preuzimanje nije krenulo"); }
    }

    static String kvadrat(int lon, int lat) { return (lon < 0 ? "W" + -lon : "E" + lon) + "_" + (lat < 0 ? "S" + -lat : "N" + lat); }

    void pokreniPracenje() { if (prati) return; prati = true; posao.schedule(this::provjeriPreuzimanja, 1, TimeUnit.SECONDS); }

    void provjeriPreuzimanja() {
        prati = false;
        for (String f : kljucevi(o("dl"))) try {
            JSONObject d = o("dl").getJSONObject(f); File t = new File(dir, f + ".dio"); int s = DownloadManager.STATUS_FAILED;
            try (Cursor c = dm.query(new DownloadManager.Query().setFilterById(d.getLong("id")))) {
                if (c != null && c.moveToFirst()) {
                    s = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                    d.put("ima", c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR)));
                    d.put("od", c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))); d.put("ceka", s != DownloadManager.STATUS_RUNNING);
                }
            }
            if (s == DownloadManager.STATUS_SUCCESSFUL) { o("dl").remove(f); gotovo(f, t, d); snimi(); }
            else if (s == DownloadManager.STATUS_FAILED) { o("dl").remove(f); t.delete(); snimi(); g.js("poruka", "Preuzimanje je prekinuto. Pokušajte ponovo."); }
        } catch (JSONException e) { o("dl").remove(f); }
        stanje(); if (o("dl").length() > 0) { prati = true; posao.schedule(this::provjeriPreuzimanja, 2, TimeUnit.SECONDS); }
    }

    void gotovo(String f, File t, JSONObject d) throws JSONException {
        String id = d.getString("paket");
        if (f.endsWith(".rd5")) {
            File c = new File(rute, f); c.delete(); if (t.renameTo(c)) o("rd").put(f.replace(".rd5", ""), d.getLong("datum"));
            return;
        }
        BoundingBox b;
        try { MapFile m = new MapFile(t); b = m.boundingBox(); m.close(); } catch (Exception e) { t.delete(); g.js("poruka", "Preuzeta karta je oštećena. Pokušajte ponovo."); return; }
        synchronized (this) { File c = fajl(id); if (karta != null) karta.close(); karta = null; c.delete(); t.renameTo(c); }
        JSONArray rd = new JSONArray();
        for (int x = (int) Math.floor(b.minLongitude / 5) * 5; x < b.maxLongitude; x += 5) for (int y = (int) Math.floor(b.minLatitude / 5) * 5; y < b.maxLatitude; y += 5) {
            String q = kvadrat(x, y); rd.put(q); long ima = o("rd").optLong(q, 0);
            if (ima > 0 && new File(rute, q + ".rd5").exists() && System.currentTimeMillis() - ima < MJESEC) continue;
            long[] z = zaglavlje(RUTE + q + ".rd5"); if (z == null || z[0] <= 0 || z[0] <= ima) continue;
            stavi(RUTE + q + ".rd5", q + ".rd5", id, z[0], "Putevi " + q);
        }
        o("paketi").put(id, new JSONObject().put("datum", d.getLong("datum")).put("rd", rd)); snimi(); otvori(); popisi(id); g.js("kartaStigla", id);
    }

    void obrisi(String id) { posao.execute(() -> {
        for (String f : kljucevi(o("dl"))) { JSONObject d = o("dl").optJSONObject(f); if (d != null && id.equals(d.optString("paket"))) { dm.remove(d.optLong("id")); o("dl").remove(f); new File(dir, f + ".dio").delete(); } }
        JSONObject p = (JSONObject) o("paketi").remove(id); fajl(id).delete(); new File(dir, ime(id) + ".mjesta").delete();
        Set<String> treba = new HashSet<>();
        for (String k : kljucevi(o("paketi"))) { JSONArray r = o("paketi").optJSONObject(k).optJSONArray("rd"); for (int n = 0; r != null && n < r.length(); n++) treba.add(r.optString(n)); }
        JSONArray r = p == null ? null : p.optJSONArray("rd");
        for (int n = 0; r != null && n < r.length(); n++) if (!treba.contains(r.optString(n))) { o("rd").remove(r.optString(n)); new File(rute, r.optString(n) + ".rd5").delete(); }
        snimi(); otvori();
    }); }

    /** Ima li novijih karata. Pri otvaranju (rucno=false) javlja tek kad je nova karta mjesec dana mlađa. */
    void provjeriNove(boolean rucno) { posao.execute(() -> {
        if (o("paketi").length() == 0) { if (rucno) g.js("azuriranje", "[]", 0, true); return; }
        if (!rucno && System.currentTimeMillis() - pref.getLong("provjera", 0) < 20 * 3600000L) return;
        JSONArray a = new JSONArray(); long bajt = 0, prag = rucno ? 0 : MJESEC; boolean mreza = false;
        for (String id : kljucevi(o("paketi"))) { long[] z = zaglavlje(KARTE + id + ".map"); if (z == null) continue; mreza = true; if (z[0] > o("paketi").optJSONObject(id).optLong("datum") + prag) { a.put(id); bajt += z[1]; } }
        for (String q : kljucevi(o("rd"))) { long[] z = zaglavlje(RUTE + q + ".rd5"); if (z == null) continue; mreza = true; if (z[0] > o("rd").optLong(q) + prag) { a.put("rd:" + q); bajt += z[1]; } }
        if (!mreza) { if (rucno) g.js("poruka", "Nema interneta"); return; }
        pref.edit().putLong("provjera", System.currentTimeMillis()).apply(); g.js("azuriranje", a.toString(), (int) (bajt / 1048576), rucno);
    }); }

    void azuriraj(String lista) {
        try {
            JSONArray a = new JSONArray(lista);
            for (int i = 0; i < a.length(); i++) {
                String s = a.getString(i); if (!s.startsWith("rd:")) { skini(s); continue; }
                String q = s.substring(3);
                posao.execute(() -> { long[] z = zaglavlje(RUTE + q + ".rd5"); if (z != null && z[0] > 0) { stavi(RUTE + q + ".rd5", q + ".rd5", "", z[0], "Putevi " + q); pokreniPracenje(); } });
            }
        } catch (JSONException e) { /* prazna lista */ }
    }

    void stanje() {
        try {
            JSONObject r = new JSONObject().put("paketi", new JSONObject(o("paketi").toString())).put("dl", new JSONObject(o("dl").toString()))
                    .put("karta", kartaOk).put("wifi", wifi()).put("slobodnoMB", slobodno() / 1048576);
            File[] f = rute.listFiles((d, n) -> n.endsWith(".rd5")); r.put("rute", f != null && f.length > 0);
            long v = 0; for (File d : new File[]{dir, rute}) { File[] x = d.listFiles(); if (x != null) for (File y : x) v += y.length(); }
            g.js("offlineStanje", r.put("zauzetoMB", v / 1048576).toString());
        } catch (JSONException e) { /* nema null ključeva */ }
    }
    void kraj() { posao.shutdownNow(); racun.shutdownNow(); }
}
