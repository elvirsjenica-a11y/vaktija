package ba.dubnice.deklaracije;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import org.json.JSONObject;

/** Program je u assets/www i radi bez interneta; ovde su slanje, stampanje i fajlovi. */
public class Glavna extends Activity {
    static final String DOM = "https://deklaracije.local/";
    WebView w;
    ValueCallback<Uri[]> izbor;
    File ceka;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        w = new WebView(this);
        setContentView(w);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        w.addJavascriptInterface(new Most(), "Most");
        w.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (izbor != null) izbor.onReceiveValue(null);
                izbor = c;
                String[] t = p.getAcceptTypes();
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(t != null && t.length > 0 && t[0].startsWith("image/") ? "image/*" : "*/*");
                try { startActivityForResult(i, 1); } catch (ActivityNotFoundException e) { izbor = null; return false; }
                return true;
            }
        });
        w.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!r.getUrl().toString().startsWith(DOM)) return null;
                String p = r.getUrl().getPath();
                if (p == null || p.equals("/")) p = "/index.html";
                try {
                    InputStream in = getAssets().open("www" + p);
                    return new WebResourceResponse(tip(p), p.startsWith("/fontovi") ? null : "utf-8", in);
                } catch (Exception e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Nema", null, new ByteArrayInputStream(new byte[0]));
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !r.getUrl().toString().startsWith(DOM); }
        });
        w.loadUrl(DOM + "index.html");
    }

    static String tip(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".otf")) return "font/otf";
        return "font/ttf";
    }

    @Override protected void onActivityResult(int k, int r, Intent d) {
        if (k == 1 && izbor != null) { izbor.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null); izbor = null; }
    }

    void poruka(String t) { runOnUiThread(() -> w.evaluateJavascript("izMosta(" + JSONObject.quote(t) + ")", null)); }

    class Most {
        File f; OutputStream o; String mime;
        @JavascriptInterface public void pocni(String ime, String m) throws Exception {
            File[] stari = Fajlovi.mapa(Glavna.this).listFiles();
            if (stari != null) for (File x : stari) if (System.currentTimeMillis() - x.lastModified() > 3600000L) x.delete();
            f = new File(Fajlovi.mapa(Glavna.this), new File(ime).getName()); mime = m; o = new FileOutputStream(f);
        }
        @JavascriptInterface public void dio(String b) throws Exception { o.write(Base64.decode(b, Base64.DEFAULT)); }
        @JavascriptInterface public void kraj(String akcija, String cilj) throws Exception {
            o.close(); final File g = f; final String m = mime;
            runOnUiThread(() -> {
                try {
                    if (akcija.equals("salji")) salji(g, m, cilj);
                    else if (akcija.equals("otvori")) otvori(g, m);
                    else if (akcija.equals("stampaj")) stampaj(g);
                    else sacuvaj(g, m);
                } catch (Exception e) { poruka("Nije uspelo: " + e.getMessage()); }
            });
        }
    }

    boolean ima(String p) { try { getPackageManager().getPackageInfo(p, 0); return true; } catch (PackageManager.NameNotFoundException e) { return false; } }

    void salji(File f, String m, String cilj) {
        Uri u = Fajlovi.adresa(f);
        Intent i = new Intent(Intent.ACTION_SEND).setType(m).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri(f.getName(), u));
        String ime = f.getName().replaceAll("\\.\\w+$", "");
        if (cilj.equals("whatsapp")) {
            String p = ima("com.whatsapp") ? "com.whatsapp" : ima("com.whatsapp.w4b") ? "com.whatsapp.w4b" : null;
            if (p == null) { poruka("WhatsApp nije instaliran na telefonu"); return; }
            i.setPackage(p);
        } else if (cilj.equals("viber")) {
            if (!ima("com.viber.voip")) { poruka("Viber nije instaliran na telefonu"); return; }
            i.setPackage("com.viber.voip");
        } else if (cilj.equals("mejl")) {
            i.putExtra(Intent.EXTRA_SUBJECT, ime);
            i.setSelector(new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:")));
        }
        try { startActivity(cilj.equals("whatsapp") || cilj.equals("viber") || cilj.equals("mejl") ? i : Intent.createChooser(i, "Pošalji")); }
        catch (ActivityNotFoundException e) { i.setSelector(null); i.setPackage(null); startActivity(Intent.createChooser(i, "Pošalji")); }
    }

    void otvori(File f, String m) {
        Uri u = Fajlovi.adresa(f);
        Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, m).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try { startActivity(i); } catch (ActivityNotFoundException e) { poruka("Nema programa za ovaj fajl. Za Word instaliraj Microsoft Word ili WPS Office."); }
    }

    void sacuvaj(File f, String m) throws Exception {
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, f.getName()); v.put(MediaStore.MediaColumns.MIME_TYPE, m);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Deklaracije");
            Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            try (OutputStream o = getContentResolver().openOutputStream(u)) { kopiraj(f, o); }
        } else {
            if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                ceka = f; requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 2); return;
            }
            File d = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Deklaracije"); d.mkdirs();
            try (OutputStream o = new FileOutputStream(new File(d, f.getName()))) { kopiraj(f, o); }
        }
        poruka("Sačuvano u Preuzimanja / Deklaracije: " + f.getName());
    }

    @Override public void onRequestPermissionsResult(int k, String[] p, int[] r) {
        if (k == 2 && ceka != null) {
            if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) try { sacuvaj(ceka, ""); } catch (Exception e) { poruka("Nije uspelo: " + e.getMessage()); }
            else poruka("Bez dozvole za memoriju fajl ne može da se sačuva");
            ceka = null;
        }
    }

    static void kopiraj(File f, OutputStream o) throws Exception { try (InputStream in = new FileInputStream(f)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); } }

    void stampaj(final File f) {
        ((PrintManager) getSystemService(PRINT_SERVICE)).print(f.getName(), new PrintDocumentAdapter() {
            @Override public void onLayout(PrintAttributes a, PrintAttributes n, CancellationSignal c, LayoutResultCallback r, Bundle e) {
                if (c.isCanceled()) { r.onLayoutCancelled(); return; }
                r.onLayoutFinished(new PrintDocumentInfo.Builder(f.getName()).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), !n.equals(a));
            }
            @Override public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal c, WriteResultCallback r) {
                try (OutputStream o = new FileOutputStream(d.getFileDescriptor())) { kopiraj(f, o); r.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES}); }
                catch (Exception e) { r.onWriteFailed(e.getMessage()); }
            }
        }, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
    }

    @Override public void onBackPressed() { w.evaluateJavascript("window.nazad?nazad():false", r -> { if (!"true".equals(r)) finish(); }); }
    @Override protected void onPause() { super.onPause(); w.evaluateJavascript("window.sacuvaj&&sacuvaj()", null); }
    @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
}
