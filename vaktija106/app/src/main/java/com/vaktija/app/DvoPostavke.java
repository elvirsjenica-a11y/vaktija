package com.vaktija.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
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

/** Editor of the 4x2 clock + countdown widget: every part can be changed. */
public class DvoPostavke extends Activity {
    private int id;
    private float dp;
    private Dvo.Cfg g;
    private ImageView pic;
    private LinearLayout box;
    private boolean alert;
    private boolean kal;
    private Button kalBtn;
    private int tab, pv;
    private float pk = 1, pw0 = 250, ph0 = 110;
    private final android.os.Handler hand = new android.os.Handler();
    private final Runnable tick = new Runnable() {
        public void run() {
            if ((g.v[Dvo.Cfg.KC] == 1 && g.v[Dvo.Cfg.KON] == 1) || g.v[Dvo.Cfg.TL] == 1 || g.v[Dvo.Cfg.TR] == 1
                    || g.v[Dvo.Cfg.BCYC] == 1 || g.v[Dvo.Cfg.LCYC] == 1 || g.v[Dvo.Cfg.RCYC] == 1) {
                pv = (pv + 1) % 200;
                redraw();
            }
            hand.postDelayed(this, 700);
        }
    };
    private float lx, ly, ld, la;
    private int lp;
    private final String[] TABS = {"Pozadina", "Sat", "Odbrojavanje", "Upozorenje", "Raspored", "Kaligrafija"};

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
        if (id != 0) setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        dp = getResources().getDisplayMetrics().density;
        kal = getIntent().getBooleanExtra("kal", false);
        g = kal ? (getIntent().getBooleanExtra("q", false) ? Dvo.Cfg.ofQ(this, id) : Dvo.Cfg.ofK(this, id)) : Dvo.Cfg.of(this, id);
        tab = kal ? 5 : Math.max(0, Math.min(5, getIntent().getIntExtra("tab", 0)));
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setBackgroundColor(0xfff5f1ea);
        page.setFitsSystemWindows(true);

        FrameLayout top = new FrameLayout(this);
        top.setBackgroundColor(0xff777f8c);
        pic = new ImageView(this);
        top.addView(pic, new FrameLayout.LayoutParams(-1, -1));
        page.addView(top, new LinearLayout.LayoutParams(-1, px(170)));

        LinearLayout tabs = new LinearLayout(this);
        for (int i = 0; i < TABS.length; i++) {
            final int n = i;
            Button b = new Button(this);
            b.setAllCaps(false);
            b.setText(TABS[i]);
            b.setOnClickListener(x -> {
                tab = n;
                build();
            });
            tabs.addView(b);
        }
        HorizontalScrollView ts = new HorizontalScrollView(this);
        ts.addView(tabs);
        if (!kal) {
            kalBtn = btn("");
            kalBtn.setOnClickListener(x -> {
                g.v[Dvo.Cfg.KON] ^= 1;
                build();
            });
            page.addView(kalBtn, new LinearLayout.LayoutParams(-1, -2));
            page.addView(ts);
        }

