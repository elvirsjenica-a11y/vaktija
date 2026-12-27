package ba.dubnice.elvirtv;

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
    private String vodUrl, vodTitle;
    /** Epizode za automatski nastavak sljedeće. */
    public static java.util.List<Vod.Episode> episodes;
    public static int episodeIndex = -1;
    private int saveCount = 0;
    private LinearLayout vodMenu;
    private TextView bPause;
    private int retries = 0;
    private int zoom = 0;

    private final Runnable hideInfo = () -> info.setVisibility(View.GONE);
    private final Runnable hideMenu = this::closeMenu;
    private final Runnable tick = new Runnable() {
        @Override public void run() {
            updateRecBadge();
            if (vodUrl != null && ++saveCount % 10 == 0) savePos();
            h.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        store = new Store(this);
        buildUi();
        buildPlayer();

        Intent i = getIntent();
        filePath = i.getStringExtra("file");
        archiveStart = i.getLongExtra("archiveStart", -1);
        vodUrl = i.getStringExtra("vodUrl");
        vodTitle = i.getStringExtra("title");
        if (vodUrl != null) {
            playVod(true);
        } else if (filePath != null) {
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

    /** Sakrij trake telefona da slika bude preko cijelog ekrana. */
    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        view = new PlayerView(this);
        view.setUseController(false);
        view.setKeepScreenOn(true);
        view.setShowBuffering(PlayerView.SHOW_BUFFERING_ALWAYS);
        root.addView(view, new FrameLayout.LayoutParams(-1, -1));

        info = Ui.label(this, "", 17, Color.WHITE);
        info.setTypeface(Typeface.DEFAULT_BOLD);
        info.setBackground(Ui.round(0xD915232E, Ui.dp(this, 12)));
        info.setPadding(Ui.dp(this, 20), Ui.dp(this, 12), Ui.dp(this, 20), Ui.dp(this, 12));
        FrameLayout.LayoutParams ilp = new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.START);
        ilp.setMargins(Ui.dp(this, 30), Ui.dp(this, 24), 0, 0);
        root.addView(info, ilp);

        // prozirni sloj za prst: lijevo/desno = kanali, dodir = meni
        View touch = new View(this);
        final android.view.GestureDetector gd = new android.view.GestureDetector(this, new android.view.GestureDetector.SimpleOnGestureListener() {
            @Override public boolean onDown(android.view.MotionEvent e) { return true; }
            @Override public boolean onSingleTapUp(android.view.MotionEvent e) {
                if (menu.getVisibility() == View.VISIBLE || vodMenu.getVisibility() == View.VISIBLE) closeMenu(); else openMenu();
                return true;
            }
            @Override public boolean onFling(android.view.MotionEvent a, android.view.MotionEvent b, float vx, float vy) {
                if (a == null || b == null) return false;
                float dx = b.getX() - a.getX(), dy = b.getY() - a.getY();
                if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > Ui.dp(PlayerActivity.this, 60)) {
                    if (media() || archiveStart > 0) seekBy(dx > 0 ? 30000 : -30000);
                    else zap(dx > 0 ? 1 : -1);
                    return true;
                }
                if (media() && Math.abs(dy) > Ui.dp(PlayerActivity.this, 60)) { seekBy(dy < 0 ? 300000 : -300000); return true; }
                return false;
            }
        });
        touch.setOnTouchListener((v, e) -> gd.onTouchEvent(e));
        root.addView(touch, new FrameLayout.LayoutParams(-1, -1));

        recBadge = Ui.label(this, "● Snimanje", 18, Color.WHITE);
        recBadge.setTypeface(Typeface.DEFAULT_BOLD);
        recBadge.setBackground(Ui.round(0xEEE53935, Ui.dp(this, 22)));
        recBadge.setPadding(Ui.dp(this, 16), Ui.dp(this, 8), Ui.dp(this, 16), Ui.dp(this, 8));
        recBadge.setElevation(Ui.dp(this, 8));
        recBadge.setClickable(true);
        recBadge.setOnClickListener(v -> { if (RecordService.isRecording(channel.url)) RecordMenu.show(this, channel); else toggleRecord(); });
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
        menu.setBackground(Ui.round(0xE615232E, Ui.dp(this, 16)));
        menu.setPadding(Ui.dp(this, 12), Ui.dp(this, 8), Ui.dp(this, 12), Ui.dp(this, 8));
        bRec = Ui.button(this, "● Snimaj kanal");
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
        TextView bBack = Ui.button(this, "▤ TV program");
        bBack.setOnClickListener(v -> {
            Intent i = new Intent(this, GuideActivity.class);
            if (channel != null) i.putExtra("url", channel.url);
            startActivity(i);
            closeMenu();
        });
        menu.addView(bBack);
        TextView bLive = Ui.button(this, "▶ Uživo");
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

        vodMenu = new LinearLayout(this);
        vodMenu.setGravity(Gravity.CENTER);
        vodMenu.setBackground(Ui.round(0xE615232E, Ui.dp(this, 16)));
        vodMenu.setPadding(Ui.dp(this, 12), Ui.dp(this, 8), Ui.dp(this, 12), Ui.dp(this, 8));
        bPause = Ui.button(this, "⏸ Pauza");
        bPause.setOnClickListener(v -> { player.setPlayWhenReady(!player.getPlayWhenReady()); showProgress(); bumpMenu(); bPause.setText(player.getPlayWhenReady() ? "⏸ Pauza" : "▶ Nastavi"); });
        vodMenu.addView(bPause);
        TextView bBack10 = Ui.button(this, "⏪ 5 min");
        bBack10.setOnClickListener(v -> { seekBy(-300000); bumpMenu(); });
        vodMenu.addView(bBack10);
        TextView bFwd10 = Ui.button(this, "5 min ⏩");
        bFwd10.setOnClickListener(v -> { seekBy(300000); bumpMenu(); });
        vodMenu.addView(bFwd10);
        TextView bStart = Ui.button(this, "⏮ Od početka");
        bStart.setOnClickListener(v -> { player.seekTo(0); showProgress(); bumpMenu(); });
        vodMenu.addView(bStart);
        TextView bNext = Ui.button(this, "⏭ Sljedeća epizoda");
        bNext.setOnClickListener(v -> { closeMenu(); nextEpisode(); });
        bNext.setTag("next");
        vodMenu.addView(bNext);
        TextView bZoom2 = Ui.button(this, "⛶ Slika");
        bZoom2.setOnClickListener(v -> { cycleZoom(); bumpMenu(); });
        vodMenu.addView(bZoom2);
        TextView bOut = Ui.button(this, "☰ Nazad");
        bOut.setOnClickListener(v -> finish());
        vodMenu.addView(bOut);
        vodMenu.setVisibility(View.GONE);
        FrameLayout.LayoutParams vlp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        vlp.setMargins(0, 0, 0, Ui.dp(this, 30));
        root.addView(scroll(vodMenu), vlp);

        FrameLayout.LayoutParams mlp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        mlp.setMargins(0, 0, 0, Ui.dp(this, 30));
        root.addView(scroll(menu), mlp);

        setContentView(root);
    }

    /** Na telefonu dugmad ne stanu u red, pa se meni može pomjerati prstom. */
    private View scroll(View v) {
        android.widget.HorizontalScrollView s = new android.widget.HorizontalScrollView(this);
        s.setHorizontalScrollBarEnabled(false);
        s.addView(v);
        return s;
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
                        if (vodUrl != null) playVod(false); else if (filePath != null) playFile(filePath); else play();
                    }, 2500);
                } else {
                    showMsg(archiveStart > 0 ? "Ovaj program se ne može gledati unazad.\nServer možda ne čuva snimke za ovaj kanal." : media() ? "Ovaj video se trenutno ne može pustiti." : "Kanal trenutno ne radi. Pokušajte drugi kanal.");
                }
            }
            @Override public void onPlaybackStateChanged(int state) {
                if (state == Player.STATE_READY) { retries = 0; msg.setVisibility(View.GONE); }
                // uživo nema kraja: server je prekinuo vezu, spoji se ponovo
                if (state == Player.STATE_ENDED && archiveStart <= 0 && !media()) h.postDelayed(() -> { if (!isFinishing() && archiveStart <= 0) play(); }, 1500);
                if (state == Player.STATE_ENDED && archiveStart > 0) showMsg("Kraj snimka iz arhive.");
                if (state == Player.STATE_ENDED && vodUrl != null) {
                    clearPos();
                    if (hasNext()) nextEpisode(); else showMsg("Kraj. Pritisnite Nazad za povratak.");
                }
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
        updateRecBadge();
    }

    private void playVod(boolean resume) {
        String ua = store.userAgent();
        DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory()
                .setUserAgent(ua).setAllowCrossProtocolRedirects(true)
                .setConnectTimeoutMs(15000).setReadTimeoutMs(25000);
        DefaultMediaSourceFactory msf = new DefaultMediaSourceFactory(new DefaultDataSource.Factory(this, http));
        MediaItem.Builder mi = new MediaItem.Builder().setUri(Uri.parse(vodUrl));
        if (vodUrl.toLowerCase(Locale.ROOT).contains(".m3u8")) mi.setMimeType(MimeTypes.APPLICATION_M3U8);
        long pos = resume ? store.getLong("pos:" + vodUrl.hashCode(), 0) : player.getCurrentPosition();
        player.setMediaSource(msf.createMediaSource(mi.build()));
        player.prepare();
        if (pos > 60000) {
            player.seekTo(pos);
            if (resume) toast("Nastavljam od " + time(pos));
        }
        player.setPlayWhenReady(true);
        bRec.setVisibility(View.GONE);
        info.setText("▶ " + vodTitle + "\nOK = meni · ◀ ▶ 30 s · ▲ ▼ 5 min");
        info.setVisibility(View.VISIBLE);
        h.removeCallbacks(hideInfo);
        h.postDelayed(hideInfo, 5000);
    }

    private boolean hasNext() {
        return episodes != null && episodeIndex >= 0 && episodeIndex + 1 < episodes.size();
    }

    private void nextEpisode() {
        if (!hasNext()) { toast("Ovo je zadnja epizoda."); return; }
        savePos();
        episodeIndex++;
        Vod.Episode e = episodes.get(episodeIndex);
        vodUrl = e.url;
        String show = vodTitle != null && vodTitle.contains(" · S") ? vodTitle.substring(0, vodTitle.indexOf(" · S")) : (vodTitle == null ? "" : vodTitle);
        vodTitle = show + " · S" + e.season + " E" + e.num;
        retries = 0;
        msg.setVisibility(View.GONE);
        playVod(true);
    }

    private void savePos() {
        if (vodUrl == null || player == null) return;
        long p = player.getCurrentPosition(), d = player.getDuration();
        if (d > 0 && p > d - 120000) clearPos();
        else if (p > 60000) store.putLong("pos:" + vodUrl.hashCode(), p);
    }

    private void clearPos() { if (vodUrl != null) store.putLong("pos:" + vodUrl.hashCode(), 0); }

    private void seekBy(long ms) {
        long d = player.getDuration();
        long t = Math.max(0, player.getCurrentPosition() + ms);
        if (d > 0) t = Math.min(t, d - 1000);
        player.seekTo(t);
        showProgress();
    }

    private void showProgress() {
        long p = player.getCurrentPosition(), d = player.getDuration();
        String t = (vodTitle != null ? vodTitle : (filePath != null ? new File(filePath).getName() : "")) + "\n"
                + (player.getPlayWhenReady() ? "▶ " : "⏸ ") + time(p) + (d > 0 ? " / " + time(d) : "");
        info.setText(t);
        info.setVisibility(View.VISIBLE);
        h.removeCallbacks(hideInfo);
        h.postDelayed(hideInfo, 4000);
    }

    private static String time(long ms) {
        long s = ms / 1000;
        return s >= 3600 ? String.format(Locale.ROOT, "%d:%02d:%02d", s / 3600, (s / 60) % 60, s % 60)
                : String.format(Locale.ROOT, "%d:%02d", s / 60, s % 60);
    }

    private boolean media() { return filePath != null || vodUrl != null; }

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
        if (!channel.group.isEmpty()) s.append("   ·   ").append(channel.group);
        if (archiveStart > 0) {
            SimpleDateFormat f = new SimpleDateFormat("EEE dd.MM. 'u' HH:mm", new Locale("bs"));
            s.append("\n⟲ ARHIVA od ").append(f.format(new Date(archiveStart * 1000))).append("   ◀ ▶ premotavanje");
        } else {
            s.append("\n● UŽIVO");
            Epg.Prog p = Epg.now(channel);
            if (p != null) s.append("   ").append(Epg.hm(p.start)).append("  ").append(p.title);
            Epg.Prog nx = p == null ? null : Epg.after(channel, p);
            if (nx != null) s.append("\nSlijedi: ").append(Epg.hm(nx.start)).append("  ").append(nx.title);
            if (channel.hasArchive()) s.append("   ·   arhiva ").append(channel.catchupDays).append(" dana");
        }
        s.append(tv() ? "\nOK = meni   ▲▼ = kanali" : "\nDodir = meni   ·   prevuci lijevo/desno = drugi kanal");
        info.setText(s.toString());
        info.setVisibility(View.VISIBLE);
        h.removeCallbacks(hideInfo);
        h.postDelayed(hideInfo, 5000);
    }

    private boolean tv() {
        return !getPackageManager().hasSystemFeature("android.hardware.touchscreen");
    }

    private void showMsg(String m) {
        msg.setText(m);
        msg.setVisibility(View.VISIBLE);
    }

    private void zap(int dir) {
        if (Repo.current.isEmpty() || media()) return;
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
            toast("● Snimanje počelo: " + channel.name);
        }
        h.postDelayed(this::updateMenu, 300);
    }

    private void updateMenu() {
        if (channel == null) return;
        bRec.setText(RecordService.isRecording(channel.url) ? "⏹ Zaustavi snimanje" : "● Snimaj kanal");
        bFav.setText(store.isFavorite(channel.url) ? "★ Ukloni iz omiljenih" : "☆ Dodaj u omiljene");
    }

    private boolean blink;

    private void updateRecBadge() {
        boolean live = channel != null && archiveStart <= 0 && !media();
        if (!live || (!RecordService.isRecording(channel.url) && menu.getVisibility() != View.VISIBLE)) { recBadge.setVisibility(View.GONE); return; }
        int n = RecordService.activeCount();
        String t;
        if (RecordService.isRecording(channel.url)) {
            blink = !blink;
            t = (RecordService.isPaused(channel.url) ? "❚❚ PAUZA " : (blink ? "● " : "○ ") + "SNIMA ") + RecordService.elapsed(channel.url);
            recBadge.setBackground(Ui.round(blink ? 0xFFE53935 : 0xFFB71C1C, Ui.dp(this, 22)));
        } else {
            t = "● Snimanje" + (n > 0 ? "  (" + n + ")" : "");
            recBadge.setBackground(Ui.round(0xEEE53935, Ui.dp(this, 22)));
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
        if (media()) {
            bPause.setText(player.getPlayWhenReady() ? "⏸ Pauza" : "▶ Nastavi");
            View nx = vodMenu.findViewWithTag("next");
            if (nx != null) nx.setVisibility(hasNext() ? View.VISIBLE : View.GONE);
            vodMenu.setVisibility(View.VISIBLE);
            bPause.requestFocus();
            bumpMenu();
            showProgress();
            return;
        }
        updateMenu();
        menu.setVisibility(View.VISIBLE);
        updateRecBadge();
        bRec.requestFocus();
        bumpMenu();
        if (channel != null) showInfo();
    }

    private void bumpMenu() {
        h.removeCallbacks(hideMenu);
        h.postDelayed(hideMenu, 8000);
    }

    private void closeMenu() {
        menu.setVisibility(View.GONE);
        vodMenu.setVisibility(View.GONE);
        updateRecBadge();
        view.requestFocus();
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if ((menu.getVisibility() == View.VISIBLE || vodMenu.getVisibility() == View.VISIBLE) && e.getAction() == KeyEvent.ACTION_DOWN) bumpMenu();
        return super.dispatchKeyEvent(e);
    }

    @Override
    public boolean onKeyDown(int code, KeyEvent e) {
        boolean menuOpen = menu.getVisibility() == View.VISIBLE || vodMenu.getVisibility() == View.VISIBLE;
        if (code == KeyEvent.KEYCODE_BACK && menuOpen) { closeMenu(); return true; }
        if (code == KeyEvent.KEYCODE_MEDIA_RECORD || code == KeyEvent.KEYCODE_PROG_RED) { toggleRecord(); return true; }
        if (code == KeyEvent.KEYCODE_CHANNEL_UP || code == KeyEvent.KEYCODE_PAGE_UP) { zap(1); return true; }
        if (code == KeyEvent.KEYCODE_CHANNEL_DOWN || code == KeyEvent.KEYCODE_PAGE_DOWN) { zap(-1); return true; }
        if (!menuOpen) {
            switch (code) {
                case KeyEvent.KEYCODE_DPAD_UP: if (media()) seekBy(300000); else zap(1); return true;
                case KeyEvent.KEYCODE_DPAD_DOWN: if (media()) seekBy(-300000); else zap(-1); return true;
                case KeyEvent.KEYCODE_DPAD_LEFT:
                case KeyEvent.KEYCODE_MEDIA_REWIND:
                    if (canSeek()) seekBy(-30000);
                    else showInfo();
                    return true;
                case KeyEvent.KEYCODE_DPAD_RIGHT:
                case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:
                    if (canSeek()) seekBy(30000);
                    else showInfo();
                    return true;
                case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
                    player.setPlayWhenReady(!player.getPlayWhenReady());
                    return true;
                case KeyEvent.KEYCODE_DPAD_CENTER:
                case KeyEvent.KEYCODE_ENTER:
                case KeyEvent.KEYCODE_MENU:
                    if (media() && code != KeyEvent.KEYCODE_MENU && vodUrl == null) {
                        player.setPlayWhenReady(!player.getPlayWhenReady());
                        showProgress();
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
        return media() || archiveStart > 0;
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
            vodUrl = null;
            retries = 0;
            play();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        savePos();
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
