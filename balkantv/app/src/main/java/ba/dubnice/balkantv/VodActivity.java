package ba.dubnice.balkantv;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.BaseAdapter;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.GridView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Filmovi ili serije: kategorije lijevo, posteri desno. */
public class VodActivity extends Activity {

    private boolean isSeries;
    private Map<String, List<Vod.Item>> data;
    private final List<String> cats = new ArrayList<>();
    private List<Vod.Item> shown = new ArrayList<>();
    private TextAdapter catAdapter;
    private PosterAdapter posters;
    private ListView catList;
    private GridView grid;
    private TextView status;
    private String query;
    public static Vod.Item selected;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        isSeries = "series".equals(getIntent().getStringExtra("type"));

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackground(Ui.bg());
        int p = Ui.dp(this, 24);
        root.setPadding(p, Ui.dp(this, 14), p, Ui.dp(this, 8));

        LinearLayout head = new LinearLayout(this);
        head.setGravity(Gravity.CENTER_VERTICAL);
        head.addView(Ui.title(this, isSeries ? "🎭 Serije" : "🎬 Filmovi"), new LinearLayout.LayoutParams(0, -2, 1));
        TextView search = Ui.button(this, "🔍 Traži");
        search.setOnClickListener(v -> askSearch());
        head.addView(search);
        TextView reload = Ui.button(this, "↻ Osvježi");
        reload.setOnClickListener(v -> load(true));
        head.addView(reload);
        TextView live = Ui.button(this, "📡 Uživo TV");
        live.setOnClickListener(v -> { startActivity(new Intent(this, LiveActivity.class)); finish(); });
        head.addView(live);
        root.addView(head);

        status = Ui.label(this, "", 15, Ui.DIM);
        root.addView(status);

