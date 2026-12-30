package com.vaktija.app;

import android.app.Service;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import org.json.JSONObject;

/** Rings a reminder: the recording three times, or the phone's alarm sound when there is none. */
public class Svirac extends Service {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable end = this::finishRing;
    private MediaPlayer player;
    private int left;
    private int current;

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    private android.app.Notification fallback() {
        android.app.Notification.Builder b = Rok.builder(this, "podsjetnik", "Podsjetnici",
                android.app.NotificationManager.IMPORTANCE_HIGH);
        return b.setSmallIcon(R.drawable.ic_stat).setContentTitle("Podsjetnik").build();
    }

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        int id = i == null ? 0 : i.getIntExtra("id", 0);
        boolean stop = i == null || Rok.STOP.equals(i.getAction());
        JSONObject o = stop ? null : Rok.find(this, id);
        // A service started with startForegroundService MUST call startForeground at once, or Android kills the app.
        android.app.Notification n;
        try {
            n = o == null ? fallback() : Rok.notice(this, o);
        } catch (Throwable t) {
            n = fallback();
        }
        try {
            startForeground(1000 + id, n);
        } catch (Throwable t) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (stop || o == null) {
            silence();
            try {
                ((android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(1000 + id);
            } catch (Throwable ignored) {
            }
            stopForeground(true);
            stopSelf();
            return START_NOT_STICKY;
        }
        silence();
        current = id;
        try {
            Rok.fired(this, id);
        } catch (Throwable ignored) {
        }
        String name = o.optString("f");
        boolean own = name.length() > 0 && Rok.file(this, name).exists();
        try {
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
            player.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            if (own) {
                player.setDataSource(Rok.file(this, name).getPath());
            } else {
                Uri tone = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
                if (tone == null) tone = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
                player.setDataSource(this, tone);
            }
            left = own ? 3 : 1;
            player.setOnCompletionListener(p -> {
                try {
                    if (--left > 0) p.start();
                    else finishRing();
                } catch (Throwable t) {
                    finishRing();
                }
            });
            player.setOnErrorListener((p, w, x) -> {
                finishRing();
                return true;
            });
            player.prepare();
            player.start();
            handler.postDelayed(end, own ? 180000 : 30000);
        } catch (Throwable e) {
            finishRing();
        }
        return START_NOT_STICKY;
    }

    private void silence() {
        handler.removeCallbacks(end);
        if (player != null) {
            player.release();
            player = null;
        }
    }

    private void finishRing() {
        silence();
        // the notification stays in the list until the user removes it
        try {
            if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_DETACH);
            else stopForeground(false);
        } catch (Throwable ignored) {
        }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        silence();
        super.onDestroy();
    }
}
