package ba.dubnice.vaktijasandzak;

import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;

/** Pusta ezan/ton i kad je ekran ugasen; u obavijesti je dugme Zaustavi. */
public class Zvuk extends Service {
    private MediaPlayer mp;

    @Override
    public int onStartCommand(Intent i, int f, int id) {
        if (i == null || "stop".equals(i.getAction())) {
            kraj(null);
            return START_NOT_STICKY;
        }
        final String naslov = i.getStringExtra("naslov");
        android.app.Notification n = Raspored.obavijest(this, naslov, true);
        if (Build.VERSION.SDK_INT >= 29)
            startForeground(2, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(2, n);
        pusti();
        try {
            mp = pustac(this, i.getIntExtra("zvuk", Postavke.TON));
            mp.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            mp.setOnCompletionListener(x -> kraj(naslov));
            mp.setOnErrorListener((x, a, b) -> { kraj(naslov); return true; });
            mp.start();
            Log.i("Vaktija", "svira " + naslov + " trajanje " + mp.getDuration());
        } catch (Exception e) {
            Log.w("Vaktija", "zvuk", e);
            kraj(naslov);
        }
        return START_NOT_STICKY;
    }

    static MediaPlayer pustac(Context c, int zvuk) throws java.io.IOException {
        MediaPlayer m = new MediaPlayer();
        m.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
        try (AssetFileDescriptor a = c.getResources().openRawResourceFd(Postavke.resurs(zvuk))) {
            m.setDataSource(a.getFileDescriptor(), a.getStartOffset(), a.getLength());
        }
        m.prepare();
        return m;
    }

    private void pusti() {
        if (mp != null) { mp.release(); mp = null; }
    }

    private void kraj(String naslov) {
        pusti();
        stopForeground(true);
        if (naslov != null)
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE))
                    .notify(1, Raspored.obavijest(this, naslov, false));
        stopSelf();
    }

    @Override public void onDestroy() { pusti(); super.onDestroy(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