        box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(px(12), px(4), px(12), px(16));
        ScrollView sc = new ScrollView(this);
        sc.addView(box);
        page.addView(sc, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout foot = new LinearLayout(this);
        Button reset = btn("Vrati staro");
        reset.setOnClickListener(x -> {
            g = Dvo.Cfg.defaultsFor(g.key);
            build();
        });
        Button open = btn("Otvori Vaktiju");
        open.setOnClickListener(x -> {
            startActivity(new Intent(this, MainActivity.class));
            finish();
        });
        Button save = btn("Sačuvaj");
        save.setOnClickListener(x -> {
            g.saveAs(this);
            Tick.refresh(getApplicationContext());
            Toast.makeText(this, "Sačuvano", Toast.LENGTH_SHORT).show();
            finish();
        });
        foot.addView(reset, new LinearLayout.LayoutParams(0, -2, 1));
        foot.addView(open, new LinearLayout.LayoutParams(0, -2, 1));
        foot.addView(save, new LinearLayout.LayoutParams(0, -2, 1));
        page.addView(foot);
        setContentView(page);
        pic.setOnTouchListener((vw, e) -> {
            if (tab != 5 || g.v[Dvo.Cfg.KON] != 1) return false;
            int n = e.getPointerCount();
            float x = e.getX(), y = e.getY(), d = 0, a = 0;
            if (n >= 2) {
                float dx = e.getX(1) - e.getX(0), dy = e.getY(1) - e.getY(0);
                d = (float) Math.hypot(dx, dy);
                a = (float) Math.toDegrees(Math.atan2(dy, dx));
                x = (e.getX(0) + e.getX(1)) / 2;
                y = (e.getY(0) + e.getY(1)) / 2;
            }
            if (e.getActionMasked() == android.view.MotionEvent.ACTION_MOVE && n == lp) {
                g.v[Dvo.Cfg.KX] = Math.max(0, Math.min(100, Math.round(g.v[Dvo.Cfg.KX] + (x - lx) / pk / pw0 * 100)));
                g.v[Dvo.Cfg.KY] = Math.max(0, Math.min(100, Math.round(g.v[Dvo.Cfg.KY] + (y - ly) / pk / ph0 * 100)));
                if (n >= 2 && ld > 0) {
                    g.v[Dvo.Cfg.KS] = Math.max(10, Math.min(100, Math.round(g.v[Dvo.Cfg.KS] * d / ld)));
                    float da = a - la;
                    g.v[Dvo.Cfg.KR] = (((Math.round(g.v[Dvo.Cfg.KR] + da)) % 360) + 360) % 360;
                }
                redraw();
            }
            lx = x; ly = y; ld = d; la = a; lp = n;
            if (e.getActionMasked() == android.view.MotionEvent.ACTION_UP) build();
            return true;
        });
        build();
    }

    @Override
    protected void onResume() {
        super.onResume();
        hand.postDelayed(tick, 700);
    }

    @Override
    protected void onPause() {
        super.onPause();
        hand.removeCallbacks(tick);
    }

    private void redraw() {
        int w = getResources().getDisplayMetrics().widthPixels - px(24);
        float wd = kal ? 180 : 250 * g.v[Dvo.Cfg.ZOOM] / 100f, hd = kal ? 70 : 110 * g.v[Dvo.Cfg.ZOOM] / 100f, k = Math.min(dp * 1.4f, w / wd);
        pk = k;
        pw0 = wd;
        ph0 = hd;
        int gc = Dvo.kolor(g.v[Dvo.Cfg.KC] == 1 ? pv : g.v[Dvo.Cfg.KCOL]);
        pic.setImageBitmap(kal ? Dvo.previewK(this, g, wd, hd, k, gc)
                : Dvo.preview(this, g, wd, hd, k, alert, "20:03:45", "04:59", "IKINDIJA", gc, pv));
        pic.setScaleType(ImageView.ScaleType.CENTER_INSIDE);
    }

