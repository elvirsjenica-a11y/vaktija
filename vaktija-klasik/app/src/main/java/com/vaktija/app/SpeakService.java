package com.vaktija.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.util.Locale;

/** Plays one announcement (recorded clip or phone voice), then stops itself. */
public class SpeakService extends Service {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable finish = this::done;
    private final AudioAttributes audio = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build();
    private MediaPlayer player;
    private TextToSpeech tts;
    private PowerManager.WakeLock lock;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String text = intent == null ? null : intent.getStringExtra("text");
        if (text == null) text = "Vaktija";
        show(text);
        release();
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        lock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "vaktija:speak");
        lock.acquire(30000);
        handler.removeCallbacks(finish);
        handler.postDelayed(finish, 20000);
        int clip = intent == null ? 0 : intent.getIntExtra("clip", 0);
        String voice = intent == null ? "" : intent.getStringExtra("voice");
        float pitch = intent == null ? 1f : intent.getFloatExtra("pitch", 1f);
        String glas = intent == null ? null : intent.getStringExtra("glas"), dalje = intent == null ? null : intent.getStringExtra("dalje");
        Runnable kraj = dalje == null || dalje.isEmpty() ? this::done : () -> say(dalje, voice, pitch);
        if (glas != null && !glas.isEmpty() && niz(glas.split(","), 0, kraj)) return START_NOT_STICKY;
        if (clip <= 0 || !play("clips/" + clip + ".mp3", this::done)) say(text, voice, pitch);
        return START_NOT_STICKY;
    }

    private void show(String text) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("vakat", "Najava namaza",
                    NotificationManager.IMPORTANCE_DEFAULT);
            ch.setSound(null, null);
            getSystemService(NotificationManager.class).createNotificationChannel(ch);
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, "vakat") : new Notification.Builder(this);
        Notification n = b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("Vaktija")
                .setContentText(text)
                .setContentIntent(PendingIntent.getActivity(this, 0,
                        new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE))
                .build();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(1, n);
        }
    }

    /** Snimci jedan za drugim: "Jos 15 minuta" pa "do aksama". */
    private boolean niz(String[] g, int i, Runnable kraj) {
        return play("glas/" + g[i] + ".mp3", () -> {
            if (i + 1 >= g.length || !niz(g, i + 1, kraj)) kraj.run();
        });
    }

    private boolean play(String fajl, Runnable poslije) {
        try (AssetFileDescriptor f = getAssets().openFd(fajl)) {
            if (player != null) player.release();
            player = new MediaPlayer();
            player.setAudioAttributes(audio);
            player.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            player.setOnCompletionListener(p -> poslije.run());
            player.prepare();
            player.start();
            android.util.Log.i("Vaktija", "glas " + fajl + " " + player.getDuration() + " ms");
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private void say(String text, String voice, float pitch) {
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || tts == null) {
                done();
                return;
            }
            tts.setAudioAttributes(audio);
            tts.setLanguage(new Locale("hr", "HR"));
            if (tts.getVoices() != null) {
                for (Voice v : tts.getVoices()) {
                    if (v.getName().equals(voice)) tts.setVoice(v);
                }
            }
            tts.setPitch(pitch);
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { handler.post(finish); }
                @Override public void onError(String id) { handler.post(finish); }
            });
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "vakat");
        });
    }

    private void release() {
        if (player != null) player.release();
        if (tts != null) tts.shutdown();
        if (lock != null && lock.isHeld()) lock.release();
        player = null;
        tts = null;
        lock = null;
    }

    private void done() {
        handler.removeCallbacks(finish);
        release();
        stopForeground(STOP_FOREGROUND_DETACH);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        release();
        super.onDestroy();
    }
}
