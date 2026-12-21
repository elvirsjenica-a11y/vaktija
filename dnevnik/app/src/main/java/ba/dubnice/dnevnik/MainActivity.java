package ba.dubnice.dnevnik;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private WebView web;
    private static final int REQ_SAVE = 21;
    private static final int REQ_LOAD = 22;
    private String pendingExport = "";

    private File dataFile() {
        return new File(getFilesDir(), "dnevnik.json");
    }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        return b.toString("UTF-8");
    }

    /* Podaci se cuvaju u datoteci unutar aplikacije */
    public class Store {
        @JavascriptInterface
        public String get() {
            File f = dataFile();
            if (!f.exists()) return "";
            try (FileInputStream in = new FileInputStream(f)) {
                return readAll(in);
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public synchronized void set(String json) {
            File tmp = new File(getFilesDir(), "dnevnik.tmp");
            try (FileOutputStream out = new FileOutputStream(tmp)) {
                out.write(json.getBytes(StandardCharsets.UTF_8));
                out.getFD().sync();
            } catch (Exception e) {
                return;
            }
            tmp.renameTo(dataFile());
        }

        /* Rezervna kopija u memoriju telefona */
        @JavascriptInterface
        public void exportFile(String json, String name) {
            pendingExport = json;
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, name);
                try { startActivityForResult(i, REQ_SAVE); } catch (Exception e) {
                    js("alert('Ne mogu otvoriti spremanje datoteke.')");
                }
            });
        }

        @JavascriptInterface
        public void importFile() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try { startActivityForResult(i, REQ_LOAD); } catch (Exception e) {
                    js("alert('Ne mogu otvoriti izbor datoteke.')");
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (res != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        if (req == REQ_SAVE) {
            final String json = pendingExport;
            new Thread(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    out.write(json.getBytes(StandardCharsets.UTF_8));
                    js("window.toast&&window.toast('Kopija je sačuvana')");
                } catch (Exception e) {
                    js("alert('Kopija nije sačuvana.')");
                }
            }).start();
        } else if (req == REQ_LOAD) {
            new Thread(() -> {
                try (InputStream in = getContentResolver().openInputStream(uri)) {
                    String text = readAll(in);
                    js("window.importData&&window.importData(" + JSONObject.quote(text) + ")");
                } catch (Exception e) {
                    js("alert('Datoteka se ne može pročitati.')");
                }
            }).start();
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF1E9646);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        web.setBackgroundColor(0xFFF2F6F3);
        web.addJavascriptInterface(new Store(), "AndroidStore");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.goBack?window.goBack():false", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.saveNow&&window.saveNow()", null);
        super.onPause();
    }
}
