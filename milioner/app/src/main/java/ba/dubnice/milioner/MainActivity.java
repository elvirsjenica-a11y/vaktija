package ba.dubnice.milioner;

import android.app.Activity;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.util.Locale;

public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean arabic = false;

    /** Poziva se iz igre (JavaScript) kad je odgovor tacan. */
    public class Voice {
        @JavascriptInterface
        public void speak() {
            if (!ttsReady || tts == null) return;
            String text = arabic ? "الحمد لله" : "Elhamdulillah";
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "elhamdulillah");
        }

        @JavascriptInterface
        public void speakTekbir() {
            if (!ttsReady || tts == null) return;
            String text = arabic
                ? "الله أكبر، الله أكبر، لا إله إلا الله"
                : "Allahu ekber, Allahu ekber, la ilahe illallah";
            tts.setSpeechRate(0.85f);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "tekbir");
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS) return;
            // Prvo arapski (pravilan izgovor), ako nije dostupan onda bosanski/hrvatski/srpski.
            if (tts.setLanguage(new Locale("ar")) >= TextToSpeech.LANG_AVAILABLE) {
                arabic = true;
            } else {
                Locale[] tries = {new Locale("bs"), new Locale("hr"), new Locale("sr")};
                for (Locale l : tries) {
                    if (tts.setLanguage(l) >= TextToSpeech.LANG_AVAILABLE) break;
                }
            }
            ttsReady = true;
        });
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setBackgroundColor(0xFF0A1B28);
        web.addJavascriptInterface(new Voice(), "AndroidTTS");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        // Unutar igre dugme Nazad vraca na meni, a iz menija izlazi iz aplikacije.
        String js = "(function(){var m=document.getElementById('menu');"
                + "if(!m||!m.hidden)return false;"
                + "var ids=['milMenu','asMenu','endMenu','mzMenu','slMenu','mbMenu','pzMenu','grMenu','gqMenu','meMenu','rnMenu','dvMenu','mnMenu'];"
                + "for(var i=0;i<ids.length;i++){var b=document.getElementById(ids[i]);"
                + "if(b&&b.offsetParent!==null){b.click();return true}}return false})()";
        web.evaluateJavascript(js, handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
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
