package ba.dubnice.balkantv;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.OptIn;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.datasource.DefaultDataSource;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.exoplayer.DefaultLoadControl;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory;
import androidx.media3.ui.AspectRatioFrameLayout;
import androidx.media3.ui.PlayerView;

import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@OptIn(markerClass = UnstableApi.class)
public class PlayerActivity extends Activity {

    private Store store;
    private ExoPlayer player;
    private PlayerView view;
    private TextView info, recBadge, msg;
    private LinearLayout menu;
    private TextView bRec, bFav;
    private final Handler h = new Handler(Looper.getMainLooper());

    private Channel channel;
    private int index = -1;
    private long archiveStart = -1;
    private String filePath;
    private int retries = 0;
    private int zoom = 0;

    private final Runnable hideInfo = () -> info.setVisibility(View.GONE);
    private final Runnable hideMenu = this::closeMenu;
    private final Runnable tick = new Runnable() {
        @Override public void run() {
            updateRecBadge();
            h.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        store = new Store(this);
        buildUi();
        buildPlayer();

        Intent i = getIntent();
        filePath = i.getStringExtra("file");
        archiveStart = i.getLongExtra("archiveStart", -1);
        if (filePath != null) {
            playFile(filePath);
        } else {
            String url = i.getStringExtra("url");
            channel = Repo.byUrl(url);
            if (channel == null) { toast("Kanal nije pronađen"); finish(); return; }
            index = Repo.current.indexOf(channel);
            if (index < 0) { Repo.current = new java.util.ArrayList<>(Repo.all); index = Repo.current.indexOf(channel); }
            play();
        }
        h.post(tick);
    }

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        view = new PlayerView(this);
        view.setUseController(false);
        view.setKeepScreenOn(true);
        view.setShowBuffering(PlayerView.SHOW_BUFFERING_ALWAYS);
        root.addView(view, new FrameLayout.LayoutParams(-1, -1));

        info = Ui.label(this, "", 22, Color.WHITE);
        info.setTypeface(Typeface.DEFAULT_BOLD);
        info.setBackground(Ui.round(0xCC0B1430, Ui.dp(this, 12)));
        info.setPadding(Ui.dp(this, 20), Ui.dp(this, 12), Ui.dp(this, 20), Ui.dp(this, 12));
        FrameLayout.LayoutParams ilp = new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.START);
        ilp.setMargins(Ui.dp(this, 30), Ui.dp(this, 24), 0, 0);
        root.addView(info, ilp);