    private void build() {
        if (kalBtn != null) {
            kalBtn.setText(g.v[Dvo.Cfg.KON] == 1 ? "Kaligrafija na vidžetu: UKLJUČENA (dodirni da isključiš)" : "Kaligrafija na vidžetu: ISKLJUČENA (dodirni da uključiš)");
            kalBtn.setBackground(round(g.v[Dvo.Cfg.KON] == 1 ? 0xffc9e7c4 : 0xffe9c9c4));
        }
        box.removeAllViews();
        switch (tab) {
            case 0:
                box.addView(label("Oblik vidžeta"));
                choices(Izgled.OBLICI, Dvo.Cfg.BO, 0);
                box.addView(label("Izgled"));
                choices(Izgled.STILOVI, Dvo.Cfg.BS, 0);
                box.addView(label("Boja pozadine"));
                picker(Dvo.Cfg.BG);
                box.addView(label("Jačina pozadine (0 = providno)"));
                bar(0, 100, Dvo.Cfg.BP);
                cycUi(Dvo.Cfg.BCYC, Dvo.Cfg.BSPD, "Mijenjanje boje pozadine vidžeta (200 boja)");
                break;
            case 1:
            case 2:
                field(tab == 1 ? Dvo.Cfg.L : Dvo.Cfg.R);
                break;
            case 3:
                box.addView(label("Koliko minuta prije namaza polje mijenja boju"));
                int[] mins = {1, 2, 3, 5, 10, 15, 20, 30};
                String[] mn = new String[mins.length];
                for (int i = 0; i < mins.length; i++) mn[i] = mins[i] + " min";
                LinearLayout row = new LinearLayout(this);
                for (int i = 0; i < mins.length; i++) {
                    final int m = mins[i];
                    Button b = btn(mn[i]);
                    b.setBackground(round(g.v[Dvo.Cfg.AM] == m ? 0xffc0714b : 0xffece4da));
                    b.setOnClickListener(x -> {
                        g.v[Dvo.Cfg.AM] = m;
                        build();
                    });
                    row.addView(b);
                }
                HorizontalScrollView hs = new HorizontalScrollView(this);
                hs.addView(row);
                box.addView(hs);
                box.addView(label("Boja upozorenja (umjesto crvene)"));
                picker(Dvo.Cfg.AC);
                Button show = btn(alert ? "Pregled: upozorenje (dodirni za običan)" : "Pregled upozorenja");
                show.setOnClickListener(x -> {
                    alert = !alert;
                    build();
                });
                box.addView(show);
                break;
            case 5:
                kal();
                break;
            default:
                box.addView(label("Veličina vidžeta unutar svog prostora (30–100 %)"));
                bar(30, 100, Dvo.Cfg.ZOOM);
                box.addView(label("Širina sata naspram odbrojavanja (30–70 %)"));
                bar(30, 70, Dvo.Cfg.SPL);
                box.addView(label("Visina polja (40–100 %)"));
                bar(40, 100, Dvo.Cfg.HP);
                box.addView(label("Razmak sa strana (0–30)"));
                bar(0, 30, Dvo.Cfg.MAR);
                box.addView(label("Vidžet možete i povećati ili smanjiti na početnom ekranu: dugo ga pritisnite pa povucite rubove, do vrlo malih i velikih veličina."));
        }
        redraw();
    }

