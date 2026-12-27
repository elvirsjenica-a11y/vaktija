package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Početna, Kanali, Filmovi i Više, sa trakom na dnu. */
public class MainActivity extends Activity {

    private static final String[] TABS = {"Početna", "Kanali", "Filmovi", "Više"};
    private static final int[] ICONS = {R.drawable.ic_home, R.drawable.ic_tv, R.drawable.ic_film, R.drawable.ic_more};

    private Store store;
    private FrameLayout content;
    private final LinearLayout[] nav = new LinearLayout[4];
    private LinearLayout searchBar, headBar;
    private EditText search;
    private TextView headTitle;
    private ImageView bSearch;
    private int tab = 0;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable minute = new Runnable() {
        @Override public void run() { refreshNow(); h.postDelayed(this, 60000); }
    };

    // Kanali
    private String group = "Sve";
    private List<Channel> shown = new ArrayList<>();
    private RecyclerView channelList;
    private TextView empty;
    // Početna
    private final List<RecyclerView> homeRows = new ArrayList<>();
    // Filmovi
    private boolean series;
    private String vodCat = "Sve";
    private Map<String, List<Vod.Item>> vod;
    private List<Vod.Item> vodShown = new ArrayList<>();
    private RecyclerView posters;
    private LinearLayout vodChips;
    private TextView vodStatus;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        store = new Store(this);
        if (!store.hasSource()) { startActivity(new Intent(this, LoginActivity.class)); finish(); return; }
        if (b != null) { tab = b.getInt("tab"); group = b.getString("group", "Sve"); series = b.getBoolean("series"); }
        build();
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0 && !store.getBool("askedNotif", false)) {
            store.putBool("askedNotif", true);
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
        }
        if (Repo.all.isEmpty() && Repo.m3uMovies.isEmpty()) {
            message("Učitavam kanale…");
            Repo.loadCacheAsync(this, () -> { if (!isDestroyed()) ready(b == null); });
        } else {
            show(tab);
            loadEpg(false);
        }
    }

    private void ready(boolean firstStart) {
        if (Repo.all.isEmpty() && Repo.m3uMovies.isEmpty()) { reload(); return; }
        show(tab);
        loadEpg(false);
        Channel last = Repo.byUrl(store.lastChannel());
        if (firstStart && store.autoplay() && last != null) Play.channel(this, last, Repo.all, -1);
        // lista se tiho osvježi jednom dnevno
        if (System.currentTimeMillis() - Repo.cacheFile(this).lastModified() > 24 * 3600000L)
            Repo.refresh(this, (ok, m) -> { if (ok && !isDestroyed()) { show(tab); loadEpg(false); } });
    }

    private void loadEpg(boolean force) {
        Epg.load(this, force, () -> { if (!isDestroyed()) refreshNow(); });
    }

    private void refreshNow() {
        if (tab == 0) for (RecyclerView r : homeRows) r.getAdapter().notifyItemRangeChanged(0, r.getAdapter().getItemCount(), "epg");
        if (tab == 1 && channelList != null) channelList.getAdapter().notifyItemRangeChanged(0, shown.size(), "epg");
    }

    @Override protected void onSaveInstanceState(Bundle o) {
        super.onSaveInstanceState(o);
        o.putInt("tab", tab); o.putString("group", group); o.putBoolean("series", series);
    }

    private boolean seen;
    @Override protected void onResume() {
        super.onResume();
        if (nav[0] == null) return;
        h.removeCallbacks(minute);
        h.postDelayed(minute, 60000);
        // poslije gledanja osvježi red „Zadnje gledano” i omiljene
        if (seen && !Repo.all.isEmpty()) { if (tab == 0) show(0); else if (tab == 3) show(3); else if (tab == 1 && channelList != null) channelList.getAdapter().notifyDataSetChanged(); else refreshNow(); }
        seen = true;
    }

    @Override protected void onPause() { super.onPause(); h.removeCallbacks(minute); }

    // ---------------- okvir ----------------

    private void build() {
        LinearLayout root = W.col(this);
        root.setBackgroundColor(Ui.BG1);

        FrameLayout top = new FrameLayout(this);
        top.setBackgroundColor(Ui.BAR);
        headBar = W.row(this);
        headBar.setPadding(W.dp(this, 14), W.dp(this, 4), W.dp(this, 6), W.dp(this, 4));
        ImageView m = new ImageView(this);
        m.setImageResource(R.drawable.mark);
        headBar.addView(m, new LinearLayout.LayoutParams(W.dp(this, 34), W.dp(this, 30)));
        headTitle = W.line(this, 19, 0xFFFFFFFF, true);
        headTitle.setPadding(W.dp(this, 6), 0, 0, 0);
        headBar.addView(headTitle, new LinearLayout.LayoutParams(0, -2, 1));
        bSearch = W.iconButton(this, R.drawable.ic_search, "Traži", 0xFFFFFFFF, v -> openSearch(true));
        headBar.addView(bSearch);
        headBar.addView(new RecordMenu.Dot(this));
        top.addView(headBar, new FrameLayout.LayoutParams(-1, W.dp(this, 56)));

        searchBar = W.row(this);
        searchBar.setPadding(W.dp(this, 14), W.dp(this, 4), W.dp(this, 6), W.dp(this, 4));
        search = new EditText(this);
        search.setSingleLine(true);
        search.setTextSize(17);
        search.setTextColor(0xFFFFFFFF);
        search.setHintTextColor(Ui.DIM);
        search.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        search.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int b, int c) { }
            @Override public void onTextChanged(CharSequence s, int a, int b, int c) { }
            @Override public void afterTextChanged(Editable s) { if (tab == 1) fillChannels(); else if (tab == 2) fillPosters(); }
        });
        searchBar.addView(search, new LinearLayout.LayoutParams(0, -1, 1));
        searchBar.addView(W.iconButton(this, R.drawable.ic_close, "Zatvori traženje", 0xFFFFFFFF, v -> openSearch(false)));
        searchBar.setVisibility(View.GONE);
        top.addView(searchBar, new FrameLayout.LayoutParams(-1, W.dp(this, 56)));
        root.addView(top);

        content = new FrameLayout(this);
        root.addView(content, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout bar = W.row(this);
        bar.setBackgroundColor(Ui.BAR);
        for (int i = 0; i < 4; i++) {
            final int k = i;
            LinearLayout t = W.col(this);
            t.setGravity(Gravity.CENTER);
            t.setPadding(0, W.dp(this, 6), 0, W.dp(this, 6));
            t.addView(W.icon(this, ICONS[i], 0xFFFFFFFF, 26));
            TextView n = W.text(this, TABS[i], 12, 0xFFFFFFFF, true);
            n.setGravity(Gravity.CENTER);
            t.addView(n);
            t.setFocusable(true);
            t.setBackground(Ui.round(0, 0));
            t.setOnFocusChangeListener((v, has) -> v.setBackgroundColor(has ? 0xFF27404F : 0));
            t.setOnClickListener(v -> { if (!Repo.loading) { openSearch(false); show(k); } });
            nav[i] = t;
            bar.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
        }
        root.addView(bar);
        setContentView(root);
        mark();
    }

    private void mark() {
        for (int i = 0; i < 4; i++) {
            int c = i == tab ? Ui.ACCENT : 0xFFFFFFFF;
            ((ImageView) nav[i].getChildAt(0)).setImageTintList(ColorStateList.valueOf(c));
            ((TextView) nav[i].getChildAt(1)).setTextColor(c);
        }
        headTitle.setText(tab == 0 ? "Sjenica TV" : TABS[tab]);
        bSearch.setVisibility(tab == 3 ? View.GONE : View.VISIBLE);
    }

    private void openSearch(boolean on) {
        InputMethodManager im = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
        if (on) {
            if (tab == 0) show(1);
            search.setHint(tab == 2 ? (series ? "Traži seriju" : "Traži film") : "Traži kanal");
            searchBar.setVisibility(View.VISIBLE);
            headBar.setVisibility(View.INVISIBLE);
            search.requestFocus();
            im.showSoftInput(search, 0);
        } else if (searchBar.getVisibility() == View.VISIBLE) {
            search.setText("");
            searchBar.setVisibility(View.GONE);
            headBar.setVisibility(View.VISIBLE);
            im.hideSoftInputFromWindow(search.getWindowToken(), 0);
        }
    }

    @Override public void onBackPressed() {
        if (searchBar != null && searchBar.getVisibility() == View.VISIBLE) openSearch(false);
        else if (tab != 0 && !Repo.loading) show(0);
        else super.onBackPressed();
    }

    private void message(String t) {
        content.removeAllViews();
        TextView v = W.text(this, t, 16, Ui.DIM, false);
        v.setGravity(Gravity.CENTER);
        v.setPadding(W.dp(this, 32), 0, W.dp(this, 32), 0);
        content.addView(v, new FrameLayout.LayoutParams(-1, -1));
    }

    private void show(int t) {
        tab = t;
        mark();
        content.removeAllViews();
        homeRows.clear();
        channelList = null;
        if (t == 0) home(); else if (t == 1) channels(); else if (t == 2) films(); else more();
    }

    private void reload() {
        message("Osvježavam kanale i program…");
        Repo.refresh(this, (ok, msg) -> {
            if (isDestroyed()) return;
            Toast.makeText(this, ok ? msg : "Nije uspjelo: " + msg, Toast.LENGTH_LONG).show();
            if (!ok && Repo.all.isEmpty()) {
                tab = 3;
                show(3);
            } else { show(tab == 3 ? 0 : tab); loadEpg(true); }
        });
    }

    // ---------------- početna ----------------

    private void home() {
        if (Repo.all.isEmpty()) { message("U ovoj listi nema TV kanala. Filmovi i serije su u kartici Filmovi."); return; }
        ScrollView sv = new ScrollView(this);
        LinearLayout c = W.col(this);
        c.setPadding(0, 0, 0, W.dp(this, 16));
        sv.addView(c);

        List<Channel> top = new ArrayList<>();
        Channel last = Repo.byUrl(store.lastChannel());
        if (last != null) top.add(last);
        homeRow(c, "Zadnje gledano", top, null);
        homeRow(c, "Omiljeni", Repo.filter("Omiljeni", store), "Omiljeni");
        for (String cat : Playlist.CATEGORIES) homeRow(c, cat, Repo.filter(cat, store), cat);
        content.addView(sv);
    }

    private void homeRow(LinearLayout c, String title, List<Channel> l, String target) {
        if (l.isEmpty()) return;
        LinearLayout head = W.row(this);
        head.setPadding(W.dp(this, 16), W.dp(this, 14), W.dp(this, 8), W.dp(this, 6));
        head.addView(W.text(this, title, 17, 0xFFFFFFFF, true), new LinearLayout.LayoutParams(0, -2, 1));
        if (target != null && l.size() > 2) {
            TextView all = W.text(this, "Svi (" + l.size() + ")", 14, Ui.ACCENT, true);
            all.setPadding(W.dp(this, 10), W.dp(this, 8), W.dp(this, 10), W.dp(this, 8));
            all.setFocusable(true);
            all.setBackground(W.card(this, 0, 8));
            all.setOnClickListener(v -> { group = target; show(1); });
            head.addView(all);
        }
        c.addView(head);
        RecyclerView r = new RecyclerView(this);
        r.setLayoutManager(new LinearLayoutManager(this, RecyclerView.HORIZONTAL, false));
        r.setClipToPadding(false);
        r.setItemAnimator(null);
        r.setPadding(W.dp(this, 11), 0, W.dp(this, 11), 0);
        List<Channel> few = l.size() > 40 ? l.subList(0, 40) : l;
        r.setAdapter(new Cards(few, l));
        homeRows.add(r);
        c.addView(r, new LinearLayout.LayoutParams(-1, -2));
    }

    static class Holder extends RecyclerView.ViewHolder {
        FrameLayout logo; TextView a, b; ProgressBar bar; View extra;
        Holder(View v) { super(v); }
    }

    private class Cards extends RecyclerView.Adapter<Holder> {
        final List<Channel> l, full;
        Cards(List<Channel> l, List<Channel> full) { this.l = l; this.full = full; }
        @Override public int getItemCount() { return l.size(); }

        @Override public Holder onCreateViewHolder(ViewGroup p, int t) {
            MainActivity c = MainActivity.this;
            LinearLayout v = W.col(c);
            v.setBackground(W.card(c, W.PAPER, 10));
            v.setPadding(W.dp(c, 5), W.dp(c, 5), W.dp(c, 5), W.dp(c, 8));
            Holder x = new Holder(v);
            x.logo = W.logo(c, 7);
            FrameLayout.LayoutParams pl = new FrameLayout.LayoutParams(W.dp(c, 32), W.dp(c, 32), Gravity.END | Gravity.BOTTOM);
            pl.setMargins(0, 0, W.dp(c, 6), W.dp(c, 6));
            x.logo.addView(W.playDot(c, 32), pl);
            v.addView(x.logo, new LinearLayout.LayoutParams(-1, W.dp(c, 88)));
            x.a = W.line(c, 14, W.INK, true);
            x.a.setPadding(W.dp(c, 5), W.dp(c, 6), W.dp(c, 5), 0);
            v.addView(x.a);
            x.b = W.line(c, 13, 0xFF52626D, false);
            x.b.setPadding(W.dp(c, 5), W.dp(c, 1), W.dp(c, 5), W.dp(c, 6));
            v.addView(x.b);
            x.bar = W.bar(c);
            LinearLayout.LayoutParams bl = new LinearLayout.LayoutParams(-1, W.dp(c, 4));
            bl.setMargins(W.dp(c, 5), 0, W.dp(c, 5), 0);
            v.addView(x.bar, bl);
            RecyclerView.LayoutParams lp = new RecyclerView.LayoutParams(W.dp(c, 164), -2);
            lp.setMargins(W.dp(c, 5), 0, W.dp(c, 5), 0);
            v.setLayoutParams(lp);
            v.setFocusable(true);
            return x;
        }

        @Override public void onBindViewHolder(Holder x, int i) {
            Channel ch = l.get(i);
            W.setLogo(x.logo, ch.name, ch.logo);
            x.a.setText(ch.name);
            epg(x, ch);
            x.itemView.setOnClickListener(v -> Play.channel(MainActivity.this, ch, full, -1));
            x.itemView.setOnLongClickListener(v -> { Play.guide(MainActivity.this, ch); return true; });
        }

        @Override public void onBindViewHolder(Holder x, int i, List<Object> pl) {
            if (pl.isEmpty()) onBindViewHolder(x, i); else epg(x, l.get(i));
        }
    }

    private void epg(Holder x, Channel ch) {
        Epg.Prog p = Epg.now(ch);
        x.b.setText(p == null ? "Uživo" : Epg.hm(p.start) + "  " + p.title);
        x.bar.setVisibility(p == null ? View.INVISIBLE : View.VISIBLE);
        if (p != null) x.bar.setProgress(Epg.percent(p));
    }

    // ---------------- kanali ----------------

    private void channels() {
        LinearLayout c = W.col(this);
        List<String> g = new ArrayList<>();
        g.add("Sve");
        g.add("Omiljeni");
        if (!Repo.filter("Arhiva", store).isEmpty()) g.add("Arhiva");
        List<String> own = Repo.groups();
        g.addAll(own);
        if (own.size() < 2) for (String s : Playlist.CATEGORIES) if (!Repo.filter(s, store).isEmpty()) g.add(s);
        if (!g.contains(group)) { if (Repo.filter(group, store).isEmpty()) group = "Sve"; else g.add(2, group); }
        LinearLayout chips = W.row(this);
        c.addView(chipBar(chips));
        chipsFor(chips, g, group, s -> { group = s; fillChannels(); });

        FrameLayout f = new FrameLayout(this);
        channelList = new RecyclerView(this);
        channelList.setLayoutManager(new LinearLayoutManager(this));
        channelList.setItemAnimator(null);
        channelList.setClipToPadding(false);
        channelList.setPadding(W.dp(this, 8), W.dp(this, 2), W.dp(this, 8), W.dp(this, 10));
        channelList.setAdapter(new Rows());
        f.addView(channelList, new FrameLayout.LayoutParams(-1, -1));
        empty = W.text(this, "", 16, Ui.DIM, false);
        empty.setGravity(Gravity.CENTER);
        empty.setPadding(W.dp(this, 32), 0, W.dp(this, 32), 0);
        f.addView(empty, new FrameLayout.LayoutParams(-1, -1));
        c.addView(f, new LinearLayout.LayoutParams(-1, 0, 1));
        content.addView(c);
        fillChannels();
    }

    interface Pick { void pick(String s); }

    private HorizontalScrollView chipBar(LinearLayout chips) {
        HorizontalScrollView hs = new HorizontalScrollView(this);
        hs.setHorizontalScrollBarEnabled(false);
        chips.setPadding(W.dp(this, 8), W.dp(this, 8), W.dp(this, 8), W.dp(this, 8));
        hs.addView(chips);
        return hs;
    }

    private void chipsFor(LinearLayout box, List<String> names, String sel, Pick p) {
        box.removeAllViews();
        for (String n : names) {
            TextView t = W.pillText(this, n);
            t.setActivated(n.equals(sel));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
            lp.rightMargin = W.dp(this, 8);
            t.setOnClickListener(v -> {
                for (int i = 0; i < box.getChildCount(); i++) box.getChildAt(i).setActivated(box.getChildAt(i) == v);
                p.pick(n);
            });
            box.addView(t, lp);
            if (n.equals(sel)) box.post(() -> ((HorizontalScrollView) box.getParent()).scrollTo(Math.max(0, t.getLeft() - W.dp(this, 40)), 0));
        }
    }

    private void fillChannels() {
        if (channelList == null) return;
        String q = Playlist.plain(search.getText().toString());
        List<Channel> l = q.isEmpty() ? Repo.filter(group, store) : new ArrayList<>();
        if (!q.isEmpty()) for (Channel c : Repo.all) if (Playlist.plain(c.name).contains(q)) l.add(c);
        shown = l;
        channelList.getAdapter().notifyDataSetChanged();
        channelList.scrollToPosition(0);
        empty.setText(!l.isEmpty() ? "" : !q.isEmpty() ? "Nema kanala sa tim imenom."
                : group.equals("Omiljeni") ? "Još nema omiljenih. Držite prst na kanalu, pa dodirnite zvjezdicu gore desno." : "Nema kanala.");
    }

    private class Rows extends RecyclerView.Adapter<Holder> {
        @Override public int getItemCount() { return shown.size(); }

        @Override public Holder onCreateViewHolder(ViewGroup p, int t) {
            MainActivity c = MainActivity.this;
            LinearLayout v = W.row(c);
            v.setBackground(W.card(c, W.PAPER, 10));
            v.setPadding(W.dp(c, 7), W.dp(c, 7), W.dp(c, 4), W.dp(c, 7));
            Holder x = new Holder(v);
            x.logo = W.logo(c, 7);
            v.addView(x.logo, new LinearLayout.LayoutParams(W.dp(c, 78), W.dp(c, 54)));
            LinearLayout m = W.col(c);
            m.setPadding(W.dp(c, 11), 0, W.dp(c, 4), 0);
            x.a = W.line(c, 16, W.INK, true);
            m.addView(x.a);
            x.b = W.line(c, 14, 0xFF52626D, false);
            m.addView(x.b);
            x.bar = W.bar(c);
            LinearLayout.LayoutParams bl = new LinearLayout.LayoutParams(-1, W.dp(c, 4));
            bl.topMargin = W.dp(c, 5);
            m.addView(x.bar, bl);
            v.addView(m, new LinearLayout.LayoutParams(0, -2, 1));
            x.extra = W.iconButton(c, R.drawable.ic_guide, "TV program", W.INK, null);
            v.addView(x.extra);
            RecyclerView.LayoutParams lp = new RecyclerView.LayoutParams(-1, -2);
            lp.bottomMargin = W.dp(c, 7);
            v.setLayoutParams(lp);
            v.setFocusable(true);
            return x;
        }

        @Override public void onBindViewHolder(Holder x, int i) {
            Channel ch = shown.get(i);
            W.setLogo(x.logo, ch.name, ch.logo);
            x.a.setText((store.isFavorite(ch.url) ? "★ " : "") + ch.name);
            epg(x, ch);
            x.itemView.setOnClickListener(v -> Play.channel(MainActivity.this, ch, shown, -1));
            x.itemView.setOnLongClickListener(v -> { Play.guide(MainActivity.this, ch); return true; });
            x.extra.setOnClickListener(v -> startActivity(new Intent(MainActivity.this, GuideActivity.class).putExtra("url", ch.url)));
        }

        @Override public void onBindViewHolder(Holder x, int i, List<Object> pl) {
            if (pl.isEmpty()) onBindViewHolder(x, i); else epg(x, shown.get(i));
        }
    }

    // ---------------- filmovi i serije ----------------

    private void films() {
        LinearLayout c = W.col(this);
        LinearLayout two = W.row(this);
        two.setPadding(W.dp(this, 8), W.dp(this, 8), W.dp(this, 8), 0);
        String[] n = {"Filmovi", "Serije"};
        for (int i = 0; i < 2; i++) {
            boolean s = i == 1;
            TextView t = W.pillText(this, n[i]);
            t.setActivated(series == s);
            t.setOnClickListener(v -> { if (series != s) { series = s; vodCat = "Sve"; openSearch(false); show(2); } });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1);
            if (i == 0) lp.rightMargin = W.dp(this, 8);
            two.addView(t, lp);
        }
        c.addView(two);
        vodChips = W.row(this);
        c.addView(chipBar(vodChips));
        vodStatus = W.text(this, series ? "Učitavam serije…" : "Učitavam filmove…", 15, Ui.DIM, false);
        vodStatus.setGravity(Gravity.CENTER);
        vodStatus.setPadding(W.dp(this, 24), W.dp(this, 24), W.dp(this, 24), W.dp(this, 24));
        c.addView(vodStatus);
        posters = new RecyclerView(this);
        int span = Math.max(3, getResources().getConfiguration().screenWidthDp / 125);
        posters.setLayoutManager(new GridLayoutManager(this, span));
        posters.setPadding(W.dp(this, 5), 0, W.dp(this, 5), W.dp(this, 10));
        posters.setClipToPadding(false);
        vodShown = new ArrayList<>();
        posters.setAdapter(new Posters());
        c.addView(posters, new LinearLayout.LayoutParams(-1, 0, 1));
        content.addView(c);

        final TextView st = vodStatus;
        Vod.Got<Map<String, List<Vod.Item>>> cb = (m, err) -> {
            if (isDestroyed() || st != vodStatus || tab != 2) return;
            vod = m;
            st.setText(err == null ? "" : err);
            st.setVisibility(err == null ? View.GONE : View.VISIBLE);
            if (err != null) return;
            List<String> names = new ArrayList<>();
            names.add("Sve");
            names.addAll(m.keySet());
            if (!names.contains(vodCat)) vodCat = "Sve";
            chipsFor(vodChips, names, vodCat, s -> { vodCat = s; fillPosters(); });
            fillPosters();
        };
        vod = null;
        if (series) Vod.loadSeries(this, false, cb); else Vod.loadMovies(this, false, cb);
    }

    private void fillPosters() {
        if (vod == null || posters == null) return;
        String q = Playlist.plain(search.getText().toString());
        List<Vod.Item> l = new ArrayList<>();
        for (Map.Entry<String, List<Vod.Item>> e : vod.entrySet()) {
            if (q.isEmpty() && !vodCat.equals("Sve") && !vodCat.equals(e.getKey())) continue;
            if (q.isEmpty()) l.addAll(e.getValue());
            else for (Vod.Item it : e.getValue()) if (Playlist.plain(it.name).contains(q)) l.add(it);
        }
        vodShown = l;
        posters.getAdapter().notifyDataSetChanged();
        posters.scrollToPosition(0);
        vodStatus.setText(l.isEmpty() ? "Nema rezultata." : "");
        vodStatus.setVisibility(l.isEmpty() ? View.VISIBLE : View.GONE);
    }

    private class Posters extends RecyclerView.Adapter<Holder> {
        @Override public int getItemCount() { return vodShown.size(); }

        @Override public Holder onCreateViewHolder(ViewGroup p, int t) {
            MainActivity c = MainActivity.this;
            LinearLayout v = W.col(c);
            v.setBackground(W.card(c, W.PAPER, 10));
            v.setPadding(W.dp(c, 4), W.dp(c, 4), W.dp(c, 4), W.dp(c, 6));
            Holder x = new Holder(v);
            x.logo = W.logo(c, 7);
            ImageView iv = (ImageView) x.logo.getChildAt(1);
            iv.setPadding(0, 0, 0, 0);
            iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
            x.logo.setClipToOutline(true);
            v.addView(x.logo, new LinearLayout.LayoutParams(-1, W.dp(c, 150)));
            x.a = W.text(c, "", 13, W.INK, true);
            x.a.setLines(2);
            x.a.setEllipsize(android.text.TextUtils.TruncateAt.END);
            x.a.setPadding(W.dp(c, 4), W.dp(c, 5), W.dp(c, 4), 0);
            v.addView(x.a);
            RecyclerView.LayoutParams lp = new RecyclerView.LayoutParams(-1, -2);
            lp.setMargins(W.dp(c, 4), W.dp(c, 4), W.dp(c, 4), W.dp(c, 4));
            v.setLayoutParams(lp);
            v.setFocusable(true);
            return x;
        }

        @Override public void onBindViewHolder(Holder x, int i) {
            Vod.Item it = vodShown.get(i);
            W.setLogo(x.logo, it.name, it.poster);
            x.a.setText(it.name);
            x.itemView.setOnClickListener(v -> {
                if (series) {
                    EpisodesActivity.selected = it;
                    startActivity(new Intent(MainActivity.this, EpisodesActivity.class));
                } else Play.movie(MainActivity.this, it.url, it.name, null, -1);
            });
        }
    }

    // ---------------- više ----------------

    private void more() {
        ScrollView sv = new ScrollView(this);
        LinearLayout c = W.col(this);
        c.setPadding(W.dp(this, 12), W.dp(this, 12), W.dp(this, 12), W.dp(this, 20));
        sv.addView(c);

        String[] cr = store.creds();
        String who = !store.xUser().isEmpty() ? store.xUser() : cr != null ? cr[1] : "M3U lista";
        String acc = store.get("acc", "");
        item(c, "Prijavljeni nalog: " + who, (acc.isEmpty() ? "" : acc + " · ") + "TV kanala: " + Repo.all.size(), null);
        item(c, "Promijeni nalog ili M3U listu", "Korisnik i lozinka, Xtream kod ili M3U", () -> startActivity(new Intent(this, LoginActivity.class)));
        item(c, "Osvježi kanale i program", "Ako je nešto dodano ili promijenjeno", this::reload);
        item(c, "Adresa TV programa (EPG)", store.epgUrl().isEmpty() ? "Automatski, iz naloga ili liste" : store.epgUrl(), this::askEpg);
        item(c, "Gledaj na televizoru: " + (WebService.on() ? "uključeno" : "isključeno"), "Otvori kanale u pretraživaču televizora", () -> startActivity(new Intent(this, TvActivity.class)));
        item(c, "Moji snimci", "Snimljeni kanali", () -> startActivity(new Intent(this, RecordingsActivity.class)));
        item(c, "Zakazana snimanja", "Snimanje u određeno vrijeme", () -> startActivity(new Intent(this, ScheduleActivity.class)));
        item(c, "Unazad na svim kanalima: " + (store.archiveAll() ? "uključeno" : "isključeno"), "Probaj i kada lista ne javlja da čuva emisije", () -> {
            store.putBool("archiveAll", !store.archiveAll());
            message("Podešavam kanale…");
            Repo.loadCacheAsync(this, () -> { if (!isDestroyed()) show(3); });
        });
        item(c, "Samo preko Wi‑Fi: " + (store.wifiOnly() ? "uključeno" : "isključeno"), "Upozori prije trošenja mobilnog interneta", () -> { store.putBool("wifiOnly", !store.wifiOnly()); show(3); });
        item(c, "Pri otvaranju pusti zadnji kanal: " + (store.autoplay() ? "uključeno" : "isključeno"), "", () -> { store.putBool("autoplay", !store.autoplay()); show(3); });
        item(c, "Odjavi se", "Briše nalog i listu iz ovog uređaja", () -> new AlertDialog.Builder(this).setTitle("Odjaviti se?")
                .setMessage("Nalog i lista kanala se brišu iz aplikacije. Snimci ostaju.")
                .setPositiveButton("Odjavi se", (d, w) -> { Repo.logout(this); startActivity(new Intent(this, LoginActivity.class)); finish(); })
                .setNegativeButton("Odustani", null).show());
        TextView f = W.text(this, "Sjenica TV 1.3 · Elvir Fijuljanin\n" + Ui.EMAIL + "\n\nAplikacija ne sadrži kanale. Prikazuje samo ono što je u vašem nalogu ili listi.", 13, Ui.DIM, false);
        f.setGravity(Gravity.CENTER);
        f.setPadding(0, W.dp(this, 18), 0, 0);
        c.addView(f);
        content.addView(sv);
    }

    private void item(LinearLayout c, String title, String sub, Runnable go) {
        LinearLayout r = W.row(this);
        r.setBackground(go == null ? Ui.round(Ui.BAR, W.dp(this, 10)) : W.card(this, Ui.CARD, 10));
        r.setPadding(W.dp(this, 16), W.dp(this, 12), W.dp(this, 10), W.dp(this, 12));
        r.setMinimumHeight(W.dp(this, 60));
        LinearLayout t = W.col(this);
        t.addView(W.text(this, title, 16, 0xFFFFFFFF, true));
        if (!sub.isEmpty()) { TextView s = W.line(this, 13, 0xFFB4C4CE, false); s.setText(sub); t.addView(s); }
        r.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
        if (go != null) {
            r.addView(W.icon(this, R.drawable.ic_next, 0xFFB4C4CE, 22));
            r.setFocusable(true);
            r.setOnClickListener(v -> go.run());
        }
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.bottomMargin = W.dp(this, 8);
        c.addView(r, lp);
    }

    private void askEpg() {
        EditText e = new EditText(this);
        e.setHint("http://… (xmltv, .xml ili .gz)");
        e.setText(store.epgUrl());
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        FrameLayout f = new FrameLayout(this);
        f.setPadding(W.dp(this, 20), W.dp(this, 8), W.dp(this, 20), 0);
        f.addView(e);
        new AlertDialog.Builder(this).setTitle("Adresa TV programa").setMessage("Ostavite prazno za automatski program.").setView(f)
                .setPositiveButton("Sačuvaj", (d, w) -> { Epg.clear(this); store.put("epg", e.getText().toString().trim()); show(3); loadEpg(true); })
                .setNegativeButton("Odustani", null).show();
    }
}
