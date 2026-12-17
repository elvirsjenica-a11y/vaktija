package com.vaktija.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.GridLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;
import java.util.function.IntConsumer;

/** Background colour, shape and style of one widget, or of all of them when opened from the app. */
public class VidzetPostavke extends Activity {
    private int id;
    private float dp;
    private Izgled z;
    private ImageView back;
    private TextView sample;
    private Button[] shapes, styles;
    private final SeekBar[] hsvBars = new SeekBar[3];

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
        if (id != 0) setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        dp = getResources().getDisplayMetrics().density;
        z = Izgled.of(this, id);
        if (z == null) z = new Izgled();
        setTitle("Izgled vidžeta");

        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setBackgroundColor(0xfff5f1ea);

        FrameLayout preview = new FrameLayout(this);
        preview.setBackgroundColor(0xff777f8c);
        back = new ImageView(this);
        preview.addView(back, new FrameLayout.LayoutParams(px(220), px(130), Gravity.CENTER));
        sample = new TextView(this);
        sample.setText("PODNE\n11:38");
        sample.setTextSize(22);
        sample.setGravity(Gravity.CENTER);
        preview.addView(sample, new FrameLayout.LayoutParams(px(220), px(130), Gravity.CENTER));
        page.addView(preview, new LinearLayout.LayoutParams(-1, px(160)));

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(px(12), px(4), px(12), px(16));

        box.addView(label(id == 0 ? "Ove postavke važe za sve vidžete" : "Postavke za ovaj vidžet"));
        box.addView(label("Oblik"));
        shapes = choices(box, Izgled.OBLICI, i -> z.oblik = i);
        box.addView(label("Izgled"));
        styles = choices(box, Izgled.STILOVI, i -> z.stil = i);

        box.addView(label("Boja pozadine"));
        box.addView(palette(color -> {
            z.boja = color;
            bars();
        }));
        box.addView(label("Svoja boja: nijansa, jačina, svjetlina"));
        for (int i = 0; i < 3; i++) {
            hsvBars[i] = bar(box, i == 0 ? 359 : 100, user -> {
                z.boja = Color.HSVToColor(new float[] {hsvBars[0].getProgress(),
                        hsvBars[1].getProgress() / 100f, hsvBars[2].getProgress() / 100f});
            });
        }
        bars();
        box.addView(label("Jačina pozadine (0 = providno)"));
        SeekBar alpha = bar(box, 100, v -> z.prozirnost = v);
        alpha.setProgress(z.prozirnost);

        box.addView(label("Boja slova"));
        Button auto = button("Automatski", () -> z.tekst = 0);
        box.addView(auto);
        box.addView(palette(color -> z.tekst = color));

