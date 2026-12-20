package ba.dubnice.kvizislama;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean arabic = false;

    private static final int REQ_MUSIC = 7;
    private static final int REQ_BT = 11;
    private static final UUID BT_UUID = UUID.fromString("7a1c3e52-9b4d-4f1a-8e2b-6c5d4e3f2a19");
    private BluetoothServerSocket btServer;
    private BluetoothSocket btSock;
    private OutputStream btOut;
    private final ExecutorService btWriter = Executors.newSingleThreadExecutor();

    private static final String FATIHA_AR =
        "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ. الرَّحْمَٰنِ الرَّحِيمِ. "
        + "مَالِكِ يَوْمِ الدِّينِ. إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ. اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ. "
        + "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ. آمين";
    private static final String FATIHA_LAT =
        "Bismillahir-Rahmanir-Rahim. Elhamdu lillahi Rabbil-alemin. Er-Rahmanir-Rahim. Maliki jevmid-din. "
        + "Ijjake nabudu ve ijjake nesteiin. Ihdinas-siratal-mustekim. Siratallezine enamte alejhim, "
        + "gajril-magdubi alejhim ve led-dallin. Amin.";

    /* ---------- glas ---------- */
    public class Voice {
        @JavascriptInterface
        public void speak() {
            if (!ttsReady || tts == null) return;
            tts.setSpeechRate(0.9f);
            tts.speak(arabic ? "الحمد لله" : "Elhamdulillah", TextToSpeech.QUEUE_FLUSH, null, "hamd");
        }

        @JavascriptInterface
        public void speakFatiha() {
            if (!ttsReady || tts == null) { fatihaDone(); return; }
            tts.setSpeechRate(0.8f);
            tts.speak(arabic ? FATIHA_AR : FATIHA_LAT, TextToSpeech.QUEUE_FLUSH, null, "fatiha");
        }

        @JavascriptInterface
        public void stop() {
            if (tts != null) tts.stop();
        }
    }

    private void fatihaDone() {
        js("window.fatihaDone&&window.fatihaDone()");
    }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    /* ---------- muzika u pozadini ---------- */
    private File musicFile() {
        return new File(getFilesDir(), "muzika.mp3");
    }

    public class Music {
        @JavascriptInterface
        public void pick() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("audio/*");
                try { startActivityForResult(i, REQ_MUSIC); } catch (Exception e) {
                    Intent g = new Intent(Intent.ACTION_GET_CONTENT);
                    g.setType("audio/*");
                    startActivityForResult(g, REQ_MUSIC);
                }
            });
        }

        @JavascriptInterface
        public String url() {
            File f = musicFile();
            return f.exists() && f.length() > 0 ? "file://" + f.getAbsolutePath() : "";
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != REQ_MUSIC || res != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        new Thread(() -> {
            String name = "muzika.mp3";
            try (Cursor c = getContentResolver().query(uri, null, null, null, null)) {
                if (c != null && c.moveToFirst()) {
                    int k = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (k >= 0) name = c.getString(k);
                }
            } catch (Exception ignored) { }
            try (InputStream in = getContentResolver().openInputStream(uri);
                 FileOutputStream out = new FileOutputStream(musicFile())) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                js("window.musicReady&&window.musicReady(" + JSONObject.quote(name) + ")");
            } catch (Exception e) {
                js("alert('Pjesma se ne može učitati.')");
            }
        }).start();
    }

    /* ---------- Bluetooth: dva telefona ---------- */
    private BluetoothAdapter adapter() {
        try {
            BluetoothManager m = (BluetoothManager) getSystemService(BLUETOOTH_SERVICE);
            return m == null ? null : m.getAdapter();
        } catch (Exception e) {
            return null;
        }
    }

    private boolean btPermitted() {
        if (Build.VERSION.SDK_INT < 31) return true;
        return checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED;
    }

    private void ev(String type, String data) {
        js("window.btEvent&&window.btEvent(" + JSONObject.quote(type) + "," + JSONObject.quote(data == null ? "" : data) + ")");
    }

    private synchronized void btCloseAll() {
        try { if (btServer != null) btServer.close(); } catch (Exception ignored) { }
        try { if (btSock != null) btSock.close(); } catch (Exception ignored) { }
        btServer = null;
        btSock = null;
        btOut = null;
    }

    private void btAttach(BluetoothSocket s) throws Exception {
        synchronized (this) {
            btSock = s;
            btOut = s.getOutputStream();
        }
        String name = "drugi telefon";
        try {
            String n = s.getRemoteDevice().getName();
            if (n != null) name = n;
        } catch (SecurityException ignored) { }
        ev("conn", name);
        BufferedReader r = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
        try {
            String line;
            while ((line = r.readLine()) != null) ev("msg", line);
        } catch (Exception ignored) { }
        boolean mine;
        synchronized (this) { mine = btSock == s; }
        if (mine) { btCloseAll(); ev("lost", ""); }
    }

    public class Blue {
        @JavascriptInterface
        public boolean available() { return adapter() != null; }

        @JavascriptInterface
        public boolean enabled() {
            BluetoothAdapter a = adapter();
            return a != null && a.isEnabled();
        }

        @JavascriptInterface
        public boolean permitted() { return btPermitted(); }

        @JavascriptInterface
        public void ask() {
            if (Build.VERSION.SDK_INT >= 31) {
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT}, REQ_BT));
            }
        }

        @JavascriptInterface
        public void enable() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE)); } catch (Exception e) {
                    try { startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS)); } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void settings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS)); } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public String paired() {
            JSONArray arr = new JSONArray();
            try {
                for (BluetoothDevice d : adapter().getBondedDevices()) {
                    JSONObject o = new JSONObject();
                    String n = d.getName();
                    o.put("n", n == null ? d.getAddress() : n);
                    o.put("a", d.getAddress());
                    arr.put(o);
                }
            } catch (Exception ignored) { }
            return arr.toString();
        }

        @JavascriptInterface
        public void host() {
            new Thread(() -> {
                try {
                    btCloseAll();
                    BluetoothServerSocket srv = adapter().listenUsingRfcommWithServiceRecord("KvizIslama", BT_UUID);
                    synchronized (MainActivity.this) { btServer = srv; }
                    ev("wait", "");
                    BluetoothSocket s = srv.accept();
                    try { srv.close(); } catch (Exception ignored) { }
                    synchronized (MainActivity.this) { btServer = null; }
                    btAttach(s);
                } catch (Exception e) {
                    ev("err", String.valueOf(e.getMessage()));
                }
            }).start();
        }

        @JavascriptInterface
        public void join(String address) {
            new Thread(() -> {
                try {
                    btCloseAll();
                    BluetoothAdapter a = adapter();
                    try { a.cancelDiscovery(); } catch (SecurityException ignored) { }
                    BluetoothDevice d = a.getRemoteDevice(address);
                    BluetoothSocket s = d.createRfcommSocketToServiceRecord(BT_UUID);
                    s.connect();
                    btAttach(s);
                } catch (Exception e) {
                    ev("err", String.valueOf(e.getMessage()));
                }
            }).start();
        }

        @JavascriptInterface
        public void send(String msg) {
            final byte[] b = (msg + "\n").getBytes(StandardCharsets.UTF_8);
            btWriter.execute(() -> {
                OutputStream o;
                synchronized (MainActivity.this) { o = btOut; }
                if (o == null) return;
                try {
                    o.write(b);
                    o.flush();
                } catch (Exception e) {
                    btCloseAll();
                    ev("lost", "");
                }
            });
        }

        @JavascriptInterface
        public void close() { btCloseAll(); }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        if (req == REQ_BT) ev("perm", res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED ? "1" : "0");
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS) return;
            if (tts.setLanguage(new Locale("ar")) >= TextToSpeech.LANG_AVAILABLE) {
                arabic = true;
            } else {
                Locale[] tries = {new Locale("bs"), new Locale("hr"), new Locale("sr")};
                for (Locale l : tries) {
                    if (tts.setLanguage(l) >= TextToSpeech.LANG_AVAILABLE) break;
                }
            }
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { if ("fatiha".equals(id)) fatihaDone(); }
                @Override public void onError(String id) { if ("fatiha".equals(id)) fatihaDone(); }
            });
            ttsReady = true;
        });
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setBackgroundColor(0xFF120A4A);
        web.addJavascriptInterface(new Voice(), "AndroidTTS");
        web.addJavascriptInterface(new Music(), "AndroidMusic");
        web.addJavascriptInterface(new Blue(), "AndroidBT");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.kvizBack?window.kvizBack():false", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        btCloseAll();
        btWriter.shutdownNow();
        super.onDestroy();
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.evaluateJavascript("window.kvizPause&&window.kvizPause()", null);
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.kvizResume&&window.kvizResume()", null);
    }
}
