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

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        int id = i == null ? 0 : i.getIntExtra("id", 0);
        if (i == null || Rok.STOP.equals(i.getAction())) {
            silence();
            ((android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(1000 + id);
            stopForeground(true);
            stopSelf();
            return START_NOT_STICKY;
        }
        JSONObject o = Rok.find(this, id);
        if (o == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (current != 0 && current != id) stopForeground(false);
        silence();
        current = id;
        startForeground(1000 + id, Rok.notice(this, o));
        Rok.fired(this, id);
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
                player.setDataSource(this, tone);
            }
            left = own ? 3 : 1;
            player.setOnCompletionListener(p -> {
                if (--left > 0) p.start();
                else finishRing();
            });
            player.prepare();
            player.start();
            handler.postDelayed(end, own ? 180000 : 30000);
        } catch (Exception e) {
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
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_DETACH);
        else stopForeground(false);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        silence();
        super.onDestroy();
    }
}