        ScrollView scroll = new ScrollView(this);
        scroll.addView(box);
        page.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout foot = new LinearLayout(this);
        Button reset = button("Vrati staro", () -> {});
        reset.setOnClickListener(x -> {
            SharedPreferences.Editor e = Izgled.prefs(this).edit();
            if (id == 0) e.clear();
            else e.remove("i" + id);
            e.apply();
            finishWith(id == 0 ? "Vraćen je stari izgled" : "Vraćen je zajednički izgled");
        });
        Button save = button("Sačuvaj", () -> {});
        save.setOnClickListener(x -> {
            SharedPreferences.Editor e = Izgled.prefs(this).edit();
            // a choice for all widgets replaces the single ones
            if (id == 0) e.clear();
            e.putString("i" + id, z.pack()).apply();
            // chosen digit colours of the transparent clocks would hide the new text colour
            SharedPreferences.Editor clocks = Prozirni.prefs(this).edit();
            for (String k : Prozirni.prefs(this).getAll().keySet()) {
                if (k.startsWith("c") && (id == 0 || k.equals("c" + id))) clocks.remove(k);
            }
            clocks.apply();
            finishWith("Sačuvano");
        });
        foot.addView(reset, new LinearLayout.LayoutParams(0, -2, 1));
        foot.addView(save, new LinearLayout.LayoutParams(0, -2, 1));
        page.addView(foot);
        page.setFitsSystemWindows(true);
        setContentView(page);
        show();
    }

    private void finishWith(String message) {
        Tick.refresh(getApplicationContext());
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
        finish();
    }

    private void show() {
        int w = px(220), h = px(130);
        back.setImageBitmap(z.draw(w, h, dp));
        sample.setTextColor(z.text());
        mark(shapes, z.oblik);
        mark(styles, z.stil);
    }

    private void mark(Button[] all, int on) {
        for (int i = 0; i < all.length; i++) {
            all[i].setBackground(round(i == on ? 0xffc0714b : 0xffece4da));
            all[i].setTextColor(i == on ? 0xffffffff : 0xff4a2418);
        }
    }

    private void bars() {
        if (hsvBars[2] == null) return;
        float[] hsv = new float[3];
        Color.colorToHSV(z.boja, hsv);
        hsvBars[0].setProgress((int) hsv[0]);
        hsvBars[1].setProgress(Math.round(hsv[1] * 100));
        hsvBars[2].setProgress(Math.round(hsv[2] * 100));
    }

    private int px(int v) {
        return (int) (v * dp);
    }

    private GradientDrawable round(int color) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(10 * dp);
        g.setStroke(px(1), 0x55000000);
        return g;
    }

    private Button button(String text, Runnable click) {
        Button b = new Button(this);
        b.setText(text);
        b.setAllCaps(false);
        b.setOnClickListener(x -> {
            click.run();
            show();
        });
        return b;
    }

    private Button[] choices(LinearLayout box, String[] names, IntConsumer pick) {
        LinearLayout row = new LinearLayout(this);
        Button[] all = new Button[names.length];
        for (int i = 0; i < names.length; i++) {
            final int n = i;
            all[i] = button(names[i], () -> pick.accept(n));
            all[i].setPadding(px(14), 0, px(14), 0);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, px(44));
            p.setMargins(px(3), px(3), px(3), px(3));
            row.addView(all[i], p);
        }
        HorizontalScrollView s = new HorizontalScrollView(this);
        s.addView(row);
        box.addView(s);
        return all;
    }

    /** White to black, then twelve hues in four strengths. */
    private GridLayout palette(IntConsumer pick) {
        GridLayout grid = new GridLayout(this);
        grid.setColumnCount(6);
        int cell = (getResources().getDisplayMetrics().widthPixels - px(24)) / 6 - px(8);
        int[] grey = {0xffffffff, 0xfff5e9c8, 0xffd4af37, 0xff808080, 0xff303030, 0xff000000};
        float[][] tone = {{.25f, 1f}, {.65f, .95f}, {.9f, .7f}, {.9f, .35f}};
        for (int i = 0; i < 54; i++) {
            final int color = i < 6 ? grey[i]
                    : Color.HSVToColor(new float[] {((i - 6) % 12) * 30f, tone[(i - 6) / 12][0], tone[(i - 6) / 12][1]});
            View v = new View(this);
            v.setBackground(round(color));
            v.setContentDescription("Boja " + (i + 1));
            v.setFocusable(true);
            v.setOnClickListener(x -> {
                pick.accept(color);
                show();
            });
            GridLayout.LayoutParams p = new GridLayout.LayoutParams();
            p.width = cell;
            p.height = px(38);
            p.setMargins(px(4), px(4), px(4), px(4));
            grid.addView(v, p);
        }
        return grid;
    }

    private SeekBar bar(LinearLayout box, int max, IntConsumer changed) {
        SeekBar s = new SeekBar(this);
        s.setMax(max);
        s.setPadding(px(16), px(10), px(16), px(10));
        s.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar b, int value, boolean user) {
                if (!user) return;
                changed.accept(value);
                show();
            }

            @Override
            public void onStartTrackingTouch(SeekBar b) {}

            @Override
            public void onStopTrackingTouch(SeekBar b) {}
        });
        box.addView(s);
        return s;
    }

    private TextView label(String text) {
        TextView t = new TextView(this);
        t.setText(text);
        t.setTextSize(16);
        t.setTextColor(0xff4a2418);
        t.setPadding(px(4), px(12), 0, px(4));
        return t;
    }
}
