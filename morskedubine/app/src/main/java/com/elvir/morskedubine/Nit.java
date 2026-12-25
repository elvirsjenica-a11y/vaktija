package com.elvir.morskedubine;

import android.content.Context;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLSurface;
import android.util.Log;
import android.view.Surface;
import java.util.ArrayDeque;

/** Nit koja crta podmorje na zadatu povrsinu (pozadina telefona ili pregled u aplikaciji). */
class Nit extends Thread {
    final Context c; final Scena sc; final GL gl; final Zvuk zvuk; Model m;
    private final Object br = new Object(); private final ArrayDeque<Runnable> red = new ArrayDeque<>();
    private Surface pov; private int w, h; private boolean vidi, kraj, novaPov, drziPov; float pomak = .5f;
    private EGLDisplay d = EGL14.EGL_NO_DISPLAY; private EGLContext x = EGL14.EGL_NO_CONTEXT; private EGLSurface s = EGL14.EGL_NO_SURFACE; private EGLConfig cf;

    Nit(Context c) throws java.io.IOException { super("podmorje"); this.c = c.getApplicationContext(); zvuk = new Zvuk(this.c); sc = new Scena(new Katalog(this.c.getAssets().open("meta.txt")), zvuk); gl = new GL(this.c); m = Spremi.citaj(this.c); }
    void uradi(Runnable r) { synchronized (br) { red.add(r); br.notifyAll(); } }
    void postavi(Model n) { uradi(() -> { m = n; sc.postavi(n); zvuk.postavi(n); }); }
    void povrsina(Surface p, int W, int H) { synchronized (br) { if (p != pov) novaPov = true; pov = p; w = W; h = H; br.notifyAll(); } }
    void bezPovrsine() { synchronized (br) { pov = null; novaPov = true; br.notifyAll(); long k = System.currentTimeMillis() + 1500; while (drziPov && isAlive() && System.currentTimeMillis() < k) try { br.wait(100); } catch (InterruptedException e) { return; } } }
    void vidljivo(boolean v) { synchronized (br) { vidi = v; br.notifyAll(); } if (v) zvuk.kreni(); else zvuk.stani(); }
    void zavrsi() { synchronized (br) { kraj = true; br.notifyAll(); } try { join(1500); } catch (InterruptedException ignored) {} zvuk.ugasi(); }

    @Override public void run() {
        int pw = 0, ph = 0; long pr = System.nanoTime(), cist = 0; boolean prvi = true;
        try {
            while (true) {
                Surface p; int W, H; boolean nova; Runnable[] rr;
                synchronized (br) {
                    while (!kraj && !novaPov && (pov == null || !vidi)) br.wait();
                    if (kraj) break; p = pov; W = w; H = h; nova = novaPov; novaPov = false; rr = red.toArray(new Runnable[0]); red.clear();
                }
                if (nova) { pustiPov(); if (p != null) { try { uzmiPov(p); } catch (Throwable e) { Log.w("MorskeDubine", "egl", e); synchronized (br) { br.wait(300); if (pov == p) novaPov = true; } continue; } } synchronized (br) { drziPov = p != null; br.notifyAll(); } if (p == null) { synchronized (br) { for (int i = rr.length - 1; i >= 0; i--) red.addFirst(rr[i]); } continue; } }
                if (prvi) { prvi = false; sc.velicina(W, H); sc.postavi(m); zvuk.postavi(m); pw = W; ph = H; }
                if (W != pw || H != ph) { sc.velicina(W, H); pw = W; ph = H; }
                for (Runnable r : rr) r.run();
                long t = System.nanoTime(); sc.pomak += (pomak - sc.pomak) * .25f; sc.korak((t - pr) / 1e9f); pr = t;
                gl.slika(W, H); sc.crtaj(gl); if (t - cist > 10_000_000_000L) { cist = t; gl.ocisti(); }
                if (!EGL14.eglSwapBuffers(d, s)) { int g = EGL14.eglGetError(); if (g == EGL14.EGL_CONTEXT_LOST) { sveUgasi(); } synchronized (br) { if (pov != null) novaPov = true; } Thread.sleep(50); }
                long cek = 1000 / Math.max(10, m.fps) - (System.nanoTime() - t) / 1_000_000; if (cek > 1) Thread.sleep(cek);
            }
        } catch (InterruptedException ignored) {
        } finally { sveUgasi(); synchronized (br) { drziPov = false; br.notifyAll(); } }
    }
    private void uzmiPov(Surface p) {
        if (d == EGL14.EGL_NO_DISPLAY) {
            d = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY); int[] v = new int[2]; if (!EGL14.eglInitialize(d, v, 0, v, 1)) { d = EGL14.EGL_NO_DISPLAY; throw new RuntimeException("eglInitialize"); }
            EGLConfig[] a = new EGLConfig[1]; int[] n = new int[1]; EGL14.eglChooseConfig(d, new int[]{EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8, EGL14.EGL_RENDERABLE_TYPE, 4, EGL14.EGL_SURFACE_TYPE, EGL14.EGL_WINDOW_BIT, EGL14.EGL_NONE}, 0, a, 0, 1, n, 0); cf = a[0];
        }
        s = EGL14.eglCreateWindowSurface(d, cf, p, new int[]{EGL14.EGL_NONE}, 0); if (s == null || s == EGL14.EGL_NO_SURFACE) { s = EGL14.EGL_NO_SURFACE; throw new RuntimeException("eglCreateWindowSurface"); }
        boolean nov = x == EGL14.EGL_NO_CONTEXT; if (nov) x = EGL14.eglCreateContext(d, cf, EGL14.EGL_NO_CONTEXT, new int[]{EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE}, 0);
        if (!EGL14.eglMakeCurrent(d, s, s, x)) throw new RuntimeException("eglMakeCurrent"); if (nov) gl.pocni();
    }
    private void pustiPov() { if (s != EGL14.EGL_NO_SURFACE) { EGL14.eglMakeCurrent(d, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT); EGL14.eglDestroySurface(d, s); s = EGL14.EGL_NO_SURFACE; } }
    private void sveUgasi() { if (d == EGL14.EGL_NO_DISPLAY) return; pustiPov(); if (x != EGL14.EGL_NO_CONTEXT) EGL14.eglDestroyContext(d, x); x = EGL14.EGL_NO_CONTEXT; EGL14.eglReleaseThread(); d = EGL14.EGL_NO_DISPLAY; gl.tek.clear(); }
}
