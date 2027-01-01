package ba.dubnice.vaktija;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Locale;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

public class MainActivity extends Activity {
    private static final int PICK = 1;
    private WebView web;
    private ValueCallback<Uri[]> pending;
    private TextToSpeech tts;
    private volatile boolean ttsReady;

    private class AlarmBridge {
        @JavascriptInterface
        public void schedule(String json) {
            Alarms.schedule(getApplicationContext(), json);
        }

        @JavascriptInterface
        public void testFull(int clip, String text, int edinN, String edinKey) {
            Alarms.testFull(getApplicationContext(), clip, text, edinN, edinKey);
        }

        @JavascriptInterface
        public void test(int clip, String text) {
            Alarms.test(getApplicationContext(), clip, text);
        }

        private java.io.File ezanFile(String slot) {
            return new java.io.File(getFilesDir(), "ezan_" + ("sabah".equals(slot) ? "sabah" : "ezan") + ".bin");
        }

        @JavascriptInterface
        public boolean saveEzan(String slot, String base64) {
            try {
                byte[] data = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(ezanFile(slot))) {
                    out.write(data);
                }
                return true;
            } catch (Exception | OutOfMemoryError e) {
                return false;
            }
        }

        @JavascriptInterface
        public void removeEzan(String slot) {
            ezanFile(slot).delete();
        }

        @JavascriptInterface
        public String ezanPlaying() {
            return SpeakService.ezanKey;
        }

        @JavascriptInterface
        public void stopEzan() {
            startService(new Intent(getApplicationContext(), SpeakService.class)
                    .setAction(SpeakService.STOP));
        }

        @JavascriptInterface
        public void testEzan(String slot, String key, double vol) {
            Alarms.testEzan(getApplicationContext(), slot, key, (float) vol);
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
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        tts = new TextToSpeech(this, status -> ttsReady = status == TextToSpeech.SUCCESS);
        web.addJavascriptInterface(new Speech(), "AndroidTTS");
        web.addJavascriptInterface(new AlarmBridge(), "AndroidAlarms");
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, 2);
        }
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (pending != null) pending.onReceiveValue(null);
                pending = callback;
                String[] types = params.getAcceptTypes();
                boolean image = types.length > 0 && types[0].startsWith("image");
                boolean audioFile = types.length > 0 && types[0].startsWith("audio");
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(image ? "image/*" : audioFile ? "audio/*" : "*/*");
                try {
                    startActivityForResult(i, PICK);
                } catch (ActivityNotFoundException e) {
                    pending = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request != PICK || pending == null) return;
        pending.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        pending = null;
    }

    @Override
    public void onBackPressed() {
        String js = "(function(){var o=document.querySelector('.ov.show');"
                + "if(o){o.classList.remove('show');return true}return false})()";
        web.evaluateJavascript(js, closed -> {
            if (!"true".equals(closed)) finish();
        });
    }
}
