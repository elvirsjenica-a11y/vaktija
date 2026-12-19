package ba.dubnice.balkantv;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.NumberPicker;
import android.widget.TextView;
import android.widget.Toast;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/** Zakazana snimanja: kanal, dan, vrijeme i trajanje. */
public class ScheduleActivity extends Activity {

    private ListView list;
    private TextAdapter adapter;
    private List<Schedules.Item> items = new ArrayList<>();
    private TextView info;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackground(Ui.bg());
        int p = Ui.dp(this, 24);
        root.setPadding(p, Ui.dp(this, 14), p, Ui.dp(this, 10));
        root.addView(Ui.title(this, "⏲ Zakazana snimanja"));
        info = Ui.label(this, "", 15, Ui.DIM);
        root.addView(info);
        TextView add = Ui.button(this, "+ Zakaži novo snimanje");
        add.setBackground(Ui.selector(this, 0xFF2E7D32));
        add.setOnClickListener(v -> pickChannel());
        root.addView(add);

        list = new ListView(this);
        list.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 8)));
        list.setDrawSelectorOnTop(false);
        list.setDivider(null);
        adapter = new TextAdapter(this, 18);
        list.setAdapter(adapter);
        list.setOnItemClickListener((pa, v, pos, id) -> {
            Schedules.Item it = items.get(pos);
            new AlertDialog.Builder(this).setTitle("Otkazati snimanje?").setMessage(label(it))
                    .setPositiveButton("Otkaži snimanje", (d, w) -> { Schedules.remove(this, it.id); refresh(); })
                    .setNegativeButton("Ne", null).show();
        });
        root.addView(list, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(Ui.label(this, "TV ili TV box mora ostati uključen (može u stanju mirovanja) da bi se snimanje desilo.", 13, Ui.DIM));
        root.addView(Ui.footer(this));
        setContentView(root);
        refresh();
        add.requestFocus();

        String url = getIntent().getStringExtra("url");
        if (url != null && Repo.byUrl(url) != null) pickWhen(Repo.byUrl(url));
    }

    private void refresh() {
        items = Schedules.all(this);
        List<String> l = new ArrayList<>();
        for (Schedules.Item it : items) l.add("⏲ " + label(it));
        adapter.set(l);
        info.setText(items.isEmpty() ? "Nema zakazanih snimanja." : "Zakazano: " + items.size() + "  (OK na stavci = otkaži)");
    }

    private String label(Schedules.Item it) {
        SimpleDateFormat f = new SimpleDateFormat("EEE dd.MM. 'u' HH:mm", new Locale("bs"));
        return it.name + "   ·   " + f.format(new Date(it.start)) + "   ·   " + it.minutes + " min";
    }

    private void pickChannel() {
        List<Channel> chans = new ArrayList<>(Repo.current.isEmpty() ? Repo.all : Repo.current);
        if (chans.isEmpty()) chans = new ArrayList<>(Repo.all);
        if (chans.isEmpty()) { Toast.makeText(this, "Nema kanala. Dodajte listu u ⚙ Lista kanala.", Toast.LENGTH_LONG).show(); return; }
        String[] names = new String[chans.size()];
        for (int i = 0; i < names.length; i++) names[i] = chans.get(i).name;
        final List<Channel> fc = chans;
        new AlertDialog.Builder(this).setTitle("Izaberite kanal")
                .setItems(names, (d, w) -> pickWhen(fc.get(w))).show();
    }

    private void pickWhen(Channel ch) {
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER);
        row.setPadding(Ui.dp(this, 10), Ui.dp(this, 10), Ui.dp(this, 10), Ui.dp(this, 10));

        String[] days = new String[8];
        SimpleDateFormat f = new SimpleDateFormat("EEE dd.MM.", new Locale("bs"));
        for (int d = 0; d < 8; d++) {
            Calendar c = Calendar.getInstance();
            c.add(Calendar.DAY_OF_YEAR, d);
            days[d] = d == 0 ? "Danas" : d == 1 ? "Sutra" : f.format(c.getTime());
        }
        NumberPicker day = picker(0, 7, days, 0);
        Calendar now = Calendar.getInstance();
        String[] hrs = new String[24];
        for (int i = 0; i < 24; i++) hrs[i] = String.format(Locale.ROOT, "%02d", i);
        NumberPicker hour = picker(0, 23, hrs, now.get(Calendar.HOUR_OF_DAY));
        String[] mins = new String[12];
        for (int i = 0; i < 12; i++) mins[i] = String.format(Locale.ROOT, "%02d", i * 5);
        NumberPicker min = picker(0, 11, mins, Math.min(11, now.get(Calendar.MINUTE) / 5 + 1));
        String[] durs = new String[32];
        for (int i = 0; i < 32; i++) durs[i] = ((i + 1) * 15) + " min";
        NumberPicker dur = picker(0, 31, durs, 7);

        row.addView(col("Dan", day));
        row.addView(col("Sat", hour));
        row.addView(col("Minuta", min));
        row.addView(col("Trajanje", dur));

        new AlertDialog.Builder(this)
                .setTitle("Snimanje: " + ch.name)
                .setView(row)
                .setPositiveButton("Zakaži", (d, w) -> {
                    Calendar c = Calendar.getInstance();
                    c.add(Calendar.DAY_OF_YEAR, day.getValue());
                    c.set(Calendar.HOUR_OF_DAY, hour.getValue());
                    c.set(Calendar.MINUTE, min.getValue() * 5);
                    c.set(Calendar.SECOND, 0);
                    c.set(Calendar.MILLISECOND, 0);
                    int minutes = (dur.getValue() + 1) * 15;
                    long start = c.getTimeInMillis();
                    if (start + minutes * 60000L <= System.currentTimeMillis()) {
                        Toast.makeText(this, "To vrijeme je već prošlo.", Toast.LENGTH_LONG).show();
                        return;
                    }
                    Schedules.add(this, ch, start, minutes);
                    Toast.makeText(this, "✔ Zakazano snimanje: " + ch.name, Toast.LENGTH_LONG).show();
                    refresh();
                })
                .setNegativeButton("Odustani", null)
                .show();
    }

    private NumberPicker picker(int lo, int hi, String[] labels, int val) {
        NumberPicker n = new NumberPicker(this);
        n.setMinValue(lo);
        n.setMaxValue(hi);
        n.setDisplayedValues(labels);
        n.setValue(val);
        n.setWrapSelectorWheel(true);
        n.setDescendantFocusability(NumberPicker.FOCUS_BLOCK_DESCENDANTS);
        return n;
    }

    private LinearLayout col(String t, NumberPicker n) {
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setGravity(Gravity.CENTER_HORIZONTAL);
        c.setPadding(Ui.dp(this, 10), 0, Ui.dp(this, 10), 0);
        TextView l = new TextView(this);
        l.setText(t);
        c.addView(l);
        c.addView(n);
        return c;
    }
}
