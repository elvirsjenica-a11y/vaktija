package ba.dubnice.milioner;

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
        web.setBackgroundColor(0xFF0A1B28);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        // Unutar igre dugme Nazad vraca na meni, a iz menija izlazi iz aplikacije.
        String js = "(function(){var m=document.getElementById('menu');"
                + "if(!m||!m.hidden)return false;"
                + "var ids=['milMenu','asMenu','endMenu'];"
                + "for(var i=0;i<ids.length;i++){var b=document.getElementById(ids[i]);"
                + "if(b&&b.offsetParent!==null){b.click();return true}}return false})()";
        web.evaluateJavascript(js, handled -> {
            if (!"true".equals(handled)) finish();
        });
    }
}
