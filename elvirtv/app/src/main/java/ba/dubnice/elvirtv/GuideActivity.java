package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/** Program jednog kanala po danima; prošle emisije se puštaju unazad ako server čuva arhivu. */
public class GuideActivity extends Activity {

    private Channel ch;
    private int day = 0;
    private List<Epg.Prog> items = new ArrayList<>();
    private RecyclerView list;
    private TextView bDay, empty;
    private boolean slots;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        ch = Repo.byUrl(getIntent().getStringExtra("url"));
        if (ch == null) { finish(); return; }
        if (b != null) day = b.getInt("day");
        LinearLayout root = W.col(this);
        root.setBackgroundColor(Ui.BG1);
        LinearLayout head = W.header(this, ch.name);
        head.addView(W.iconButton(this, R.drawable.ic_back, "Prethodni dan", Ui.ACCENT, v -> move(-1)));
        bDay = W.pillText(this, "");
        bDay.setMinWidth(W.dp(this, 96));
        bDay.setOnClickListener(v -> { day = 0; fill(); });
        head.addView(bDay);
        head.addView(W.iconButton(this, R.drawable.ic_next, "Sljedeći dan", Ui.ACCENT, v -> move(1)));
        root.addView(head);

        FrameLayout f = new FrameLayout(this);
        list = new RecyclerView(this);
        list.setLayoutManager(new LinearLayoutManager(this));
        list.setPadding(W.dp(this, 8), W.dp(this, 8), W.dp(this, 8), W.dp(this, 8));
        list.setClipToPadding(false);
        list.setAdapter(new Rows());
        f.addView(list, new FrameLayout.LayoutParams(-1, -1));
        empty = W.text(this, "", 16, Ui.DIM, false);
        empty.setGravity(Gravity.CENTER);
        empty.setPadding(W.dp(this, 32), 0, W.dp(this, 32), 0);
        f.addView(empty, new FrameLayout.LayoutParams(-1, -1));
        root.addView(f, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);

