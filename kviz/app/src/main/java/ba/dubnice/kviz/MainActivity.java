package ba.dubnice.kviz;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;

public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setBackgroundColor(0xFF06330D);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        String js = "(function(){var q=document.getElementById('gqs');"
                + "if(q&&!q.hidden){document.getElementById('gqBack').click();return true}"
                + "var r=document.getElementById('grd');"
                + "if(r&&!r.hidden){document.getElementById('grBack').click();return true}"
                + "var g=document.getElementById('game');"
                + "if(g&&!g.hidden){document.getElementById('quit').click();return true}"
                + "var e=document.getElementById('end');"
                + "if(e&&!e.hidden){document.getElementById('toMenu').click();return true}"
                + "return false})()";
        web.evaluateJavascript(js, handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.evaluateJavascript("document.querySelectorAll('audio').forEach(function(a){a.pause()})", null);
    }
}
