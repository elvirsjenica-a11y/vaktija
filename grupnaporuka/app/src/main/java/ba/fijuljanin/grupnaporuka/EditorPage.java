package ba.fijuljanin.grupnaporuka;

import android.app.AlertDialog;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;

import java.io.File;

class EditorPage extends LinearLayout implements EditorView.Host {

    final MainActivity act;
    EditorView ev;
    SeekBar sb;
    final Button[] modeBtns = new Button[4];

    // mali alias da ne uvozimo dva puta
    static class Button extends android.widget.Button {
        Button(android.content.Context c) {
            super(c);
        }
    }

    static final int[] PALETTE = {
            Color.BLACK, Color.WHITE, 0xFFE53935, 0xFFFB8C00, 0xFFFDD835, 0xFF43A047, 0xFF00897B,
            0xFF1E88E5, 0xFF1A237E, 0xFF8E24AA, 0xFFEC407A, 0xFF6D4C41, 0xFF9E9E9E, 0xFFFFC107
    };

    EditorPage(MainActivity a) {
        super(a);
        act = a;
        setOrientation(VERTICAL);
        setPadding(UI.dp(a, 4), UI.dp(a, 4), UI.dp(a, 4), UI.dp(a, 4));

        // red 1: datoteke
        LinearLayout r1 = new LinearLayout(a);
        r1.addView(ub("📂 Slika", v -> act.pickImages(MainActivity.REQ_EDIT)));
        r1.addView(ub("⬜ Prazno", v -> newBlank()));
        r1.addView(ub("🎨 Pozadina", v -> ev.setBg(ev.color)));
        r1.addView(ub("💾 Sačuvaj", v -> save(false)));
        r1.addView(ub("📤 Podijeli", v -> save(true)));
        addView(scroll(r1));

        // red 2: alati
        LinearLayout r2 = new LinearLayout(a);
        modeBtns[0] = (Button) mb("✏️ Crtaj", EditorView.DRAW);
        modeBtns[1] = (Button) mb("🔤 Tekst", EditorView.TEXT);
        modeBtns[2] = (Button) mb("😀 Smajli", EditorView.STICKER);
        modeBtns[3] = (Button) mb("✋ Pomjeri", EditorView.MOVE);
        for (Button b : modeBtns) r2.addView(b);
        r2.addView(ub("↩ Poništi", v -> ev.undo()));
        r2.addView(ub("🗑 Očisti", v -> confirmClear()));
        addView(scroll(r2));

        // paleta
        LinearLayout pal = new LinearLayout(a);
        for (final int col : PALETTE) {
            View sw = new View(a);
            sw.setBackground(UI.box(col, 0xFF777777, 2, UI.dp(a, 6)));
            LayoutParams p = new LayoutParams(UI.dp(a, 34), UI.dp(a, 34));
            p.setMargins(UI.dp(a, 3), UI.dp(a, 3), UI.dp(a, 3), UI.dp(a, 3));
            sw.setLayoutParams(p);
            sw.setOnClickListener(v -> ev.setColorValue(col));
            pal.addView(sw);
        }
        addView(scroll(pal));

        // veličina
        LinearLayout sz = new LinearLayout(a);
        sz.setGravity(android.view.Gravity.CENTER_VERTICAL);
        sz.addView(UI.label(a, "Veličina ", 13, false));
        sb = new SeekBar(a);
        sb.setMax(100);
        sb.setProgress(20);
        sb.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar s, int p, boolean fromUser) {
                ev.setSv(p);
            }

            @Override
            public void onStartTrackingTouch(SeekBar s) {
            }

