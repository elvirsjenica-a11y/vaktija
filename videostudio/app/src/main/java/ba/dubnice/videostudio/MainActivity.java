package ba.dubnice.videostudio;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.os.storage.StorageManager;
import android.os.storage.StorageVolume;
import android.database.Cursor;
import org.json.JSONObject;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;

/**
 * Video Studio - uređivač videa i konvertor zvuka.
 * Razvio: Elvir Fijuljanin (elvirfijuljanin@hotmail.com)
 *
 * Izgled i uređivanje rade u WebView-u (assets/index.html), a Java dio
 * daje pristup datotekama telefona, mikrofonu, snimanju u galeriju
 * (Movies/Music/Pictures/VideoStudio), dijeljenju i enkoderima zvuka
 * (AAC, Opus, AMR) koje telefon ima ugrađene.
 */
public class MainActivity extends Activity {
    private static final int REQ_FILE = 11;
    private static final int REQ_MIC = 12;
    private static final int REQ_STORAGE = 13;
    private static final int REQ_TREE = 14;

    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private PermissionRequest pendingPerm;

    private final HashMap<Integer, Out> outs = new HashMap<>();
    private int nextId = 1;
    private AudioEncoder enc;

    /** Jedna datoteka koja se upravo upisuje. */
    private static class Out {
        OutputStream os;
        Uri uri;
        File file;
        String name, mime, folder, label;
    }

    // ------------------------------------------------------------------
    // Most prema JavaScriptu: window.Native
    // ------------------------------------------------------------------
    public class Bridge {
        @JavascriptInterface
        public int sdk() { return Build.VERSION.SDK_INT; }

        /** kind: video | audio | image | other */
        @JavascriptInterface
        public int saveStart(String name, String mime, String kind) {
            try {
                Out o = openOut(name, mime, kind);
                int id = nextId++;
                outs.put(id, o);
                return id;
            } catch (Exception e) {
                return -1;
            }
        }

        /** loc: JSON {type: default|download|tree, uri} */
        @JavascriptInterface
        public int saveStart2(String name, String mime, String kind, String loc) {
            try {
                Out o = openOut(name, mime, kind, loc);
                int id = nextId++;
                outs.put(id, o);
                return id;
            } catch (Exception e) {
                return -1;
            }
        }

        @JavascriptInterface
        public String platform() { return "android"; }

        @JavascriptInterface
        public boolean hasSd() {
            try {
                StorageManager sm = (StorageManager) getSystemService(STORAGE_SERVICE);
                for (StorageVolume v : sm.getStorageVolumes())
                    if (v.isRemovable() && Environment.MEDIA_MOUNTED.equals(v.getState())) return true;
            } catch (Exception ignored) {}
            return false;
        }

        /** which: sd | any. Rezultat stiže u window.onFolderPicked(json). */
        @JavascriptInterface
        public void pickFolder(String which) {
            runOnUiThread(() -> {
                Intent i = null;
                if ("sd".equals(which) && Build.VERSION.SDK_INT >= 29) {
                    try {
                        StorageManager sm = (StorageManager) getSystemService(STORAGE_SERVICE);
                        for (StorageVolume v : sm.getStorageVolumes())
                            if (v.isRemovable() && Environment.MEDIA_MOUNTED.equals(v.getState())) { i = v.createOpenDocumentTreeIntent(); break; }
                    } catch (Exception ignored) {}
                }
                if (i == null) i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                try { startActivityForResult(i, REQ_TREE); }
                catch (Exception e) { js("window.onFolderPicked&&window.onFolderPicked({ok:false})"); }
            });
        }

