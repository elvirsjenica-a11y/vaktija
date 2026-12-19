package ba.fijuljanin.grupnaporuka;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.net.Uri;
import android.os.Build;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.Comparator;

class Util {

    /** Broj samo cifre, sa pozivnim brojem države (bez +). */
    static String digits(String number, String cc) {
        if (number == null) return "";
        String s = number.trim();
        boolean plus = s.startsWith("+");
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch >= '0' && ch <= '9') b.append(ch);
        }
        String d = b.toString();
        if (d.isEmpty()) return "";
        if (plus) return d;
        if (d.startsWith("00")) return d.substring(2);
        if (d.startsWith("0") && cc != null && !cc.trim().isEmpty()) return cc.trim() + d.substring(1);
        return d;
    }

    static String firstName(String name) {
        if (name == null) return "";
        String n = name.trim();
        if (n.isEmpty()) return "";
        int sp = n.indexOf(' ');
        return sp > 0 ? n.substring(0, sp) : n;
    }

    static String noDia(String t) {
        return t.replace("č", "c").replace("ć", "c").replace("š", "s")
                .replace("đ", "dj").replace("ž", "z")
                .replace("Č", "C").replace("Ć", "C").replace("Š", "S")
                .replace("Đ", "Dj").replace("Ž", "Z");
    }

    // ---- slike ----
    static File smajliDir(Context c) {
        File f = new File(c.getFilesDir(), "smajli");
        if (!f.exists()) f.mkdirs();
        return f;
    }

    static File[] listImages(Context c) {
        File[] fs = smajliDir(c).listFiles((d, n) -> n.toLowerCase().endsWith(".png"));
        if (fs == null) return new File[0];
        Arrays.sort(fs, new Comparator<File>() {
            @Override
            public int compare(File a, File b) {
                return Long.compare(b.lastModified(), a.lastModified());
            }
        });
        return fs;
    }

    static String savePng(Context c, Bitmap b) {
        try {
            File f = new File(smajliDir(c), "slika_" + System.currentTimeMillis() + ".png");
            FileOutputStream o = new FileOutputStream(f);
            b.compress(Bitmap.CompressFormat.PNG, 100, o);
            o.close();
            return f.getAbsolutePath();
        } catch (Exception e) {
            return null;
        }
    }

    static Bitmap scaleDown(Bitmap b, int max) {
        int w = b.getWidth(), h = b.getHeight();
        int m = Math.max(w, h);
        if (m <= max) return b;
        float s = max / (float) m;
        return Bitmap.createScaledBitmap(b, Math.max(1, (int) (w * s)), Math.max(1, (int) (h * s)), true);
    }

    static Bitmap decodeFile(String path, int max) {
        try {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            BitmapFactory.decodeFile(path, o);
            o.inSampleSize = sample(o.outWidth, o.outHeight, max);
            o.inJustDecodeBounds = false;
            Bitmap b = BitmapFactory.decodeFile(path, o);
            return b == null ? null : scaleDown(b, max);
        } catch (Throwable t) {
            return null;
        }
    }

    static int sample(int w, int h, int max) {
        int s = 1;
        while (Math.max(w, h) / (s * 2) >= max) s *= 2;
        return s;
    }

    static Bitmap decodeBytes(byte[] data, int max) {
        try {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(data, 0, data.length, o);
            o.inSampleSize = sample(o.outWidth, o.outHeight, max);
            o.inJustDecodeBounds = false;
            Bitmap b = BitmapFactory.decodeByteArray(data, 0, data.length, o);
            return b == null ? null : scaleDown(b, max);
        } catch (Throwable t) {
            return null;
        }
    }

    static Bitmap decodeUri(Context c, Uri u, int max) {
        try {
            InputStream in = c.getContentResolver().openInputStream(u);
            if (in == null) return null;
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                bo.write(buf, 0, n);
                if (bo.size() > 40 * 1024 * 1024) break;
            }
            in.close();
            byte[] data = bo.toByteArray();
            Bitmap b = decodeBytes(data, max);
            if (b == null) return null;
            int rot = 0;
            if (Build.VERSION.SDK_INT >= 24) {
                try {
                    android.media.ExifInterface ex = new android.media.ExifInterface(new java.io.ByteArrayInputStream(data));
                    int or = ex.getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION, 1);
                    if (or == android.media.ExifInterface.ORIENTATION_ROTATE_90) rot = 90;
                    else if (or == android.media.ExifInterface.ORIENTATION_ROTATE_180) rot = 180;
                    else if (or == android.media.ExifInterface.ORIENTATION_ROTATE_270) rot = 270;
                } catch (Throwable t) {
                    // bez rotacije
                }
            }
            if (rot != 0) {
                Matrix m = new Matrix();
                m.postRotate(rot);
                b = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
            }
            return b;
        } catch (Throwable t) {
            return null;
        }
    }

    static byte[] download(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(true);
        c.setConnectTimeout(15000);
        c.setReadTimeout(25000);
        c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) GrupnaPoruka");
        InputStream in = c.getInputStream();
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) {
            bo.write(buf, 0, n);
            if (bo.size() > 15 * 1024 * 1024) break;
        }
        in.close();
        return bo.toByteArray();
    }
}
