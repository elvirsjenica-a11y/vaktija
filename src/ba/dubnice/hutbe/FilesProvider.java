package ba.dubnice.hutbe;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.webkit.MimeTypeMap;

import java.io.File;
import java.io.FileNotFoundException;
import java.util.List;

/** Read-only access to added files, only for apps the user chooses to open them with. */
public class FilesProvider extends ContentProvider {
    static final String AUTHORITY = "ba.dubnice.hutbe.files";
    /** "id/name" of the one file a camera app may write right now. */
    static volatile String pending;

    static File root(Context c) {
        return new File(c.getFilesDir(), "files");
    }

    static File find(Context c, String id) {
        if (id == null || !id.matches("\\d+")) return null;
        File[] files = new File(root(c), id).listFiles();
        return files == null || files.length == 0 ? null : files[0];
    }

    static String mime(String name) {
        String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase();
        String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return type == null ? "application/octet-stream" : type;
    }

    private File file(Uri uri) throws FileNotFoundException {
        List<String> p = uri.getPathSegments();
        File f = p.size() == 2 ? find(getContext(), p.get(0)) : null;
        if (f == null) throw new FileNotFoundException();
        return f;
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (mode.contains("w")) {
            List<String> p = uri.getPathSegments();
            if (p.size() != 2 || !(p.get(0) + "/" + p.get(1)).equals(pending) || !p.get(0).matches("\\d+"))
                throw new FileNotFoundException("read only");
            File f = new File(new File(root(getContext()), p.get(0)), p.get(1));
            return ParcelFileDescriptor.open(f, ParcelFileDescriptor.parseMode(mode) | ParcelFileDescriptor.MODE_CREATE);
        }
        return ParcelFileDescriptor.open(file(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] columns, String sel, String[] args, String order) {
        try {
            File f = file(uri);
            if (columns == null) columns = new String[]{"_display_name", "_size"};
            MatrixCursor c = new MatrixCursor(columns);
            Object[] row = new Object[columns.length];
            for (int i = 0; i < columns.length; i++)
                row[i] = "_display_name".equals(columns[i]) ? f.getName() : "_size".equals(columns[i]) ? (Object) f.length() : null;
            c.addRow(row);
            return c;
        } catch (FileNotFoundException e) {
            return null;
        }
    }

    @Override
    public String getType(Uri uri) {
        try {
            return mime(file(uri).getName());
        } catch (FileNotFoundException e) {
            return null;
        }
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        return null;
    }

    @Override
    public int delete(Uri uri, String sel, String[] args) {
        return 0;
    }

    @Override
    public int update(Uri uri, ContentValues values, String sel, String[] args) {
        return 0;
    }
}
