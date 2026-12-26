package com.vaktija.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.IBinder;
import android.os.PowerManager;

/** Plays the adhan and then (if wanted) the dua after the adhan, from the app's own files. */
public class EzanSvirac extends Service {
    static final String STOP = "com.vaktija.app.EZAN_STOP";
    static volatile boolean playing;
    private MediaPlayer player;
    private boolean dova;

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        if (i == null || STOP.equals(i.getAction())) {
            stop();
            return START_NOT_STICKY;
        }
        String label = i.getStringExtra("label");
        dova = i.getBooleanExtra("dova", false);
        Ezan.channel(this, "ezan_svira", "Ezan se uči", NotificationManager.IMPORTANCE_LOW);
        PendingIntent st = PendingIntent.getService(this, 1, new Intent(this, EzanSvirac.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = Ezan.builder(this, "ezan_svira").setSmallIcon(R.drawable.ic_stat).setContentTitle("Ezan – " + label)
                .setContentText("Dodirni Stop da ušutkaš").setContentIntent(Tick.open(this)).setOngoing(true)
                .addAction(0, "Stop", st).build();
        startForeground(5999, n);
        playing = true;
        play(i.getBooleanExtra("zora", false) ? "ezan_zora.mp3" : "ezan.mp3", true);
        return START_NOT_STICKY;
    }

    private void play(String asset, boolean first) {
        release();
        try {
            AssetFileDescriptor fd = getAssets().openFd(asset);
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            player.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            player.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
            fd.close();
            player.setOnCompletionListener(p -> {
                if (first && dova) play("dova.mp3", false);
                else stop();
            });
            player.prepare();
            player.start();
        } catch (Exception e) {
            android.widget.Toast.makeText(this, "Ezan: " + e, android.widget.Toast.LENGTH_LONG).show();
            Ezan.notice(this, "Greška ezana: " + e, false);
            stop();
        }
    }

    private void release() {
        if (player != null) {
            try {
                player.release();
            } catch (RuntimeException ignored) {
            }
            player = null;
        }
    }

    private void stop() {
        playing = false;
        release();
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        playing = false;
        release();
        super.onDestroy();
    }
}
