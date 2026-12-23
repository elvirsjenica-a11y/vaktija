package com.vaktija.app;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.Spinner;
import android.widget.TextView;

/** Look of the notification with the prayer times: colours of the background and letters, 200 changing colours, font, shadow, Qur'an shortcut. */
public class NotifPostavke extends Activity {
    private Nt.Cfg g;
    private Data d;
    private ImageView prev;
    private TextView kur;
    private Bitmap mask, shade;
    private int sec;
    private boolean forText;
    private boolean dirty;
    private float dp;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            sec++;
            draw();
            h.postDelayed(this, 1000);
        }
    };
    private final Runnable save = new Runnable() {
        @Override
        public void run() {
            flush();
        }
    };

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        dp = getResources().getDisplayMetrics().density;
        d = Data.load(this);
        g = Nt.Cfg.load(this, d);
        makeBitmaps();
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setBackgroundColor(0xff263238);
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.VERTICAL);
        head.setPadding(px(12), px(4), px(12), px(8));
        page.addView(head);
        ScrollView sv = new ScrollView(this);
        page.addView(sv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(px(12), 0, px(12), px(30));
        sv.addView(root);
        setContentView(page);

        head.addView(label("🔔  Izgled notifikacije", 20));
        prev = new ImageView(this);
        prev.setAdjustViewBounds(true);
        prev.setScaleType(ImageView.ScaleType.FIT_XY);
        head.addView(prev, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        kur = new TextView(this);
                kur.setGravity(Gravity.CENTER);
        kur.setTextColor(0xffffffff);
        kur.setBackgroundColor(0x66000000);
        kur.setPadding(px(6), px(8), px(6), px(8));
        kur.setTextSize(15);
        head.addView(kur, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        toggle(root, "Poseban izgled notifikacije", g.on, v -> {
            g.on = v;
            changed(false);
        });
        toggle(root, "Prečica za Kur’an u notifikaciji", g.kuran, v -> {
            g.kuran = v;
            changed(true);
        });

        root.addView(label("Veličina i raširenost", 17));
        toggle(root, "Velika notifikacija (cijela visina)", g.full, v -> {
            g.full = v;
            changed(true);
        });
        slide(root, "Visina notifikacije (gore–dole)", 160, 350, g.hdp, v -> g.hdp = v);
        slide(root, "Visina slova i brojeva", 60, 140, g.size, v -> g.size = v);
        slide(root, "Širina slova i brojeva", 60, 200, g.sir, v -> g.sir = v);
        slide(root, "Razmak od lijeve i desne ivice", 0, 60, g.rub, v -> g.rub = v);
        toggle(root, "Odbrojavanje u donjem redu", g.odb, v -> {
            g.odb = v;
            changed(true);
        });

        root.addView(label("Boje (200)", 17));
        toggle(root, "Pozadina mijenja boje sama", g.bgcyc, v -> {
            g.bgcyc = v;
            changed(false);
        });
        spinner(root, "Brzina promjene pozadine", new String[] {"svake 1 sekunde", "svake 2 sekunde", "svake 4 sekunde", "svake 8 sekundi"}, g.bgspd, i -> {
            g.bgspd = i;
            changed(false);
        });
        toggle(root, "Slova mijenjaju boje sama", g.txcyc, v -> {
            g.txcyc = v;
            changed(false);
        });
        spinner(root, "Brzina promjene slova", new String[] {"svake 1 sekunde", "svake 2 sekunde", "svake 4 sekunde", "svake 8 sekundi"}, g.txspd, i -> {
            g.txspd = i;
            changed(false);
        });

        root.addView(small("Kad promjena boja nije uključena, dodirom na boju postavljate stalnu boju:"));
        LinearLayout which = new LinearLayout(this);
        which.setOrientation(LinearLayout.HORIZONTAL);
        final Button bBg = btn("Pozadina");
        final Button bTx = btn("Slova");
        which.addView(bBg, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        which.addView(bTx, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        root.addView(which);
        final Runnable mark = () -> {
            bBg.setAlpha(forText ? 0.5f : 1f);
            bTx.setAlpha(forText ? 1f : 0.5f);
        };
        bBg.setOnClickListener(v -> {
            forText = false;
            mark.run();
        });
        bTx.setOnClickListener(v -> {
            forText = true;
            mark.run();
        });
        mark.run();

        LinearLayout extra = new LinearLayout(this);
        extra.setOrientation(LinearLayout.HORIZONTAL);
        extra.addView(colourBtn("Bijela", 0xffffffff), new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        extra.addView(colourBtn("Crna", 0xff000000), new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        extra.addView(colourBtn("Boje aplikacije", 0), new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        root.addView(extra);

        GridLayout grid = new GridLayout(this);
        grid.setColumnCount(20);
        int cell = (int) ((getResources().getDisplayMetrics().widthPixels - px(24)) / 20f);
        for (int i = 0; i < 200; i++) {
            View c = new View(this);
            c.setBackgroundColor(Nt.kolor(i));
            final int col = Nt.kolor(i);
            c.setOnClickListener(v -> setColour(col));
            GridLayout.LayoutParams lp = new GridLayout.LayoutParams();
            lp.width = cell;
            lp.height = cell;
            grid.addView(c, lp);
        }
        root.addView(grid);

        root.addView(label("Slova", 17));
        spinner(root, "Font", Nt.FONTOVI, g.font, i -> {
            g.font = i;
            changed(true);
        });
        spinner(root, "Efekat (sjena, 3D, sjaj)", Nt.EFEKTI, g.fx, i -> {
            g.fx = i;
            changed(true);
        });
        root.addView(small("Izmjene se same primjenjuju na notifikaciju."));
        draw();
    }

    private void setColour(int col) {
        if (forText) {
            g.txcol = col;
            g.txcyc = 0;
        } else {
            g.bgcol = col;
            g.bgcyc = 0;
        }
        changed(false);
    }

    private void themeColour() {
        Data t = new Data();
        if (forText) {
            g.txcol = t.tx;
            g.txcyc = 0;
        } else {
            g.bgcol = t.bg;
            g.bgcyc = 0;
        }
        changed(false);
    }

    private Button colourBtn(String t, final int col) {
        Button b = btn(t);
        b.setOnClickListener(v -> {
            if (col == 0) themeColour();
            else setColour(col);
        });
        return b;
    }

    private void makeBitmaps() {
        mask = Nt.table(this, d, g, false);
        shade = g.fx > 0 ? Nt.table(this, d, g, true) : null;
    }

    private void changed(boolean bitmaps) {
        if (bitmaps) makeBitmaps();
        dirty = true;
        draw();
        h.removeCallbacks(save);
        h.postDelayed(save, 900);
    }

    private void flush() {
        h.removeCallbacks(save);
        if (!dirty) return;
        dirty = false;
        g.save(this);
        Tick.notificationNow(this);
    }

    private void draw() {
        Bitmap o = Bitmap.createBitmap(mask.getWidth(), mask.getHeight(), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(o);
        int bg = g.bgcyc == 1 ? Nt.kolor((sec / Nt.INTERVAL[Math.max(0, Math.min(3, g.bgspd))]) % 200) : (g.bgcol | 0xff000000);
        int tx = g.txcyc == 1 ? Nt.kolor((sec / Nt.INTERVAL[Math.max(0, Math.min(3, g.txspd))]) % 200 + Nt.LETTERS) : (g.txcol | 0xff000000);
        cv.drawColor(bg);
        if (shade != null) cv.drawBitmap(shade, 0, 0, null);
        Paint p = new Paint(Paint.FILTER_BITMAP_FLAG);
        p.setColorFilter(new PorterDuffColorFilter(tx, PorterDuff.Mode.SRC_ATOP));
        cv.drawBitmap(mask, 0, 0, p);
        prev.setImageBitmap(o);
        kur.setVisibility(Nt.bottom(g) ? View.VISIBLE : View.GONE);
        String t = "";
        if (g.odb == 1 && d.next != null) {
            t = android.text.format.DateUtils.formatElapsedTime(Math.max(0, d.next.at - System.currentTimeMillis()) / 1000);
        }
        if (g.kuran == 1) t += (t.isEmpty() ? "" : "            ") + "📖  Kur’an";
        kur.setText(t);
        Bitmap one = Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
        one.eraseColor(bg);
        new Canvas(one).drawColor(g.txcyc == 1 ? 0x99000000 : 0x22000000);
        kur.setBackgroundColor(one.getPixel(0, 0));
        kur.setTextColor(g.txcyc == 1 ? 0xffffffff : (g.txcol | 0xff000000));
    }

    @Override
    protected void onResume() {
        super.onResume();
        h.postDelayed(tick, 1000);
    }

    @Override
    protected void onPause() {
        super.onPause();
        h.removeCallbacks(tick);
        flush();
    }

    private interface IntSet {
        void set(int v);
    }

    private void toggle(LinearLayout root, final String t, int cur, final IntSet fn) {
        final Button b = btn("");
        final int[] v = {cur};
        final Runnable txt = () -> b.setText(t + ": " + (v[0] == 1 ? "UKLJUČENO" : "isključeno"));
        txt.run();
        b.setOnClickListener(x -> {
            v[0] = 1 - v[0];
            txt.run();
            fn.set(v[0]);
        });
        root.addView(b);
    }

    private void spinner(LinearLayout root, String t, String[] names, int cur, final IntSet fn) {
        root.addView(small(t));
        Spinner s = new Spinner(this);
        ArrayAdapter<String> a = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, names);
        a.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        s.setAdapter(a);
        s.setSelection(Math.max(0, Math.min(names.length - 1, cur)));
        s.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            boolean first = true;

            @Override
            public void onItemSelected(AdapterView<?> p, View v, int i, long id) {
                if (first) {
                    first = false;
                    return;
                }
                fn.set(i);
            }

            @Override
            public void onNothingSelected(AdapterView<?> p) {
            }
        });
        root.addView(s);
    }

    private void slide(LinearLayout root, final String t, final int min, int max, int cur, final IntSet fn) {
        final TextView l = small(t + ": " + cur);
        root.addView(l);
        SeekBar s = new SeekBar(this);
        s.setMax(max - min);
        s.setProgress(cur - min);
        s.setPadding(px(16), px(10), px(16), px(10));
        s.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar b, int p, boolean u) {
                if (!u) return;
                fn.set(min + p);
                l.setText(t + ": " + (min + p));
                changed(true);
            }

            @Override
            public void onStartTrackingTouch(SeekBar b) {
            }

            @Override
            public void onStopTrackingTouch(SeekBar b) {
            }
        });
        root.addView(s);
    }

    private int px(int v) {
        return (int) (v * dp);
    }

    private Button btn(String t) {
        Button b = new Button(this);
        b.setText(t);
        b.setAllCaps(false);
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(0xff37474f);
        gd.setCornerRadius(px(8));
        b.setBackground(gd);
        b.setTextColor(0xffffffff);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(px(2), px(4), px(2), px(4));
        b.setLayoutParams(lp);
        return b;
    }

    private TextView label(String t, int sp) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setTextSize(sp);
        v.setTextColor(0xffffffff);
        v.setPadding(0, px(14), 0, px(6));
        return v;
    }

    private TextView small(String t) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setTextSize(13);
        v.setTextColor(0xffcfd8dc);
        v.setPadding(0, px(8), 0, px(2));
        return v;
    }
}