            @Override
            public void onStopTrackingTouch(SeekBar s) {
            }
        });
        sz.addView(sb, UI.lp(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        addView(sz);

        ev = new EditorView(a);
        ev.host = this;
        addView(ev, UI.lp(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        ev.blank(1024, 1024, Color.WHITE);
        ev.setMode(EditorView.DRAW);
        highlight(EditorView.DRAW);
    }

    private HorizontalScrollView scroll(View inner) {
        HorizontalScrollView h = new HorizontalScrollView(act);
        h.setHorizontalScrollBarEnabled(false);
        h.addView(inner);
        return h;
    }

    private android.widget.Button ub(String t, OnClickListener l) {
        android.widget.Button b = UI.btn(act, t, l);
        b.setLayoutParams(UI.lpMargin(act, ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 2));
        return b;
    }

    private android.widget.Button mb(String t, final int mode) {
        Button b = new Button(act);
        b.setText(t);
        b.setAllCaps(false);
        b.setTextSize(13);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setMinHeight(0);
        b.setMinimumHeight(UI.dp(act, 40));
        b.setPadding(UI.dp(act, 10), UI.dp(act, 4), UI.dp(act, 10), UI.dp(act, 4));
        b.setLayoutParams(UI.lpMargin(act, ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 2));
        b.setOnClickListener(v -> {
            if (mode == EditorView.STICKER) {
                chooseSticker();
            } else {
                ev.setMode(mode);
                highlight(mode);
            }
        });
        return b;
    }

    void highlight(int mode) {
        for (int i = 0; i < modeBtns.length; i++) {
            modeBtns[i].setBackgroundColor(i == mode ? 0xFFBBD3F7 : 0xFFE0E0E0);
        }
    }

    // ---------- akcije ----------
    void newBlank() {
        final String[] opts = {"Kvadrat 1024 x 1024", "Pejzaž 1280 x 720", "Portret 720 x 1280"};
        new AlertDialog.Builder(act).setTitle("Prazna slika (pozadina je trenutna boja)")
                .setItems(opts, (d, i) -> {
                    int w = 1024, h = 1024;
                    if (i == 1) {
                        w = 1280;
                        h = 720;
                    } else if (i == 2) {
                        w = 720;
                        h = 1280;
                    }
                    ev.blank(w, h, ev.color);
                }).show();
    }

    void confirmClear() {
        new AlertDialog.Builder(act).setMessage("Obrisati sve što je nacrtano i napisano?")
                .setPositiveButton("Obriši", (d, w) -> ev.clearAll())
                .setNegativeButton("Odustani", null).show();
    }

    void loadUri(android.net.Uri u) {
        Bitmap b = Util.decodeUri(act, u, 1600);
        if (b == null) {
            UI.toast(act, "Slika se ne može otvoriti");
            return;
        }
        ev.loadBitmap(b);
    }

    void save(boolean share) {
        Bitmap out = ev.render();
        String path = Util.savePng(act, out);
        if (path == null) {
            UI.toast(act, "Čuvanje nije uspjelo");
            return;
        }
        act.refreshImages();
        if (share) {
            act.shareImage(path);
        } else {
            UI.toast(act, "Sačuvano u \"Moje slike\". Možeš je priložiti u tabu WhatsApp ili Viber.");
        }
    }

    void chooseSticker() {
        final File[] files = Util.listImages(act);
        if (files.length == 0) {
            UI.toast(act, "Nema slika. Dodaj ih u tabu WhatsApp/Viber (+ Galerija, Sa neta) ili nacrtaj pa sačuvaj.");
            return;
        }
        ScrollView sv = new ScrollView(act);
        LinearLayout col = new LinearLayout(act);
        col.setOrientation(VERTICAL);
        sv.addView(col);
        final AlertDialog dlg = new AlertDialog.Builder(act).setTitle("Izaberi smajli / sliku")
                .setView(sv).setNegativeButton("Zatvori", null).create();
        LinearLayout row = null;
        for (int i = 0; i < files.length; i++) {
            if (i % 3 == 0) {
                row = new LinearLayout(act);
                col.addView(row);
            }
            final File fl = files[i];
            ImageView iv = new ImageView(act);
            Bitmap th = Util.decodeFile(fl.getAbsolutePath(), 200);
            if (th != null) iv.setImageBitmap(th);
            iv.setBackgroundColor(0xFFF2F2F2);
            LayoutParams p = new LayoutParams(UI.dp(act, 90), UI.dp(act, 90));
            p.setMargins(UI.dp(act, 4), UI.dp(act, 4), UI.dp(act, 4), UI.dp(act, 4));
            iv.setLayoutParams(p);
            iv.setScaleType(ImageView.ScaleType.FIT_CENTER);
            iv.setOnClickListener(v -> {
                Bitmap big = Util.decodeFile(fl.getAbsolutePath(), 800);
                if (big != null) {
                    ev.curSticker = big;
                    ev.setMode(EditorView.STICKER);
                    highlight(EditorView.STICKER);
                    UI.toast(act, "Dodirni sliku da ga postaviš. Veličina: klizač.");
                }
                dlg.dismiss();
            });
            row.addView(iv);
        }
        dlg.show();
    }

    // ---------- EditorView.Host ----------
    @Override
    public void askText(final float x, final float y) {
        LinearLayout box = new LinearLayout(act);
        box.setOrientation(VERTICAL);
        int pd = UI.dp(act, 16);
        box.setPadding(pd, pd, pd, 0);
        final EditText et = new EditText(act);
        et.setHint("Tekst (može i više redova, emoji)");
        et.setMinLines(2);
        et.setGravity(android.view.Gravity.TOP);
        et.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_FLAG_MULTI_LINE
                | android.text.InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        final CheckBox bold = new CheckBox(act);
        bold.setText("Podebljano");
        bold.setChecked(true);
        box.addView(et);
        box.addView(bold);
        new AlertDialog.Builder(act).setTitle("Upiši tekst").setView(box)
                .setPositiveButton("Dodaj", (d, w) -> {
                    String t = et.getText().toString();
                    if (!t.trim().isEmpty()) ev.addText(x, y, t, bold.isChecked());
                })
                .setNegativeButton("Odustani", null).show();
    }

    @Override
    public void selected(int sv) {
        sb.setProgress(Math.max(1, Math.min(100, sv)));
    }
}
