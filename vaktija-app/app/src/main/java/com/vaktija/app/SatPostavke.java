package com.vaktija.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.GridLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Colour (50 choices) and digit size of one transparent clock. */
public class SatPostavke extends Activity {
    private int id;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        if (id == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish();
            return;
        }
        setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        float dp = getResources().getDisplayMetrics().density;

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding((int) (14 * dp), (int) (10 * dp), (int) (14 * dp), (int) (14 * dp));
        box.addView(label("Boja cifara (50 boja)"));

        GridLayout grid = new GridLayout(this);
        grid.setColumnCount(5);
        for (int i = 0; i < 50; i++) {
            final int color = color(i);
            View v = new View(this);
            GradientDrawable g = new GradientDrawable();
            g.setColor(color);
            g.setCornerRadius(10 * dp);
            g.setStroke((int) (2 * dp), 0x88888888);
            v.setBackground(g);
            v.setContentDescription("Boja " + (i + 1));
            v.setFocusable(true);
            v.setOnClickListener(x -> {
                Prozirni.prefs(this).edit().putInt("c" + id, color).apply();
                apply();
                finish();
            });
            GridLayout.LayoutParams p = new GridLayout.LayoutParams();
            p.width = (int) (44 * dp);
            p.height = (int) (38 * dp);
            p.setMargins((int) (5 * dp), (int) (5 * dp), (int) (5 * dp), (int) (5 * dp));
            grid.addView(v, p);
        }
        box.addView(grid);
        box.addView(label("Veličina cifara"));

        LinearLayout row = new LinearLayout(this);
        String[] names = {"Manje", "Srednje", "Veće", "Najveće"};
        int[] index = {4, 1, 2, 3};
        for (int i = 0; i < names.length; i++) {
            final int level = index[i];
            Button b = new Button(this);
            b.setText(names[i]);
            b.setAllCaps(false);
            b.setOnClickListener(x -> {
                Prozirni.prefs(this).edit().putInt("v" + id, level).apply();
                apply();
            });
            row.addView(b, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        }
        box.addView(row);
        Button look = new Button(this);
        look.setText("Pozadina, oblik i izgled vidžeta");
        look.setAllCaps(false);
        look.setOnClickListener(x -> {
            startActivity(new Intent(this, VidzetPostavke.class)
                    .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
            finish();
        });
        box.addView(look);
        Button done = new Button(this);
        done.setText("Gotovo");
        done.setOnClickListener(x -> {
            apply();
            finish();
        });
        box.addView(done);

        ScrollView scroll = new ScrollView(this);
        scroll.addView(box);
        setContentView(scroll);
    }

    private void apply() {
        Prozirni.updateAll(getApplicationContext(), Data.load(this));
    }

    private TextView label(String text) {
        TextView t = new TextView(this);
        t.setText(text);
        t.setTextSize(16);
        t.setGravity(Gravity.CENTER_HORIZONTAL);
        t.setPadding(0, 16, 0, 16);
        return t;
    }

    /** 2 neutrals, 8 earthy/metal tones, then 40 around the colour wheel. */
    private static int color(int i) {
        int[] first = {0xffffffff, 0xff000000, 0xffd4af37, 0xffc0c0c0, 0xffb87333,
                0xff8b5a2b, 0xfff5e9c8, 0xff808080, 0xff0b3d2e, 0xff0a1f44};
        if (i < first.length) return first[i];
        int k = i - first.length;
        float[] hsv = {(k % 10) * 36f, new float[] {0.35f, 0.65f, 0.95f, 0.95f}[k / 10],
                k / 10 == 3 ? 0.6f : 1f};
        return Color.HSVToColor(hsv);
    }
}
