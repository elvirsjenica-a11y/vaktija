package com.elvir.morskedubine;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.SoundPool;
import android.os.Handler;
import android.os.Looper;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

/** Zvukovi mora. Sve se radi na glavnoj niti. */
class Zvuk implements Zvucnik {
    final Context c; final Handler h = new Handler(Looper.getMainLooper()); final Random r = new Random(); SoundPool sp; final Map<String, Integer> id = new HashMap<>(); final java.util.Set<Integer> spremni = new java.util.HashSet<>();
    final Map<String, MediaPlayer> moji = new HashMap<>(); Model m; boolean radi; static boolean smije = true; static int svira; static long zadnji; boolean ja; final Runnable opet = this::provjeri; int petlja; float petljaJac; MediaPlayer more; String moreF = "";
    static final AudioAttributes AA = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    Zvuk(Context c) { this.c = c; }
    void postavi(Model n) { h.post(() -> { m = n; osvjezi(); }); }
    void kreni() { h.post(() -> { if (radi) return; radi = true; provjeri(); }); }
    /** da li vec svira tudja muzika (nas vlastiti zvuk se ne racuna) */
    void provjeri() { h.removeCallbacks(opet); if (!radi) return; if (svira == 0 && android.os.SystemClock.uptimeMillis() - zadnji > 6000) { AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); smije = a == null || !a.isMusicActive(); } osvjezi(); if (!smije) h.postDelayed(opet, 8000); }
    void oznaci(boolean b) { if (b == ja) return; ja = b; svira += b ? 1 : -1; if (!b) zadnji = android.os.SystemClock.uptimeMillis(); }
    void stani() { h.post(this::stani_); }
    void stani_() { radi = false; oznaci(false); h.removeCallbacks(opet); if (sp != null) { sp.autoPause(); if (petlja != 0) { sp.stop(petlja); petlja = 0; } } if (more != null) { more.release(); more = null; } for (MediaPlayer p : moji.values()) p.release(); moji.clear(); }
    void ugasi() { h.post(() -> { stani_(); if (sp != null) sp.release(); sp = null; id.clear(); spremni.clear(); }); }
    boolean moze() { return radi && m != null && m.zvuk && (smije || !m.tisinaUzMuziku); }
    void osvjezi() {
        if (!moze()) { boolean b = radi; stani_(); radi = b; return; }
        oznaci(true);
        if (sp == null) {
            sp = new SoundPool.Builder().setMaxStreams(8).setAudioAttributes(AA).build(); sp.setOnLoadCompleteListener((s, i, st) -> { if (st == 0) { spremni.add(i); if (Integer.valueOf(i).equals(id.get("more"))) osvjezi(); } });
            for (String s : new String[]{"more", "mjehurici1", "mjehurici2", "mjehurici3", "sanduk_otvori", "sanduk_zatvori", "kit1", "kit2", "kit3", "dodir"}) try { id.put(s, sp.load(c.getAssets().openFd("zvuk/" + s + ".ogg"), 1)); } catch (Exception e) { android.util.Log.w("MorskeDubine", "zvuk " + s, e); }
        } 
        if (m.fMore.isEmpty()) {
            if (more != null) { more.release(); more = null; } Integer i = id.get("more"); if (i != null && spremni.contains(i)) { if (petlja == 0) petlja = sp.play(i, m.zMore, m.zMore, 5, -1, 1); else sp.setVolume(petlja, m.zMore, m.zMore); }
        } else {
            if (petlja != 0) { sp.stop(petlja); petlja = 0; } if (more == null || !moreF.equals(m.fMore)) { if (more != null) more.release(); more = novi(m.fMore, true); moreF = m.fMore; } if (more != null) more.setVolume(m.zMore, m.zMore);
        }
    }
    MediaPlayer novi(String f, boolean pet) { MediaPlayer p = new MediaPlayer(); try { p.setAudioAttributes(AA); p.setDataSource(f); p.setLooping(pet); p.prepare(); p.start(); return p; } catch (Exception e) { p.release(); return null; } }
    @Override public void pusti(String v, float j, float st) { h.post(() -> pusti_(v, j, st)); }
    void pusti_(String v, float j, float st) {
        if (!moze() || sp == null) return; float g; String f, k;
        switch (v) { case "mjehurici": g = m.zMjehurici; f = m.fMjehurici; k = "mjehurici" + (1 + r.nextInt(3)); break; case "sanduk": g = m.zSanduk; f = m.fSanduk; k = "sanduk_otvori"; break; case "zatvori": g = m.zSanduk; f = ""; k = "sanduk_zatvori"; break; case "kit": g = m.zKit; f = m.fKit; k = "kit" + (1 + r.nextInt(3)); break; default: g = m.zDodir; f = m.fDodir; k = "dodir"; }
        g *= j; if (g <= .01f) return; float L = g * Math.min(1, 1 - st * .7f), R = g * Math.min(1, 1 + st * .7f);
        if (!f.isEmpty()) { MediaPlayer p = moji.remove(v); if (p != null) p.release(); p = novi(f, false); if (p != null) { p.setVolume(L, R); moji.put(v, p); } return; }
        Integer i = id.get(k); if (i != null && spremni.contains(i)) sp.play(i, L, R, 1, 0, k.startsWith("mjeh") ? .85f + r.nextFloat() * .35f : 1);
    }
}
