package ba.dubnice.balkantv;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.BaseAdapter;
import android.widget.FrameLayout;
import android.widget.GridView;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {

    private Store store;
    private GridView grid;
    private TextView status;
    private TextView btnContinue;
    private LinearLayout catRow;
    private final List<TextView> catButtons = new ArrayList<>();
    private String category = "Sve";
    private List<Channel> shown = new ArrayList<>();
    private ChannelAdapter adapter;

    private static final String[] TABS = {"Sve", "Omiljeni", Playlist.SRBIJA, Playlist.BOSNA,
            Playlist.HRVATSKA, Playlist.CRNA_GORA, Playlist.FILMSKI, "Arhiva", Playlist.OSTALO};

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        store = new Store(this);
        category = store.get("cat", "Sve");
        buildUi();
        Repo.loadCache(this);
        showCategory(category);

        if (Build.VERSION.SDK_INT >= 33) {
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
        }

        if (!store.hasSource()) {
            status.setText("Dobrodošli! Prvo dodajte svoju listu kanala (M3U link ili Xtream podatke od svog IPTV paketa).");
            startActivity(new Intent(this, SettingsActivity.class));
            return;
        }

        if (b == null && store.autoplay() && Repo.byUrl(store.lastChannel()) != null) {
            Repo.current = new ArrayList<>(Repo.all);
            Intent i = new Intent(this, PlayerActivity.class);
            i.putExtra("url", store.lastChannel());
            startActivity(i);
        }

        status.setText(Repo.all.isEmpty() ? "Učitavam listu kanala…" : "Osvježavam listu kanala…");
        Repo.refresh(this, (ok, msg) -> {
            status.setText(ok ? msg : "Lista nije osvježena: " + msg + (Repo.all.isEmpty() ? "" : " (prikazana je zadnja sačuvana)"));
            showCategory(category);
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateContinue();
        if (adapter != null) showCategory(category);
    }

    private void buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackground(Ui.bg());
        int p = Ui.dp(this, 22);
        root.setPadding(p, Ui.dp(this, 14), p, Ui.dp(this, 8));

        LinearLayout head = new LinearLayout(this);
        head.setGravity(Gravity.CENTER_VERTICAL);
        TextView t = Ui.title(this, "📺 Balkan TV");
        head.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
        head.addView(Ui.footer(this));
        root.addView(head);

        // prvi red: glavne radnje
        LinearLayout actions = new LinearLayout(this);
        btnContinue = Ui.button(this, "▶ Nastavi gledati");
        btnContinue.setOnClickListener(v -> {
            Channel c = Repo.byUrl(store.lastChannel());
            if (c == null) { toast("Još niste gledali nijedan kanal"); return; }
            Repo.current = new ArrayList<>(Repo.all);
            open(c.url, -1);
        });
        actions.addView(btnContinue);
        TextView back = Ui.button(this, "⟲ Unazad 7 dana");
        back.setTextColor(Color.WHITE);
        back.setBackground(Ui.selector(this, 0xFF6A3FB5));
        back.setOnClickListener(v -> startActivity(new Intent(this, CatchupActivity.class)));
        actions.addView(back);
        TextView rec = Ui.button(this, "⏺ Moji snimci");
        rec.setOnClickListener(v -> startActivity(new Intent(this, RecordingsActivity.class)));
        actions.addView(rec);
        TextView sch = Ui.button(this, "⏲ Zakazana snimanja");
        sch.setOnClickListener(v -> startActivity(new Intent(this, ScheduleActivity.class)));
        actions.addView(sch);
        TextView set = Ui.button(this, "⚙ Lista kanala");
        set.setOnClickListener(v -> startActivity(new Intent(this, SettingsActivity.class)));
        actions.addView(set);
        TextView ref = Ui.button(this, "↻ Osvježi");
        ref.setOnClickListener(v -> {
            status.setText("Osvježavam listu kanala…");
            Repo.refresh(this, (ok, msg) -> { status.setText(ok ? msg : "Greška: " + msg); showCategory(category); });
        });
        actions.addView(ref);
        HorizontalScrollView hs1 = new HorizontalScrollView(this);
        hs1.setHorizontalScrollBarEnabled(false);
        hs1.addView(actions);
        root.addView(hs1);

        // drugi red: kategorije
        catRow = new LinearLayout(this);
        for (String tab : TABS) {
            TextView c = Ui.button(this, tab);
            c.setTextSize(15);
            c.setOnClickListener(v -> showCategory(tab));
            c.setTag(tab);
            catButtons.add(c);
            catRow.addView(c);
        }
        HorizontalScrollView hs2 = new HorizontalScrollView(this);
        hs2.setHorizontalScrollBarEnabled(false);
        hs2.addView(catRow);
        root.addView(hs2);

        status = Ui.label(this, "", 14, Ui.DIM);
        status.setPadding(Ui.dp(this, 8), 0, 0, Ui.dp(this, 4));
        root.addView(status);

        grid = new GridView(this);
        grid.setNumColumns(6);
        grid.setVerticalSpacing(Ui.dp(this, 4));
        grid.setHorizontalSpacing(Ui.dp(this, 4));
        grid.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 12)));
        grid.setDrawSelectorOnTop(false);
        grid.setClipToPadding(false);
        grid.setPadding(Ui.dp(this, 6), Ui.dp(this, 6), Ui.dp(this, 6), Ui.dp(this, 6));
        adapter = new ChannelAdapter();
        grid.setAdapter(adapter);
        grid.setOnItemClickListener((parent, view, pos, id) -> {
            Repo.current = new ArrayList<>(shown);
            open(shown.get(pos).url, -1);
        });
        grid.setOnItemLongClickListener((parent, view, pos, id) -> {
            Channel c = shown.get(pos);
            boolean f = store.toggleFavorite(c.url);
            toast(f ? "★ Dodano u omiljene: " + c.name : "Uklonjeno iz omiljenih: " + c.name);
            adapter.notifyDataSetChanged();
            updateCounts();
            return true;
        });
        grid.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            View last;
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                if (last != null) last.animate().scaleX(1f).scaleY(1f).setDuration(100).start();
                if (view != null) view.animate().scaleX(1.06f).scaleY(1.06f).setDuration(100).start();
                last = view;
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {
                if (last != null) last.animate().scaleX(1f).scaleY(1f).setDuration(100).start();
                last = null;
            }
        });
        root.addView(grid, new LinearLayout.LayoutParams(-1, 0, 1));

        TextView hint = Ui.label(this, "Savjet: dugo pritisnite OK na kanalu da ga dodate u ★ Omiljene.", 12, Ui.DIM);
        root.addView(hint);

        setContentView(root);
        btnContinue.requestFocus();
    }

    private void updateContinue() {
        Channel c = Repo.byUrl(store.lastChannel());
        btnContinue.setText(c == null ? "▶ Nastavi gledati" : "▶ Nastavi: " + c.name);
    }

    private void showCategory(String cat) {
        category = cat;
        store.put("cat", cat);
        shown = Repo.filter(cat, store);
        adapter.notifyDataSetChanged();
        for (TextView b : catButtons) b.setSelected(cat.equals(b.getTag()));
        updateCounts();
        updateContinue();
        if (shown.isEmpty() && !Repo.all.isEmpty()) {
            if (cat.equals("Omiljeni")) status.setText("Nemate omiljenih kanala. Dugo pritisnite OK na kanalu da ga dodate.");
            else if (cat.equals("Arhiva")) status.setText("Vaša lista nema kanala sa arhivom. Gledanje unazad zavisi od vašeg IPTV paketa.");
            else status.setText("U kategoriji " + cat + " nema kanala.");
        }
    }

    private void updateCounts() {
        for (TextView b : catButtons) {
            String tab = (String) b.getTag();
            int n = Repo.filter(tab, store).size();
            b.setText(tab + "  " + n);
        }
    }

    private void open(String url, long archiveStart) {
        Intent i = new Intent(this, PlayerActivity.class);
        i.putExtra("url", url);
        if (archiveStart > 0) i.putExtra("archiveStart", archiveStart);
        startActivity(i);
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }

    // ---------------- pločice kanala ----------------

    private class ChannelAdapter extends BaseAdapter {
        @Override public int getCount() { return shown.size(); }
        @Override public Object getItem(int i) { return shown.get(i); }
        @Override public long getItemId(int i) { return i; }

        @Override
        public View getView(int pos, View cv, ViewGroup parent) {
            Holder h;
            if (cv == null) {
                Context c = MainActivity.this;
                FrameLayout outer = new FrameLayout(c);
                int pad = Ui.dp(c, 4);
                outer.setPadding(pad, pad, pad, pad);
                LinearLayout card = new LinearLayout(c);
                card.setOrientation(LinearLayout.VERTICAL);
                card.setGravity(Gravity.CENTER_HORIZONTAL);
                card.setBackground(Ui.round(Ui.CARD, Ui.dp(c, 10)));
                card.setPadding(pad * 2, pad * 2, pad * 2, pad * 2);
                h = new Holder();
                h.logo = new ImageView(c);
                h.logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
                card.addView(h.logo, new LinearLayout.LayoutParams(-1, Ui.dp(c, 64)));
                h.letter = Ui.label(c, "", 26, Ui.ACCENT);
                h.letter.setTypeface(Typeface.DEFAULT_BOLD);
                h.letter.setGravity(Gravity.CENTER);
                h.name = Ui.label(c, "", 14, Ui.TEXT);
                h.name.setGravity(Gravity.CENTER);
                h.name.setMaxLines(2);
                h.name.setEllipsize(TextUtils.TruncateAt.END);
                card.addView(h.name, new LinearLayout.LayoutParams(-1, -2));
                h.badge = Ui.label(c, "", 11, Ui.ACCENT);
                h.badge.setGravity(Gravity.CENTER);
                card.addView(h.badge, new LinearLayout.LayoutParams(-1, -2));
                outer.addView(card, new FrameLayout.LayoutParams(-1, Ui.dp(c, 128)));
                outer.addView(h.letter, new FrameLayout.LayoutParams(-1, Ui.dp(c, 80)));
                outer.setTag(h);
                cv = outer;
            } else {
                h = (Holder) cv.getTag();
            }
            Channel ch = shown.get(pos);
            h.name.setText(ch.name);
            boolean noLogo = ch.logo == null || ch.logo.isEmpty();
            h.letter.setText(noLogo ? initials(ch.name) : "");
            ImageLoader.load(h.logo, ch.logo);
            StringBuilder badge = new StringBuilder();
            if (store.isFavorite(ch.url)) badge.append("★ ");
            if (ch.hasArchive()) badge.append("⟲ ").append(ch.catchupDays).append(" dana ");
            if (RecordService.isRecording(ch.url)) badge.append("● SNIMA");
            h.badge.setText(badge.toString().trim());
            return cv;
        }
    }

    private static String initials(String n) {
        String s = n.trim();
        return s.length() <= 3 ? s.toUpperCase() : s.substring(0, 3).toUpperCase();
    }

    private static class Holder {
        ImageView logo;
        TextView name, badge, letter;
    }
}
