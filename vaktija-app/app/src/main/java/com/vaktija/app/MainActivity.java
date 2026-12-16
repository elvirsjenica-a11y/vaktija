package com.vaktija.app;

import android.app.Activity;
import android.content.ClipData;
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

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private ValueCallback<Uri[]> fileCallback;
    private final Qibla qibla = new Qibla();

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.parseColor("#f5f1ea"));
        getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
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
        web.addJavascriptInterface(new Bridge(), "AndroidTTS");
        web.addJavascriptInterface(new Vakat(), "AndroidVakat");
        web.addJavascriptInterface(qibla, "AndroidQibla");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        tts = new TextToSpeech(this, this);
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) {
            requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, 2);
        }
        Tick.refresh(this);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] r) {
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
