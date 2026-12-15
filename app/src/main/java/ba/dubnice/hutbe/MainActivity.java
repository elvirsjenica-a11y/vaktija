package ba.dubnice.hutbe;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class MainActivity extends Activity {
    private static final int PICK = 1;
    private static final String PDF_URL = "https://appassets.androidplatform.net/pdf/";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF0D3D1F);
        getWindow().getDecorView().setSystemUiVisibility(0);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                String u = req.getUrl().toString();
                if (!u.startsWith(PDF_URL)) return null;
                String path = u.substring(PDF_URL.length());
                if (!path.matches("\\d+/\\d+\\.jpg")) return null;
                try {
                    return new WebResourceResponse("image/jpeg", null,
                            new FileInputStream(new File(pdfDir(), path)));
                } catch (IOException e) {
                    return null;
                }
            }
        });
        setContentView(web);
        if (state == null || web.restoreState(state) == null) {
            web.loadUrl("file:///android_asset/index.html");
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    private File pdfDir() {
        return new File(getFilesDir(), "pdf");
    }

    private class Bridge {
        @JavascriptInterface
        public void pick() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                startActivityForResult(i, PICK);
            });
        }

        @JavascriptInterface
        public void remove(String page) {
            if (page == null || !page.startsWith(PDF_URL)) return;
            String id = page.substring(PDF_URL.length()).split("/")[0];
            if (!id.matches("\\d+")) return;
            File dir = new File(pdfDir(), id);
            File[] files = dir.listFiles();
            if (files != null) for (File f : files) f.delete();
            dir.delete();
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request != PICK || result != RESULT_OK || data == null) return;
        Uri uri = data.getData();
        if (uri == null) return;
        new Thread(() -> load(uri)).start();
    }

    private void send(JSONObject o) {
        runOnUiThread(() -> web.evaluateJavascript("window.onFile&&window.onFile(" + o + ")", null));
    }

    private void load(Uri uri) {
        JSONObject out = new JSONObject();
        try {
            String name = "fajl";
            try (Cursor c = getContentResolver().query(uri,
                    new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
                if (c != null && c.moveToFirst() && c.getString(0) != null) name = c.getString(0);
            }
            send(new JSONObject().put("busy", name));
            out.put("name", name);
            String low = name.toLowerCase();
            String mime = String.valueOf(getContentResolver().getType(uri));
            if (low.endsWith(".pdf") || mime.equals("application/pdf")) {
                out.put("pages", renderPdf(uri));
            } else if (low.endsWith(".docx")) {
                out.put("text", docxText(uri));
            } else if (low.endsWith(".txt") || mime.startsWith("text/")) {
                try (InputStream in = getContentResolver().openInputStream(uri)) {
                    out.put("text", decode(readAll(in)));
                }
            } else {
                out.put("error", "Ova vrsta fajla nije podržana. Izaberite PDF, Word (.docx) ili tekst (.txt).");
            }
        } catch (Throwable e) {
            out = new JSONObject();
            try {
                out.put("error", "Fajl se nije mogao učitati (možda je zaključan, oštećen ili prevelik).");
            } catch (Exception ignored) {
            }
        }
        send(out);
    }

    private JSONArray renderPdf(Uri uri) throws Exception {
        String id = String.valueOf(System.currentTimeMillis());
        File dir = new File(pdfDir(), id);
        if (!dir.mkdirs()) throw new IOException("dir");
        JSONArray pages = new JSONArray();
        try (ParcelFileDescriptor fd = getContentResolver().openFileDescriptor(uri, "r");
             PdfRenderer pdf = new PdfRenderer(fd)) {
            for (int i = 0; i < pdf.getPageCount(); i++) {
                try (PdfRenderer.Page p = pdf.openPage(i)) {
                    int w = 1240;
                    int h = Math.max(1, Math.min(4000, w * p.getHeight() / Math.max(1, p.getWidth())));
                    Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
                    b.eraseColor(Color.WHITE);
                    p.render(b, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                    try (OutputStream o = new FileOutputStream(new File(dir, (i + 1) + ".jpg"))) {
                        b.compress(Bitmap.CompressFormat.JPEG, 85, o);
                    }
                    b.recycle();
                    pages.put(PDF_URL + id + "/" + (i + 1) + ".jpg");
                }
            }
        }
        return pages;
    }

    private String docxText(Uri uri) throws IOException {
        try (ZipInputStream z = new ZipInputStream(getContentResolver().openInputStream(uri))) {
            ZipEntry e;
            while ((e = z.getNextEntry()) != null) {
                if (e.getName().equals("word/document.xml")) return xmlText(new String(readAll(z), StandardCharsets.UTF_8));
            }
        }
        throw new IOException("docx");
    }

    static String xmlText(String xml) {
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("<w:t(?: [^>]*)?>([^<]*)</w:t>|<w:tab/>|<w:br/>|</w:p>")
                .matcher(xml);
        StringBuilder s = new StringBuilder();
        while (m.find()) {
            if (m.group(1) != null) s.append(m.group(1));
            else if (m.group().equals("<w:tab/>")) s.append(' ');
            else if (m.group().equals("<w:br/>")) s.append('\n');
            else s.append("\n\n");
        }
        return s.toString().replaceAll("\n{3,}", "\n\n").trim()
                .replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"")
                .replace("&apos;", "'").replace("&amp;", "&");
    }

    private static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) {
            o.write(buf, 0, n);
            if (o.size() > 20_000_000) throw new IOException("prevelik");
        }
        return o.toByteArray();
    }

    static String decode(byte[] b) {
        if (b.length > 1 && ((b[0] == -1 && b[1] == -2) || (b[0] == -2 && b[1] == -1))) {
            return new String(b, StandardCharsets.UTF_16);
        }
        try {
            String s = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(b)).toString();
            return s.startsWith("\uFEFF") ? s.substring(1) : s;
        } catch (CharacterCodingException e) {
            return new String(b, Charset.forName("windows-1250"));
        }
    }

    @Override
    public void onBackPressed() {
        String js = "(function(){var p=document.getElementById('panel');"
                + "if(p&&!p.hidden){p.hidden=true;return true}return false})()";
        web.evaluateJavascript(js, closed -> {
            if ("true".equals(closed)) return;
            if (web.canGoBack()) web.goBack(); else finish();
        });
    }
}