        /** Preimenuje već spremljenu datoteku. Vraća JSON {ok, uri, name}. */
        @JavascriptInterface
        public String rename(String uri, String file, String newName) {
            try {
                if (file != null && file.length() > 0) {
                    File f = new File(file);
                    File nf = new File(f.getParentFile(), newName);
                    if (nf.exists()) return "{\"ok\":false,\"err\":\"Datoteka s tim imenom već postoji\"}";
                    if (!f.renameTo(nf)) return "{\"ok\":false,\"err\":\"Ne mogu preimenovati\"}";
                    MediaScannerConnection.scanFile(MainActivity.this, new String[]{f.getAbsolutePath(), nf.getAbsolutePath()}, null, null);
                    return "{\"ok\":true,\"uri\":" + q(uri) + ",\"file\":" + q(nf.getAbsolutePath()) + ",\"name\":" + q(newName) + "}";
                }
                Uri u = Uri.parse(uri);
                if (DocumentsContract.isDocumentUri(MainActivity.this, u)) {
                    Uri nu = DocumentsContract.renameDocument(getContentResolver(), u, newName);
                    if (nu == null) nu = u;
                    return "{\"ok\":true,\"uri\":" + q(nu.toString()) + ",\"name\":" + q(queryName(nu, newName)) + "}";
                }
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, newName);
                int n = getContentResolver().update(u, v, null, null);
                if (n < 1) return "{\"ok\":false,\"err\":\"Ne mogu preimenovati\"}";
                return "{\"ok\":true,\"uri\":" + q(uri) + ",\"name\":" + q(queryName(u, newName)) + "}";
            } catch (Exception e) {
                return "{\"ok\":false,\"err\":" + q(e.toString()) + "}";
            }
        }

        @JavascriptInterface
        public String encFinish2(String name, String mime, String loc) {
            return encFinishLoc(name, mime, loc);
        }

        @JavascriptInterface
        public boolean saveChunk(int id, String b64) {
            Out o = outs.get(id);
            if (o == null) return false;
            try {
                o.os.write(Base64.decode(b64, Base64.DEFAULT));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Vraca JSON {ok, uri, path} */
        @JavascriptInterface
        public String saveEnd(int id) {
            Out o = outs.remove(id);
            if (o == null) return "{\"ok\":false}";
            try {
                o.os.close();
                return finishOut(o);
            } catch (Exception e) {
                return "{\"ok\":false,\"err\":" + q(e.toString()) + "}";
            }
        }

        @JavascriptInterface
        public void saveCancel(int id) {
            Out o = outs.remove(id);
            if (o == null) return;
            try { o.os.close(); } catch (Exception ignored) {}
            try {
                if (o.uri != null) getContentResolver().delete(o.uri, null, null);
                if (o.file != null) o.file.delete();
            } catch (Exception ignored) {}
        }

        // ---------------- enkoder zvuka (AAC/Opus/AMR) ----------------
        /** fmt: m4a, aac, ogg, webm, 3gp, amr. Vraca "" ako je OK, inace opis greske. */
        @JavascriptInterface
        public String encStart(String fmt, int sampleRate, int channels, int bitrate) {
            try {
                if (enc != null) enc.abort();
                File tmp = new File(getCacheDir(), "enc_" + System.currentTimeMillis() + "." + fmt);
                enc = new AudioEncoder(fmt, sampleRate, channels, bitrate, tmp);
                return "";
            } catch (Throwable e) {
                enc = null;
                return e.getMessage() == null ? e.toString() : e.getMessage();
            }
        }

        /** PCM 16-bit little-endian, kanali isprepleteni, base64. */
        @JavascriptInterface
        public String encFeed(String b64) {
            if (enc == null) return "nema enkodera";
            try {
                enc.feed(Base64.decode(b64, Base64.DEFAULT));
                return "";
            } catch (Throwable e) {
                return e.toString();
            }
        }

        @JavascriptInterface
        public String encFinish(String name, String mime) {
            return encFinishLoc(name, mime, null);
        }

        private String encFinishLoc(String name, String mime, String loc) {
        {
            if (enc == null) return "{\"ok\":false,\"err\":\"nema enkodera\"}";
            AudioEncoder e = enc;
            enc = null;
            try {
                File f = e.finish();
                Out o = openOut(name, mime, "audio", loc);
                try (InputStream in = new FileInputStream(f)) {
                    byte[] buf = new byte[65536];
                    int n;
                    while ((n = in.read(buf)) > 0) o.os.write(buf, 0, n);
                }
                o.os.close();
                f.delete();
                return finishOut(o);
            } catch (Throwable t) {
                e.abort();
                return "{\"ok\":false,\"err\":" + q(t.toString()) + "}";
            }
        }
        @JavascriptInterface
        public void encAbort() {
            if (enc != null) enc.abort();
            enc = null;
        }

        @JavascriptInterface
        public boolean canEncode(String fmt) {
            return AudioEncoder.supported(fmt);
        }

        // ---------------- ostalo ----------------
        @JavascriptInterface
        public void share(String uri, String mime) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType(mime);
                    i.putExtra(Intent.EXTRA_STREAM, Uri.parse(uri));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(i, "Podijeli"));
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void open(String uri, String mime) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(Uri.parse(uri), mime);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(i, "Otvori"));
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void keepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public void exitApp() { runOnUiThread(MainActivity.this::finish); }
    }

