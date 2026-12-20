package ba.dubnice.kvizislama;

import android.app.Activity;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.util.Locale;

public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean arabic = false;

    private static final String FATIHA_AR =
        "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ. الرَّحْمَٰنِ الرَّحِيمِ. "
        + "مَالِكِ يَوْمِ الدِّينِ. إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ. اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ. "
        + "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ. آمين";
    private static final String FATIHA_LAT =
        "Bismillahir-Rahmanir-Rahim. Elhamdu lillahi Rabbil-alemin. Er-Rahmanir-Rahim. Maliki jevmid-din. "
        + "Ijjake nabudu ve ijjake nesteiin. Ihdinas-siratal-mustekim. Siratallezine enamte alejhim, "
        + "gajril-magdubi alejhim ve led-dallin. Amin.";

    /** Poziva se iz igre (JavaScript). */
    public class Voice {
        @JavascriptInterface
        public void speak() {
            if (!ttsReady || tts == null) return;
            tts.setSpeechRate(0.9f);
            tts.speak(arabic ? "الحمد لله" : "Elhamdulillah", TextToSpeech.QUEUE_FLUSH, null, "hamd");
        }

        @JavascriptInterface
        public void speakFatiha() {
            if (!ttsReady || tts == null) { done(); return; }
            tts.setSpeechRate(0.8f);
            tts.speak(arabic ? FATIHA_AR : FATIHA_LAT, TextToSpeech.QUEUE_FLUSH, null, "fatiha");
        }

        @JavascriptInterface
        public void stop() {
            if (tts != null) tts.stop();
        }
    }

    private void done() {
        runOnUiThread(() -> web.evaluateJavascript("window.fatihaDone&&window.fatihaDone()", null));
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
                @Override public void onStart(String id) {}
                @Override public void onDone(String id) { if ("fatiha".equals(id)) done(); }
                @Override public void onError(String id) { if ("fatiha".equals(id)) done(); }
            });
            ttsReady = true;
        });
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setBackgroundColor(0xFF120A4A);
        web.addJavascriptInterface(new Voice(), "AndroidTTS");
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
        super.onDestroy();
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
        web.evaluateJavascript("document.querySelectorAll('audio').forEach(function(a){a.pause()})", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }
}
