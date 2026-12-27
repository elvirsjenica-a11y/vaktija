package ba.dubnice.elvirtv;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** Snima kanal u fajl (.ts) dok se ne zaustavi ili dok ne istekne zakazano vrijeme. */
public class RecordService extends Service {

    private static final String CH_ID = "snimanje";
    private static final int NOTIF_ID = 77;

    static class Rec {
        String url, name, ua, referer;
        long started, stopAt;
        File file;
        volatile boolean running = true, paused = false, resumed = false;
        volatile long pausedAt, pausedTotal;
        volatile HttpURLConnection conn;
        final Set<String> done = new HashSet<>();
        Thread thread;

        long seconds() {
            long end = paused ? pausedAt : System.currentTimeMillis();
            return Math.max(0, end - started - pausedTotal) / 1000;
        }
        /** Prekida čekanje na mreži, da pauza i kraj djeluju odmah. */
        void cutNet() {
            HttpURLConnection c = conn;
            if (c != null) new Thread(() -> { try { c.disconnect(); } catch (Exception ignored) { } }).start();
        }
    }

    private static final Map<String, Rec> active = new ConcurrentHashMap<>();
    private PowerManager.WakeLock wake;
    private WifiManager.WifiLock wifi;
    private final Handler main = new Handler(Looper.getMainLooper());

    // ---------------- javne pomoćne metode ----------------

    public static boolean isRecording(String url) { return url != null && active.containsKey(url); }
    public static int activeCount() { return active.size(); }
    public static boolean isPaused(String url) { Rec r = url == null ? null : active.get(url); return r != null && r.paused; }

    /** Šta se trenutno snima, redom kako je počelo. */
    static List<Rec> current() {
        List<Rec> l = new ArrayList<>(active.values());
        java.util.Collections.sort(l, (a, b) -> Long.compare(a.started, b.started));
        return l;
    }

    private static volatile RecordService self;

    public static void pause(String url, boolean on) {
        Rec r = active.get(url);
        if (r == null || r.paused == on) return;
        if (on) { r.pausedAt = System.currentTimeMillis(); r.paused = true; r.cutNet(); }
        else { r.pausedTotal += System.currentTimeMillis() - r.pausedAt; r.resumed = true; r.paused = false; }
        RecordService s = self;
        if (s != null) s.refreshNotification();
    }

    public static String elapsed(String url) {
        Rec r = active.get(url);
        if (r == null) return "";
        long s = r.seconds();
        return String.format(Locale.ROOT, "%02d:%02d:%02d", s / 3600, (s / 60) % 60, s % 60);
    }

    public static File folder(Context c) {
        File f = new File(c.getExternalFilesDir(null), "Snimci");
        if (!f.exists()) f.mkdirs();
        return f;
    }

    /** durationMin = 0 znači snimaj dok se ručno ne zaustavi. */
    public static void start(Context c, Channel ch, int durationMin) {
        Intent i = new Intent(c, RecordService.class);
        i.setAction("start");
        i.putExtra("url", ch.url);
        i.putExtra("name", ch.name);
        i.putExtra("ua", ch.userAgent != null ? ch.userAgent : new Store(c).userAgent());
        i.putExtra("ref", ch.referer);
        if (durationMin > 0) i.putExtra("stopAt", System.currentTimeMillis() + durationMin * 60000L);
        launch(c, i);
    }

    public static void stop(Context c, String url) {
        Rec r = active.get(url);
        if (r != null) { r.running = false; r.cutNet(); }
    }

    static void launch(Context c, Intent i) {
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
    }

    // ---------------- servis ----------------