    private static String q(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 32) b.append(' ');
            else b.append(c);
        }
        return b.append('"').toString();
    }

    private static String folderFor(String kind) {
        switch (kind) {
            case "video": return Environment.DIRECTORY_MOVIES;
            case "audio": return Environment.DIRECTORY_MUSIC;
            case "image": return Environment.DIRECTORY_PICTURES;
            default: return Environment.DIRECTORY_DOWNLOADS;
        }
    }

    private Out openOut(String name, String mime, String kind) throws Exception {
        return openOut(name, mime, kind, null);
    }

    private void js(String code) {
        runOnUiThread(() -> web.evaluateJavascript(code, null));
    }

    private String queryName(Uri u, String def) {
        try (Cursor c = getContentResolver().query(u, new String[]{android.provider.OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) { String n = c.getString(0); if (n != null) return n; }
        } catch (Exception ignored) {}
        return def;
    }

    /** "primary:Music/X" -> "Telefon/Music/X", "ABCD-1234:Muzika" -> "Memorijska kartica/Muzika" */
    private String labelFor(String docId) {
        int c = docId.indexOf(':');
        String vol = c >= 0 ? docId.substring(0, c) : docId;
        String rel = c >= 0 ? docId.substring(c + 1) : "";
        String base = "primary".equalsIgnoreCase(vol) ? "Telefon" : ("home".equalsIgnoreCase(vol) ? "Telefon/Documents" : "Memorijska kartica (" + vol + ")");
        return rel.isEmpty() ? base : base + "/" + rel;
    }

    private Out openOut(String name, String mime, String kind, String loc) throws Exception {
        String type = "default", treeUri = null;
        if (loc != null && loc.length() > 2) {
            try {
                JSONObject j = new JSONObject(loc);
                type = j.optString("type", "default");
                treeUri = j.optString("uri", null);
            } catch (Exception ignored) {}
        }
        if ("tree".equals(type) && treeUri != null) {
            Uri tree = Uri.parse(treeUri);
            String docId = DocumentsContract.getTreeDocumentId(tree);
            Uri parent = DocumentsContract.buildDocumentUriUsingTree(tree, docId);
            Uri doc = DocumentsContract.createDocument(getContentResolver(), parent, "application/octet-stream", name);
            if (doc == null) throw new Exception("Ne mogu napraviti datoteku u odabranom folderu");
            Out o = new Out();
            o.name = queryName(doc, name);
            o.mime = mime;
            o.uri = doc;
            o.label = labelFor(docId) + "/" + o.name;
            o.os = getContentResolver().openOutputStream(doc, "w");
            return o;
        }
        if ("download".equals(type)) kind = "other";
        Out o = new Out();
        o.name = name;
        o.mime = mime;
        o.folder = folderFor(kind);
        if (Build.VERSION.SDK_INT >= 29) {
            ContentResolver r = getContentResolver();
            Uri coll;
            switch (kind) {
                case "video": coll = MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY); break;
                case "audio": coll = MediaStore.Audio.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY); break;
                case "image": coll = MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY); break;
                default: coll = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
            }
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, o.folder + "/VideoStudio");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri u = null;
            try { u = r.insert(coll, v); } catch (Exception ignored) {}
            if (u == null) {
                // Neki tipovi nisu dozvoljeni u Music/Movies - onda u Download
                o.folder = Environment.DIRECTORY_DOWNLOADS;
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, o.folder + "/VideoStudio");
                u = r.insert(MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v);
            }
            if (u == null) throw new Exception("Ne mogu napraviti datoteku");
            o.uri = u;
            o.os = r.openOutputStream(u, "w");
        } else {
            File dir = new File(Environment.getExternalStoragePublicDirectory(o.folder), "VideoStudio");
            if (!dir.exists() && !dir.mkdirs()) {
                dir = new File(getExternalFilesDir(null), "VideoStudio");
                dir.mkdirs();
            }
            File f = new File(dir, name);
            int n = 1;
            while (f.exists()) {
                int dot = name.lastIndexOf('.');
                String base = dot > 0 ? name.substring(0, dot) : name;
                String ext = dot > 0 ? name.substring(dot) : "";
                f = new File(dir, base + " (" + (n++) + ")" + ext);
            }
            o.file = f;
            o.os = new FileOutputStream(f);
        }
        return o;
    }

    private String finishOut(Out o) {
        String path;
        String uri = "";
        if (o.label != null) {
            return "{\"ok\":true,\"uri\":" + q(o.uri.toString()) + ",\"path\":" + q(o.label) + ",\"name\":" + q(o.name) + "}";
        }
        if (o.uri != null) {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(o.uri, v, null, null);
            uri = o.uri.toString();
            path = o.folder + "/VideoStudio/" + queryName(o.uri, o.name);
        } else {
            path = o.file.getAbsolutePath();
            final Object lock = new Object();
            final String[] res = {""};
            MediaScannerConnection.scanFile(this, new String[]{path}, new String[]{o.mime}, (p, u) -> {
                synchronized (lock) {
                    if (u != null) res[0] = u.toString();
                    lock.notifyAll();
                }
            });
            synchronized (lock) {
                try { lock.wait(4000); } catch (InterruptedException ignored) {}
            }
            uri = res[0];
            String abs = path;
            String sd = Environment.getExternalStorageDirectory().getAbsolutePath();
            if (path.startsWith(sd)) path = path.substring(sd.length() + 1);
            return "{\"ok\":true,\"uri\":" + q(uri) + ",\"path\":" + q(path) + ",\"file\":" + q(abs) + ",\"name\":" + q(o.file.getName()) + "}";
        }
        return "{\"ok\":true,\"uri\":" + q(uri) + ",\"path\":" + q(path) + ",\"name\":" + q(queryName(o.uri, o.name)) + "}";
    }

    // ------------------------------------------------------------------
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF111216);
        getWindow().setNavigationBarColor(0xFF111216);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.setBackgroundColor(0xFF111216);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                ArrayList<String> mimes = new ArrayList<>();
                String[] acc = p.getAcceptTypes();
                if (acc != null) {
                    for (String a : acc) {
                        if (a == null) continue;
                        for (String part : a.split(",")) {
                            part = part.trim();
                            if (part.contains("/") && !mimes.contains(part)) mimes.add(part);
                        }
                    }
                }
                if (mimes.size() == 1) {
                    i.setType(mimes.get(0));
                } else {
                    i.setType("*/*");
                    if (mimes.size() > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, mimes.toArray(new String[0]));
                }
                if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE)
                    i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(Intent.createChooser(i, "Odaberi"), REQ_FILE);
                } catch (Exception e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest req) {
                boolean audio = false;
                for (String r : req.getResources())
                    if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) audio = true;
                if (!audio) { req.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                } else {
                    pendingPerm = req;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                }
            }
        });
        setContentView(web);

        if (Build.VERSION.SDK_INT < 29 &&
                checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE,
                    Manifest.permission.READ_EXTERNAL_STORAGE}, REQ_STORAGE);
        }

        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_TREE) {
            if (res == RESULT_OK && data != null && data.getData() != null) {
                Uri t = data.getData();
                try {
                    getContentResolver().takePersistableUriPermission(t, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                } catch (Exception ignored) {}
                String label;
                try { label = labelFor(DocumentsContract.getTreeDocumentId(t)); } catch (Exception e) { label = "Odabrani folder"; }
                js("window.onFolderPicked&&window.onFolderPicked({ok:true,uri:" + q(t.toString()) + ",label:" + q(label) + "})");
            } else js("window.onFolderPicked&&window.onFolderPicked({ok:false})");
            return;
        }
        if (req == REQ_FILE) {
            Uri[] out = null;
            if (res == RESULT_OK && data != null) {
                ClipData cd = data.getClipData();
                if (cd != null && cd.getItemCount() > 0) {
                    out = new Uri[cd.getItemCount()];
                    for (int k = 0; k < cd.getItemCount(); k++) out[k] = cd.getItemAt(k).getUri();
                } else if (data.getData() != null) {
                    out = new Uri[]{data.getData()};
                }
            }
            if (fileCb != null) fileCb.onReceiveValue(out);
            fileCb = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        if (req == REQ_MIC && pendingPerm != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED)
                pendingPerm.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else
                pendingPerm.deny();
            pendingPerm = null;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.onBack&&window.onBack())?'1':'0'", r -> {
            if (!"\"1\"".equals(r) && !"1".equals(r)) finish();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.evaluateJavascript("window.onAppPause&&window.onAppPause()", null);
    }

    @Override
    protected void onDestroy() {
        if (enc != null) enc.abort();
        super.onDestroy();
    }
}
