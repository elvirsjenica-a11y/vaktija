package ba.dubnice.igosjenica;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.location.*;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.*;
import android.webkit.*;
import org.json.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Glavna extends Activity implements LocationListener {
    static final String DOM = "igosjenica.app";
    WebView w; Kes kes; LocationManager lm; TextToSpeech tts; AudioManager am; AudioFocusRequest fokus;
    boolean glasOk, spremna; long zadnjiGps; String cekaGeo;
    Offline off; final ExecutorService kesPosao = Executors.newSingleThreadExecutor();
    volatile byte[] uvoz; volatile ExecutorService preuzimanje; final Handler h = new Handler(Looper.getMainLooper());

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setStatusBarColor(0xFF062B70); getWindow().setNavigationBarColor(0xFF062B70);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        kes = new Kes(new File(getFilesDir(), "karta")); off = new Offline(this);
        lm = (LocationManager) getSystemService(LOCATION_SERVICE); am = (AudioManager) getSystemService(AUDIO_SERVICE);
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        w = new WebView(this); w.setBackgroundColor(0xFF062B70); setContentView(w);
        WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= 26) w.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        w.addJavascriptInterface(new Most(), "Most");
        w.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return odgovori(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return vani(r.getUrl()); }
            @Override @SuppressWarnings("deprecation") public boolean shouldOverrideUrlLoading(WebView v, String u) { return vani(Uri.parse(u)); }
            boolean vani(Uri u) {
                if (DOM.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* nema preglednika */ }
                return true;
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        w.setWebChromeClient(new WebChromeClient());
        tts = new TextToSpeech(this, st -> { if (st == TextToSpeech.SUCCESS) h.post(this::izaberiGlas); });
        geo(getIntent());
        w.loadUrl("https://" + DOM + "/index.html");
        if (dozvola()) return;
        List<String> p = new ArrayList<>(Arrays.asList(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION));
        if (Build.VERSION.SDK_INT >= 33) p.add(Manifest.permission.POST_NOTIFICATIONS);
        requestPermissions(p.toArray(new String[0]), 1);
    }

    WebResourceResponse odg(int kod, String tip, byte[] t) {
        Map<String, String> z = new HashMap<>(); z.put("Access-Control-Allow-Origin", "*"); z.put("Cache-Control", "no-store");
        boolean tekst = tip.startsWith("text") || tip.contains("json") || tip.contains("javascript");
        return new WebResourceResponse(tip, tekst ? "utf-8" : null, kod, kod == 200 ? "OK" : "Greska", z, new ByteArrayInputStream(t));
    }

    WebResourceResponse odgovori(Uri u) {
        if (!"https".equals(u.getScheme()) || !DOM.equals(u.getHost())) return null;
        String p = u.getPath() == null ? "/" : u.getPath();
        if ("/kes".equals(p)) {
            String url = u.getQueryParameter("u"); long ttl = 0;
            try { ttl = Long.parseLong(u.getQueryParameter("t")); } catch (Exception e) { /* bez čuvanja */ }
            if (url == null || !url.startsWith("https://")) return odg(400, "text/plain", new byte[0]);
            Kes.Odg o = kes.uzmi(url, ttl);
            return odg(o.kod < 200 || (o.kod >= 300 && o.kod < 400) ? 502 : o.kod, o.tip, o.tijelo);
        }
        if ("/uvoz".equals(p)) { byte[] t = uvoz; uvoz = null; return t == null ? odg(404, "text/plain", new byte[0]) : odg(200, "application/octet-stream", t); }
        if ("/kamere".equals(p)) {
            try { return odg(200, "application/json", Kes.sve(new FileInputStream(new File(getFilesDir(), "kamere.json")))); } catch (IOException e) { return odg(404, "text/plain", new byte[0]); }
        }
        if (p.startsWith("/mf/")) {
            String[] a = p.split("/"); byte[] t = null;
            try { t = off.plocica(Integer.parseInt(a[2]), Integer.parseInt(a[3]), Integer.parseInt(a[4])); } catch (RuntimeException e) { /* loša adresa */ }
            return t == null ? odg(404, "text/plain", new byte[0]) : odg(200, "image/png", t);
        }
        try {
            String ime = p.substring(1);
            String tip = ime.endsWith(".html") ? "text/html" : ime.endsWith(".js") ? "application/javascript" : ime.endsWith(".css") ? "text/css" : "application/octet-stream";
            return odg(200, tip, Kes.sve(getAssets().open(ime)));
        } catch (IOException e) { return odg(404, "text/plain", new byte[0]); }
    }

    void js(String f, Object... a) {
        StringBuilder s = new StringBuilder("window." + f + "&&" + f + "(");
        for (int i = 0; i < a.length; i++) {
            if (i > 0) s.append(',');
            s.append(a[i] instanceof String ? JSONObject.quote((String) a[i]) : String.valueOf(a[i]));
        }
        String k = s.append(")").toString();
        h.post(() -> { if (w != null) w.evaluateJavascript(k, null); });
    }

    // ---------- položaj ----------
    boolean dozvola() { return Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED; }

    @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) { if (dozvola()) gps(); else js("nemaDozvole"); }

    @android.annotation.SuppressLint("MissingPermission")
    void gps() {
        if (!dozvola()) return;
        lm.removeUpdates(this);
        for (String pr : new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER})
            try {
                if (!lm.getAllProviders().contains(pr)) continue;
                lm.requestLocationUpdates(pr, pr.equals(LocationManager.GPS_PROVIDER) ? 1000 : 3000, 0, this, Looper.getMainLooper());
                Location l = lm.getLastKnownLocation(pr);
                if (l != null && System.currentTimeMillis() - l.getTime() < 600000 && zadnjiGps == 0) salji(l, true);
            } catch (Exception e) { /* ovaj izvor ne postoji na telefonu */ }
        js("nasaoDozvolu");
    }

    @Override public void onLocationChanged(Location l) {
        boolean g = LocationManager.GPS_PROVIDER.equals(l.getProvider());
        if (g) zadnjiGps = SystemClock.elapsedRealtime();
        else if (zadnjiGps > 0 && SystemClock.elapsedRealtime() - zadnjiGps < 20000) return;
        salji(l, !g);
    }
    void salji(Location l, boolean gruba) {
        js("polozaj", l.getLatitude(), l.getLongitude(), l.hasSpeed() ? l.getSpeed() : -1, l.hasBearing() ? l.getBearing() : -1,
                l.hasAccuracy() ? l.getAccuracy() : 50, gruba);
    }
    @Override public void onProviderDisabled(String p) { if (p.equals(LocationManager.GPS_PROVIDER)) js("gpsUgasen", true); }
    @Override public void onProviderEnabled(String p) { if (p.equals(LocationManager.GPS_PROVIDER)) js("gpsUgasen", false); }
    @Override public void onStatusChanged(String p, int s, Bundle b) { }

    // ---------- glas ----------
    void izaberiGlas() {
        if (tts == null) return;
        postaviGlas(getPreferences(0).getString("glas", "bs"), getPreferences(0).getFloat("visina", 1f), getPreferences(0).getInt("redni", 0));
        AudioAttributes aa = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
        tts.setAudioAttributes(aa);
        if (Build.VERSION.SDK_INT >= 26) fokus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(aa).build();
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String i) { }
            @Override public void onDone(String i) { if (Build.VERSION.SDK_INT >= 26 && fokus != null) am.abandonAudioFocusRequest(fokus); }
            @Override public void onError(String i) { onDone(i); }
        });
        js("glasSpreman", glasOk);
    }

    /** Uzima glas traženog jezika; ako ga telefon nema, najbliži jezik. Vraća jezik kojim zaista govori. */
    String postaviGlas(String jezik, float visina, int redni) {
        List<String> red = new ArrayList<>(Arrays.asList("bs", "hr", "sr")); red.remove(jezik); red.add(0, jezik); glasOk = false; String nadjen = "";
        for (String j : red) {
            Locale l = Locale.forLanguageTag(j.equals("bs") ? "bs-BA" : j.equals("hr") ? "hr-HR" : "sr-RS");
            if (tts.setLanguage(l) < TextToSpeech.LANG_AVAILABLE) continue;
            glasOk = true; nadjen = j;
            try {
                List<Voice> v = new ArrayList<>();
                if (tts.getVoices() != null) for (Voice x : tts.getVoices())
                    if (x.getLocale().getLanguage().equals(l.getLanguage()) && !x.isNetworkConnectionRequired() && !x.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) v.add(x);
                Collections.sort(v, (a, b) -> a.getName().compareTo(b.getName()));
                if (v.size() > 1) tts.setVoice(v.get(redni % v.size()));
            } catch (Exception e) { /* ostaje osnovni glas tog jezika */ }
            break;
        }
        tts.setPitch(visina); tts.setSpeechRate(1f); return nadjen;
    }

    int jacina() { return Math.round(100f * am.getStreamVolume(AudioManager.STREAM_MUSIC) / am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)); }

    // ---------- veza sa stranicom ----------
    class Most {
        @JavascriptInterface public void spremno() { h.post(() -> {
            spremna = true; js("glasSpreman", glasOk);
            if (dozvola()) { zadnjiGps = 0; gps(); if (!lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) js("gpsUgasen", true); }
            if (cekaGeo != null) { js("otvoriGeo", cekaGeo); cekaGeo = null; }
            if (uvoz != null) js("uvezeno", "");
            off.posao.execute(off::stanje); off.provjeriNove(false);
        }); }
        @JavascriptInterface public void spisak(String put) { off.spisak(put); }
        @JavascriptInterface public void skini(String id) { off.skini(id); }
        @JavascriptInterface public void obrisi(String id) { off.obrisi(id); }
        @JavascriptInterface public void samoWifi(boolean da) { off.pref.edit().putBoolean("wifi", da).apply(); off.posao.execute(off::stanje); }
        @JavascriptInterface public void provjeriNove() { off.provjeriNove(true); }
        @JavascriptInterface public void azuriraj(String lista) { off.azuriraj(lista); }
        @JavascriptInterface public void rutaTelefon(String id, String tacke, int alt, boolean bezAutoputa, boolean bezPutarine) { off.ruta(id, tacke, alt, bezAutoputa, bezPutarine); }
        @JavascriptInterface public String trazi(String q, double lat, double lon) { return off.trazi(q, lat, lon); }
        @JavascriptInterface public String gradovi(double j, double z, double s, double i) { return off.gradovi(j, z, s, i); }
        @JavascriptInterface public void govori(String t, boolean dodaj) { h.post(() -> {
            if (!glasOk || tts == null) return;
            if (Build.VERSION.SDK_INT >= 26 && fokus != null) am.requestAudioFocus(fokus);
            tts.speak(t, dodaj ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH, null, "n");
        }); }
        @JavascriptInterface public void glas(String jezik, float visina, int redni, String proba) { h.post(() -> {
            if (tts == null) return;
            getPreferences(0).edit().putString("glas", jezik).putFloat("visina", visina).putInt("redni", redni).apply();
            String n = postaviGlas(jezik, visina, redni); js("glasSpreman", glasOk, n); if (glasOk && !proba.isEmpty()) govori(proba, false);
        }); }
        @JavascriptInterface public void instalirajGlas() { h.post(() -> { try { startActivity(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA)); } catch (Exception e) { js("poruka", "Otvorite postavke telefona, Pretvaranje teksta u govor"); } }); }
        @JavascriptInterface public int glasnoca(int smjer) {
            int m = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC), v = am.getStreamVolume(AudioManager.STREAM_MUSIC), k = Math.max(1, Math.round(m / 10f));
            if (smjer != 0) try { am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.max(0, Math.min(m, v + smjer * k)), 0); } catch (SecurityException e) { /* ne uznemiravaj */ }
            return jacina();
        }
        @JavascriptInterface public void rad(boolean da, String t) { h.post(() -> {
            Intent i = new Intent(Glavna.this, Sluzba.class).putExtra("t", t);
            try {
                if (!da) stopService(i);
                else if (dozvola()) { if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i); }
            } catch (Exception e) { /* sistem ne dopušta iz pozadine */ }
        }); }
        @JavascriptInterface public void dozvoli() { h.post(() -> {
            if (dozvola()) startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS));
            else if (Build.VERSION.SDK_INT >= 23 && shouldShowRequestPermissionRationale(Manifest.permission.ACCESS_FINE_LOCATION))
                requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
            else startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
        }); }
        @JavascriptInterface public void slusaj() { h.post(() -> {
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "bs-BA").putExtra(RecognizerIntent.EXTRA_PROMPT, "Recite gdje idete");
            try { startActivityForResult(i, 2); } catch (Exception e) { js("poruka", "Govor nije dostupan na ovom telefonu"); }
        }); }
        @JavascriptInterface public void preuzmi(String lista) {
            try {
                JSONArray a = new JSONArray(lista); int n = a.length(); if (n == 0) return;
                stani(); ExecutorService ex = Executors.newFixedThreadPool(4); preuzimanje = ex;
                AtomicInteger g = new AtomicInteger(), x = new AtomicInteger();
                for (int i = 0; i < n; i++) {
                    String u = a.getString(i);
                    ex.execute(() -> {
                        if (ex != preuzimanje) return;
                        if (!kes.ima(u)) { int k = kes.uzmi(u, 1).kod; if (k != 200 && k != 204 && k != 404) x.incrementAndGet(); }
                        int z = g.incrementAndGet(); if (z % 20 == 0 || z == n) js("preuzeto", z, n, x.get());
                    });
                }
                ex.shutdown();
            } catch (JSONException e) { /* prazna lista */ }
        }
        @JavascriptInterface public void izaberiFajl() { h.post(() -> {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
            try { startActivityForResult(i, 3); } catch (Exception e) {
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 3); }
                catch (Exception x) { js("uvezeno", "Telefon nema program za izbor fajlova"); }
            }
        }); }
        /** Prazan tekst briše uvezene kamere. Piše se u pomoćni fajl, da prekid ne pokvari stari spisak. */
        @JavascriptInterface public boolean spremiKamere(String t) {
            File f = new File(getFilesDir(), "kamere.json"), n = new File(getFilesDir(), "kamere.novo");
            if (t.isEmpty()) return !f.exists() || f.delete();
            try (FileOutputStream o = new FileOutputStream(n)) { o.write(t.getBytes("UTF-8")); o.getFD().sync(); } catch (IOException e) { n.delete(); return false; }
            return n.renameTo(f);
        }
        @JavascriptInterface public void stani() { ExecutorService e = preuzimanje; preuzimanje = null; if (e != null) e.shutdownNow(); }
        @JavascriptInterface public int kartaMB() { return (int) (kes.velicina() / 1048576); }
        @JavascriptInterface public void izadji() { h.post(() -> moveTaskToBack(true)); }
    }

    @Override protected void onActivityResult(int c, int r, Intent d) {
        super.onActivityResult(c, r, d);
        if (r != RESULT_OK || d == null) return;
        if (c == 3) { if (d.getData() != null) citajFajl(d.getData()); return; }
        if (c != 2) return;
        ArrayList<String> a = d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (a != null && !a.isEmpty()) js("izgovoreno", a.get(0));
    }
    void citajFajl(Uri u) {
        kesPosao.execute(() -> {
            try (InputStream in = getContentResolver().openInputStream(u)) {
                if (in == null) throw new IOException();
                ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; int n;
                while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 30000000) { js("uvezeno", "Fajl je prevelik. Najviše 30 MB."); return; } }
                uvoz = o.toByteArray(); js("uvezeno", "");
            } catch (Exception e) { js("uvezeno", "Fajl se ne može otvoriti."); }
        });
    }
    void geo(Intent i) {
        if (i == null || i.getData() == null || !"geo".equals(i.getData().getScheme())) return;
        cekaGeo = i.getDataString();
        if (spremna) { js("otvoriGeo", cekaGeo); cekaGeo = null; }
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); geo(i); }
    @Override public void onBackPressed() { js("nazad"); }
    @Override protected void onResume() { super.onResume(); gps(); js("glasnocaSad", jacina()); }
    @Override public boolean onKeyUp(int k, KeyEvent e) {
        if (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN) js("glasnocaSad", jacina());
        return super.onKeyUp(k, e);
    }
    @Override protected void onDestroy() {
        lm.removeUpdates(this); stopService(new Intent(this, Sluzba.class));
        ExecutorService e = preuzimanje; preuzimanje = null; if (e != null) e.shutdownNow();
        off.kraj(); kesPosao.shutdownNow();
        if (tts != null) { tts.shutdown(); tts = null; }
        WebView x = w; w = null; x.destroy(); super.onDestroy();
    }
}
