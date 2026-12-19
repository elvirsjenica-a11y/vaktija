package ba.dubnice.balkantv;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Sezone i epizode jedne serije. */
public class EpisodesActivity extends Activity {

    private Vod.Item show;
    private final List<Integer> seasons = new ArrayList<>();
    private Map<Integer, List<Vod.Episode>> data;
    private List<Vod.Episode> eps = new ArrayList<>();
    private TextAdapter aSeason, aEp;
    private ListView lSeason, lEp;
    private TextView status;
    private Store store;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        show = VodActivity.selected;
        if (show == null) { finish(); return; }
        store = new Store(this);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackground(Ui.bg());
        int p = Ui.dp(this, 24);
        root.setPadding(p, Ui.dp(this, 14), p, Ui.dp(this, 8));
        root.addView(Ui.title(this, "🎭 " + show.name));
        status = Ui.label(this, "Učitavam epizode…", 15, Ui.DIM);
        root.addView(status);

        LinearLayout body = new LinearLayout(this);
        body.setPadding(0, Ui.dp(this, 10), 0, 0);

        LinearLayout left = new LinearLayout(this);
        left.setOrientation(LinearLayout.VERTICAL);
        left.setGravity(Gravity.CENTER_HORIZONTAL);
        ImageView poster = new ImageView(this);
        poster.setScaleType(ImageView.ScaleType.FIT_CENTER);
        ImageLoader.load(poster, show.poster);
        left.addView(poster, new LinearLayout.LayoutParams(-1, Ui.dp(this, 220)));
        lSeason = list();
        aSeason = new TextAdapter(this, 19);
        lSeason.setAdapter(aSeason);
        left.addView(lSeason, new LinearLayout.LayoutParams(-1, 0, 1));
        body.addView(left, new LinearLayout.LayoutParams(0, -1, 1));

        lEp = list();
        aEp = new TextAdapter(this, 19);
        lEp.setAdapter(aEp);
        LinearLayout.LayoutParams ep = new LinearLayout.LayoutParams(0, -1, 2.6f);
        ep.setMargins(Ui.dp(this, 14), 0, 0, 0);
        body.addView(lEp, ep);
        root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(Ui.footer(this));
        setContentView(root);

        lSeason.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> pa, View v, int pos, long id) { showSeason(pos); }
            @Override public void onNothingSelected(AdapterView<?> pa) { }
        });
        lSeason.setOnItemClickListener((pa, v, pos, id) -> { showSeason(pos); lEp.requestFocus(); });
        lEp.setOnItemClickListener((pa, v, pos, id) -> play(pos));

        Vod.loadEpisodes(this, show, (m, err) -> {
            data = m;
            seasons.clear();
            List<String> l = new ArrayList<>();
            int total = 0;
            for (Map.Entry<Integer, List<Vod.Episode>> e : m.entrySet()) {
                seasons.add(e.getKey());
                l.add("Sezona " + e.getKey() + "  (" + e.getValue().size() + ")");
                total += e.getValue().size();
            }
            aSeason.set(l);
            if (err != null) { status.setText(err); return; }
            status.setText("Sezona: " + seasons.size() + " · epizoda: " + total + " · OK = gledaj (nastavlja gdje ste stali)");
            showSeason(0);
            lSeason.setSelection(0);
            lEp.requestFocus();
        });
    }

    private ListView list() {
        ListView l = new ListView(this);
        l.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 8)));
        l.setDrawSelectorOnTop(false);
        l.setDivider(null);
        l.setBackground(Ui.round(0x44000000, Ui.dp(this, 12)));
        return l;
    }

    private void showSeason(int pos) {
        if (data == null || pos < 0 || pos >= seasons.size()) return;
        eps = data.get(seasons.get(pos));
        List<String> l = new ArrayList<>();
        for (Vod.Episode e : eps) {
            long saved = store.getLong("pos:" + e.url.hashCode(), 0);
            l.add("▶  " + e.title + (saved > 60000 ? "   · nastavi od " + (saved / 60000) + " min" : ""));
        }
        aEp.set(l);
    }

    private void play(int pos) {
        PlayerActivity.episodes = new ArrayList<>(eps);
        PlayerActivity.episodeIndex = pos;
        Vod.Episode e = eps.get(pos);
        Intent i = new Intent(this, PlayerActivity.class);
        i.putExtra("vodUrl", e.url);
        i.putExtra("title", show.name + " · S" + e.season + " E" + e.num);
        startActivity(i);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (data != null) {
            int s = lSeason.getSelectedItemPosition();
            int e = lEp.getSelectedItemPosition();
            showSeason(Math.max(0, s));
            if (e >= 0) lEp.setSelection(e);
        }
    }
}
