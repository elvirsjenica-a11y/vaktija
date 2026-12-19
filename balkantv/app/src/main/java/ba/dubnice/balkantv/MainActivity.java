package ba.dubnice.balkantv;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Početni ekran: tri velika prozora – Uživo TV, Serije, Filmovi. */
public class MainActivity extends Activity {

    private Store store;
    private LinearLayout tLive, tSeries, tMovies;
    private TextView clock, status, bContinue;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable tick = new Runnable() {
        @Override public void run() {
            Date d = new Date();
            clock.setText(new SimpleDateFormat("HH:mm", Locale.ROOT).format(d) + "   "
                    + new SimpleDateFormat("EEEE, d. MMMM", new Locale("bs")).format(d));
            h.postDelayed(this, 15000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        store = new Store(this);
        installCrashLog();
        buildUi();
        showLastCrash();

        if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);

        if (!store.hasSource()) {
            status.setText("Dobrodošli! Prvo dodajte listu kanala od svog IPTV paketa (⚙ Postavke).");
            startActivity(new Intent(this, SettingsActivity.class));
            return;
        }
        final boolean first = b == null;
        status.setText("Učitavam kanale…");
        Repo.loadCacheAsync(this, () -> {
            updateCounts();
            if (first && store.autoplay() && Repo.byUrl(store.lastChannel()) != null) {
                Repo.current = new ArrayList<>(Repo.all);
                Intent i = new Intent(this, PlayerActivity.class);
                i.putExtra("url", store.lastChannel());
                startActivity(i);
            }
            refresh();
        });
    }

    /** Ako aplikacija padne, zapamti grešku da je pokažemo pri sljedećem otvaranju. */
    private void installCrashLog() {
        final Thread.UncaughtExceptionHandler old = Thread.getDefaultUncaughtExceptionHandler();
        final android.content.SharedPreferences p = getSharedPreferences("crash", MODE_PRIVATE);
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            try {
                java.io.StringWriter sw = new java.io.StringWriter();
                e.printStackTrace(new java.io.PrintWriter(sw));
                String txt = sw.toString();
                p.edit().putString("last", txt.length() > 1500 ? txt.substring(0, 1500) : txt).commit();
            } catch (Throwable ignored) { }
            if (old != null) old.uncaughtException(t, e);
        });
    }

    private void showLastCrash() {
        android.content.SharedPreferences p = getSharedPreferences("crash", MODE_PRIVATE);
        String last = p.getString("last", null);
        if (last == null) return;
        p.edit().remove("last").apply();
        new android.app.AlertDialog.Builder(this)
                .setTitle("Aplikacija se prošli put zatvorila zbog greške")
                .setMessage("Uslikajte ovu poruku i pošaljite je:\n\n" + last)
                .setPositiveButton("U redu", null).show();
    }

    private void refresh() {
        if (!store.hasSource()) return;
        status.setText("Osvježavam listu…");
        Repo.refresh(this, (ok, msg) -> {
            Vod.clear();
            status.setText(ok ? msg : "Lista nije osvježena: " + msg);
            updateCounts();
        });
    }

    @Override protected void onResume() { super.onResume(); h.post(tick); updateCounts(); }
    @Override protected void onPause() { super.onPause(); h.removeCallbacks(tick); }

    private void buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackground(Ui.bg());
        int p = Ui.dp(this, 34);
        root.setPadding(p, Ui.dp(this, 20), p, Ui.dp(this, 12));

        LinearLayout head = new LinearLayout(this);
        head.setGravity(Gravity.CENTER_VERTICAL);
        TextView t = Ui.label(this, "📺 Balkan TV", 36, Ui.TEXT);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        head.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
        clock = Ui.label(this, "", 22, Ui.TEXT);
        head.addView(clock);
        head.addView(RecordMenu.button(this));
        root.addView(head);

        // tri velika prozora
        LinearLayout tiles = new LinearLayout(this);
        tiles.setPadding(0, Ui.dp(this, 22), 0, Ui.dp(this, 16));
        tLive = Ui.bigTile(this, "📡", "Uživo TV", 0xFFE53935, 0xFF8E1B3A);
        tSeries = Ui.bigTile(this, "🎭", "Serije", 0xFF7E57C2, 0xFF3A1F86);
        tMovies = Ui.bigTile(this, "🎬", "Filmovi", 0xFFFFA726, 0xFFD84315);
        tLive.setOnClickListener(v -> startActivity(new Intent(this, LiveActivity.class)));
        tSeries.setOnClickListener(v -> openVod("series"));
        tMovies.setOnClickListener(v -> openVod("movie"));
        for (LinearLayout x : new LinearLayout[]{tLive, tSeries, tMovies}) {
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -1, 1);
            lp.setMargins(Ui.dp(this, 14), Ui.dp(this, 10), Ui.dp(this, 14), Ui.dp(this, 10));
            tiles.addView(x, lp);
        }
        root.addView(tiles, new LinearLayout.LayoutParams(-1, 0, 1));

        // donji red
        LinearLayout row = new LinearLayout(this);
        bContinue = Ui.button(this, "▶ Nastavi gledati");
        bContinue.setOnClickListener(v -> {
            Channel c = Repo.byUrl(store.lastChannel());
            if (c == null) { Toast.makeText(this, "Još niste gledali nijedan kanal", Toast.LENGTH_SHORT).show(); return; }
            Repo.current = new ArrayList<>(Repo.all);
            Intent i = new Intent(this, PlayerActivity.class);
            i.putExtra("url", c.url);
            startActivity(i);
        });
        row.addView(bContinue);
        TextView back = Ui.button(this, "⟲ Unazad 7 dana");
        back.setBackground(Ui.selector(this, 0xFF6A3FB5));
        back.setOnClickListener(v -> startActivity(new Intent(this, CatchupActivity.class)));
        row.addView(back);
        TextView rec = Ui.button(this, "⏺ Moji snimci");
        rec.setOnClickListener(v -> startActivity(new Intent(this, RecordingsActivity.class)));
        row.addView(rec);
        TextView sch = Ui.button(this, "⏲ Zakazana snimanja");
        sch.setOnClickListener(v -> startActivity(new Intent(this, ScheduleActivity.class)));
        row.addView(sch);
        TextView fav = Ui.button(this, "★ Omiljeni");
        fav.setOnClickListener(v -> {
            store.put("cat", "Omiljeni");
            startActivity(new Intent(this, LiveActivity.class));
        });
        row.addView(fav);
        TextView set = Ui.button(this, "⚙ Postavke");
        set.setOnClickListener(v -> startActivity(new Intent(this, SettingsActivity.class)));
        row.addView(set);
        TextView ref = Ui.button(this, "↻ Osvježi");
        ref.setOnClickListener(v -> refresh());
        row.addView(ref);
        HorizontalScrollView hs = new HorizontalScrollView(this);
        hs.setHorizontalScrollBarEnabled(false);
        hs.addView(row);
        root.addView(hs);

        LinearLayout foot = new LinearLayout(this);
        status = Ui.label(this, "", 14, Ui.DIM);
        foot.addView(status, new LinearLayout.LayoutParams(0, -2, 1));
        foot.addView(Ui.footer(this));
        root.addView(foot);

        setContentView(root);
        tLive.requestFocus();
    }

    private void openVod(String type) {
        Intent i = new Intent(this, VodActivity.class);
        i.putExtra("type", type);
        startActivity(i);
    }

    private void updateCounts() {
        int live = Repo.all.size();
        Ui.setSub(tLive, live > 0 ? live + " kanala · snimanje · unazad 7 dana" : "Dodajte listu u ⚙ Postavke");
        Ui.setSub(tSeries, count(Vod.series, "serija", "Serije iz vašeg paketa"));
        Ui.setSub(tMovies, count(Vod.movies, "filmova", "Filmovi iz vašeg paketa"));
        Channel c = Repo.byUrl(store.lastChannel());
        bContinue.setText(c == null ? "▶ Nastavi gledati" : "▶ Nastavi: " + c.name);
    }

    private static String count(Map<String, List<Vod.Item>> m, String word, String def) {
        if (m == null) return def;
        int n = 0;
        for (List<Vod.Item> l : m.values()) n += l.size();
        return n + " " + word + " · " + m.size() + " kategorija";
    }
}