    private void kal() {
        Button on = btn(g.v[Dvo.Cfg.KON] == 1 ? "Kaligrafija: uključena" : "Kaligrafija: isključena");
        on.setOnClickListener(x -> {
            g.v[Dvo.Cfg.KON] ^= 1;
            build();
        });
        box.addView(on);
        box.addView(label("Šta piše na vidžetu"));
        choices(new String[] {"La ilahe illallah", "Kaligrafija 2", "Moja slika iz telefona", "Moj tekst"}, Dvo.Cfg.KSRC, 0, true);
        if (g.v[Dvo.Cfg.KSRC] == 2) {
            Button pick = btn("Izaberi providnu sliku iz telefona");
            pick.setOnClickListener(x -> {
                Intent it = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                startActivityForResult(it, 77);
            });
            box.addView(pick);
            box.addView(small("Najbolje je PNG sa providnom pozadinom. Ako slika nema providnost, pozadina u boji uglova se uklanja."));
        } else if (g.v[Dvo.Cfg.KSRC] == 3) {
            android.widget.EditText et = new android.widget.EditText(this);
            et.setMinLines(2);
            et.setText(Dvo.prefs(this).getString("kt" + g.key, ""));
            et.setHint("Ukucajte tekst (može na arapskom, više redova)");
            et.addTextChangedListener(new android.text.TextWatcher() {
                public void beforeTextChanged(CharSequence s, int a, int b, int c) {}

                public void onTextChanged(CharSequence s, int a, int b, int c) {}

                public void afterTextChanged(android.text.Editable s) {
                    Dvo.prefs(DvoPostavke.this).edit().putString("kt" + g.key, s.toString()).apply();
                    fixAspect();
                    redraw();
                }
            });
            box.addView(et);
            box.addView(label("Izgled slova teksta"));
            choices(Dvo.FONTOVI, Dvo.Cfg.KFNT, 0, true);
            Button bold = btn(g.v[Dvo.Cfg.KBLD] == 1 ? "Podebljano: da" : "Podebljano: ne");
            bold.setOnClickListener(x -> {
                g.v[Dvo.Cfg.KBLD] ^= 1;
                fixAspect();
                build();
            });
            box.addView(bold);
        }
        box.addView(small("U pregledu povucite natpis prstom da ga pomjerite. Dva prsta ga uvećavaju, smanjuju i okreću."));
        Button cyc = btn(g.v[Dvo.Cfg.KC] == 1 ? "Mijenjanje boja: uključeno (200 boja)" : "Mijenjanje boja: isključeno");
        cyc.setOnClickListener(x -> {
            g.v[Dvo.Cfg.KC] ^= 1;
            build();
        });
        box.addView(cyc);
        box.addView(label("Brzina prelaska iz boje u boju"));
        choices(new String[] {"Brzo (1 s)", "Srednje (2 s)", "Sporo (4 s)", "Vrlo sporo (8 s)"}, Dvo.Cfg.KSP, 0);
        box.addView(label("Boja natpisa (kad je mijenjanje isključeno). Redovi: od otvorenih do tamnih"));
        GridLayout grid = new GridLayout(this);
        grid.setColumnCount(20);
        int cell = (getResources().getDisplayMetrics().widthPixels - px(24)) / 20 - px(2);
        for (int i = 0; i < 200; i++) {
            final int n = i;
            View v = new View(this);
            v.setBackground(round(Dvo.kolor(i)));
            if (g.v[Dvo.Cfg.KCOL] == i) v.setBackground(selected(Dvo.kolor(i)));
            v.setOnClickListener(x -> {
                g.v[Dvo.Cfg.KCOL] = n;
                g.v[Dvo.Cfg.KC] = 0;
                build();
            });
            GridLayout.LayoutParams p = new GridLayout.LayoutParams();
            p.width = cell;
            p.height = px(20);
            p.setMargins(px(1), px(1), px(1), px(1));
            grid.addView(v, p);
        }
        box.addView(grid);
        box.addView(label("Lijevo – desno"));
        bar(0, 100, Dvo.Cfg.KX);
        box.addView(label("Gore – dolje"));
        bar(0, 100, Dvo.Cfg.KY);
        box.addView(label("Veličina (10–100 %)"));
        bar(10, 100, Dvo.Cfg.KS);
        box.addView(label("Okretanje (0–359°)"));
        bar(0, 359, Dvo.Cfg.KR);
        box.addView(label("Jačina boje (10–100 %)"));
        bar(10, 100, Dvo.Cfg.KO);
        box.addView(label("Sjaj (0–100 %)"));
        bar(0, 100, Dvo.Cfg.KGL);
    }

    private GradientDrawable selected(int color) {
        GradientDrawable d = round(color);
        d.setStroke(px(3), 0xff000000);
        return d;
    }

    private void cycUi(int on, int spd, String title) {
        Button b = btn(g.v[on] == 1 ? title + ": uključeno" : title + ": isključeno");
        b.setOnClickListener(x -> {
            g.v[on] ^= 1;
            build();
        });
        box.addView(b);
        if (g.v[on] == 1) {
            box.addView(small("Dok je uključeno, boja polja stalno prelazi iz boje u boju. Isključeno: stoji boja koju izaberete ispod."));
            choices(new String[] {"Brzo (1 s)", "Srednje (2 s)", "Sporo (4 s)", "Vrlo sporo (8 s)"}, spd, 0);
        }
    }

