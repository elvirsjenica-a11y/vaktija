package ba.dubnice.balkantv;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.AbsListView;
import android.widget.AdapterView;
import android.widget.GridView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/** „Unazad 7 dana”: izaberi kanal, dan i vrijeme. */
public class CatchupActivity extends Activity {

    private List<Channel> chans = new ArrayList<>();
    private Channel sel;
    private int dayOffset = 0;
    private final List<Long> slots = new ArrayList<>();
    private TextAdapter aChan, aDay, aTime;
    private ListView lChan, lDay;
    private GridView gTime;
    private TextView status;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackground(Ui.bg());
        int p = Ui.dp(this, 22);
        root.setPadding(p, Ui.dp(this, 14), p, Ui.dp(this, 10));
        root.addView(Ui.title(this, "⟲ Unazad 7 dana"));
        status = Ui.label(this, "Izaberite kanal ➜ dan ➜ vrijeme od kada želite gledati.", 15, Ui.DIM);
        root.addView(status);

        LinearLayout cols = new LinearLayout(this);
        cols.setPadding(0, Ui.dp(this, 10), 0, 0);

        lChan = list();
        aChan = new TextAdapter(this, 17);
        lChan.setAdapter(aChan);
        cols.addView(column("Kanal", lChan), new LinearLayout.LayoutParams(0, -1, 1.3f));

        lDay = list();
        aDay = new TextAdapter(this, 17);
        lDay.setAdapter(aDay);
        cols.addView(column("Dan", lDay), new LinearLayout.LayoutParams(0, -1, 0.9f));

        gTime = new GridView(this);
        gTime.setNumColumns(4);
        gTime.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 8)));
        gTime.setDrawSelectorOnTop(false);
        aTime = new TextAdapter(this, 18);
        gTime.setAdapter(aTime);
        cols.addView(column("Vrijeme", gTime), new LinearLayout.LayoutParams(0, -1, 1.8f));

        root.addView(cols, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(Ui.footer(this));
        setContentView(root);

        for (Channel c : Repo.all) if (c.hasArchive()) chans.add(c);
        List<String> names = new ArrayList<>();
        for (Channel c : chans) names.add(c.name + "  (" + c.catchupDays + " d)");
        aChan.set(names);

        if (chans.isEmpty()) {
            status.setText("U vašoj listi nema kanala sa arhivom.\nGledanje unazad radi samo ako ga vaš IPTV paket podržava. "
                    + "Ako imate Xtream prijavu, u ⚙ Lista kanala uključite „Pokušaj Unazad 7 dana na svim Xtream kanalima”.");
            return;
        }

        lChan.setOnItemClickListener((pa, v, pos, id) -> { pickChannel(pos); lDay.requestFocus(); });
        lChan.setOnItemSelectedListener(new Sel() { @Override public void onItemSelected(AdapterView<?> pa, View v, int pos, long id) { pickChannel(pos); } });
        lDay.setOnItemClickListener((pa, v, pos, id) -> { pickDay(pos); gTime.requestFocus(); focusLastSlot(); });
        lDay.setOnItemSelectedListener(new Sel() { @Override public void onItemSelected(AdapterView<?> pa, View v, int pos, long id) { pickDay(pos); } });
        gTime.setOnItemClickListener((pa, v, pos, id) -> watch(slots.get(pos)));

        int start = 0;
        String want = getIntent().getStringExtra("url");
        if (want != null) for (int i = 0; i < chans.size(); i++) if (chans.get(i).url.equals(want)) start = i;
        pickChannel(start);
        lChan.setSelection(start);
        if (want != null) lDay.requestFocus(); else lChan.requestFocus();
    }

    private ListView list() {
        ListView l = new ListView(this);
        l.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 8)));
        l.setDrawSelectorOnTop(false);
        l.setDivider(null);
        l.setChoiceMode(AbsListView.CHOICE_MODE_SINGLE);
        return l;
    }

    private LinearLayout column(String title, View content) {
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setBackground(Ui.round(0x55000000, Ui.dp(this, 12)));
        c.setPadding(Ui.dp(this, 8), Ui.dp(this, 8), Ui.dp(this, 8), Ui.dp(this, 8));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -1);
        TextView t = Ui.label(this, title, 18, Ui.ACCENT);
        t.setPadding(Ui.dp(this, 8), 0, 0, Ui.dp(this, 6));
        c.addView(t);
        c.addView(content, new LinearLayout.LayoutParams(-1, 0, 1));
        LinearLayout wrap = new LinearLayout(this);
        wrap.setPadding(Ui.dp(this, 5), 0, Ui.dp(this, 5), 0);
        wrap.addView(c, lp);
        return wrap;
    }

    private void pickChannel(int pos) {
        if (pos < 0 || pos >= chans.size()) return;
        sel = chans.get(pos);
        lChan.setItemChecked(pos, true);
        List<String> days = new ArrayList<>();
        SimpleDateFormat f = new SimpleDateFormat("EEE dd.MM.", new Locale("bs"));
        int max = Math.min(7, Math.max(1, sel.catchupDays));
        for (int d = 0; d <= max; d++) {
            Calendar c = Calendar.getInstance();
            c.add(Calendar.DAY_OF_YEAR, -d);
            String label = d == 0 ? "Danas" : d == 1 ? "Jučer" : f.format(c.getTime());
            days.add(label);
        }
        aDay.set(days);
        pickDay(Math.min(dayOffset, days.size() - 1));
    }

    private void pickDay(int pos) {
        if (pos < 0) return;
        dayOffset = pos;
        lDay.setItemChecked(pos, true);
        slots.clear();
        List<String> labels = new ArrayList<>();
        List<Boolean> en = new ArrayList<>();
        long now = System.currentTimeMillis();
        long oldest = now - (long) Math.min(7, sel.catchupDays) * 24 * 3600 * 1000L;
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, -pos);
        c.set(Calendar.HOUR_OF_DAY, 0);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        for (int i = 0; i < 48; i++) {
            long t = c.getTimeInMillis();
            boolean ok = t < now - 5 * 60000L && t > oldest;
            if (pos == 0 && t > now) break;
            slots.add(t / 1000);
            labels.add(String.format(Locale.ROOT, "%02d:%02d", c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE)));
            en.add(ok);
            c.add(Calendar.MINUTE, 30);
        }
        aTime.items = labels;
        aTime.enabled = en;
        aTime.notifyDataSetChanged();
        status.setText(sel.name + " · " + aDay.items.get(pos) + " — izaberite vrijeme početka.");
    }

    private void focusLastSlot() {
        if (aTime.enabled == null) return;
        int last = 0;
        for (int i = 0; i < aTime.enabled.size(); i++) if (aTime.enabled.get(i)) last = i;
        gTime.setSelection(dayOffset == 0 ? last : 40); // danas: najnovije; ranije: oko 20h
    }

    private void watch(long startSec) {
        if (sel == null) return;
        if (!Repo.current.contains(sel)) Repo.current = new ArrayList<>(chans);
        Intent i = new Intent(this, PlayerActivity.class);
        i.putExtra("url", sel.url);
        i.putExtra("archiveStart", startSec);
        i.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        startActivity(i);
        finish();
    }

    private abstract static class Sel implements AdapterView.OnItemSelectedListener {
        @Override public void onNothingSelected(AdapterView<?> parent) { }
    }
}