    @Override
    public void onCreate() {
        super.onCreate();
        self = this;
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CH_ID, "Snimanje kanala", NotificationManager.IMPORTANCE_LOW));
        }
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "elvirtv:snimanje");
        wake.setReferenceCounted(false);
        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
        if (wm != null) {
            wifi = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "elvirtv:snimanje");
            wifi.setReferenceCounted(false);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        goForeground();
        if (intent == null) { maybeStop(); return START_NOT_STICKY; }
        String action = intent.getAction();
        if ("stopAll".equals(action)) {
            for (Rec r : active.values()) { r.running = false; r.cutNet(); }
            maybeStop();
            return START_NOT_STICKY;
        }
        if ("pauseAll".equals(action) || "resumeAll".equals(action)) {
            for (String u : new ArrayList<>(active.keySet())) pause(u, "pauseAll".equals(action));
            maybeStop();
            return START_NOT_STICKY;
        }
        if ("start".equals(action)) {
            String url = intent.getStringExtra("url");
            if (url == null || active.containsKey(url)) return START_NOT_STICKY;
            Rec r = new Rec();
            r.url = url;
            r.name = intent.getStringExtra("name");
            r.ua = intent.getStringExtra("ua");
            r.referer = intent.getStringExtra("ref");
            r.stopAt = intent.getLongExtra("stopAt", 0);
            r.started = System.currentTimeMillis();
            String stamp = new SimpleDateFormat("yyyy-MM-dd_HH-mm", Locale.ROOT).format(new Date());
            String safe = (r.name == null ? "kanal" : r.name).replaceAll("[^A-Za-z0-9čćžšđČĆŽŠĐ _-]", "").trim().replace(' ', '_');
            if (safe.isEmpty()) safe = "kanal";
            r.file = new File(folder(this), safe + "_" + stamp + ".ts");
            active.put(url, r);
            r.thread = new Thread(() -> record(r), "snimanje");
            r.thread.start();
            wake.acquire();
            if (wifi != null) wifi.acquire();
            goForeground();
        }
        return START_NOT_STICKY;
    }

    private void goForeground() {
        Notification n = buildNotification();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(NOTIF_ID, n);
        }
    }

    private Notification buildNotification() {
        List<String> names = new ArrayList<>();
        boolean allPaused = !active.isEmpty();
        for (Rec r : active.values()) { names.add(r.name + (r.paused ? " (pauza)" : "")); allPaused &= r.paused; }
        String text = names.isEmpty() ? "Pripremam snimanje…" : String.join(", ", names);
        Intent open = new Intent(this, RecordingsActivity.class);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE);
        Intent stop = new Intent(this, RecordService.class).setAction("stopAll");
        PendingIntent ps = PendingIntent.getService(this, 1, stop, PendingIntent.FLAG_IMMUTABLE);
        PendingIntent pp = PendingIntent.getService(this, 2, new Intent(this, RecordService.class).setAction(allPaused ? "resumeAll" : "pauseAll"),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH_ID) : new Notification.Builder(this);
        b.setSmallIcon(android.R.drawable.presence_video_online)
                .setContentTitle(allPaused ? "Snimanje je na pauzi" : "● Snima se: " + names.size() + " kanal(a)")
                .setContentText(text)
                .setContentIntent(pi)
                .setOngoing(true)
                .addAction(new Notification.Action.Builder(null, allPaused ? "Nastavi" : "Pauza", pp).build())
                .addAction(new Notification.Action.Builder(null, "Prekini snimanje", ps).build());
        return b.build();
    }

    private void refreshNotification() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (!active.isEmpty()) nm.notify(NOTIF_ID, buildNotification());
    }

    private void maybeStop() {
        if (!active.isEmpty()) { refreshNotification(); return; }
        if (wake.isHeld()) wake.release();
        if (wifi != null && wifi.isHeld()) wifi.release();
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); else stopForeground(true);
        stopSelf();
    }

    private void toast(String s) {
        main.post(() -> Toast.makeText(getApplicationContext(), s, Toast.LENGTH_LONG).show());
    }

    private boolean keepGoing(Rec r) {
        if (!r.running) return false;
        if (r.stopAt > 0 && System.currentTimeMillis() >= r.stopAt) return false;
        return true;
    }

    private boolean live(Rec r) { return keepGoing(r) && !r.paused; }

    @Override public void onDestroy() { if (self == this) self = null; super.onDestroy(); }

    // ---------------- samo snimanje ----------------

    private void record(Rec r) {
        String error = null;
        try (TsJoin out = new TsJoin(new java.io.BufferedOutputStream(new FileOutputStream(r.file, true), 262144))) {
            int fails = 0;
            while (keepGoing(r)) {
                if (r.paused) { out.flush(); sleep(250); continue; }
                try {
                    HttpURLConnection c = Http.open(r.url, r.ua, r.referer);
                    r.conn = c;
                    out.cut();
                    String type = c.getContentType() == null ? "" : c.getContentType().toLowerCase(Locale.ROOT);
                    InputStream in = new java.io.BufferedInputStream(c.getInputStream(), 65536);
                    in.mark(16);
                    byte[] head = new byte[7];
                    int got = in.read(head);
                    in.reset();
                    boolean hls = type.contains("mpegurl") || r.url.toLowerCase(Locale.ROOT).contains(".m3u8")
                            || (got == 7 && new String(head, "ISO-8859-1").equals("#EXTM3U"));
                    if (hls) {
                        String text = new String(Http.readAll(in), "UTF-8");
                        in.close();
                        c.disconnect();
                        String final_url = c.getURL().toString();
                        recordHls(r, out, final_url, text);
                    } else {
                        byte[] buf = new byte[65536];
                        int n;
                        while (live(r) && (n = in.read(buf)) > 0) {
                            out.write(buf, 0, n);
                            fails = 0;
                        }
                        in.close();
                        c.disconnect();
                    }
                } catch (ProtectedException pe) {
                    error = "Kanal je zaštićen i ne može se snimati.";
                    break;
                } catch (IOException e) {
                    if (!live(r)) continue; // pauza ili kraj, nije greška
                    fails++;
                    if (fails > 30) { error = "Veza sa kanalom je izgubljena."; break; }
                    sleep(2000);
                }
            }
        } catch (Exception e) {
            error = "Greška pri snimanju: " + e.getMessage();
        }
        active.remove(r.url);
        if (r.file.length() < 10000) {
            r.file.delete();
            if (error == null) error = "Ništa nije snimljeno.";
        }
        toast(error != null ? r.name + ": " + error : "Snimanje završeno: " + r.name);
        main.post(this::maybeStop);
    }

    static class ProtectedException extends IOException {
        ProtectedException() { super("zaštićeno"); }
    }

    private void recordHls(Rec r, OutputStream out, String url, String text) throws IOException {
        // glavna lista -> izaberi najbolji kvalitet
        if (text.contains("#EXT-X-STREAM-INF")) {
            String best = null;
            long bw = -1;
            String[] ls = text.split("\n");
            for (int i = 0; i < ls.length; i++) {
                String l = ls[i].trim();
                if (l.startsWith("#EXT-X-STREAM-INF")) {
                    long b = 0;
                    java.util.regex.Matcher m = java.util.regex.Pattern.compile("BANDWIDTH=(\\d+)").matcher(l);
                    if (m.find()) b = Long.parseLong(m.group(1));
                    for (int j = i + 1; j < ls.length; j++) {
                        String u = ls[j].trim();
                        if (u.isEmpty() || u.startsWith("#")) continue;
                        if (b > bw) { bw = b; best = Http.resolve(url, u); }
                        break;
                    }
                }
            }
            if (best == null) throw new IOException("Nema varijante");
            url = best;
            text = Http.text(url, r.ua, r.referer);
        }
        Set<String> done = r.done;
        boolean first = true;
        int fails = 0;
        while (live(r)) {
            long target = 6;
            long seq = 0;
            byte[] key = null;
            String keyUri = null;
            byte[] iv = null;
            boolean end = text.contains("#EXT-X-ENDLIST");
            List<String[]> segs = new ArrayList<>(); // {url, keyUri, ivHex, seq}
            String curKeyUri = null, curIv = null;
            String[] ls = text.replace("\r", "").split("\n");
            for (String raw : ls) {
                String l = raw.trim();
                if (l.startsWith("#EXT-X-TARGETDURATION:")) {
                    try { target = Long.parseLong(l.substring(22).trim()); } catch (Exception ignored) { }
                } else if (l.startsWith("#EXT-X-MEDIA-SEQUENCE:")) {
                    try { seq = Long.parseLong(l.substring(22).trim()); } catch (Exception ignored) { }
                } else if (l.startsWith("#EXT-X-KEY:")) {
                    String method = attr(l, "METHOD");
                    if (method == null || method.equals("NONE")) { curKeyUri = null; curIv = null; }
                    else if (method.equals("AES-128")) { curKeyUri = Http.resolve(url, attr(l, "URI")); curIv = attr(l, "IV"); }
                    else throw new ProtectedException();
                } else if (l.startsWith("#EXT-X-MAP")) {
                    // fMP4 inicijalni dio
                    String mu = attr(l, "URI");
                    if (mu != null) {
                        String full = Http.resolve(url, mu);
                        if (!done.contains("map:" + full)) { out.write(Http.bytes(full, r.ua, r.referer)); done.add("map:" + full); }
                    }
                } else if (!l.isEmpty() && !l.startsWith("#")) {
                    segs.add(new String[]{Http.resolve(url, l), curKeyUri, curIv, String.valueOf(seq + segs.size())});
                }
            }
            int startAt = 0;
            // poslije pauze samo najnoviji dio, bez onoga što je emitovano tokom pauze
            if (first && !end && r.resumed) startAt = Math.max(0, segs.size() - 1);
            else if (first && !end && done.isEmpty()) startAt = Math.max(0, segs.size() - 3);
            if (first && startAt > 0) for (int i = 0; i < startAt; i++) done.add(segs.get(i)[0]);
            r.resumed = false;
            first = false;
            for (int i = startAt; i < segs.size() && live(r); i++) {
                String[] s = segs.get(i);
                if (done.contains(s[0])) continue;
                byte[] data = Http.bytes(s[0], r.ua, r.referer);
                if (s[1] != null) {
                    if (!s[1].equals(keyUri)) { key = Http.bytes(s[1], r.ua, r.referer); keyUri = s[1]; }
                    data = decrypt(data, key, s[2], Long.parseLong(s[3]));
                }
                out.write(data);
                done.add(s[0]);
                fails = 0;
            }
            out.flush();
            if (done.size() > 3000) done.clear();
            if (end) { r.running = false; break; }
            sleep(Math.max(1000, target * 500));
            try {
                text = Http.text(url, r.ua, r.referer);
            } catch (IOException e) {
                fails++;
                if (fails > 20) throw e;
                sleep(2000);
            }
        }
    }

    private static byte[] decrypt(byte[] data, byte[] key, String ivHex, long seq) throws IOException {
        try {
            byte[] iv = new byte[16];
            if (ivHex != null) {
                String h = ivHex.startsWith("0x") || ivHex.startsWith("0X") ? ivHex.substring(2) : ivHex;
                while (h.length() < 32) h = "0" + h;
                for (int i = 0; i < 16; i++) iv[i] = (byte) Integer.parseInt(h.substring(i * 2, i * 2 + 2), 16);
            } else {
                for (int i = 15; i >= 8; i--) { iv[i] = (byte) (seq & 0xff); seq >>= 8; }
            }
            Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
            c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new IvParameterSpec(iv));
            return c.doFinal(data);
        } catch (Exception e) {
            throw new IOException("Dešifrovanje nije uspjelo");
        }
    }

    private static String attr(String line, String name) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile(name + "=(\"([^\"]*)\"|([^,]*))").matcher(line);
        if (!m.find()) return null;
        return m.group(2) != null ? m.group(2) : m.group(3);
    }

    private static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException ignored) { }
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}
