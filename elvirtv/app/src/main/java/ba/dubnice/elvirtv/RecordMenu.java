package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.Dialog;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.drawable.ColorDrawable;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.List;

/** Crveni kružić „Snimanje” i sve što je u njemu: početak, pauza, nastavak i prekid snimanja. */
public class RecordMenu {
    static final int RED = 0xFFE53935;

    /** Kružić u gornjem desnom uglu. Dok se snima, treperi i pokazuje vrijeme. */
    static class Dot extends LinearLayout {
        private final Circle circle;
        private final TextView label;
        private final Handler h = new Handler(Looper.getMainLooper());
        private boolean blink;
        private final Runnable tick = new Runnable() { @Override public void run() { update(); h.postDelayed(this, 700); } };

        Dot(Activity a) {
            super(a);
            setOrientation(VERTICAL);
            setGravity(Gravity.CENTER);
            setMinimumWidth(W.dp(a, 66));
            setMinimumHeight(W.dp(a, 48));
            circle = new Circle(a);
            addView(circle, new LayoutParams(W.dp(a, 27), W.dp(a, 27)));
            label = W.text(a, "Snimanje", 11, 0xFFFFFFFF, true);
            label.setGravity(Gravity.CENTER);
            label.setSingleLine(true);
            addView(label, new LayoutParams(-2, -2));
            setBackground(W.card(a, 0, 10));
            setFocusable(true);
            setContentDescription("Snimanje");
            setOnClickListener(v -> show(a, null));
        }

        @Override protected void onAttachedToWindow() { super.onAttachedToWindow(); h.post(tick); }
        @Override protected void onDetachedFromWindow() { super.onDetachedFromWindow(); h.removeCallbacks(tick); }

        private void update() {
            List<RecordService.Rec> l = RecordService.current();
            boolean paused = !l.isEmpty();
            for (RecordService.Rec r : l) paused &= r.paused;
            blink = !blink;
            circle.set(l.isEmpty() ? 0 : paused ? 2 : 1, blink);
            label.setText(l.isEmpty() ? "Snimanje" : paused ? "Pauza" : l.size() > 1 ? "Snima " + l.size() : time(l.get(0)));
            setContentDescription(l.isEmpty() ? "Snimanje" : paused ? "Snimanje, pauza" : "Snimanje, snima se");
        }
    }

    private static class Circle extends View {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        private int state; private boolean dim;
        Circle(android.content.Context c) { super(c); }
        void set(int s, boolean d) { state = s; dim = d; invalidate(); }
        @Override protected void onDraw(Canvas c) {
            float w = getWidth(), r = w / 2;
            p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(w * .08f); p.setColor(0xFFFFFFFF);
            c.drawCircle(r, r, r * .9f, p);
            p.setStyle(Paint.Style.FILL); p.setColor(state == 1 && dim ? 0xFF7E1D1B : RED);
            c.drawCircle(r, r, r * .72f, p);
            if (state == 2) {
                p.setColor(0xFFFFFFFF);
                c.drawRect(w * .37f, w * .33f, w * .46f, w * .67f, p);
                c.drawRect(w * .54f, w * .33f, w * .63f, w * .67f, p);
            }
        }
    }

    private static String time(RecordService.Rec r) {
        long s = r.seconds();
        return s < 3600 ? String.format(java.util.Locale.ROOT, "%02d:%02d", s / 60, s % 60)
                : String.format(java.util.Locale.ROOT, "%d:%02d:%02d", s / 3600, s / 60 % 60, s % 60);
    }

    /** here = kanal koji se upravo gleda, ili null na početnoj. */
    public static void show(Activity a, Channel here) {
        Dialog d = new Dialog(a);
        d.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        ScrollView sv = new ScrollView(a);
        sv.setBackground(Ui.round(Ui.BAR, W.dp(a, 16)));
        LinearLayout c = W.col(a);
        c.setPadding(W.dp(a, 18), W.dp(a, 16), W.dp(a, 18), W.dp(a, 16));
        sv.addView(c);
        d.setContentView(sv);
        Handler h = new Handler(Looper.getMainLooper());
        final String[] shown = {null};
        final List<TextView> times = new ArrayList<>();
        final Runnable[] tick = new Runnable[1];
        tick[0] = () -> {
            if (!d.isShowing()) return;
            List<RecordService.Rec> l = RecordService.current();
            StringBuilder k = new StringBuilder("x");
            for (RecordService.Rec r : l) if (r.running) k.append(r.url).append(r.paused).append('|');
            if (!k.toString().equals(shown[0])) { shown[0] = k.toString(); fill(a, d, c, here, times, tick[0]); }
            int i = 0;
            for (RecordService.Rec r : l) if (r.running && i < times.size()) times.get(i++).setText((r.paused ? "PAUZA   " : "SNIMA   ") + time(r));
            h.removeCallbacks(tick[0]);
            h.postDelayed(tick[0], 500);
        };
        d.setOnDismissListener(x -> h.removeCallbacks(tick[0]));
        d.show();
        d.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        d.getWindow().setLayout(Math.min(a.getResources().getDisplayMetrics().widthPixels - W.dp(a, 32), W.dp(a, 440)), WindowManager.LayoutParams.WRAP_CONTENT);
        tick[0].run();
    }

