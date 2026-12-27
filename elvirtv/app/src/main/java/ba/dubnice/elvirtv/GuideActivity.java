package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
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

/** Program jednog kanala: današnji dan i onoliko prošlih dana koliko lista dozvoljava. */
public class GuideActivity extends Activity {

    private Channel ch;
    private int day = 0;
    private List<Epg.Prog> items = new ArrayList<>();
    private RecyclerView list;
    private TextView empty, note;
    private LinearLayout chips;
    private android.widget.ImageView star;
    private int back;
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
        head.addView(W.iconButton(this, R.drawable.ic_play, "Gledaj uživo", 0xFFFFFFFF, v -> Play.channel(this, ch, null, -1)));
        star = W.iconButton(this, R.drawable.ic_star, "", 0xFFFFFFFF, v -> { new Store(this).toggleFavorite(ch.url); star(); });
        head.addView(star);
        head.addView(W.iconButton(this, R.drawable.ic_rec, "Snimaj kanal", RecordMenu.RED, v -> RecordMenu.show(this, ch)));
        root.addView(head);
        star();

        back = ch.hasArchive() ? Math.min(31, ch.catchupDays) : 0;
        chips = W.row(this);
        chips.setPadding(W.dp(this, 8), W.dp(this, 8), W.dp(this, 8), W.dp(this, 4));
        HorizontalScrollView hs = new HorizontalScrollView(this);
        hs.setHorizontalScrollBarEnabled(false);
        hs.addView(chips);
        root.addView(hs);
        for (int d = -back; d <= 2; d++) {
            final int k = d;
            TextView t = W.pillText(this, label(d));
            t.setTag(d);
            t.setOnClickListener(v -> { day = k; fill(); });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
            lp.rightMargin = W.dp(this, 8);
            chips.addView(t, lp);
        }
        if (day < -back) day = 0;
        hs.post(() -> { View v = chips.findViewWithTag(day); if (v != null) hs.scrollTo(Math.max(0, v.getLeft() - (hs.getWidth() - v.getWidth()) / 2), 0); });
        note = W.text(this, back > 0 ? "Unazad do " + PlayerActivity.days(back) + ". Dodirnite emisiju da je pustite." : "Lista ne čuva prošle emisije za ovaj kanal.", 14, 0xFFB4C4CE, false);
        note.setPadding(W.dp(this, 14), W.dp(this, 2), W.dp(this, 14), W.dp(this, 2));
        root.addView(note);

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

        List<Epg.Prog> have = Epg.all(ch);
        fill();
        // kanal nema program, ili nema program za sve dane koje lista čuva: pitaj server za taj kanal
        if (have.isEmpty() || (back > 0 && have.get(0).start > midnight(1 - back))) {
            if (items.isEmpty()) empty.setText("Učitavam program…");
            Epg.loadOne(this, ch, () -> { if (!isDestroyed() && (Epg.all(ch).size() != have.size() || items.isEmpty())) fill(); });
        }
    }

    private void star() {
        boolean f = new Store(this).isFavorite(ch.url);
        star.setImageTintList(android.content.res.ColorStateList.valueOf(f ? 0xFFFFC73A : 0xFFFFFFFF));
        star.setContentDescription(f ? "Ukloni iz omiljenih" : "Dodaj u omiljene");
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); o.putInt("day", day); }

    private static String label(int d) {
        return d == 0 ? "DANAS" : d == -1 ? "JUČER" : d == 1 ? "SUTRA"
                : new SimpleDateFormat("EEE dd.MM.", new Locale("bs")).format(new java.util.Date(midnight(d) * 1000 + 43200000L)).toUpperCase();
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
        for (int i = 0; i < chips.getChildCount(); i++) chips.getChildAt(i).setActivated(((Integer) chips.getChildAt(i).getTag()) == day);
        long a = midnight(day), z = midnight(day + 1), now = System.currentTimeMillis() / 1000;
        List<Epg.Prog> all = Epg.all(ch);
        items = new ArrayList<>();
        for (Epg.Prog p : all) if (p.end > a && p.start < z) items.add(p);
        slots = items.isEmpty() && ch.hasArchive() && day <= 0;
        if (slots) {
            // za ovaj dan nema programa, ali server čuva snimke: ponudi po pola sata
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
            Toast.makeText(this, "Lista ne čuva ovu emisiju, pa se ne može pustiti unazad.", Toast.LENGTH_LONG).show();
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
