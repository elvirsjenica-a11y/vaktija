package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Typeface;
import android.os.Handler;
import android.os.Looper;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.List;

/** Crveno dugme za snimanje na početnoj i u listi kanala. */
public class RecordMenu {

    public static TextView button(Activity a) {
        TextView b = Ui.button(a, "⏺ Snimanje");
        b.setBackground(Ui.selector(a, 0xFFE53935));
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setOnClickListener(v -> show(a));
        // osvježavaj natpis dok se snima
        Handler h = new Handler(Looper.getMainLooper());
        h.post(new Runnable() {
            @Override public void run() {
                if (a.isFinishing() || a.isDestroyed()) return;
                int n = RecordService.activeCount();
                b.setText(n > 0 ? "● SNIMA (" + n + ")" : "⏺ Snimanje");
                h.postDelayed(this, 1000);
            }
        });
        return b;
    }

    public static void show(Activity a) {
        Store s = new Store(a);
        Channel last = Repo.byUrl(s.lastChannel());
        List<String> items = new ArrayList<>();
        List<Runnable> acts = new ArrayList<>();

        for (Channel c : Repo.all) {
            if (RecordService.isRecording(c.url)) {
                items.add("⏹ Zaustavi: " + c.name + "  (" + RecordService.elapsed(c.url) + ")");
                acts.add(() -> { RecordService.stop(a, c.url); toast(a, "Snimanje zaustavljeno: " + c.name); });
            }
        }
        if (last != null && !RecordService.isRecording(last.url)) {
            items.add("⏺ Snimaj odmah: " + last.name);
            acts.add(() -> { RecordService.start(a, last, 0); toast(a, "⏺ Snimanje počelo: " + last.name); });
        }
        items.add("📺 Izaberi kanal i snimaj odmah");
        acts.add(() -> pick(a));
        items.add("⏲ Zakaži snimanje");
        acts.add(() -> a.startActivity(new Intent(a, ScheduleActivity.class)));
        items.add("📂 Moji snimci");
        acts.add(() -> a.startActivity(new Intent(a, RecordingsActivity.class)));

        new AlertDialog.Builder(a)
                .setTitle("⏺ Snimanje")
                .setItems(items.toArray(new String[0]), (d, w) -> acts.get(w).run())
                .setNegativeButton("Zatvori", null)
                .show();
    }

    private static void pick(Activity a) {
        if (Repo.all.isEmpty()) { toast(a, "Nema kanala. Dodajte listu u kartici Više."); return; }
        List<Channel> l = new ArrayList<>(Repo.all);
        String[] names = new String[l.size()];
        for (int i = 0; i < names.length; i++) names[i] = l.get(i).name;
        new AlertDialog.Builder(a).setTitle("Koji kanal snimati?")
                .setItems(names, (d, w) -> {
                    Channel c = l.get(w);
                    RecordService.start(a, c, 0);
                    toast(a, "⏺ Snimanje počelo: " + c.name + "\nZaustavite ga crvenim dugmetom.");
                }).show();
    }

    private static void toast(Activity a, String t) { Toast.makeText(a, t, Toast.LENGTH_LONG).show(); }
}