        if (Epg.all(ch).isEmpty()) {
            empty.setText("Učitavam program…");
            bDay.setText("DANAS");
            Epg.loadOne(this, ch, () -> { if (!isDestroyed()) fill(); });
        } else fill();
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); o.putInt("day", day); }

    private void move(int d) {
        int n = day + d;
        if (n < -7 || n > 2) { Toast.makeText(this, "Nema programa za taj dan.", Toast.LENGTH_SHORT).show(); return; }
        day = n;
        fill();
    }

    private static long midnight(int offset) {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, offset);
        c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis() / 1000;
    }

    private boolean canWatch(Epg.Prog p) {
        long now = System.currentTimeMillis() / 1000;
        if (p.start > now) return false;
        if (p.end > now) return true;
        return ch.hasArchive() && p.start > now - ch.catchupDays * 86400L;
    }

    private void fill() {
        bDay.setText(day == 0 ? "DANAS" : day == -1 ? "JUČER" : day == 1 ? "SUTRA"
                : new SimpleDateFormat("EEE dd.MM.", new Locale("bs")).format(new java.util.Date(midnight(day) * 1000 + 43200000L)).toUpperCase());
        long a = midnight(day), z = midnight(day + 1), now = System.currentTimeMillis() / 1000;
        List<Epg.Prog> all = Epg.all(ch);
        items = new ArrayList<>();
        for (Epg.Prog p : all) if (p.end > a && p.start < z) items.add(p);
        slots = all.isEmpty() && ch.hasArchive();
        if (slots) {
            // nema programa, ali server čuva snimke: ponudi po pola sata
            for (long t = a; t < z && t < now; t += 1800) {
                Epg.Prog p = new Epg.Prog();
                p.start = t; p.end = t + 1800; p.title = "Gledaj od " + Epg.hm(t);
                items.add(p);
            }
        }
        list.getAdapter().notifyDataSetChanged();
        empty.setText(!items.isEmpty() ? "" : all.isEmpty() ? "Za ovaj kanal nema TV programa.\n\nAko imate adresu programa (EPG), upišite je u kartici Više."
                : "Nema programa za ovaj dan.");
        int pos = 0;
        for (int i = 0; i < items.size(); i++) if (items.get(i).start <= now) pos = i;
        if (day != 0 && !slots) pos = 0;
        ((LinearLayoutManager) list.getLayoutManager()).scrollToPositionWithOffset(pos, W.dp(this, 90));
    }

    private void tap(Epg.Prog p) {
        long now = System.currentTimeMillis() / 1000;
        if (p.start > now) {
            int min = (int) Math.max(1, (p.end - p.start + 59) / 60);
            new AlertDialog.Builder(this).setTitle(p.title)
                    .setMessage("Počinje u " + Epg.hm(p.start) + " i traje " + min + " min. Želite li da se snimi?")
                    .setPositiveButton("Zakaži snimanje", (d, w) -> {
                        Schedules.add(this, ch, p.start * 1000, min + 5);
                        Toast.makeText(this, "Zakazano: " + p.title, Toast.LENGTH_LONG).show();
                    }).setNegativeButton("Zatvori", null).show();
        } else if (p.end > now && (slots || !ch.hasArchive())) {
            Play.channel(this, ch, null, slots ? p.start : -1);
        } else if (p.end > now) {
            new AlertDialog.Builder(this).setTitle(p.title).setItems(new String[]{"Gledaj uživo", "Gledaj od početka"},
                    (d, w) -> Play.channel(this, ch, null, w == 0 ? -1 : p.start)).show();
        } else if (canWatch(p)) {
            Play.channel(this, ch, null, p.start);
        } else {
            Toast.makeText(this, "Ovaj kanal nema gledanje unazad za to vrijeme.", Toast.LENGTH_LONG).show();
        }
    }

    static class H extends RecyclerView.ViewHolder {
        FrameLayout logo; TextView time, title; ProgressBar bar; View play;
        H(View v) { super(v); }
    }

    private class Rows extends RecyclerView.Adapter<H> {
        @Override public int getItemCount() { return items.size(); }

        @Override public H onCreateViewHolder(ViewGroup p, int t) {
            GuideActivity c = GuideActivity.this;
            LinearLayout v = W.row(c);
            v.setBackground(W.card(c, W.PAPER, 10));
            v.setPadding(W.dp(c, 7), W.dp(c, 7), W.dp(c, 12), W.dp(c, 7));
            H x = new H(v);
            x.logo = W.logo(c, 7);
            v.addView(x.logo, new LinearLayout.LayoutParams(W.dp(c, 78), W.dp(c, 54)));
            LinearLayout m = W.col(c);
            m.setPadding(W.dp(c, 11), 0, W.dp(c, 11), 0);
            LinearLayout r = W.row(c);
            r.setGravity(Gravity.TOP);
            x.time = W.text(c, "", 15, W.INK, true);
            r.addView(x.time);
            x.title = W.text(c, "", 15, W.INK, false);
            x.title.setMaxLines(2);
            x.title.setEllipsize(android.text.TextUtils.TruncateAt.END);
            x.title.setPadding(W.dp(c, 9), 0, 0, 0);
            r.addView(x.title, new LinearLayout.LayoutParams(0, -2, 1));
            m.addView(r);
            x.bar = W.bar(c);
            LinearLayout.LayoutParams bl = new LinearLayout.LayoutParams(-1, W.dp(c, 4));
            bl.topMargin = W.dp(c, 7);
            m.addView(x.bar, bl);
            v.addView(m, new LinearLayout.LayoutParams(0, -2, 1));
            x.play = W.playDot(c, 36);
            v.addView(x.play);
            RecyclerView.LayoutParams lp = new RecyclerView.LayoutParams(-1, -2);
            lp.bottomMargin = W.dp(c, 7);
            v.setLayoutParams(lp);
            v.setFocusable(true);
            return x;
        }

        @Override public void onBindViewHolder(H x, int i) {
            Epg.Prog p = items.get(i);
            long now = System.currentTimeMillis() / 1000;
            boolean on = p.start <= now && p.end > now, ok = canWatch(p);
            W.setLogo(x.logo, ch.name, p.icon.isEmpty() ? ch.logo : p.icon);
            x.time.setText(Epg.hm(p.start));
            x.title.setText(p.title);
            x.bar.setVisibility(slots ? View.GONE : View.VISIBLE);
            x.bar.setProgress(Epg.percent(p));
            x.itemView.setActivated(on);
            x.play.setVisibility(ok ? View.VISIBLE : View.INVISIBLE);
            int ink = p.start > now ? W.GREY : W.INK;
            x.time.setTextColor(ink);
            x.title.setTextColor(ink);
            x.itemView.setOnClickListener(v -> tap(p));
        }
    }
}
