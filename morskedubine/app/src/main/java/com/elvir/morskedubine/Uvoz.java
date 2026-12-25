package com.elvir.morskedubine;

import android.content.ContentResolver;
import android.content.Context;
import android.graphics.*;
import android.media.ExifInterface;
import android.net.Uri;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Preuzimanje slika i zvukova iz telefona u aplikaciju. */
class Uvoz {
    static final int CIJELA = 0, BEZ_POZADINE = 1, RIBA = 2, KRUG = 3, SAT = 4, VELIKA = 5;
    static Bitmap ucitaj(Context c, Uri u, int max) throws IOException {
        ContentResolver r = c.getContentResolver(); BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; try (InputStream i = r.openInputStream(u)) { BitmapFactory.decodeStream(i, null, o); }
        int s = 1; while (Math.max(o.outWidth, o.outHeight) / (s * 2) >= max) s *= 2; o.inJustDecodeBounds = false; o.inSampleSize = s; Bitmap b; try (InputStream i = r.openInputStream(u)) { b = BitmapFactory.decodeStream(i, null, o); } if (b == null) throw new IOException("slika");
        Matrix m = new Matrix(); float k = Math.min(1, max / (float) Math.max(b.getWidth(), b.getHeight())); m.postScale(k, k);
        try (InputStream i = r.openInputStream(u)) { int e = new ExifInterface(i).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1); if (e == 6) m.postRotate(90); else if (e == 3) m.postRotate(180); else if (e == 8) m.postRotate(270); } catch (Exception ignored) {}
        return Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true).copy(Bitmap.Config.ARGB_8888, true);
    }
    static boolean prozirna(Bitmap b) { if (!b.hasAlpha()) return false; int n = 0, w = b.getWidth(), h = b.getHeight(); for (int i = 0; i < 200; i++) if (Color.alpha(b.getPixel((i * 7919) % w, (i * 104729 + i * i) % h)) < 40) n++; return n > 10; }
    static String slika(Context c, Bitmap b, int nacin) throws IOException {
        switch (nacin) { case BEZ_POZADINE: b = obrezi(izrezi(b)); break; case RIBA: b = oblikRibe(b); break; case KRUG: b = krug(b); break; case SAT: b = sat(b); break; case CIJELA: if (prozirna(b)) b = obrezi(b); }
        File d = new File(c.getFilesDir(), "slike"); d.mkdirs(); File f = new File(d, System.currentTimeMillis() + (nacin == VELIKA ? ".jpg" : ".png")); try (OutputStream o = new FileOutputStream(f)) { b.compress(nacin == VELIKA ? Bitmap.CompressFormat.JPEG : Bitmap.CompressFormat.PNG, 92, o); } return "file:" + f.getPath();
    }
    static String zvuk(Context c, Uri u) throws IOException { File d = new File(c.getFilesDir(), "zvuci"); d.mkdirs(); File f = new File(d, "z" + System.currentTimeMillis()); try (InputStream i = c.getContentResolver().openInputStream(u); OutputStream o = new FileOutputStream(f)) { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); } android.media.MediaPlayer p = new android.media.MediaPlayer(); try { p.setDataSource(f.getPath()); p.prepare(); } catch (Exception e) { f.delete(); throw new IOException("zvuk"); } finally { p.release(); } return f.getPath(); }

    /** ukloni jednobojnu pozadinu, siri se od rubova prema unutra */
    static Bitmap izrezi(Bitmap b) {
        int w = b.getWidth(), h = b.getHeight(), n = w * h; int[] p = new int[n]; b.getPixels(p, 0, w, 0, 0, w, h); boolean[] v = new boolean[n]; int[] q = new int[n]; int a = 0, z = 0;
        for (int x = 0; x < w; x++) { if (!v[x]) { v[x] = true; q[z++] = x; } int i = (h - 1) * w + x; if (!v[i]) { v[i] = true; q[z++] = i; } } for (int y = 0; y < h; y++) { int i = y * w; if (!v[i]) { v[i] = true; q[z++] = i; } i += w - 1; if (!v[i]) { v[i] = true; q[z++] = i; } }
        long R = 0, G = 0, B = 0; for (int i = 0; i < z; i++) { R += p[q[i]] >> 16 & 255; G += p[q[i]] >> 8 & 255; B += p[q[i]] & 255; } int mr = (int) (R / z), mg = (int) (G / z), mb = (int) (B / z);
        while (a < z) { int i = q[a++], x = i % w, y = i / w; for (int k = 0; k < 4; k++) { int X = x + (k == 0 ? 1 : k == 1 ? -1 : 0), Y = y + (k == 2 ? 1 : k == 3 ? -1 : 0); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; int j = Y * w + X; if (v[j]) continue; if (raz(p[i], p[j]) < 16 && raz3(p[j], mr, mg, mb) < 95 || raz3(p[j], mr, mg, mb) < 34) { v[j] = true; q[z++] = j; } } }
        for (int i = 0; i < n; i++) if (v[i]) p[i] = 0; else { int x = i % w, y = i / w, s = 0; for (int k = -1; k < 2; k++) for (int l = -1; l < 2; l++) { int X = x + k, Y = y + l; if (X >= 0 && Y >= 0 && X < w && Y < h && !v[Y * w + X]) s++; } if (s < 9) p[i] = (p[i] & 0xffffff) | (Math.max(0, s * 255 / 9 - 40) << 24); }
        Bitmap o = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); o.setPixels(p, 0, w, 0, 0, w, h); return o;
    }
    static int raz(int a, int b) { return raz3(a, b >> 16 & 255, b >> 8 & 255, b & 255); }
    static int raz3(int a, int r, int g, int b) { int x = (a >> 16 & 255) - r, y = (a >> 8 & 255) - g, z = (a & 255) - b; return (int) Math.sqrt(x * x + y * y + z * z); }
    static Bitmap obrezi(Bitmap b) { int w = b.getWidth(), h = b.getHeight(), x0 = w, y0 = h, x1 = 0, y1 = 0; int[] p = new int[w * h]; b.getPixels(p, 0, w, 0, 0, w, h); for (int i = 0; i < p.length; i++) if ((p[i] >>> 24) > 30) { int x = i % w, y = i / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 - x0 < 8 || y1 - y0 < 8) return b; return Bitmap.createBitmap(b, x0, y0, x1 - x0 + 1, y1 - y0 + 1); }
    static void uklopi(Canvas c, Bitmap b, RectF r, Path p) { c.save(); c.clipPath(p); float k = Math.max(r.width() / b.getWidth(), r.height() / b.getHeight()), w = b.getWidth() * k, h = b.getHeight() * k; c.drawBitmap(b, null, new RectF(r.centerX() - w / 2, r.centerY() - h / 2, r.centerX() + w / 2, r.centerY() + h / 2), new Paint(Paint.FILTER_BITMAP_FLAG)); c.restore(); }
    static Bitmap oblikRibe(Bitmap b) {
        Bitmap o = Bitmap.createBitmap(512, 320, Bitmap.Config.ARGB_8888); Canvas c = new Canvas(o); Path t = new Path(); t.moveTo(506, 165); t.cubicTo(450, 60, 330, 25, 210, 100); t.cubicTo(170, 125, 140, 140, 118, 145); t.cubicTo(80, 110, 45, 60, 8, 40); t.cubicTo(40, 110, 45, 210, 10, 285); t.cubicTo(50, 265, 85, 215, 118, 182); t.cubicTo(150, 190, 175, 205, 210, 228); t.cubicTo(330, 300, 450, 265, 506, 165); t.close();
        Path l = new Path(); l.moveTo(240, 92); l.cubicTo(270, 20, 330, 10, 400, 30); l.cubicTo(385, 45, 385, 60, 392, 74); l.close(); Path tr = new Path(); tr.moveTo(270, 245); tr.cubicTo(265, 285, 245, 305, 220, 314); tr.cubicTo(270, 318, 320, 300, 335, 262); tr.close(); t.op(l, Path.Op.UNION); t.op(tr, Path.Op.UNION);
        uklopi(c, b, new RectF(0, 0, 512, 320), t); Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); c.save(); c.clipPath(t); p.setShader(new LinearGradient(0, 30, 0, 300, new int[]{0x55ffffff, 0x00ffffff, 0x66001028}, new float[]{0, .45f, 1}, Shader.TileMode.CLAMP)); c.drawRect(0, 0, 512, 320, p); c.restore(); p.setShader(null); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(5); p.setColor(0xaa0a2038); c.drawPath(t, p);
        p.setStyle(Paint.Style.FILL); p.setColor(0xff101820); c.drawCircle(440, 138, 19, p); p.setColor(0xffffd860); c.drawCircle(440, 138, 15, p); p.setColor(0xff000000); c.drawCircle(440, 138, 9, p); p.setColor(0xffffffff); c.drawCircle(444, 133, 4, p); return o;
    }
    static Bitmap krug(Bitmap b) { Bitmap o = Bitmap.createBitmap(512, 512, Bitmap.Config.ARGB_8888); Canvas c = new Canvas(o); Path p = new Path(); p.addCircle(256, 256, 250, Path.Direction.CW); uklopi(c, b, new RectF(0, 0, 512, 512), p); return o; }
    static Bitmap sat(Bitmap b) {
        Bitmap o = Bitmap.createBitmap(512, 512, Bitmap.Config.ARGB_8888); Canvas c = new Canvas(o); Path q = new Path(); q.addCircle(256, 256, 222, Path.Direction.CW); uklopi(c, b, new RectF(30, 30, 482, 482), q); Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(30); p.setShader(new SweepGradient(256, 256, new int[]{0xfffff0b0, 0xff9a6818, 0xfff0c850, 0xff8a5a10, 0xfffff0b0, 0xff9a6818, 0xfff0c850, 0xff8a5a10, 0xfffff0b0}, null)); c.drawCircle(256, 256, 236, p); p.setShader(null);
        for (int i = 0; i < 60; i++) { c.save(); c.rotate(i * 6, 256, 256); for (int k = 0; k < 2; k++) { p.setColor(k == 0 ? 0x99000000 : 0xffffffff); p.setStrokeWidth((i % 5 == 0 ? 7 : 2.5f) + (k == 0 ? 3 : 0)); c.drawLine(256, 42, 256, i % 5 == 0 ? 68 : 52, p); } c.restore(); } return o;
    }
}