    private void field(int o) {
        boolean clock = o == Dvo.Cfg.L;
        box.addView(label(clock ? "Polje sata" : "Polje odbrojavanja"));
        cycUi(clock ? Dvo.Cfg.LCYC : Dvo.Cfg.RCYC, clock ? Dvo.Cfg.LSPD : Dvo.Cfg.RSPD, "Mijenjanje boje polja (200 boja)");
        box.addView(label("Boja polja"));
        picker(o + Dvo.Cfg.COL);
        box.addView(label("Jačina polja (0 = providno)"));
        bar(0, 100, o + Dvo.Cfg.OP);
        box.addView(label("Oblik polja"));
        choices(Izgled.OBLICI, o + Dvo.Cfg.SHAPE, 0);
        box.addView(label("Boja slova"));
        picker(o + Dvo.Cfg.TXT);
        box.addView(label("Izgled slova"));
        choices(Dvo.FONTOVI, o + Dvo.Cfg.FONT, 0);
        box.addView(label("3D efekat slova"));
        choices(Dvo.EFEKTI, o + Dvo.Cfg.FX, 0);
        box.addView(label("Veličina slova (40–200 %)"));
        bar(40, 200, o + Dvo.Cfg.SIZE);
        Button cy = btn(g.v[clock ? Dvo.Cfg.TL : Dvo.Cfg.TR] == 1 ? "Mijenjanje boja slova: uključeno (svjetluca, 60 od 200 boja)" : "Mijenjanje boja slova: isključeno (stoji boja koju izaberem)");
        cy.setOnClickListener(x -> {
            g.v[clock ? Dvo.Cfg.TL : Dvo.Cfg.TR] ^= 1;
            build();
        });
        box.addView(cy);
        box.addView(label("Brzina mijenjanja boje slova"));
        choices(new String[] {"Brzo (1 s)", "Srednje (2 s)", "Sporo (4 s)", "Vrlo sporo (8 s)"}, clock ? Dvo.Cfg.TLS : Dvo.Cfg.TRS, 0);
        if (clock) {
            Button s = btn(g.v[Dvo.Cfg.SEC] == 1 ? "Sekunde: uključene" : "Sekunde: isključene");
            s.setOnClickListener(x -> {
                g.v[Dvo.Cfg.SEC] ^= 1;
                build();
            });
            box.addView(s);
        }
    }

    private void choices(String[] names, int idx, int unused, boolean source) {
        LinearLayout row = new LinearLayout(this);
        for (int i = 0; i < names.length; i++) {
            final int n = i;
            Button b = btn(names[i]);
            b.setBackground(round(g.v[idx] == i ? 0xffc0714b : 0xffece4da));
            b.setTextColor(g.v[idx] == i ? 0xffffffff : 0xff4a2418);
            b.setOnClickListener(x -> {
                g.v[idx] = n;
                fixAspect();
                build();
            });
            row.addView(b);
        }
        HorizontalScrollView s = new HorizontalScrollView(this);
        s.addView(row);
        box.addView(s);
    }

    /** Keeps the proportions of the box right for the chosen writing. */
    private void fixAspect() {
        int src = g.v[Dvo.Cfg.KSRC];
        if (src == 0) {
            g.v[Dvo.Cfg.KASP] = 2632;
        } else if (src == 1) {
            g.v[Dvo.Cfg.KASP] = 2344;
        } else {
            android.graphics.Bitmap b = Dvo.source(this, g, false);
            if (b != null && g.v[Dvo.Cfg.KSRC] == src) g.v[Dvo.Cfg.KASP] = Math.round(Dvo.aspectOf(b) * 1000);
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != 77 || res != RESULT_OK || data == null || data.getData() == null) return;
        try (java.io.InputStream in = getContentResolver().openInputStream(data.getData())) {
            android.graphics.Bitmap b = android.graphics.BitmapFactory.decodeStream(in);
            if (b == null) throw new Exception("no image");
            b = Dvo.maskify(b);
            try (java.io.FileOutputStream out = new java.io.FileOutputStream(new java.io.File(getFilesDir(), "ku" + g.key + ".png"))) {
                b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, out);
            }
            g.v[Dvo.Cfg.KSRC] = 2;
            fixAspect();
            Toast.makeText(this, "Slika je postavljena", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Slika se ne može učitati", Toast.LENGTH_LONG).show();
        }
        build();
    }

    private void choices(String[] names, int idx, int unused) {
        LinearLayout row = new LinearLayout(this);
        for (int i = 0; i < names.length; i++) {
            final int n = i;
            Button b = btn(names[i]);
            b.setBackground(round(g.v[idx] == i ? 0xffc0714b : 0xffece4da));
            b.setTextColor(g.v[idx] == i ? 0xffffffff : 0xff4a2418);
            b.setOnClickListener(x -> {
                g.v[idx] = n;
                build();
            });
            row.addView(b);
        }
        HorizontalScrollView s = new HorizontalScrollView(this);
        s.addView(row);
        box.addView(s);
    }

