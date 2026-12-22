package ba.dubnice.vaktija33;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private static final int PICK = 77;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = cb;
                try {
                    startActivityForResult(p.createIntent(), PICK);
                } catch (Exception e) {
                    chooser = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Not(), "AndroidNot");
        if (android.os.Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) {
            requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, 2);
        }
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    /** The page gives the times of the coming days; the notification with all prayer times is built from them. */
    class Not {
        @JavascriptInterface
        public void save(String json) {
            Data.save(MainActivity.this, json);
            Tick.refresh(MainActivity.this);
        }

        @JavascriptInterface
        public void settings() {
            runOnUiThread(() -> startActivity(new Intent(MainActivity.this, NotifPostavke.class)));
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == PICK && chooser != null) {
            chooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            chooser = null;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){var e=document.getElementById('ep');"
                + "if(e&&e.style.display=='flex'){document.getElementById('epclose').click();return true}"
                + "var p=document.getElementById('panel');"
                + "if(p&&p.style.display=='block'){p.style.display='none';return true}return false})()",
                handled -> { if (!"true".equals(handled)) finish(); });
    }
}
