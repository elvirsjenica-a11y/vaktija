package ba.dubnice.hutbe;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.Manifest;
import android.content.pm.PackageManager;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.*;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class MainActivity extends Activity {
    private static final String PDF_URL = "https://appassets.androidplatform.net/pdf/";
    private static final String FILE_URL = "https://appassets.androidplatform.net/files/";
    private static final int PICK_TEXT = 1, PICK_FILE = 2, PICK_IMAGE = 3, TAKE_PHOTO = 4, REQ_MIC = 7;
    private WebView web;
    private MediaRecorder recorder;
    private File recFile;
    private String recId, photoId;
    private MediaPlayer player;
    private long seq;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff0d3d1f);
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
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                try {
                    if (url.startsWith(PDF_URL)) {
                        String p = url.substring(PDF_URL.length());
                        if (p.matches("\\d+/\\d+\\.jpg"))
                            return new WebResourceResponse("image/jpeg", null, new FileInputStream(new File(pdfDir(), p)));
                    } else if (url.startsWith(FILE_URL)) {
                        File f = FilesProvider.find(MainActivity.this, url.substring(FILE_URL.length()));
                        if (f != null)
                            return new WebResourceResponse(FilesProvider.mime(f.getName()), null, new FileInputStream(f));
                    }
                } catch (IOException e) {
                    return null;
                }
                return null;
            }
        });
        setContentView(web);
        if (state == null || web.restoreState(state) == null) {
            String go = goId(getIntent());
            web.loadUrl("file:///android_asset/index.html" + (go == null ? "" : "#/a/" + go + "/s"));
        }
    }

    private static String goId(Intent i) {
        String g = i == null ? null : i.getStringExtra("go");
        return g != null && g.matches("[A-Za-z0-9]{1,30}") ? g : null;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        String go = goId(i);
        if (go != null) js("window.goA&&window.goA('" + go + "')");
    }

    @Override
    protected void onPause() {
        super.onPause();
        stopRecording(true);
        stopPlaying();
    }

    private String newId() {
        long t = System.currentTimeMillis();
        seq = Math.max(seq + 1, t);
        return String.valueOf(seq);
    }

    private void stopPlaying() {
        if (player != null) {
            try { player.release(); } catch (Exception ignored) { }
            player = null;
        }
    }

    /** Stops recording; returns the new media JSON, or null. */
    private synchronized String stopRecording(boolean discard) {
        if (recorder == null) return null;
        boolean ok = true;
        try { recorder.stop(); } catch (RuntimeException e) { ok = false; }
        try { recorder.release(); } catch (Exception ignored) { }
        recorder = null;
        File dir = recFile.getParentFile();
        if (discard || !ok || recFile.length() == 0) { delete(dir); return null; }
        try {
            return new JSONObject().put("id", recId).put("kind", "audio").put("name", "Glas").toString();
        } catch (Exception e) { return null; }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code == REQ_MIC)
            js("window.onMic&&window.onMic(" + (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) + ")");
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){var p=document.getElementById('panel');if(p&&!p.hidden){p.hidden=true;return true}return false})()",
                v -> {
                    if (!"true".equals(v)) {
                        if (web.canGoBack()) web.goBack(); else finish();
                    }
                });
    }

    private class Bridge {
        @JavascriptInterface
        public void pick() {
            runOnUiThread(() -> open(PICK_TEXT, "*/*", false));
        }

        @JavascriptInterface
        public void pickFile() {
            runOnUiThread(() -> open(PICK_FILE, "*/*", true));
        }

        @JavascriptInterface
        public void pickImage() {
            runOnUiThread(() -> open(PICK_IMAGE, "image/*", true));
        }

        @JavascriptInterface
        public String clipboard() {
            ClipboardManager c = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            ClipData d = c == null ? null : c.getPrimaryClip();
            if (d == null || d.getItemCount() == 0) return "";
            CharSequence t = d.getItemAt(0).coerceToText(MainActivity.this);
            return t == null ? "" : t.toString();
        }

        @JavascriptInterface
        public void openFile(String id) {
            File f = FilesProvider.find(MainActivity.this, id);
            if (f == null) { toast("Fajl više ne postoji."); return; }
            Uri uri = new Uri.Builder().scheme("content").authority(FilesProvider.AUTHORITY)
                    .appendPath(id).appendPath(f.getName()).build();
            Intent i = new Intent(Intent.ACTION_VIEW)
                    .setDataAndType(uri, FilesProvider.mime(f.getName()))
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            runOnUiThread(() -> {
                try {
                    startActivity(Intent.createChooser(i, "Otvori pomoću"));
                } catch (Exception e) {
                    toast("Na telefonu nema aplikacije za ovu vrstu fajla.");
                }
            });
        }

        @JavascriptInterface
        public void removeFile(String id) {
            if (id == null || !id.matches("\\d+")) return;
            delete(new File(FilesProvider.root(MainActivity.this), id));
        }

        @JavascriptInterface
        public void toast(String t) {
            MainActivity.this.toast(t);
        }

        @JavascriptInterface
        public void takePhoto() {
            runOnUiThread(() -> {
                String id = newId();
                File dir = new File(FilesProvider.root(MainActivity.this), id);
                if (!dir.mkdirs()) { toast("Nema mjesta za fotografiju."); return; }
                photoId = id;
                FilesProvider.pending = id + "/foto.jpg";
                Uri u = new Uri.Builder().scheme("content").authority(FilesProvider.AUTHORITY)
                        .appendPath(id).appendPath("foto.jpg").build();
                Intent c = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE)
                        .putExtra(android.provider.MediaStore.EXTRA_OUTPUT, u)
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                c.setClipData(ClipData.newRawUri("foto", u));
                try {
                    startActivityForResult(c, TAKE_PHOTO);
                } catch (Exception e) {
                    delete(dir);
                    toast("Na uređaju nema aplikacije za kameru.");
                }
            });
        }

        @JavascriptInterface
        public String saveImage(String b64) {
            String id = newId();
            File dir = new File(FilesProvider.root(MainActivity.this), id);
            try {
                if (!dir.mkdirs()) throw new IOException("dir");
                try (OutputStream out = new FileOutputStream(new File(dir, "rukopis.jpg"))) {
                    out.write(android.util.Base64.decode(b64, android.util.Base64.DEFAULT));
                }
                return new JSONObject().put("id", id).put("kind", "slika").put("name", "Rukopis").toString();
            } catch (Exception e) {
                delete(dir);
                return "";
            }
        }

        @JavascriptInterface
        public String recStart() {
            if (Build.VERSION.SDK_INT >= 23 &&
                    checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC));
                return "perm";
            }
            stopRecording(true);
            String id = newId();
            File dir = new File(FilesProvider.root(MainActivity.this), id);
            try {
                if (!dir.mkdirs()) throw new IOException("dir");
                recFile = new File(dir, "glas.m4a");
                recId = id;
                MediaRecorder r = new MediaRecorder();
                r.setAudioSource(MediaRecorder.AudioSource.MIC);
                r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
                r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
                r.setAudioSamplingRate(44100);
                r.setAudioEncodingBitRate(96000);
                r.setOutputFile(recFile.getAbsolutePath());
                r.prepare();
                r.start();
                recorder = r;
                return "ok";
            } catch (Exception e) {
                delete(dir);
                recorder = null;
                return "err";
            }
        }

        @JavascriptInterface
        public String recStop() {
            String r = stopRecording(false);
            return r == null ? "" : r;
        }

        @JavascriptInterface
        public void recCancel() {
            stopRecording(true);
        }

        @JavascriptInterface
        public void play(String id) {
            File f = FilesProvider.find(MainActivity.this, id);
            stopPlaying();
            if (f == null) { toast("Snimak ne postoji."); return; }
            try {
                MediaPlayer p = new MediaPlayer();
                p.setDataSource(f.getAbsolutePath());
                p.setOnCompletionListener(m -> { stopPlaying(); js("window.onPlayEnd&&window.onPlayEnd()"); });
                p.prepare();
                p.start();
                player = p;
            } catch (Exception e) {
                toast("Snimak se ne može pustiti.");
                js("window.onPlayEnd&&window.onPlayEnd()");
            }
        }

        @JavascriptInterface
        public void stopPlay() {
            stopPlaying();
        }

        @JavascriptInterface
        public String pin(String id, String label) {
            if (Build.VERSION.SDK_INT < 26 || id == null || !id.matches("[A-Za-z0-9]{1,30}")) return "no";
            try {
                android.content.pm.ShortcutManager sm = getSystemService(android.content.pm.ShortcutManager.class);
                if (sm == null || !sm.isRequestPinShortcutSupported()) return "no";
                String l = label == null || label.trim().isEmpty() ? "Hutbe" : label.trim();
                if (l.length() > 24) l = l.substring(0, 24);
                Intent i = new Intent(MainActivity.this, MainActivity.class).setAction(Intent.ACTION_VIEW).putExtra("go", id);
                android.content.pm.ShortcutInfo info = new android.content.pm.ShortcutInfo.Builder(MainActivity.this, "a" + id)
                        .setShortLabel(l).setLongLabel(l)
                        .setIcon(android.graphics.drawable.Icon.createWithResource(MainActivity.this, getApplicationInfo().icon))
                        .setIntent(i).build();
                return sm.requestPinShortcut(info, null) ? "ok" : "no";
            } catch (Exception e) {
                return "no";
            }
        }

        @JavascriptInterface
        public void remove(String page) {
            if (page == null || !page.startsWith(PDF_URL)) return;
            String dir = page.substring(PDF_URL.length()).split("/")[0];
            if (!dir.matches("\\d+")) return;
            delete(new File(pdfDir(), dir));
        }
    }

    private static void delete(File dir) {
        File[] files = dir.listFiles();
        if (files != null) for (File f : files) f.delete();
        dir.delete();
    }

    private void toast(String text) {
        runOnUiThread(() -> android.widget.Toast.makeText(this, text, android.widget.Toast.LENGTH_LONG).show());
    }

    private void open(int code, String type, boolean many) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(type);
        if (many) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try {
            startActivityForResult(i, code);
        } catch (Exception e) {
            toast("Ne mogu otvoriti izbor fajlova.");
        }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == TAKE_PHOTO) {
            FilesProvider.pending = null;
            File dir = new File(FilesProvider.root(this), String.valueOf(photoId));
            File f = new File(dir, "foto.jpg");
            if (result == RESULT_OK && f.length() > 0) {
                try {
                    js("window.onMedia&&window.onMedia(" + new JSONObject().put("id", photoId).put("kind", "slika").put("name", "Fotografija") + ")");
                } catch (Exception ignored) { }
            } else delete(dir);
            return;
        }
        if (result != RESULT_OK || data == null) return;
        if (code == PICK_TEXT) {
            Uri uri = data.getData();
            if (uri != null) new Thread(() -> load(uri)).start();
            return;
        }
        java.util.List<Uri> uris = new java.util.ArrayList<>();
        ClipData clip = data.getClipData();
        if (clip != null) for (int n = 0; n < clip.getItemCount(); n++) uris.add(clip.getItemAt(n).getUri());
        else if (data.getData() != null) uris.add(data.getData());
        if (uris.isEmpty()) return;
        String kind = code == PICK_IMAGE ? "slika" : "fajl";
        toast("Dodajem…");
        new Thread(() -> {
            for (Uri uri : uris) keep(uri, newId(), kind);
        }).start();
    }

    private String displayName(Uri uri) {
        try (Cursor c = getContentResolver().query(uri, new String[]{"_display_name"}, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0);
        } catch (Exception e) {
            return "fajl";
        }
        return "fajl";
    }

    /** Copies the picked file into the app so it stays available. */
    private void keep(Uri uri, String id, String kind) {
        File dir = new File(FilesProvider.root(this), id);
        try {
            String name = displayName(uri).replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", "_");
            if (name.length() > 80) name = name.substring(name.length() - 80);
            if (name.startsWith(".")) name = "fajl" + name;
            if (name.indexOf('.') < 0) {
                String ext = android.webkit.MimeTypeMap.getSingleton()
                        .getExtensionFromMimeType(getContentResolver().getType(uri));
                if (ext != null) name = name + "." + ext;
            }
            if (!dir.mkdirs()) throw new IOException("dir");
            try (InputStream in = getContentResolver().openInputStream(uri);
                 OutputStream out = new FileOutputStream(new File(dir, name))) {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) != -1; ) out.write(buf, 0, n);
            }
            JSONObject o = new JSONObject().put("id", id).put("kind", kind).put("name", name);
            js("window.onAdded&&window.onAdded(" + o + ")");
        } catch (Exception e) {
            delete(dir);
            toast("Fajl se nije mogao dodati (provjerite ima li mjesta na telefonu).");
        }
    }

    private void js(String code) {
        runOnUiThread(() -> web.evaluateJavascript(code, null));
    }

    private void send(JSONObject o) {
        js("window.onFile&&window.onFile(" + o + ")");
    }

    private void load(Uri uri) {
        try {
            String name = displayName(uri);
            send(new JSONObject().put("busy", name));
            JSONObject o = new JSONObject().put("name", name);
            String low = name.toLowerCase();
            String type = String.valueOf(getContentResolver().getType(uri));
            if (low.endsWith(".pdf") || type.equals("application/pdf")) {
                o.put("pages", renderPdf(uri));
            } else if (low.endsWith(".docx")) {
                o.put("text", docxText(uri));
            } else if (low.endsWith(".txt") || type.startsWith("text/")) {
                try (InputStream in = getContentResolver().openInputStream(uri)) {
                    o.put("text", decode(readAll(in)));
                }
            } else {
                o.put("error", "Ova vrsta fajla nije podržana. Izaberite PDF, Word (.docx) ili tekst (.txt), ili na početnoj strani dodirnite „Novi fajl“.");
            }
            send(o);
        } catch (Throwable e) {
            try {
                send(new JSONObject().put("error", "Fajl se nije mogao učitati (možda je zaključan, oštećen ili prevelik)."));
            } catch (Exception ignored) {
            }
        }
    }

    private File pdfDir() {
        return new File(getFilesDir(), "pdf");
    }

    private static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        for (int n; (n = in.read(buf)) != -1; ) {
            out.write(buf, 0, n);
            if (out.size() > 20000000) throw new IOException("prevelik");
        }
        return out.toByteArray();
    }

    private static String decode(byte[] b) {
        if (b.length > 1 && ((b[0] == -1 && b[1] == -2) || (b[0] == -2 && b[1] == -1)))
            return new String(b, StandardCharsets.UTF_16);
        try {
            String s = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(b)).toString();
            return s.startsWith("﻿") ? s.substring(1) : s;
        } catch (CharacterCodingException e) {
            return new String(b, Charset.forName("windows-1250"));
        }
    }

    private String docxText(Uri uri) throws IOException {
        try (ZipInputStream zip = new ZipInputStream(getContentResolver().openInputStream(uri))) {
            for (ZipEntry e; (e = zip.getNextEntry()) != null; )
                if (e.getName().equals("word/document.xml"))
                    return xmlText(new String(readAll(zip), StandardCharsets.UTF_8));
        }
        throw new IOException("docx");
    }

    private static String xmlText(String xml) {
        Matcher m = Pattern.compile("<w:t(?: [^>]*)?>([^<]*)</w:t>|<w:tab/>|<w:br/>|</w:p>").matcher(xml);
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

    private JSONArray renderPdf(Uri uri) throws IOException {
        String id = String.valueOf(System.currentTimeMillis());
        File dir = new File(pdfDir(), id);
        if (!dir.mkdirs()) throw new IOException("dir");
        JSONArray pages = new JSONArray();
        try (ParcelFileDescriptor fd = getContentResolver().openFileDescriptor(uri, "r");
             PdfRenderer pdf = new PdfRenderer(fd)) {
            for (int i = 0; i < pdf.getPageCount(); i++) {
                try (PdfRenderer.Page page = pdf.openPage(i)) {
                    int w = 1240;
                    int h = Math.max(1, Math.min(4000, w * page.getHeight() / Math.max(1, page.getWidth())));
                    Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
                    bm.eraseColor(-1);
                    page.render(bm, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                    try (OutputStream out = new FileOutputStream(new File(dir, i + ".jpg"))) {
                        bm.compress(Bitmap.CompressFormat.JPEG, 85, out);
                    }
                    bm.recycle();
                    pages.put(PDF_URL + id + "/" + i + ".jpg");
                }
            }
        }
        return pages;
    }
}
