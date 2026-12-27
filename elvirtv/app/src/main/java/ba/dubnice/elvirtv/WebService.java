package ba.dubnice.elvirtv;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URL;
import java.net.URLEncoder;
import java.util.Collections;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Mali server u telefonu: televizor na istoj Wi‑Fi mreži otvara stranicu sa kanalima,
 * a slika prolazi kroz telefon. Tako rade i liste sa http:// adresa. Ulaz je zaštićen kodom.
 */
public class WebService extends Service {
    private static final int NOTIF = 78;
    public static volatile int port = 0;
    private static volatile int wrong = 0;
    private static volatile long blockedUntil = 0;

    private ServerSocket server;
    private ExecutorService pool;
    private PowerManager.WakeLock wake;
    private WifiManager.WifiLock wifi;

    public static boolean on() { return port > 0; }

    public static String code(Context c) {
        Store s = new Store(c);
        String k = s.get("tvCode", "");
        if (k.isEmpty()) {
            k = String.valueOf(1000 + new java.security.SecureRandom().nextInt(9000));
            s.put("tvCode", k);
        }
        return k;
    }

    /** Adresa telefona u kućnoj mreži, ili null. */
    public static String ip() {
        String other = null;
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback()) continue;
                String name = n.getName();
                if (name.startsWith("rmnet") || name.startsWith("ccmni") || name.startsWith("tun") || name.startsWith("pdp")) continue;
                for (InetAddress a : Collections.list(n.getInetAddresses())) {
                    if (!(a instanceof Inet4Address) || !a.isSiteLocalAddress()) continue;
                    if (name.startsWith("wlan") || name.startsWith("ap") || name.startsWith("swlan") || name.startsWith("eth")) return a.getHostAddress();
                    other = a.getHostAddress();
                }
            }
        } catch (Exception ignored) { }
        return other;
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent i, int f, int id) {
        foreground();
        if (i != null && "stop".equals(i.getAction())) { stopSelf(); return START_NOT_STICKY; }
        if (server != null) return START_NOT_STICKY;
        try {
            ServerSocket s = null;
            for (int p = 8090; p < 8100 && s == null; p++) {
                ServerSocket t = new ServerSocket();
                try { t.setReuseAddress(true); t.bind(new InetSocketAddress(p)); s = t; } catch (IOException e) { t.close(); }
            }
            if (s == null) { stopSelf(); return START_NOT_STICKY; }
            server = s;
        } catch (IOException e) { stopSelf(); return START_NOT_STICKY; }
        pool = Executors.newFixedThreadPool(24);
        wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "elvirtv:tv");
        wake.acquire();
        wifi = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "elvirtv:tv");
        wifi.acquire();
        port = server.getLocalPort();
        if (Repo.all.isEmpty()) Repo.loadCacheAsync(this, () -> Epg.load(this, false, () -> { }));
        final ServerSocket ss = server;
        new Thread(() -> {
            while (!ss.isClosed()) {
                try {
                    Socket k = ss.accept();
                    pool.execute(() -> { try { serve(k); } catch (Exception ignored) { } finally { try { k.close(); } catch (IOException ignored) { } } });
                } catch (Exception e) { if (ss.isClosed()) break; }
            }
        }, "tv-server").start();
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        port = 0;
        try { if (server != null) server.close(); } catch (IOException ignored) { }
        if (pool != null) pool.shutdownNow();
        if (wake != null && wake.isHeld()) wake.release();
        if (wifi != null && wifi.isHeld()) wifi.release();
        super.onDestroy();
    }

    private void foreground() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel("tv", "Gledanje na televizoru", NotificationManager.IMPORTANCE_LOW));
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "tv") : new Notification.Builder(this);
        PendingIntent open = PendingIntent.getActivity(this, 5, new Intent(this, TvActivity.class), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent stop = PendingIntent.getService(this, 6, new Intent(this, WebService.class).setAction("stop"), PendingIntent.FLAG_IMMUTABLE);
        Notification n = b.setSmallIcon(android.R.drawable.presence_video_online).setContentTitle("Gledanje na televizoru je uključeno")
                .setContentText("Telefon šalje kanale na TV").setContentIntent(open).setOngoing(true)
                .addAction(new Notification.Action.Builder(null, "Isključi", stop).build()).build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIF, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        else startForeground(NOTIF, n);
    }

    // ---------------- zahtjevi ----------------

    private void serve(Socket k) throws Exception {
        k.setSoTimeout(15000);
        k.setTcpNoDelay(true);
        InputStream in = new BufferedInputStream(k.getInputStream());
        OutputStream out = new BufferedOutputStream(k.getOutputStream(), 65536);
        String first = line(in);
        if (first == null) return;
        String range = null, l;
        while ((l = line(in)) != null && !l.isEmpty())
            if (l.toLowerCase(Locale.ROOT).startsWith("range:")) range = l.substring(6).trim();
        String[] p = first.split(" ");
        if (p.length < 2 || !(p[0].equals("GET") || p[0].equals("HEAD"))) { send(out, 405, "text/plain", "Ne".getBytes()); return; }
        boolean head = p[0].equals("HEAD");
        Uri u = Uri.parse("http://x" + p[1]);
        String path = u.getPath() == null ? "/" : u.getPath();

        if (path.equals("/") || path.equals("/index.html")) {
            String h = new String(Http.readAll(getAssets().open("tv/index.html")), "UTF-8").replace("/*TELEFON*/", "window.TELEFON=true;");
            send(out, 200, "text/html; charset=utf-8", h.getBytes("UTF-8"));
            return;
        }
        if (System.currentTimeMillis() < blockedUntil) { send(out, 429, "text/plain; charset=utf-8", "cekaj".getBytes()); return; }
        String given = u.getQueryParameter("k");
        if (!code(this).equals(given)) {
            if (given != null && !given.isEmpty() && ++wrong >= 8) { wrong = 0; blockedUntil = System.currentTimeMillis() + 120000; }
            send(out, 403, "text/plain", "kod".getBytes());
            return;
        }
        wrong = 0;
        switch (path) {
            case "/lista": lista(out); break;
            case "/sada": send(out, 200, "application/json; charset=utf-8", sada().getBytes("UTF-8")); break;
            case "/p": proxy(k, out, u.getQueryParameter("u"), range, head, given); break;
            default: send(out, 404, "text/plain", "nema".getBytes());
        }
    }

    private static String line(InputStream in) throws IOException {
        StringBuilder s = new StringBuilder();
        int c;
        while ((c = in.read()) >= 0) {
            if (c == '\n') return s.toString();
            if (c != '\r') s.append((char) c);
            if (s.length() > 16000) throw new IOException("predugo");
        }
        return s.length() == 0 ? null : s.toString();
    }

    private static void head(OutputStream o, int code, String type, String more) throws IOException {
        o.write(("HTTP/1.1 " + code + (code < 300 ? " OK" : " Greska") + "\r\nContent-Type: " + type
                + "\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n" + more + "\r\n").getBytes("UTF-8"));
    }

    private static void send(OutputStream o, int code, String type, byte[] b) throws IOException {
        head(o, code, type, "Content-Length: " + b.length + "\r\n");
        o.write(b);
        o.flush();
    }

    private void lista(OutputStream o) throws IOException {
        File f = Repo.cacheFile(this);
        if (!f.exists()) { send(o, 200, "text/plain; charset=utf-8", "#EXTM3U\n".getBytes()); return; }
        head(o, 200, "text/plain; charset=utf-8", "Content-Length: " + f.length() + "\r\n");
        try (InputStream in = new FileInputStream(f)) { copy(in, o, null); }
        o.flush();
    }

    /** Šta je sada na programu: {adresa: [početak, kraj, naslov, slijediOd, slijedi]} */
    private String sada() throws Exception {
        JSONObject r = new JSONObject();
        for (Channel c : Repo.all) {
            Epg.Prog p = Epg.now(c);
            if (p == null) continue;
            JSONArray a = new JSONArray().put(p.start).put(p.end).put(p.title);
            Epg.Prog n = Epg.after(c, p);
            if (n != null) a.put(n.start).put(n.title);
            r.put(c.url, a);
        }
        return r.toString();
    }

    private static void copy(InputStream in, OutputStream o, Socket k) throws IOException {
        byte[] b = new byte[32768];
        int n;
        while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (k != null) o.flush(); }
    }

    private static String wrap(String base, String rel, String key) throws IOException {
        return "/p?k=" + key + "&u=" + URLEncoder.encode(Http.resolve(base, rel), "UTF-8");
    }

    private void proxy(Socket k, OutputStream o, String url, String range, boolean headOnly, String key) throws Exception {
        if (url == null || !url.matches("(?i)https?://.+")) { send(o, 400, "text/plain", "adresa".getBytes()); return; }
        Channel ch = Repo.byUrl(url);
        String ua = ch != null && ch.userAgent != null ? ch.userAgent : new Store(this).userAgent();
        HttpURLConnection c = null;
        try {
            String cur = url;
            int code = 0;
            for (int i = 0; i < 8; i++) {
                c = (HttpURLConnection) new URL(cur).openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(12000);
                c.setReadTimeout(25000);
                c.setRequestProperty("User-Agent", ua);
                c.setRequestProperty("Accept-Encoding", "identity");
                if (ch != null && ch.referer != null) c.setRequestProperty("Referer", ch.referer);
                if (range != null) c.setRequestProperty("Range", range);
                code = c.getResponseCode();
                String loc = c.getHeaderField("Location");
                if (code >= 300 && code < 400 && loc != null) { c.disconnect(); cur = Http.resolve(cur, loc); continue; }
                break;
            }
            if (code >= 300) { send(o, 502, "text/plain", ("server " + code).getBytes()); return; }
            String type = c.getContentType() == null ? "application/octet-stream" : c.getContentType();
            BufferedInputStream in = new BufferedInputStream(c.getInputStream(), 65536);
            in.mark(16);
            byte[] h = new byte[7];
            int got = 0, n;
            while (got < 7 && (n = in.read(h, got, 7 - got)) > 0) got += n;
            in.reset();
            boolean list = got == 7 && new String(h, "ISO-8859-1").equals("#EXTM3U");
            String low = cur.toLowerCase(Locale.ROOT);
            if (list && (type.toLowerCase(Locale.ROOT).contains("mpegurl") || low.contains(".m3u8"))) {
                String text = new String(Http.readAll(in), "UTF-8");
                // samo prave HLS liste imaju ove oznake; obična lista kanala ostaje netaknuta
                if (text.contains("#EXT-X-")) {
                    StringBuilder s = new StringBuilder();
                    java.util.regex.Pattern uri = java.util.regex.Pattern.compile("URI=\"([^\"]+)\"");
                    for (String l : text.replace("\r", "").split("\n")) {
                        if (l.startsWith("#")) {
                            java.util.regex.Matcher m = uri.matcher(l);
                            if (m.find()) l = l.substring(0, m.start(1)) + wrap(cur, m.group(1), key) + l.substring(m.end(1));
                        } else if (!l.trim().isEmpty()) l = wrap(cur, l.trim(), key);
                        s.append(l).append('\n');
                    }
                    text = s.toString();
                    type = "application/vnd.apple.mpegurl";
                }
                send(o, 200, type, text.getBytes("UTF-8"));
                return;
            }
            StringBuilder more = new StringBuilder();
            for (String x : new String[]{"Content-Length", "Content-Range", "Accept-Ranges"}) {
                String v = c.getHeaderField(x);
                if (v != null) more.append(x).append(": ").append(v).append("\r\n");
            }
            head(o, code, type, more.toString());
            o.flush();
            k.setSoTimeout(0);
            if (!headOnly) copy(in, o, k);
            o.flush();
        } catch (IOException e) {
            try { send(o, 502, "text/plain", "veza".getBytes()); } catch (IOException ignored) { }
        } finally { if (c != null) c.disconnect(); }
    }
}
