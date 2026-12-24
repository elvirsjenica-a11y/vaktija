package ba.dubnice.elvirtv;

import android.app.Activity;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Sezone i epizode jedne serije. */
public class EpisodesActivity extends Activity {

    static Vod.Item selected;
    private Vod.Item show;
    private Map<Integer, List<Vod.Episode>> data;
    private int season = -1;
    private LinearLayout chips, eps;
    private TextView status;
    private Store store;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        show = selected;
        if (show == null) { finish(); return; }
        if (b != null) season = b.getInt("season", -1);
        store = new Store(this);
        LinearLayout root = W.col(this);
        root.setBackgroundColor(Ui.BG1);
        root.addView(W.header(this, show.name));
        HorizontalScrollView hs = new HorizontalScrollView(this);
        hs.setHorizontalScrollBarEnabled(false);
        chips = W.row(this);
        chips.setPadding(W.dp(this, 8), W.dp(this, 8), W.dp(this, 8), W.dp(this, 4));
        hs.addView(chips);
        root.addView(hs);
        status = W.text(this, "Učitavam epizode…", 16, Ui.DIM, false);
        status.setGravity(Gravity.CENTER);
        status.setPadding(W.dp(this, 24), W.dp(this, 24), W.dp(this, 24), W.dp(this, 24));
        root.addView(status);
        ScrollView sv = new ScrollView(this);
        eps = W.col(this);
        eps.setPadding(W.dp(this, 8), W.dp(this, 4), W.dp(this, 8), W.dp(this, 12));
        sv.addView(eps);
        root.addView(sv, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);

        Vod.loadEpisodes(this, show, (m, err) -> {
            if (isDestroyed()) return;
            if (err != null) { status.setText(err); return; }
            status.setVisibility(android.view.View.GONE);
            data = m;
            if (!m.containsKey(season)) season = m.keySet().iterator().next();
            fill();
        });
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); o.putInt("season", season); }
    @Override protected void onResume() { super.onResume(); if (data != null) fill(); }

    private void fill() {
        chips.removeAllViews();
        for (int s : data.keySet()) {
            TextView t = W.pillText(this, "Sezona " + s);
            t.setActivated(s == season);
            t.setOnClickListener(v -> { season = s; fill(); });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
            lp.rightMargin = W.dp(this, 8);
            chips.addView(t, lp);
        }
        eps.removeAllViews();
        List<Vod.Episode> l = data.get(season);
        for (int i = 0; i < l.size(); i++) {
            final int k = i;
            Vod.Episode e = l.get(i);
            long pos = store.getLong("pos:" + e.url.hashCode(), 0);
            LinearLayout r = W.row(this);
            r.setBackground(W.card(this, W.PAPER, 10));
            r.setPadding(W.dp(this, 14), W.dp(this, 10), W.dp(this, 12), W.dp(this, 10));
            LinearLayout t = W.col(this);
            TextView n = W.text(this, e.title, 16, W.INK, true);
            n.setMaxLines(2);
            t.addView(n);
            if (pos > 60000) t.addView(W.text(this, "Nastavi od " + pos / 60000 + ". minute", 13, 0xFF52626D, false));
            r.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
            r.addView(W.playDot(this, 38));
            r.setFocusable(true);
            r.setOnClickListener(v -> Play.movie(this, e.url, show.name + " · S" + e.season + " E" + e.num, new ArrayList<>(l), k));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
            lp.bottomMargin = W.dp(this, 7);
            eps.addView(r, lp);
        }
    }
}