    private static void fill(Activity a, Dialog d, LinearLayout c, Channel here, List<TextView> times, Runnable again) {
        c.removeAllViews();
        times.clear();
        c.addView(W.text(a, "Snimanje", 20, 0xFFFFFFFF, true));
        boolean any = false;
        for (RecordService.Rec r : RecordService.current()) {
            if (!r.running) continue;
            any = true;
            LinearLayout box = W.col(a);
            box.setBackground(Ui.round(0xFF22333F, W.dp(a, 12)));
            box.setPadding(W.dp(a, 14), W.dp(a, 12), W.dp(a, 14), W.dp(a, 14));
            TextView n = W.line(a, 17, 0xFFFFFFFF, true);
            n.setText(r.name);
            box.addView(n);
            TextView t = W.text(a, "", 15, r.paused ? 0xFFFFD27A : 0xFFFF9E94, true);
            times.add(t);
            box.addView(t);
            box.addView(big(a, r.paused ? "▶  Nastavi snimanje" : "❚❚  Pauziraj snimanje", 0xFF1C6E9C, v -> { RecordService.pause(r.url, !r.paused); again.run(); }), gap(a, 10));
            box.addView(big(a, "■  Prekini snimanje", RED, v -> {
                RecordService.stop(a, r.url);
                toast(a, "Snimak je sačuvan u „Moji snimci”.");
                again.run();
            }), gap(a, 8));
            c.addView(box, gap(a, 12));
        }
        Channel last = here != null ? here : Repo.byUrl(new Store(a).lastChannel());
        if (last != null && !RecordService.isRecording(last.url))
            c.addView(big(a, "●  Snimaj: " + last.name, any ? 0xFF22333F : RED, v -> { start(a, last); h(again); }), gap(a, 14));
        c.addView(big(a, any ? "Snimaj još jedan kanal" : "●  Izaberi kanal za snimanje", any || last != null ? 0xFF22333F : RED, v -> { d.dismiss(); pick(a); }), gap(a, 10));
        c.addView(big(a, "Moji snimci", 0xFF22333F, v -> { d.dismiss(); a.startActivity(new Intent(a, RecordingsActivity.class)); }), gap(a, 10));
        c.addView(big(a, "Zatvori", 0, v -> d.dismiss()), gap(a, 6));
    }

    /** Snimanje počinje trenutak poslije dodira, pa osvježi prozor malo kasnije. */
    private static void h(Runnable r) { new Handler(Looper.getMainLooper()).postDelayed(r, 300); }

    private static LinearLayout.LayoutParams gap(Activity a, int m) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = W.dp(a, m);
        return p;
    }

    private static TextView big(Activity a, String t, int color, View.OnClickListener l) {
        TextView v = W.line(a, 16, 0xFFFFFFFF, true);
        v.setText(t);
        v.setGravity(Gravity.CENTER);
        v.setMinHeight(W.dp(a, 50));
        v.setPadding(W.dp(a, 12), 0, W.dp(a, 12), 0);
        v.setBackground(W.card(a, color, 25));
        v.setFocusable(true);
        v.setOnClickListener(l);
        return v;
    }

    private static void start(Activity a, Channel c) {
        RecordService.start(a, c, 0);
        toast(a, "Snimanje počelo: " + c.name);
    }

    private static void pick(Activity a) {
        if (Repo.all.isEmpty()) { toast(a, "Nema kanala. Dodajte listu u kartici Više."); return; }
        LinearLayout c = W.col(a);
        c.setPadding(W.dp(a, 16), W.dp(a, 6), W.dp(a, 16), 0);
        EditText q = new EditText(a);
        q.setHint("Traži kanal za snimanje");
        q.setSingleLine(true);
        c.addView(q);
        ListView lv = new ListView(a);
        c.addView(lv, new LinearLayout.LayoutParams(-1, -1));
        List<Channel> l = new ArrayList<>(Repo.all);
        ArrayAdapter<String> ad = new ArrayAdapter<>(a, android.R.layout.simple_list_item_1, new ArrayList<>());
        for (Channel x : l) ad.add(x.name);
        lv.setAdapter(ad);
        AlertDialog d = new AlertDialog.Builder(a).setTitle("Koji kanal snimati?").setView(c).setNegativeButton("Odustani", null).create();
        q.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int i, int j, int k) { }
            @Override public void onTextChanged(CharSequence s, int i, int j, int k) { }
            @Override public void afterTextChanged(Editable s) {
                String t = Playlist.plain(s.toString());
                l.clear();
                List<String> names = new ArrayList<>();
                for (Channel x : Repo.all) if (t.isEmpty() || Playlist.plain(x.name).contains(t)) { l.add(x); names.add(x.name); }
                ad.clear();
                ad.addAll(names);
            }
        });
        lv.setOnItemClickListener((p, v, i, id) -> { d.dismiss(); start(a, l.get(i)); h(() -> { if (!a.isFinishing() && !a.isDestroyed()) show(a, null); }); });
        d.show();
    }

    private static void toast(Activity a, String t) { Toast.makeText(a, t, Toast.LENGTH_LONG).show(); }
}
