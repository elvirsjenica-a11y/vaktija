package ba.dubnice.deklaracije;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Daje drugim aplikacijama samo fajl koji je korisnik upravo poslao. */
public class Fajlovi extends ContentProvider {
    static File mapa(Context c) { File d = new File(c.getCacheDir(), "slanje"); d.mkdirs(); return d; }
    static Uri adresa(File f) { return new Uri.Builder().scheme("content").authority("ba.dubnice.deklaracije.fajlovi").appendPath(f.getName()).build(); }
    File fajl(Uri u) throws FileNotFoundException {
        File f = new File(mapa(getContext()), new File(String.valueOf(u.getLastPathSegment())).getName());
        if (!f.isFile()) throw new FileNotFoundException();
        return f;
    }
    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException { return ParcelFileDescriptor.open(fajl(u), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public String getType(Uri u) { return tip(String.valueOf(u.getLastPathSegment())); }
    static String tip(String n) {
        if (n.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if (n.endsWith(".pptx")) return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
        if (n.endsWith(".pdf")) return "application/pdf";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        if (p == null) p = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(p, 1);
        try {
            File f = fajl(u); Object[] r = new Object[p.length];
            for (int i = 0; i < p.length; i++) r[i] = OpenableColumns.DISPLAY_NAME.equals(p[i]) ? f.getName() : OpenableColumns.SIZE.equals(p[i]) ? (Object) f.length() : null;
            c.addRow(r);
        } catch (FileNotFoundException e) { /* prazno */ }
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