        recBadge = Ui.label(this, "", 20, Color.WHITE);
        recBadge.setTypeface(Typeface.DEFAULT_BOLD);
        recBadge.setBackground(Ui.round(0xDDE53935, Ui.dp(this, 10)));
        recBadge.setPadding(Ui.dp(this, 16), Ui.dp(this, 8), Ui.dp(this, 16), Ui.dp(this, 8));
        recBadge.setVisibility(View.GONE);
        FrameLayout.LayoutParams rlp = new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.END);
        rlp.setMargins(0, Ui.dp(this, 24), Ui.dp(this, 30), 0);
        root.addView(recBadge, rlp);

        msg = Ui.label(this, "", 20, Color.WHITE);
        msg.setBackground(Ui.round(0xCC000000, Ui.dp(this, 12)));
        msg.setPadding(Ui.dp(this, 24), Ui.dp(this, 16), Ui.dp(this, 24), Ui.dp(this, 16));
        msg.setGravity(Gravity.CENTER);
        msg.setVisibility(View.GONE);
        root.addView(msg, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));

        menu = new LinearLayout(this);
        menu.setGravity(Gravity.CENTER);
        menu.setBackground(Ui.round(0xE00B1430, Ui.dp(this, 16)));
        menu.setPadding(Ui.dp(this, 12), Ui.dp(this, 8), Ui.dp(this, 12), Ui.dp(this, 8));
        bRec = Ui.button(this, "⏺ Snimaj kanal");
        bRec.setBackground(Ui.selector(this, 0xFFB71C1C));
        bRec.setOnClickListener(v -> { toggleRecord(); bumpMenu(); });
        menu.addView(bRec);
        bFav = Ui.button(this, "★ Omiljeni");
        bFav.setOnClickListener(v -> {
            if (channel == null) return;
            boolean f = store.toggleFavorite(channel.url);
            toast(f ? "Dodano u omiljene" : "Uklonjeno iz omiljenih");
            updateMenu(); bumpMenu();
        });
        menu.addView(bFav);
        TextView bBack = Ui.button(this, "⟲ Unazad 7 dana");
        bBack.setOnClickListener(v -> {
            Intent i = new Intent(this, CatchupActivity.class);
            if (channel != null) i.putExtra("url", channel.url);
            startActivity(i);
            closeMenu();
        });
        menu.addView(bBack);
        TextView bLive = Ui.button(this, "● Uživo");
        bLive.setOnClickListener(v -> { if (channel != null) { archiveStart = -1; play(); } closeMenu(); });
        menu.addView(bLive);
        TextView bSch = Ui.button(this, "⏲ Zakaži snimanje");
        bSch.setOnClickListener(v -> {
            Intent i = new Intent(this, ScheduleActivity.class);
            if (channel != null) i.putExtra("url", channel.url);
            startActivity(i);
            closeMenu();
        });
        menu.addView(bSch);
        TextView bZoom = Ui.button(this, "⛶ Slika");
        bZoom.setOnClickListener(v -> { cycleZoom(); bumpMenu(); });
        menu.addView(bZoom);
        TextView bList = Ui.button(this, "☰ Kanali");
        bList.setOnClickListener(v -> finish());
        menu.addView(bList);
        menu.setVisibility(View.GONE);
        FrameLayout.LayoutParams mlp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        mlp.setMargins(0, 0, 0, Ui.dp(this, 30));
        root.addView(menu, mlp);

        setContentView(root);
    }

    private void buildPlayer() {
        DefaultLoadControl lc = new DefaultLoadControl.Builder()
                .setBufferDurationsMs(20000, 60000, 3000, 6000)
                .build();
        player = new ExoPlayer.Builder(this).setLoadControl(lc).build();
        view.setPlayer(player);
        player.addListener(new Player.Listener() {
            @Override public void onPlayerError(PlaybackException error) {
                if (retries < 4) {
                    retries++;
                    showMsg("Veza je prekinuta, pokušavam ponovo… (" + retries + "/4)");
                    h.postDelayed(() -> {
                        if (filePath != null) playFile(filePath); else play();
                    }, 2500);
                } else {
                    showMsg("Kanal trenutno ne radi.\nPokušajte drugi kanal (strelica gore/dolje).");
                }
            }
            @Override public void onPlaybackStateChanged(int state) {
                if (state == Player.STATE_READY) { retries = 0; msg.setVisibility(View.GONE); }
                if (state == Player.STATE_ENDED && archiveStart > 0) showMsg("Kraj snimka iz arhive.");
            }
        });
    }

    private void play() {
        if (channel == null) return;
        String ua = channel.userAgent != null ? channel.userAgent : store.userAgent();
        String url = channel.url;
        if (archiveStart > 0) {
            long now = System.currentTimeMillis() / 1000;
            long dur = Math.max(600, Math.min(4 * 3600, now - archiveStart));
            url = Catchup.build(channel, archiveStart, dur);
        } else {
            store.setLastChannel(channel.url);
        }
        Map<String, String> headers = new HashMap<>();
        if (channel.referer != null) headers.put("Referer", channel.referer);
        DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory()
                .setUserAgent(ua)
                .setAllowCrossProtocolRedirects(true)
                .setConnectTimeoutMs(15000)
                .setReadTimeoutMs(20000)
                .setDefaultRequestProperties(headers.isEmpty() ? Collections.emptyMap() : headers);
        DefaultMediaSourceFactory msf = new DefaultMediaSourceFactory(new DefaultDataSource.Factory(this, http));
        MediaItem.Builder mi = new MediaItem.Builder().setUri(Uri.parse(url));
        String low = url.toLowerCase(Locale.ROOT);
        if (low.contains(".m3u8") || low.contains("type=m3u") || low.contains("/hls/")) mi.setMimeType(MimeTypes.APPLICATION_M3U8);
        player.setMediaSource(msf.createMediaSource(mi.build()));
        player.prepare();
        player.setPlayWhenReady(true);
        showInfo();
        updateMenu();
    }

    private void playFile(String path) {
        player.setMediaItem(MediaItem.fromUri(Uri.fromFile(new File(path))));
        player.prepare();
        player.setPlayWhenReady(true);
        info.setText("▶ " + new File(path).getName() + "\n◀ ▶ premotavanje 30 s · OK pauza");
        info.setVisibility(View.VISIBLE);
        h.removeCallbacks(hideInfo);
        h.postDelayed(hideInfo, 5000);
        bRec.setVisibility(View.GONE);
        bFav.setVisibility(View.GONE);
    }

    private void showInfo() {
        StringBuilder s = new StringBuilder();
        if (index >= 0) s.append(index + 1).append(".  ");
        s.append(channel.name);
        if (!channel.categories.isEmpty()) s.append("   ·   ").append(channel.categories.get(0));
        if (archiveStart > 0) {
            SimpleDateFormat f = new SimpleDateFormat("EEE dd.MM. 'u' HH:mm", new Locale("bs"));
            s.append("\n⟲ ARHIVA od ").append(f.format(new Date(archiveStart * 1000))).append("   ◀ ▶ premotavanje");
        } else {
            s.append("\n● UŽIVO");
            if (channel.hasArchive()) s.append("   ·   arhiva ").append(channel.catchupDays).append(" dana");
        }
        s.append("\nOK = meni   ▲▼ = kanali");
        info.setText(s.toString());
        info.setVisibility(View.VISIBLE);
        h.removeCallbacks(hideInfo);
        h.postDelayed(hideInfo, 5000);
    }

    private void showMsg(String m) {
        msg.setText(m);
        msg.setVisibility(View.VISIBLE);
    }

    private void zap(int dir) {
        if (Repo.current.isEmpty() || filePath != null) return;
        index = (index + dir + Repo.current.size()) % Repo.current.size();
        channel = Repo.current.get(index);
        archiveStart = -1;
        retries = 0;
        msg.setVisibility(View.GONE);
        play();
    }

    private void toggleRecord() {
        if (channel == null) return;
        if (archiveStart > 0) { toast("Snima se samo program uživo. Prebacite na ● Uživo."); return; }
        if (RecordService.isRecording(channel.url)) {
            RecordService.stop(this, channel.url);
            toast("Snimanje zaustavljeno. Snimak je u „Moji snimci”.");
        } else {
            RecordService.start(this, channel, 0);
            toast("⏺ Snimanje počelo: " + channel.name);
        }
        h.postDelayed(this::updateMenu, 300);
    }

    private void updateMenu() {
        if (channel == null) return;
        bRec.setText(RecordService.isRecording(channel.url) ? "⏹ Zaustavi snimanje" : "⏺ Snimaj kanal");
        bFav.setText(store.isFavorite(channel.url) ? "★ Ukloni iz omiljenih" : "☆ Dodaj u omiljene");
    }

    private void updateRecBadge() {
        int n = RecordService.activeCount();
        if (n == 0) { recBadge.setVisibility(View.GONE); return; }
        String t;
        if (channel != null && RecordService.isRecording(channel.url)) {
            t = "● SNIMA  " + RecordService.elapsed(channel.url);
        } else {
            t = "● SNIMA (" + n + ")";
        }
        recBadge.setText(t);
        recBadge.setVisibility(View.VISIBLE);
        if (menu.getVisibility() == View.VISIBLE) updateMenu();
    }

    private void cycleZoom() {
        zoom = (zoom + 1) % 3;
        int[] modes = {AspectRatioFrameLayout.RESIZE_MODE_FIT, AspectRatioFrameLayout.RESIZE_MODE_ZOOM, AspectRatioFrameLayout.RESIZE_MODE_FILL};
        String[] names = {"Normalno", "Uvećano", "Razvučeno"};
        view.setResizeMode(modes[zoom]);
        toast("Slika: " + names[zoom]);
    }

    private void openMenu() {
        updateMenu();
        menu.setVisibility(View.VISIBLE);
        (filePath != null ? menu.getChildAt(menu.getChildCount() - 1) : bRec).requestFocus();
        bumpMenu();
        if (channel != null) showInfo();
    }

    private void bumpMenu() {
        h.removeCallbacks(hideMenu);
        h.postDelayed(hideMenu, 8000);
    }

    private void closeMenu() {
        menu.setVisibility(View.GONE);
        view.requestFocus();
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (menu.getVisibility() == View.VISIBLE && e.getAction() == KeyEvent.ACTION_DOWN) bumpMenu();
        return super.dispatchKeyEvent(e);
    }

    @Override
    public boolean onKeyDown(int code, KeyEvent e) {
        boolean menuOpen = menu.getVisibility() == View.VISIBLE;
        if (code == KeyEvent.KEYCODE_BACK && menuOpen) { closeMenu(); return true; }
        if (code == KeyEvent.KEYCODE_MEDIA_RECORD || code == KeyEvent.KEYCODE_PROG_RED) { toggleRecord(); return true; }
        if (code == KeyEvent.KEYCODE_CHANNEL_UP || code == KeyEvent.KEYCODE_PAGE_UP) { zap(1); return true; }
        if (code == KeyEvent.KEYCODE_CHANNEL_DOWN || code == KeyEvent.KEYCODE_PAGE_DOWN) { zap(-1); return true; }
        if (!menuOpen) {
            switch (code) {
                case KeyEvent.KEYCODE_DPAD_UP: zap(1); return true;
                case KeyEvent.KEYCODE_DPAD_DOWN: zap(-1); return true;
                case KeyEvent.KEYCODE_DPAD_LEFT:
                case KeyEvent.KEYCODE_MEDIA_REWIND:
                    if (canSeek()) { player.seekTo(Math.max(0, player.getCurrentPosition() - 30000)); toast("◀ 30 s"); }
                    else showInfo();
                    return true;
                case KeyEvent.KEYCODE_DPAD_RIGHT:
                case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:
                    if (canSeek()) { player.seekTo(player.getCurrentPosition() + 30000); toast("30 s ▶"); }
                    else showInfo();
                    return true;
                case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
                    player.setPlayWhenReady(!player.getPlayWhenReady());
                    return true;
                case KeyEvent.KEYCODE_DPAD_CENTER:
                case KeyEvent.KEYCODE_ENTER:
                case KeyEvent.KEYCODE_MENU:
                    if (filePath != null && code != KeyEvent.KEYCODE_MENU) {
                        player.setPlayWhenReady(!player.getPlayWhenReady());
                    } else {
                        openMenu();
                    }
                    return true;
                case KeyEvent.KEYCODE_INFO:
                    if (channel != null) showInfo();
                    return true;
            }
        }
        return super.onKeyDown(code, e);
    }

    private boolean canSeek() {
        return filePath != null || archiveStart > 0;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        long a = i.getLongExtra("archiveStart", -1);
        String url = i.getStringExtra("url");
        Channel c = url == null ? null : Repo.byUrl(url);
        if (c != null) {
            channel = c;
            index = Repo.current.indexOf(c);
            archiveStart = a;
            filePath = null;
            retries = 0;
            play();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (player != null) player.setPlayWhenReady(false);
    }

    @Override
    protected void onStart() {
        super.onStart();
        if (player != null && player.getPlaybackState() != Player.STATE_IDLE) player.setPlayWhenReady(true);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        h.removeCallbacksAndMessages(null);
        if (player != null) player.release();
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }
}
