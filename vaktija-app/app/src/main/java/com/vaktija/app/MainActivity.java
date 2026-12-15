package com.vaktija.app;

import android.app.Activity;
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
import java.util.Locale;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private ValueCallback<Uri[]> fileCallback;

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
                boolean audio = false;
                for (String t : p.getAcceptTypes()) {
                    if (t != null && t.startsWith("audio")) audio = true;
                }
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(audio ? "audio/*" : "image/*");
                try {
                    startActivityForResult(Intent.createChooser(i, audio ? "Odaberi melodiju" : "Odaberi sliku"), 1);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "AndroidTTS");
        web.addJavascriptInterface(new Vakat(), "AndroidVakat");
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
        Tick.refresh(this);
    }

    @Override
    public void onInit(int status) {
        ttsReady = status == TextToSpeech.SUCCESS;
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code != 1 || fileCallback == null) return;
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        fileCallback.onReceiveValue(u == null ? null : new Uri[] {u});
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
                "(function(){var e=document.getElementById('edone');if(document.body.classList.contains('edit')){e.click();return 1}var d=document.getElementById('dat');if(d&&d.classList.contains('on')){d.classList.remove('on');return 1}var k=document.getElementById('kor');if(k&&k.classList.contains('on')){k.classList.remove('on');return 1}"
                        + "var s=document.getElementById('set');if(s.classList.contains('on')){document.getElementById('close').click();return 1}return 0})()",
                r -> {
                    if (!"1".equals(r)) finish();
                });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }

    class Bridge {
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
}
