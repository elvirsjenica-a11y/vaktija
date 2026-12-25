package com.elvir.morskedubine;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.service.wallpaper.WallpaperService;
import android.view.MotionEvent;
import android.view.SurfaceHolder;

/** Ziva pozadina telefona. */
public class Pozadina extends WallpaperService {
    @Override public Engine onCreateEngine() { return new Motor(); }
    class Motor extends Engine implements SharedPreferences.OnSharedPreferenceChangeListener {
        Nit nit; long zad;
        @Override public void onCreate(SurfaceHolder h) { super.onCreate(h); setTouchEventsEnabled(true); try { setOffsetNotificationsEnabled(true); } catch (Throwable ignored) {} try { nit = new Nit(Pozadina.this); nit.start(); } catch (java.io.IOException e) { throw new RuntimeException(e); } Spremi.sp(Pozadina.this).registerOnSharedPreferenceChangeListener(this); }
        @Override public void onDestroy() { Spremi.sp(Pozadina.this).unregisterOnSharedPreferenceChangeListener(this); nit.zavrsi(); super.onDestroy(); }
        @Override public void onSurfaceChanged(SurfaceHolder h, int f, int w, int v) { super.onSurfaceChanged(h, f, w, v); nit.povrsina(h.getSurface(), w, v); }
        @Override public void onSurfaceDestroyed(SurfaceHolder h) { nit.bezPovrsine(); super.onSurfaceDestroyed(h); }
        @Override public void onVisibilityChanged(boolean v) { nit.vidljivo(v); }
        @Override public void onOffsetsChanged(float x, float y, float xs, float ys, int px, int py) { nit.pomak = xs > 0 && xs < 1 ? x : .5f; }
        @Override public void onTouchEvent(MotionEvent e) { int a = e.getActionMasked(); if (a == MotionEvent.ACTION_DOWN || a == MotionEvent.ACTION_MOVE) dir(e.getX(), e.getY(), a == MotionEvent.ACTION_DOWN); }
        @Override public Bundle onCommand(String a, int x, int y, int z, Bundle b, boolean r) { if ("android.wallpaper.tap".equals(a) && System.currentTimeMillis() - zad > 700) dir(x, y, true); return null; }
        void dir(float x, float y, boolean p) { if (p) zad = System.currentTimeMillis(); nit.uradi(() -> nit.sc.dodir(x, y, p)); }
        @Override public void onSharedPreferenceChanged(SharedPreferences s, String k) { nit.postavi(Spremi.citaj(Pozadina.this)); }
    }
}
