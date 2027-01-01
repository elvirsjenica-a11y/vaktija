package com.vaktija.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.pm.PackageManager;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.util.Base64;
import android.widget.Toast;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import org.json.JSONException;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Looper;
import android.view.Surface;
import java.util.Locale;
import org.json.JSONObject;
import org.json.JSONArray;
import android.speech.tts.Voice;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private ValueCallback<Uri[]> fileCallback;
    private final Qibla qibla = new Qibla();
    private final Zadaci zadaci = new Zadaci();

    private class Ekran {
        /** -1 follows the sensor; other values are ActivityInfo screen orientations. */
        @JavascriptInterface
        public void smjer(final int o) {
            if (o == -1 || o == 0 || o == 1 || o == 8 || o == 9) runOnUiThread(() -> setRequestedOrientation(o));
        }
    }

    private class AlarmBridge {
        @JavascriptInterface
        public void schedule(String json) {
            Alarms.schedule(getApplicationContext(), json);
        }

        @JavascriptInterface
        public void test(int clip, String text) {
            Alarms.test(getApplicationContext(), clip, text);
        }

        /** Pusti ezan odmah (proba), istim putem kao u vrijeme namaza. */
        @JavascriptInterface
        public void ezanOdmah(String key) {
            Intent s = new Intent(MainActivity.this, SpeakService.class)
                    .putExtra("ezan", true).putExtra("key", key).putExtra("text", "Ezan");
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(s);
            else startService(s);
        }

        @JavascriptInterface
        public void stopEzan() {
            if (!SpeakService.ezanKey.isEmpty()) {
                startService(new Intent(MainActivity.this, SpeakService.class).setAction(SpeakService.STOP));
            }
        }

        @JavascriptInterface
        public String ezanPlaying() {
            return SpeakService.ezanKey;
        }

        /** Odmah izgovori najavu, istim putem kao kad je telefon zakljucan. */
        @JavascriptInterface
        public void odmah(String json) {
            try {
                Intent s = new Intent(MainActivity.this, SpeakService.class).putExtras(Alarms.najava(new org.json.JSONObject(json)));
                if (Build.VERSION.SDK_INT >= 26) startForegroundService(s);
                else startService(s);
            } catch (JSONException | RuntimeException e) {
                android.util.Log.w("Vaktija", "odmah", e);
            }
        }
    }

    private class Speech {
        @JavascriptInterface
        public void speak(String text, String voice, double pitch, double volume) {
            if (!ttsReady) return;
            try {
                tts.setLanguage(new Locale("hr", "HR"));
                if (tts.getVoices() != null) {
                    for (Voice v : tts.getVoices()) {
                        if (v.getName().equals(voice)) tts.setVoice(v);
                    }
                }
                tts.setPitch((float) pitch);
                tts.setSpeechRate(0.95f);
                Bundle b = new Bundle();
                b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, (float) volume);
                tts.speak(text, TextToSpeech.QUEUE_ADD, b, "vakat");
            } catch (RuntimeException ignored) {
            }
        }

        @JavascriptInterface
        public String voices() {
            JSONArray out = new JSONArray();
            try {
                if (ttsReady && tts.getVoices() != null) {
                    for (Voice v : tts.getVoices()) {
                        if (v.isNetworkConnectionRequired()) continue;
                        out.put(new JSONObject()
                                .put("name", v.getName())
                                .put("lang", v.getLocale().toLanguageTag()));
                    }
                }
            } catch (Exception ignored) {
            }
            return out.toString();
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                boolean many = p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
                boolean audio = false;
                for (String t : p.getAcceptTypes()) {
                    if (t != null && t.startsWith("audio")) audio = true;
                }
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(audio ? "audio/*" : "image/*");
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, many);
                try {
                    startActivityForResult(Intent.createChooser(i, audio ? "Odaberi zvuk" : "Odaberi sliku"), 1);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Speech(), "AndroidTTS");
        web.addJavascriptInterface(new Ekran(), "AndroidEkran");
        web.addJavascriptInterface(new AlarmBridge(), "AndroidAlarms");
        web.addJavascriptInterface(new Vakat(), "AndroidVakat");
        web.addJavascriptInterface(qibla, "AndroidQibla");
        web.addJavascriptInterface(new Ikona(), "AndroidIkona");
        web.addJavascriptInterface(zadaci, "AndroidRok");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        openLater(getIntent().getStringExtra("otvori"), 0);
        tts = new TextToSpeech(this, this);
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) {
            requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, 2);
        }
        Tick.refresh(this);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        if (code == 4) {
            js("rmPerm(" + (r.length > 0 && r[0] == 0) + ")");
            return;
        }
        if (code == 3) {
            boolean ok = false;
            for (int g : r) ok |= g == 0;
            if (ok) qibla.fetch();
            else js("nLoc(null)");
            return;
        }
        Tick.refresh(this);
    }

    private boolean wide;

    private void bars() {
        android.view.View v = getWindow().getDecorView();
        v.setSystemUiVisibility(wide
                ? android.view.View.SYSTEM_UI_FLAG_FULLSCREEN | android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                : android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus && wide) bars();
    }

    @Override
    public void onInit(int status) {
        ttsReady = status == TextToSpeech.SUCCESS;
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code != 1 || fileCallback == null) return;
        Uri[] out = null;
        if (result == RESULT_OK && data != null) {
            ClipData clip = data.getClipData();
            if (clip != null && clip.getItemCount() > 0) {
                out = new Uri[clip.getItemCount()];
                for (int n = 0; n < out.length; n++) out[n] = clip.getItemAt(n).getUri();
            } else if (data.getData() != null) {
                out = new Uri[] {data.getData()};
            }
        }
        fileCallback.onReceiveValue(out);
        fileCallback = null;
    }

    @Override
    public boolean onKeyDown(int key, KeyEvent e) {
        if (key == KeyEvent.KEYCODE_MENU) {
            web.evaluateJavascript("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Menu'}))", null);
            return true;
        }
        return super.onKeyDown(key, e);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript(
                "(window.vkBack?vkBack():0)",
                r -> {
                    if (!"1".equals(r)) finish();
                });
    }

    @Override
    protected void onPause() {
        qibla.stop();
        zadaci.quiet();
        super.onPause();
    }

    private void js(String code) {
        runOnUiThread(() -> web.evaluateJavascript("try{" + code + "}catch(e){}", null));
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }

    class Bridge {
        /** Full screen (no system bars) for the wide layout on a turned phone or a TV. */
        @JavascriptInterface
        public void full(final boolean on) {
            runOnUiThread(() -> {
                wide = on;
                bars();
            });
        }

        @JavascriptInterface
        public void speak(final String text, final String lang, final float rate, final float volume) {
            runOnUiThread(() -> {
                if (!ttsReady) return;
                Locale loc = new Locale(lang, lang.equals("sr") ? "RS" : lang.equals("bs") ? "BA" : "HR");
                if (tts.isLanguageAvailable(loc) < TextToSpeech.LANG_AVAILABLE) loc = new Locale("hr", "HR");
                tts.setLanguage(loc);
                tts.setSpeechRate(rate);
                Bundle b = new Bundle();
                b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volume);
                tts.speak(text, TextToSpeech.QUEUE_ADD, b, "v" + System.nanoTime());
            });
        }
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        openLater(i.getStringExtra("otvori"), 0);
    }

    /** Opens a page of the app (the Qur'an) when the notification button asked for it; waits until the page is loaded. */
    private void openLater(final String what, final int tries) {
        if (what == null || !what.equals("kuran") || tries > 25) return;
        web.postDelayed(() -> web.evaluateJavascript("(window.vkOtvori?(vkOtvori('kuran'),1):0)", r -> {
            if (!"1".equals(r)) openLater(what, tries + 1);
        }), tries == 0 ? 700 : 600);
    }

    /** Launcher icon: one activity-alias per style and colour, or a pinned shortcut with any name. */
    class Ikona {
        /** Background, shape and style of the home screen widgets. */
        @JavascriptInterface
        public void notifikacije() {
            runOnUiThread(() -> startActivity(new Intent(MainActivity.this, NotifPostavke.class)));
        }

        @JavascriptInterface
        public void vidzeti() {
            runOnUiThread(() -> startActivity(new Intent(MainActivity.this, VidzetPostavke.class)));
        }

        @JavascriptInterface
        public void set(final int style, final int colour) {
            runOnUiThread(() -> {
                if (style < 0 || style >= 20 || colour < 0 || colour >= 6) return;
                PackageManager pm = getPackageManager();
                String pick = style + "_" + colour;
                // first turn the new one on, so there is always a launcher entry
                pm.setComponentEnabledSetting(alias(pick), PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                        PackageManager.DONT_KILL_APP);
                for (int s = 0; s < 20; s++) {
                    for (int n = 0; n < 6; n++) {
                        String k = s + "_" + n;
                        if (k.equals(pick)) continue;
                        int now = pm.getComponentEnabledSetting(alias(k));
                        if (now == PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                                || (now == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && k.equals("0_0"))) {
                            pm.setComponentEnabledSetting(alias(k), PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                                    PackageManager.DONT_KILL_APP);
                        }
                    }
                }
                Toast.makeText(MainActivity.this, "Ikona je promijenjena", Toast.LENGTH_LONG).show();
            });
        }

        private ComponentName alias(String k) {
            return new ComponentName(getPackageName(), "com.vaktija.app.Ik" + k);
        }

        @JavascriptInterface
        public boolean pin(String name, String png) {
            if (Build.VERSION.SDK_INT < 26) return false;
            ShortcutManager sm = getSystemService(ShortcutManager.class);
            if (sm == null || !sm.isRequestPinShortcutSupported()) return false;
            byte[] raw = Base64.decode(png, Base64.DEFAULT);
            Bitmap icon = BitmapFactory.decodeByteArray(raw, 0, raw.length);
            if (icon == null) return false;
            ShortcutInfo info = new ShortcutInfo.Builder(MainActivity.this, "ikona" + System.currentTimeMillis())
                    .setShortLabel(name)
                    .setIcon(Icon.createWithBitmap(icon))
                    .setIntent(new Intent(MainActivity.this, MainActivity.class).setAction(Intent.ACTION_VIEW))
                    .build();
            return sm.requestPinShortcut(info, null);
        }
    }

    /** Recording and reminders. */
    class Zadaci {
        private MediaRecorder recorder;
        private MediaPlayer player;
        private String name;

        @JavascriptInterface
        public String list() {
            return Rok.all(MainActivity.this).toString();
        }

        @JavascriptInterface
        public boolean add(String json) {
            try {
                Rok.add(MainActivity.this, json);
                return true;
            } catch (JSONException e) {
                return false;
            }
        }

        /** Opens the phone's dialer with the number filled in. */
        @JavascriptInterface
        public void call(String number) {
            try {
                startActivity(new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", number, null)));
            } catch (RuntimeException ignored) {
            }
        }

        @JavascriptInterface
        public void del(int id) {
            Rok.remove(MainActivity.this, id);
        }

        /** "" when recording started, "perm" while the microphone permission is being asked. */
        @JavascriptInterface
        public synchronized String recStart() {
            if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission("android.permission.RECORD_AUDIO") != 0) {
                runOnUiThread(() -> requestPermissions(new String[] {"android.permission.RECORD_AUDIO"}, 4));
                return "perm";
            }
            quiet();
            try {
                name = "snimak" + System.currentTimeMillis() + ".m4a";
                recorder = new MediaRecorder();
                recorder.setAudioSource(MediaRecorder.AudioSource.MIC);
                recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
                recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
                recorder.setAudioEncodingBitRate(96000);
                recorder.setAudioSamplingRate(44100);
                recorder.setOutputFile(Rok.file(MainActivity.this, name).getPath());
                recorder.prepare();
                recorder.start();
                return "";
            } catch (Exception e) {
                drop();
                return "err";
            }
        }

        /** The file name of the recording, or "" if nothing was recorded. */
        @JavascriptInterface
        public synchronized String recStop() {
            if (recorder == null) return "";
            try {
                recorder.stop();
            } catch (RuntimeException e) {
                Rok.file(MainActivity.this, name).delete();
                name = "";
            }
            drop();
            return name;
        }

        private void drop() {
            if (recorder != null) recorder.release();
            recorder = null;
        }

        @JavascriptInterface
        public synchronized void play(String file) {
            stopPlay();
            try {
                player = new MediaPlayer();
                player.setDataSource(Rok.file(MainActivity.this, file).getPath());
                player.prepare();
                player.start();
            } catch (Exception e) {
                stopPlay();
            }
        }

        @JavascriptInterface
        public synchronized void stopPlay() {
            if (player != null) player.release();
            player = null;
        }

        @JavascriptInterface
        public void forget(String file) {
            Rok.file(MainActivity.this, file).delete();
        }

        synchronized void quiet() {
            if (recorder != null) recStop();
            stopPlay();
        }
    }

    class Vakat {
        @JavascriptInterface
        public void update(final String json) {
            Data.save(MainActivity.this, json);
            runOnUiThread(() -> Tick.refresh(getApplicationContext()));
        }
    }

    /** Location and compass for the qibla view. */
    class Qibla implements SensorEventListener {
        private float declination;
        private long last;
        private boolean running;

        @JavascriptInterface
        public void requestLocation() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 23
                        && checkSelfPermission("android.permission.ACCESS_FINE_LOCATION") != 0
                        && checkSelfPermission("android.permission.ACCESS_COARSE_LOCATION") != 0) {
                    requestPermissions(new String[] {"android.permission.ACCESS_FINE_LOCATION",
                            "android.permission.ACCESS_COARSE_LOCATION"}, 3);
                } else {
                    fetch();
                }
            });
        }

        void fetch() {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            Location best = null;
            boolean any = false;
            try {
                for (String p : lm.getProviders(true)) {
                    any = true;
                    Location l = lm.getLastKnownLocation(p);
                    if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
                }
                if (best != null) deliver(best, false);
                for (String p : lm.getProviders(true)) {
                    if (p.equals(LocationManager.PASSIVE_PROVIDER)) continue;
                    lm.requestSingleUpdate(p, new LocationListener() {
                        @Override
                        public void onLocationChanged(Location l) {
                            deliver(l, true);
                        }

                        @Override
                        public void onStatusChanged(String s, int i, Bundle b) {}

                        @Override
                        public void onProviderEnabled(String s) {}

                        @Override
                        public void onProviderDisabled(String s) {}
                    }, Looper.getMainLooper());
                }
            } catch (SecurityException | IllegalArgumentException e) {
                any = best != null;
            }
            if (!any && best == null) js("nLoc(null)");
        }

        private void deliver(Location l, boolean fresh) {
            declination = new GeomagneticField((float) l.getLatitude(), (float) l.getLongitude(),
                    (float) l.getAltitude(), System.currentTimeMillis()).getDeclination();
            js("nLoc(" + l.getLatitude() + "," + l.getLongitude() + "," + l.getAccuracy() + "," + fresh + ")");
        }

        @JavascriptInterface
        public void startCompass() {
            runOnUiThread(() -> {
                SensorManager sm = (SensorManager) getSystemService(SENSOR_SERVICE);
                Sensor s = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
                if (s != null && !running) {
                    running = sm.registerListener(this, s, SensorManager.SENSOR_DELAY_UI);
                }
            });
        }

        @JavascriptInterface
        public void stopCompass() {
            runOnUiThread(this::stop);
        }

        void stop() {
            SensorManager sm = (SensorManager) getSystemService(SENSOR_SERVICE);
            if (sm != null && running) sm.unregisterListener(this);
            running = false;
        }

        @Override
        public void onSensorChanged(SensorEvent e) {
            long now = System.currentTimeMillis();
            if (now - last < 80) return;
            last = now;
            float[] r = new float[9];
            float[] o = new float[9];
            SensorManager.getRotationMatrixFromVector(r, e.values);
            int ax;
            int ay;
            if (Math.abs(r[8]) < 0.6f) {
                ax = SensorManager.AXIS_X;
                ay = SensorManager.AXIS_Z;
            } else {
                int rot = getWindowManager().getDefaultDisplay().getRotation();
                if (rot == Surface.ROTATION_90) {
                    ax = SensorManager.AXIS_Y;
                    ay = SensorManager.AXIS_MINUS_X;
                } else if (rot == Surface.ROTATION_180) {
                    ax = SensorManager.AXIS_MINUS_X;
                    ay = SensorManager.AXIS_MINUS_Y;
                } else if (rot == Surface.ROTATION_270) {
                    ax = SensorManager.AXIS_MINUS_Y;
                    ay = SensorManager.AXIS_X;
                } else {
                    ax = SensorManager.AXIS_X;
                    ay = SensorManager.AXIS_Y;
                }
            }
            SensorManager.remapCoordinateSystem(r, ax, ay, o);
            float[] v = new float[3];
            SensorManager.getOrientation(o, v);
            double h = (Math.toDegrees(v[0]) + declination + 360) % 360;
            js("nHead(" + h + ")");
        }

        @Override
        public void onAccuracyChanged(Sensor s, int a) {}
    }
}
