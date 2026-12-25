package com.elvir.morskedubine;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.opengl.GLES20;
import android.opengl.GLUtils;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.nio.ShortBuffer;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;

/** Crtanje preko graficke kartice (OpenGL ES 2). */
class GL implements Platno {
    static class T { int id, w, h; long zad; }
    final Context c; final Map<String, T> tek = new HashMap<>(); int pr, uE, uM; long sad;
    final FloatBuffer fb = ByteBuffer.allocateDirect(9 * 700 * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
    final ShortBuffer sb = ByteBuffer.allocateDirect(4096 * 2).order(ByteOrder.nativeOrder()).asShortBuffer();
    GL(Context c) { this.c = c; }

    static int sh(int t, String s) { int i = GLES20.glCreateShader(t); GLES20.glShaderSource(i, s); GLES20.glCompileShader(i); int[] ok = new int[1]; GLES20.glGetShaderiv(i, GLES20.GL_COMPILE_STATUS, ok, 0); if (ok[0] == 0) throw new RuntimeException(GLES20.glGetShaderInfoLog(i)); return i; }
    void pocni() {
        tek.clear(); pr = GLES20.glCreateProgram();
        GLES20.glAttachShader(pr, sh(GLES20.GL_VERTEX_SHADER, "attribute vec4 p;attribute vec4 b;attribute float m;uniform vec2 e;varying highp vec2 t;varying lowp vec4 c;varying lowp float g;void main(){gl_Position=vec4(p.x*e.x-1.0,1.0-p.y*e.y,0.0,1.0);t=p.zw;c=b;g=m;}"));
        GLES20.glAttachShader(pr, sh(GLES20.GL_FRAGMENT_SHADER, "precision mediump float;varying highp vec2 t;varying lowp vec4 c;varying lowp float g;uniform sampler2D s;uniform lowp vec3 f;void main(){vec4 q=texture2D(s,t)*c;gl_FragColor=vec4(mix(q.rgb,f*q.a,g),q.a);}"));
        GLES20.glBindAttribLocation(pr, 0, "p"); GLES20.glBindAttribLocation(pr, 1, "b"); GLES20.glBindAttribLocation(pr, 2, "m"); GLES20.glLinkProgram(pr);
        uE = GLES20.glGetUniformLocation(pr, "e"); uM = GLES20.glGetUniformLocation(pr, "f");
    }
    void slika(int w, int h) {
        sad = System.currentTimeMillis(); GLES20.glViewport(0, 0, w, h); GLES20.glUseProgram(pr); GLES20.glUniform2f(uE, 2f / w, 2f / h); GLES20.glDisable(GLES20.GL_DEPTH_TEST); GLES20.glDisable(GLES20.GL_CULL_FACE); GLES20.glEnable(GLES20.GL_BLEND); GLES20.glClearColor(0, .1f, .25f, 1); GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
        for (int i = 0; i < 3; i++) GLES20.glEnableVertexAttribArray(i);
    }
    /** izbaci slike koje se vise ne koriste */
    void ocisti() { Iterator<Map.Entry<String, T>> i = tek.entrySet().iterator(); while (i.hasNext()) { T t = i.next().getValue(); if (sad - t.zad > 20000) { if (t.id != 0) GLES20.glDeleteTextures(1, new int[]{t.id}, 0); i.remove(); } } }
    public void magla(float r, float g, float b) { GLES20.glUniform3f(uM, r, g, b); }
    public void crtaj(int t, float[] v, int nv, short[] ix, int ni, boolean sv) {
        if (t == 0) return; GLES20.glBlendFunc(GLES20.GL_ONE, sv ? GLES20.GL_ONE : GLES20.GL_ONE_MINUS_SRC_ALPHA); GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, t);
        fb.clear(); fb.put(v, 0, nv * 9); sb.clear(); sb.put(ix, 0, ni).position(0);
        fb.position(0); GLES20.glVertexAttribPointer(0, 4, GLES20.GL_FLOAT, false, 36, fb); fb.position(4); GLES20.glVertexAttribPointer(1, 4, GLES20.GL_FLOAT, false, 36, fb); fb.position(8); GLES20.glVertexAttribPointer(2, 1, GLES20.GL_FLOAT, false, 36, fb);
        GLES20.glDrawElements(GLES20.GL_TRIANGLES, ni, GLES20.GL_UNSIGNED_SHORT, sb);
    }
    public int tex(String k, int[] wh) {
        T t = tek.get(k); if (t == null) { t = new T(); try { ucitaj(k, t); } catch (Throwable e) { android.util.Log.w("MorskeDubine", "slika " + k, e); } tek.put(k, t); }
        t.zad = sad; if (t.id != 0) { wh[0] = t.w; wh[1] = t.h; } return t.id;
    }
    void ucitaj(String k, T t) throws Exception {
        Bitmap b;
        if (k.equals("bijela")) { b = Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); b.eraseColor(Color.WHITE); }
        else if (k.startsWith("tekst:")) b = tekst(k);
        else if (k.startsWith("file:")) b = BitmapFactory.decodeFile(k.substring(5));
        else try (InputStream i = c.getAssets().open(k + ".webp")) { b = BitmapFactory.decodeStream(i); }
        if (b == null) return; t.w = b.getWidth(); t.h = b.getHeight();
        boolean mip = k.startsWith("riba/") || k.startsWith("biljke/") || k.startsWith("satovi/") || k.startsWith("razno/") && t.w == t.h || k.startsWith("kruzici/") || k.startsWith("file:") && Math.max(t.w, t.h) <= 1024 || k.startsWith("tekst:");
        if (mip) { int W = pot(t.w), H = pot(t.h); if (W != t.w || H != t.h) b = Bitmap.createScaledBitmap(b, W, H, true); }
        int[] id = new int[1]; GLES20.glGenTextures(1, id, 0); GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, id[0]); int wr = k.equals("razno/kaustika") ? GLES20.GL_REPEAT : GLES20.GL_CLAMP_TO_EDGE;
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_S, wr); GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_T, wr); GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR); GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, mip ? GLES20.GL_LINEAR_MIPMAP_LINEAR : GLES20.GL_LINEAR);
        GLUtils.texImage2D(GLES20.GL_TEXTURE_2D, 0, b, 0); if (mip) GLES20.glGenerateMipmap(GLES20.GL_TEXTURE_2D); b.recycle(); t.id = id[0];
    }
    static int pot(int x) { int p = 1; while (p < x) p <<= 1; return p - x > x - p / 2 && p > 1 ? p / 2 : p; }
    static Bitmap tekst(String k) {
        int d = k.indexOf(':', 6); int boja = Integer.parseInt(k.substring(6, d)); if (boja == 0) boja = 0xffffffff; String[] rd = prelomi(k.substring(d + 1));
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setTypeface(Typeface.create("sans-serif", Typeface.BOLD)); p.setTextAlign(Paint.Align.CENTER); float s = 200; p.setTextSize(s); float mx = 1; for (String r : rd) mx = Math.max(mx, p.measureText(r)); s = Math.min(s * 470 / mx, 440f / rd.length / 1.15f); p.setTextSize(s);
        Bitmap b = Bitmap.createBitmap(512, 512, Bitmap.Config.ARGB_8888); Canvas c = new Canvas(b); float y = 256 - rd.length * s * 1.15f / 2 + s * .92f; for (String r : rd) { p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(s * .10f); p.setColor(0xaa001830); c.drawText(r, 256, y, p); p.setStyle(Paint.Style.FILL); p.setColor(mix(boja)); c.drawText(r, 256, y, p); y += s * 1.15f; } return b;
    }
    static int mix(int c) { return Color.rgb((Color.red(c) + 255) / 2, (Color.green(c) + 255) / 2, (Color.blue(c) + 255) / 2); }
    static String[] prelomi(String s) { s = s.trim(); if (s.contains("\n")) return s.split("\n"); if (s.length() < 9 || !s.contains(" ")) return new String[]{s}; String[] w = s.split("\\s+"); int n = Math.min(4, (int) Math.ceil(Math.sqrt(s.length() / 4.0))), cilj = s.length() / n + 1; StringBuilder o = new StringBuilder(); int l = 0; for (String x : w) { if (l > 0 && l + x.length() > cilj) { o.append('\n'); l = 0; } else if (l > 0) { o.append(' '); l++; } o.append(x); l += x.length(); } return o.toString().split("\n"); }
}
