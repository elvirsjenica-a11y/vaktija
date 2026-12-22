package com.vaktija.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.GridLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.Spinner;
import android.widget.TextView;

/** Tap on a clock widget: width and height separately, 12 fonts, 288 kinds of 3D digits, 30x10 3D background shapes, 200 colours. */
public class NoviPostavke extends Activity {
    private int id, type;
    private Novi.Cfg g;
    private FrameLayout prev;
    private int target;   // 0 digits, 1 3D side, 2 background
    private float dp;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        dp = getResources().getDisplayMetrics().density;
        id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
        type = Novi.typeOf(this, id);
        g = Novi.Cfg.load(this, id, type);
        boolean an = Novi.analog(type);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFF10201A);
        prev = new FrameLayout(this);
        prev.setBackgroundColor(0xFF6A7F78);
        root.addView(prev, new LinearLayout.LayoutParams(-1, px(an ? 170 : 130)));
        ScrollView sv = new ScrollView(this);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(px(12), px(8), px(12), px(24));
        sv.addView(col);
        root.addView(sv, new LinearLayout.LayoutParams(-1, 0, 1));

        head(col, "Veličina (širina i visina odvojeno)");
        seek(col, "Širina", 20, 100, g.wp, v -> g.wp = v);
        seek(col, "Visina", 20, 100, g.hp, v -> g.hp = v);

        if (!an) {
            head(col, "Font");
            GridLayout fg = new GridLayout(this);
            fg.setColumnCount(2);
            for (int i = 0; i < Novi.FONT_FAM.length; i++) {
                final int k = i;
                Button t = btn(Novi.FONT_NAME[i] + " 12:34", () -> { g.font = k; apply(); });
                t.setTypeface(Typeface.create(Novi.FONT_FAM[i], i < 4 && i != 2 ? Typeface.BOLD : Typeface.NORMAL));
                fg.addView(t, lp(0));
            }
            col.addView(fg);

            head(col, "Boje (200): slova / 3D strana / pozadina");
            LinearLayout tg = new LinearLayout(this);
            String[] tn = {"Slova i brojevi", "3D strana", "Pozadina"};
            for (int i = 0; i < 3; i++) {
                final int k = i;
                Button t = btn(tn[i], () -> { target = k; });
                tg.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
            }
            col.addView(tg);
            colours(col);

            head(col, "3D slova (288 oblika: smjer × slojevi × razmak)");
            spin(col, "Smjer 3D", Novi.DIR_NAME, g.dir, v -> g.dir = v);
            seek(col, "Dubina (slojevi)", 1, 6, g.dep, v -> g.dep = v);
            seek(col, "Razmak slojeva", 1, 6, g.stp, v -> g.stp = v);
        }

        head(col, "Pozadina (30 oblika × 10 jačina 3D = 300)");
        if (an) colours(col);
        spin(col, "Oblik", Novi.SHAPE_NAME, g.shp, v -> g.shp = v);
        seek(col, "3D jačina", 0, 9, g.lvl, v -> g.lvl = v);
        seek(col, "Neprozirnost %", 0, 100, g.ba * 100 / 255, v -> g.ba = v * 255 / 100);

        Button reset = btn("↺ Vrati početno", () -> {
            getSharedPreferences("novi", 0).edit().clear().apply();
            g = Novi.Cfg.load(this, id, type);
            recreate();
        });
        col.addView(reset);
        Button done = btn("Gotovo", this::finish);
        col.addView(done);
        setContentView(root);
        if (an) target = 2;
        apply();
    }

    interface IntSet { void set(int v); }

    private int px(float v) { return Math.round(v * dp); }

    private GridLayout.LayoutParams lp(int w) {
        GridLayout.LayoutParams p = new GridLayout.LayoutParams(GridLayout.spec(GridLayout.UNDEFINED, 1f), GridLayout.spec(GridLayout.UNDEFINED, 1f));
        p.width = 0;
        return p;
    }

    private void head(LinearLayout c, String s) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextColor(0xFFFFD27A);
        t.setTextSize(15);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, px(16), 0, px(4));
        c.addView(t);
    }

    private Button btn(String s, Runnable r) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextColor(Color.WHITE);
        b.setOnClickListener(v -> r.run());
        return b;
    }

    private void seek(LinearLayout c, String name, int min, int max, int val, IntSet s) {
        final TextView t = new TextView(this);
        t.setTextColor(Color.WHITE);
        t.setText(name + ": " + val);
        c.addView(t);
        SeekBar sb = new SeekBar(this);
        sb.setMax(max - min);
        sb.setProgress(val - min);
        sb.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override public void onProgressChanged(SeekBar x, int p, boolean u) {
                t.setText(name + ": " + (p + min));
                if (u) { s.set(p + min); apply(); }
            }
            @Override public void onStartTrackingTouch(SeekBar x) {}
            @Override public void onStopTrackingTouch(SeekBar x) {}
        });
        c.addView(sb);
    }

    private void spin(LinearLayout c, String name, String[] items, int sel, IntSet s) {
        TextView t = new TextView(this);
        t.setTextColor(Color.WHITE);
        t.setText(name);
        c.addView(t);
        Spinner sp = new Spinner(this);
        ArrayAdapter<String> a = new ArrayAdapter<String>(this, android.R.layout.simple_spinner_dropdown_item, items) {
            @Override public View getView(int p, View v, ViewGroup parent) {
                TextView x = (TextView) super.getView(p, v, parent);
                x.setTextColor(Color.WHITE);
                return x;
            }
        };
        sp.setAdapter(a);
        sp.setSelection(sel);
        sp.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> p, View v, int pos, long l) {
                if (pos != sel || false) { s.set(pos); apply(); }
            }
            @Override public void onNothingSelected(AdapterView<?> p) {}
        });
        c.addView(sp);
    }

    private void colours(LinearLayout c) {
        GridLayout gl = new GridLayout(this);
        gl.setColumnCount(20);
        int sz = Math.max(px(14), (getResources().getDisplayMetrics().widthPixels - px(24)) / 20);
        for (int i = 0; i < 200; i++) {
            final int col = Nt.kolor(i);
            View v = new View(this);
            GradientDrawable d = new GradientDrawable();
            d.setColor(col);
            d.setStroke(1, 0x55000000);
            v.setBackground(d);
            v.setOnClickListener(x -> {
                if (target == 0) g.fc = col;
                else if (target == 1) g.sc = col;
                else { g.bc = col; if (g.ba == 0) g.ba = 255; }
                apply();
            });
            GridLayout.LayoutParams p = new GridLayout.LayoutParams();
            p.width = sz;
            p.height = sz;
            gl.addView(v, p);
        }
        c.addView(gl);
    }

    private void apply() {
        g.save(this, id);
        prev.removeAllViews();
        int w = Math.max(120, getResources().getDisplayMetrics().widthPixels * 100 / (int) (dp * 100) - 24);
        int h = Novi.analog(type) ? 160 : 120;
        android.widget.RemoteViews rv = Novi.build(this, id, Math.min(w, 330), h);
        View v = rv.apply(this, prev);
        FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(px(Math.min(w, 330)), px(h), Gravity.CENTER);
        prev.addView(v, p);
    }

    @Override
    protected void onPause() {
        super.onPause();
        g.save(this, id);
        Novi.updateAll(this);
    }
}