        LinearLayout body = new LinearLayout(this);
        body.setPadding(0, Ui.dp(this, 8), 0, 0);
        catList = new ListView(this);
        catList.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 8)));
        catList.setDrawSelectorOnTop(false);
        catList.setDivider(null);
        catList.setBackground(Ui.round(0x44000000, Ui.dp(this, 12)));
        catAdapter = new TextAdapter(this, 17);
        catList.setAdapter(catAdapter);
        catList.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> pa, View v, int pos, long id) { showCat(pos); }
            @Override public void onNothingSelected(AdapterView<?> pa) { }
        });
        catList.setOnItemClickListener((pa, v, pos, id) -> { showCat(pos); grid.requestFocus(); });
        body.addView(catList, new LinearLayout.LayoutParams(0, -1, 1));

        grid = new GridView(this);
        grid.setNumColumns(5);
        grid.setVerticalSpacing(Ui.dp(this, 6));
        grid.setHorizontalSpacing(Ui.dp(this, 6));
        grid.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 12)));
        grid.setDrawSelectorOnTop(false);
        grid.setPadding(Ui.dp(this, 10), 0, 0, 0);
        posters = new PosterAdapter();
        grid.setAdapter(posters);
        grid.setOnItemClickListener((pa, v, pos, id) -> open(shown.get(pos)));
        grid.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            View last;
            @Override public void onItemSelected(AdapterView<?> pa, View v, int pos, long id) {
                if (last != null) last.animate().scaleX(1f).scaleY(1f).setDuration(100).start();
                if (v != null) v.animate().scaleX(1.06f).scaleY(1.06f).setDuration(100).start();
                last = v;
            }
            @Override public void onNothingSelected(AdapterView<?> pa) { }
        });
        body.addView(grid, new LinearLayout.LayoutParams(0, -1, 3.4f));
        root.addView(body, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(Ui.footer(this));
        setContentView(root);
        load(false);
    }

    private void load(boolean force) {
        status.setText(isSeries ? "Učitavam serije…" : "Učitavam filmove…");
        Vod.Got<Map<String, List<Vod.Item>>> cb = (m, err) -> {
            data = m;
            cats.clear();
            List<String> labels = new ArrayList<>();
            int total = 0;
            for (List<Vod.Item> l : m.values()) total += l.size();
            if (total > 0) { cats.add(null); labels.add("Sve  (" + total + ")"); }
            for (Map.Entry<String, List<Vod.Item>> e : m.entrySet()) {
                cats.add(e.getKey());
                labels.add(e.getKey() + "  (" + e.getValue().size() + ")");
            }
            catAdapter.set(labels);
            if (err != null) {
                status.setText(err + (Vod.xtream(new Store(this)) ? "" : "\nSa Xtream prijavom (⚙ Postavke) filmovi i serije se učitavaju direktno sa servera."));
            } else {
                status.setText((isSeries ? "Serija: " : "Filmova: ") + total + " · OK = " + (isSeries ? "otvori seriju" : "gledaj"));
                showCat(cats.size() > 1 ? 1 : 0);
                catList.setSelection(cats.size() > 1 ? 1 : 0);
                catList.requestFocus();
            }
        };
        if (isSeries) Vod.loadSeries(this, force, cb); else Vod.loadMovies(this, force, cb);
    }

    private void showCat(int pos) {
        if (data == null || pos < 0 || pos >= cats.size()) return;
        query = null;
        String c = cats.get(pos);
        if (c == null) {
            List<Vod.Item> all = new ArrayList<>();
            for (List<Vod.Item> l : data.values()) all.addAll(l);
            shown = all;
        } else {
            shown = new ArrayList<>(data.get(c));
        }
        posters.notifyDataSetChanged();
        grid.setSelection(0);
    }

    private void askSearch() {
        if (data == null) return;
        EditText e = new EditText(this);
        e.setHint("Naziv " + (isSeries ? "serije" : "filma"));
        e.setSingleLine(true);
        new AlertDialog.Builder(this).setTitle("🔍 Traži").setView(e)
                .setPositiveButton("Traži", (d, w) -> {
                    String q = simple(e.getText().toString());
                    if (q.isEmpty()) return;
                    List<Vod.Item> r = new ArrayList<>();
                    for (List<Vod.Item> l : data.values())
                        for (Vod.Item it : l) if (simple(it.name).contains(q)) r.add(it);
                    shown = r;
                    query = e.getText().toString();
                    posters.notifyDataSetChanged();
                    status.setText("Rezultata za „" + query + "”: " + r.size());
                    if (!r.isEmpty()) grid.requestFocus();
                })
                .setNegativeButton("Odustani", null).show();
    }

    static String simple(String s) {
        String t = s.toLowerCase(Locale.ROOT).replace("đ", "dj");
        t = java.text.Normalizer.normalize(t, java.text.Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return t.replaceAll("[^a-z0-9]+", " ").trim();
    }

    private void open(Vod.Item it) {
        if (isSeries) {
            selected = it;
            startActivity(new Intent(this, EpisodesActivity.class));
        } else {
            PlayerActivity.episodes = null;
            PlayerActivity.episodeIndex = -1;
            Intent i = new Intent(this, PlayerActivity.class);
            i.putExtra("vodUrl", it.url);
            i.putExtra("title", it.name);
            startActivity(i);
        }
    }

    private class PosterAdapter extends BaseAdapter {
        @Override public int getCount() { return shown.size(); }
        @Override public Object getItem(int i) { return shown.get(i); }
        @Override public long getItemId(int i) { return i; }

        @Override
        public View getView(int pos, View cv, ViewGroup parent) {
            Context c = VodActivity.this;
            if (cv == null) {
                FrameLayout outer = new FrameLayout(c);
                int pad = Ui.dp(c, 4);
                outer.setPadding(pad, pad, pad, pad);
                LinearLayout card = new LinearLayout(c);
                card.setOrientation(LinearLayout.VERTICAL);
                card.setBackground(Ui.round(Ui.CARD, Ui.dp(c, 10)));
                ImageView iv = new ImageView(c);
                iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
                iv.setBackgroundColor(0xFF101A3A);
                iv.setId(1);
                card.addView(iv, new LinearLayout.LayoutParams(-1, Ui.dp(c, 190)));
                TextView name = Ui.label(c, "", 14, Color.WHITE);
                name.setMaxLines(2);
                name.setEllipsize(TextUtils.TruncateAt.END);
                name.setPadding(pad * 2, pad, pad * 2, 0);
                name.setId(2);
                card.addView(name);
                TextView extra = Ui.label(c, "", 12, Ui.ACCENT);
                extra.setPadding(pad * 2, 0, pad * 2, pad);
                extra.setId(3);
                card.addView(extra);
                TextView ph = Ui.label(c, "", 40, 0x55FFFFFF);
                ph.setGravity(Gravity.CENTER);
                ph.setId(4);
                outer.addView(card, new FrameLayout.LayoutParams(-1, Ui.dp(c, 262)));
                outer.addView(ph, new FrameLayout.LayoutParams(-1, Ui.dp(c, 190)));
                cv = outer;
            }
            Vod.Item it = shown.get(pos);
            ImageLoader.load((ImageView) cv.findViewById(1), it.poster);
            ((TextView) cv.findViewById(2)).setText(it.name);
            String r = it.rating == null || it.rating.isEmpty() || it.rating.equals("0") ? "" : "★ " + it.rating;
            ((TextView) cv.findViewById(3)).setText(r);
            ((TextView) cv.findViewById(4)).setText(it.poster == null || it.poster.isEmpty() ? (isSeries ? "🎭" : "🎬") : "");
            return cv;
        }
    }
}
