package ba.dubnice.elvirtv;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Handler;
import android.os.Looper;
import android.util.LruCache;
import android.widget.ImageView;

import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Mali učitavač logotipa kanala. */
public class ImageLoader {
    private static final LruCache<String, Bitmap> cache = new LruCache<String, Bitmap>(24 * 1024 * 1024) {
        @Override protected int sizeOf(String k, Bitmap b) { return b.getByteCount(); }
    };
    private static final Set<String> failed = java.util.Collections.synchronizedSet(new HashSet<>());
    private static final ExecutorService pool = Executors.newFixedThreadPool(4);
    private static final Handler main = new Handler(Looper.getMainLooper());

    public static void load(ImageView iv, String url) { load(iv, url, null); }

    /** ph = zamjenski natpis, vidi se dok slike nema. */
    public static void load(ImageView iv, String url, android.view.View ph) {
        iv.setTag(url);
        iv.setImageDrawable(null);
        if (ph != null) ph.setVisibility(android.view.View.VISIBLE);
        if (url == null || url.isEmpty() || failed.contains(url)) return;
        Bitmap b = cache.get(url);
        if (b != null) { iv.setImageBitmap(b); if (ph != null) ph.setVisibility(android.view.View.INVISIBLE); return; }
        pool.execute(() -> {
            Bitmap bm = null;
            try {
                byte[] data = Http.bytes(url, Store.DEFAULT_UA, null);
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(data, 0, data.length, o);
                int s = 1;
                while (o.outWidth / (s * 2) >= 200 && o.outHeight / (s * 2) >= 120) s *= 2;
                BitmapFactory.Options o2 = new BitmapFactory.Options();
                o2.inSampleSize = s;
                bm = BitmapFactory.decodeByteArray(data, 0, data.length, o2);
            } catch (Throwable ignored) { }
            final Bitmap fb = bm;
            if (fb == null) { synchronized (failed) { failed.add(url); } return; }
            cache.put(url, fb);
            main.post(() -> { if (url.equals(iv.getTag())) { iv.setImageBitmap(fb); if (ph != null) ph.setVisibility(android.view.View.INVISIBLE); } });
        });
    }
}