    private void bar(int min, int max, int idx) {
        SeekBar s = new SeekBar(this);
        s.setMax(max - min);
        s.setProgress(Math.max(0, g.v[idx] - min));
        s.setPadding(px(16), px(10), px(16), px(10));
        s.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            public void onProgressChanged(SeekBar b, int value, boolean user) {
                if (!user) return;
                g.v[idx] = value + min;
                redraw();
            }

            public void onStartTrackingTouch(SeekBar b) {}

            public void onStopTrackingTouch(SeekBar b) {}
        });
        box.addView(s);
    }

    /** Word-like palette (theme shades and standard colours) and a free colour made of three bars. */
    private void picker(int idx) {
        final SeekBar[] hsv = new SeekBar[3];
        int[] theme = {0xffffffff, 0xff000000, 0xffe7e6e6, 0xff44546a, 0xff4472c4, 0xffed7d31, 0xffa5a5a5, 0xffffc000, 0xff5b9bd5, 0xff70ad47};
        int[] std = {0xffc00000, 0xffff0000, 0xffffc000, 0xffffff00, 0xff92d050, 0xff00b050, 0xff00b0f0, 0xff0070c0, 0xff002060, 0xff7030a0};
        float[] mix = {0, .8f, .6f, .4f, -.25f, -.5f};
        GridLayout grid = new GridLayout(this);
        grid.setColumnCount(10);
        int cell = (getResources().getDisplayMetrics().widthPixels - px(24)) / 10 - px(4);
        for (int r = 0; r < 7; r++) {
            for (int c = 0; c < 10; c++) {
                int col;
                if (r == 6) {
                    col = std[c];
                } else {
                    float m = mix[r];
                    int base = theme[c];
                    int to = m >= 0 ? 255 : 0;
                    float a = Math.abs(m);
                    col = Color.rgb(Math.round(Color.red(base) * (1 - a) + to * a), Math.round(Color.green(base) * (1 - a) + to * a),
                            Math.round(Color.blue(base) * (1 - a) + to * a));
                    if (r == 0) col = base;
                }
                final int color = col | 0xff000000;
                View v = new View(this);
                v.setBackground(round(color));
                v.setOnClickListener(x -> {
                    g.v[idx] = color;
                    syncBars(hsv, color);
                    redraw();
                });
                GridLayout.LayoutParams p = new GridLayout.LayoutParams();
                p.width = cell;
                p.height = px(30);
                p.setMargins(px(2), px(2), px(2), px(2));
                grid.addView(v, p);
            }
        }
        box.addView(grid);
        box.addView(small("Svoja boja: nijansa, jačina, svjetlina"));
        for (int i = 0; i < 3; i++) {
            SeekBar s = new SeekBar(this);
            s.setMax(i == 0 ? 359 : 100);
            s.setPadding(px(16), px(6), px(16), px(6));
            hsv[i] = s;
            s.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
                public void onProgressChanged(SeekBar b, int value, boolean user) {
                    if (!user) return;
                    g.v[idx] = Color.HSVToColor(new float[] {hsv[0].getProgress(), hsv[1].getProgress() / 100f, hsv[2].getProgress() / 100f});
                    redraw();
                }

                public void onStartTrackingTouch(SeekBar b) {}

                public void onStopTrackingTouch(SeekBar b) {}
            });
            box.addView(s);
        }
        syncBars(hsv, g.v[idx]);
    }

    private void syncBars(SeekBar[] b, int color) {
        float[] h = new float[3];
        Color.colorToHSV(color, h);
        b[0].setProgress((int) h[0]);
        b[1].setProgress(Math.round(h[1] * 100));
        b[2].setProgress(Math.round(h[2] * 100));
    }

    private int px(int v) {
        return (int) (v * dp);
    }

    private GradientDrawable round(int color) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(8 * dp);
        d.setStroke(px(1), 0x55000000);
        return d;
    }

    private Button btn(String t) {
        Button b = new Button(this);
        b.setAllCaps(false);
        b.setText(t);
        return b;
    }

    private TextView label(String t) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setTextSize(16);
        v.setTextColor(0xff4a2418);
        v.setPadding(px(4), px(12), 0, px(4));
        return v;
    }

    private TextView small(String t) {
        TextView v = label(t);
        v.setTextSize(13);
        return v;
    }
}
