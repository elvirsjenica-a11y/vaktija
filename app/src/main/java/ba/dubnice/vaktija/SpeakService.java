package ba.dubnice.vaktija;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.graphics.drawable.Icon;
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
import java.io.File;
import java.util.Locale;

/** Plays one announcement (recorded clip, phone voice or the ezan), then stops itself. */
public class SpeakService extends Service {
    static final String STOP = "ba.dubnice.vaktija.STOP";
    /** Key of the prayer whose ezan is playing now ("podne", ...), or "" when none. */
    static volatile String ezanKey = "";

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable finish = this::done;
    private final AudioAttributes audio = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build();
    private final AudioAttributes audioMusic = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build();
    private MediaPlayer player;
    private TextToSpeech tts;
    private PowerManager.WakeLock lock;
    private boolean ezan;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && STOP.equals(intent.getAction())) {
            done();
            return START_NOT_STICKY;
        }
        String text = intent == null ? null : intent.getStringExtra("text");
        if (text == null) text = "Vaktija";
        String slot = intent == null ? null : intent.getStringExtra("ezan");
        release();
        ezan = slot != null && !slot.isEmpty();
        show(text);
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        lock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "vaktija:speak");
        handler.removeCallbacks(finish);
        if (ezan) {
            lock.acquire(16 * 60000L);
            handler.postDelayed(finish, 15 * 60000L);
            ezanKey = intent.getStringExtra("key") == null ? "" : intent.getStringExtra("key");
            if (ezanKey.isEmpty()) ezanKey = "podne";
            if (!playEzan(slot, intent.getFloatExtra("vol", 1f))) done();
            return START_NOT_STICKY;
        }
        lock.acquire(30000);
        handler.postDelayed(finish, 20000);
        int clip = intent == null ? 0 : intent.getIntExtra("clip", 0);
        int edinN = intent == null ? 0 : intent.getIntExtra("edinN", 0);
        boolean ok = false;
        if (clip > 0) ok = playClip(clip);
        else if (edinN > 0) ok = playEdin(edinN, intent.getStringExtra("edinKey"));
        if (!ok) {
            say(text, intent == null ? "" : intent.getStringExtra("voice"),
                    intent == null ? 1f : intent.getFloatExtra("pitch", 1f));
        }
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
        b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("Vaktija")
                .setContentText(text)
                .setContentIntent(PendingIntent.getActivity(this, 0,
                        new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
        if (ezan) {
            PendingIntent stop = PendingIntent.getService(this, 1,
                    new Intent(this, SpeakService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
            b.addAction(new Notification.Action.Builder(
                    Icon.createWithResource(this, android.R.drawable.ic_lock_silent_mode),
                    "Uti\u0161aj ezan", stop).build());
        }
        Notification n = b.build();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(1, n);
        }
    }

    private boolean playEzan(String slot, float vol) {
        try {
            File f = new File(getFilesDir(), "ezan_" + ("sabah".equals(slot) ? "sabah" : "ezan") + ".bin");
            player = new MediaPlayer();
            player.setAudioAttributes(audioMusic);
            if ("def".equals(slot) || !f.exists()) {
                AssetFileDescriptor af = getAssets().openFd("ezan_default.mp3");
                player.setDataSource(af.getFileDescriptor(), af.getStartOffset(), af.getLength());
                af.close();
            } else {
                player.setDataSource(f.getAbsolutePath());
            }
            player.setVolume(vol, vol);
            player.setOnCompletionListener(p -> done());
            player.setOnErrorListener((p, what, extra) -> {
                done();
                return true;
            });
            player.prepare();
            player.start();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Plays "Jo\u0161 N minuta do" followed by the prayer name. */
    private boolean playEdin(int n, String key) {
        if (key == null) return false;
        return startAsset("edin/" + n + ".mp3", () -> {
            if (!startAsset("edin/" + key + ".mp3", this::done)) done();
        });
    }

    private boolean startAsset(String path, Runnable then) {
        try (AssetFileDescriptor f = getAssets().openFd(path)) {
            if (player != null) player.release();
            player = new MediaPlayer();
            player.setAudioAttributes(audio);
            player.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            player.setOnCompletionListener(p -> then.run());
            player.prepare();
            player.start();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean playClip(int clip) {
        try (AssetFileDescriptor f = getAssets().openFd("clips/" + clip + ".mp3")) {
            player = new MediaPlayer();
            player.setAudioAttributes(audio);
            player.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            player.setOnCompletionListener(p -> done());
            player.prepare();
            player.start();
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
        if (player != null) {
            try {
                player.release();
            } catch (RuntimeException ignored) {
            }
        }
        if (tts != null) tts.shutdown();
        if (lock != null && lock.isHeld()) lock.release();
        player = null;
        tts = null;
        lock = null;
    }

    private void done() {
        handler.removeCallbacks(finish);
        release();
        ezanKey = "";
        stopForeground(ezan ? STOP_FOREGROUND_REMOVE : STOP_FOREGROUND_DETACH);
        ezan = false;
        stopSelf();
    }

    @Override
    public void onDestroy() {
        release();
        ezanKey = "";
        super.onDestroy();
    }
}
