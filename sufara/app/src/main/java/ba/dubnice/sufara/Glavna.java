package ba.dubnice.sufara;

import android.app.Activity;
import android.media.AudioManager;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.InputStream;

/** Cijela aplikacija je u assets/www; ovdje se samo prikazuje, bez interneta. */
public class Glavna extends Activity {
    static final String DOM = "https://sufara.local/";
    WebView w;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        w = new WebView(this);
        setContentView(w);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        w.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (!u.startsWith(DOM)) return null;
                String p = r.getUrl().getPath();
                if (p == null || p.equals("/")) p = "/index.html";
                try {
                    InputStream in = getAssets().open("www" + p);
                    return new WebResourceResponse(tip(p), p.endsWith("mp3") || p.endsWith("ttf") ? null : "utf-8", in);
                } catch (Exception e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Nema", null, new ByteArrayInputStream(new byte[0]));
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(DOM);
            }
        });
        w.loadUrl(DOM + "index.html");
    }

    static String tip(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".ttf")) return "font/ttf";
        return "application/octet-stream";
    }

    @Override public void onBackPressed() {
        w.evaluateJavascript("nazad()", r -> { if (!"true".equals(r)) finish(); });
    }
    @Override protected void onPause() { super.onPause(); w.evaluateJavascript("stani()", null); }
    @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
}
