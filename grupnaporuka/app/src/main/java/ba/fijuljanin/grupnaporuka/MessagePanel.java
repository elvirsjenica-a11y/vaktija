package ba.fijuljanin.grupnaporuka;

import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.telephony.SmsMessage;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ScrollView;
import android.widget.TextView;

import java.io.File;
import java.util.ArrayList;

/** Ekran za pisanje poruke: SMS ("sms"), WhatsApp ("wa") ili Viber ("vb"). */
class MessagePanel extends ScrollView {

    final MainActivity act;
    final String key;
    final boolean images;
    EditText et;
    TextView counter;
    LinearLayout gallery;
    TextView attInfo;

    static final String[] EMOJI = {
            "😊", "😀", "😁", "😂", "🙂", "😍", "🥰", "😇", "🤗", "😘", "🤲", "🕌", "🌙", "⭐", "✨", "🌟",
            "🌹", "🌸", "🌷", "🌺", "💐", "🎉", "🎁", "🎈", "❤️", "💚", "💙", "🤍", "🤝", "👍", "🙏", "☪️",
            "🕋", "📿", "🍽️", "🥘", "🍰", "🍬", "🏠", "👋", "☀️", "🕊️", "🌴", "🐑", "👶", "💍", "💚"
    };

    MessagePanel(MainActivity a, String key, boolean images) {
        super(a);
        this.act = a;
        this.key = key;
        this.images = images;
        setFillViewport(true);

        LinearLayout col = new LinearLayout(a);
        col.setOrientation(LinearLayout.VERTICAL);
        int p = UI.dp(a, 8);
        col.setPadding(p, p, p, p);
        addView(col);

        String title = key.equals("sms") ? "✉️ Poruka za SMS" : key.equals("wa") ? "🟢 Poruka za WhatsApp" : "🟣 Poruka za Viber";
        col.addView(UI.label(a, title, 18, true));
        TextView hint = UI.label(a, "Piši {IME} gdje želiš da se upiše ime kontakta (npr. \"Selam alejkum, {IME}!\").", 12, false);
        hint.setTextColor(0xFF666666);
        col.addView(hint);

        LinearLayout r1 = new LinearLayout(a);
        r1.addView(mb("📜 Šabloni čestitki", v -> pickTemplate()));
        r1.addView(mb("💾 Sačuvaj kao šablon", v -> saveAsTemplate()));
        r1.addView(mb("🗑 Obriši tekst", v -> et.setText("")));
        if (!key.equals("sms")) r1.addView(mb("📋 Kopiraj iz SMS", v -> et.setText(Store.getMsg(act, "sms"))));
        HorizontalScrollView hs = new HorizontalScrollView(a);
        hs.setHorizontalScrollBarEnabled(false);
        hs.addView(r1);
        col.addView(hs);

        et = new EditText(a);
        et.setMinLines(6);
        et.setGravity(Gravity.TOP);
        et.setHint("Ovdje napiši poruku ili izaberi šablon...");
        et.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        et.setBackground(UI.box(0xFFFFFFFF, 0xFF9AB4E0, 2, UI.dp(a, 8)));
        et.setPadding(p, p, p, p);
        et.setText(Store.getMsg(a, key));
        et.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int st, int c, int af) {
            }

            @Override
            public void onTextChanged(CharSequence s, int st, int b, int c) {
            }

            @Override
            public void afterTextChanged(Editable e) {
                Store.setMsg(act, key, e.toString());
                updateCounter();
            }
        });
        col.addView(et, UI.lpMargin(a, ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 4));

        counter = UI.label(a, "", 12, false);
        counter.setTextColor(0xFF666666);
        col.addView(counter);

        // emoji
        col.addView(UI.label(a, "Smajlovi (dodirni da ubaciš u tekst):", 13, true));
        LinearLayout er = new LinearLayout(a);
        for (final String e : EMOJI) {
            TextView t = new TextView(a);
            t.setText(e);
            t.setTextSize(26);
            t.setPadding(UI.dp(a, 6), UI.dp(a, 2), UI.dp(a, 6), UI.dp(a, 2));
            t.setOnClickListener(v -> insert(e));
            er.addView(t);
        }
        HorizontalScrollView es = new HorizontalScrollView(a);
        es.setHorizontalScrollBarEnabled(false);
        es.addView(er);
        col.addView(es);

        if (key.equals("sms")) {
            CheckBox nd = new CheckBox(a);
            nd.setText("SMS bez slova č, ć, š, đ, ž (kraće i jeftinije poruke)");
            nd.setChecked(Store.getBool(a, "nodia", false));
            nd.setOnCheckedChangeListener((b, ch) -> Store.setBool(act, "nodia", ch));
            col.addView(nd);
            TextView n = UI.label(a, "SMS ne može nositi slike. Slike i vlastiti smajlovi su u tabu WhatsApp i Viber.", 12, false);
            n.setTextColor(0xFF666666);
            col.addView(n);
        }

        if (images) {
            TextView h = UI.label(a, "🖼 Moji smajlovi i slike", 16, true);
            h.setPadding(0, UI.dp(a, 12), 0, 0);
            col.addView(h);
            LinearLayout r2 = new LinearLayout(a);
            r2.addView(mb("＋ Iz galerije", v -> act.pickImages(MainActivity.REQ_ADD)));
            r2.addView(mb("🌐 Skini sa neta", v -> downloadDialog()));
            r2.addView(mb("🔎 Traži na netu", v -> searchWeb()));
            r2.addView(mb("✏️ Nacrtaj", v -> act.showTab(4)));
            HorizontalScrollView hs2 = new HorizontalScrollView(a);
            hs2.setHorizontalScrollBarEnabled(false);
            hs2.addView(r2);
            col.addView(hs2);

            attInfo = UI.label(a, "", 13, true);
            attInfo.setTextColor(UI.BLUE);
            col.addView(attInfo);
            HorizontalScrollView gs = new HorizontalScrollView(a);
            gallery = new LinearLayout(a);
            gs.addView(gallery);
            col.addView(gs);
            TextView n = UI.label(a, "Dodirni sliku da je priložiš poruci (zeleni okvir). Dodirni ponovo da je ukloniš. Dugi dodir briše sliku. Priložena slika ide uz tekst svakom kontaktu.", 12, false);
            n.setTextColor(0xFF666666);
            col.addView(n);
            refreshGallery();
        }
        updateCounter();
    }

    private Button mb(String t, OnClickListener l) {
        Button b = UI.btn(act, t, l);
        b.setLayoutParams(UI.lpMargin(act, ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 2));
        return b;
    }

    void updateCounter() {
        String t = et.getText().toString();
        if (key.equals("sms")) {
            try {
                String s = Store.getBool(act, "nodia", false) ? Util.noDia(t) : t;
                int[] r = SmsMessage.calculateLength(s, false);
                counter.setText("Znakova: " + t.length() + "  |  SMS dijelova: " + r[0]);
            } catch (Exception e) {
                counter.setText("Znakova: " + t.length());
            }
        } else {
            counter.setText("Znakova: " + t.length());
        }
    }

    void insert(String s) {
        int st = Math.max(0, et.getSelectionStart());
        int en = Math.max(0, et.getSelectionEnd());
        int a = Math.min(st, en), b = Math.max(st, en);
        et.getText().replace(a, b, s);
    }

    // ---------- šabloni ----------
    void pickTemplate() {
        final String[] cats = Templates.categories();
        new AlertDialog.Builder(act).setTitle("Vrsta čestitke / poruke")
                .setItems(cats, (d, i) -> showTexts(i)).setNegativeButton("Zatvori", null).show();
    }

    void showTexts(final int cat) {
        final ArrayList<String> texts = Templates.texts(act, cat);
        if (texts.isEmpty()) {
            UI.toast(act, "Još nema sačuvanih šablona. Napiši poruku pa dodirni \"Sačuvaj kao šablon\".");
            return;
        }
        ListView lv = new ListView(act);
        lv.setAdapter(new ArrayAdapter<String>(act, android.R.layout.simple_list_item_1, texts) {
            @Override
            public android.view.View getView(int pos, android.view.View cv, ViewGroup parent) {
                TextView t = (TextView) super.getView(pos, cv, parent);
                t.setSingleLine(false);
                t.setMaxLines(8);
                t.setTextSize(14);
                t.setPadding(UI.dp(act, 14), UI.dp(act, 10), UI.dp(act, 14), UI.dp(act, 10));
                return t;
            }
        });
        final AlertDialog dlg = new AlertDialog.Builder(act).setTitle(Templates.categories()[cat])
                .setView(lv).setNegativeButton("Nazad", (d, w) -> pickTemplate()).create();
        lv.setOnItemClickListener((parent, view, pos, id) -> {
            dlg.dismiss();
            apply(texts.get(pos));
        });
        if (Templates.isMine(cat)) {
            lv.setOnItemLongClickListener((parent, view, pos, id) -> {
                final int idx = pos;
                new AlertDialog.Builder(act).setMessage("Obrisati ovaj šablon?")
                        .setPositiveButton("Obriši", (d, w) -> {
                            ArrayList<String> mine = Store.myTemplates(act);
                            if (idx < mine.size()) mine.remove(idx);
                            Store.saveMyTemplates(act, mine);
                            dlg.dismiss();
                        }).setNegativeButton("Odustani", null).show();
                return true;
            });
        }
        dlg.show();
    }

    void apply(final String text) {
        if (et.getText().toString().trim().isEmpty()) {
            et.setText(text);
            return;
        }
        new AlertDialog.Builder(act).setMessage("U polju već ima teksta.")
                .setPositiveButton("Zamijeni", (d, w) -> et.setText(text))
                .setNeutralButton("Dodaj ispod", (d, w) -> et.setText(et.getText().toString() + "\n\n" + text))
                .setNegativeButton("Odustani", null).show();
    }

    void saveAsTemplate() {
        String t = et.getText().toString().trim();
        if (t.isEmpty()) {
            UI.toast(act, "Prvo napiši poruku");
            return;
        }
        ArrayList<String> mine = Store.myTemplates(act);
        mine.add(t);
        Store.saveMyTemplates(act, mine);
        UI.toast(act, "Sačuvano u \"Moji šabloni\"");
    }

    // ---------- slike ----------
    void refreshGallery() {
        if (!images || gallery == null) return;
        gallery.removeAllViews();
        final String att = Store.getAtt(act, key);
        attInfo.setText(att.isEmpty() ? "Nijedna slika nije priložena" : "✔ Priložena slika (ide uz poruku)");
        File[] files = Util.listImages(act);
        if (files.length == 0) {
            TextView t = UI.label(act, "Još nema slika. Dodaj iz galerije, skini sa neta ili nacrtaj.", 13, false);
            t.setPadding(0, UI.dp(act, 8), 0, UI.dp(act, 8));
            gallery.addView(t);
            return;
        }
        for (final File f : files) {
            ImageView iv = new ImageView(act);
            Bitmap th = Util.decodeFile(f.getAbsolutePath(), 220);
            if (th != null) iv.setImageBitmap(th);
            boolean on = f.getAbsolutePath().equals(att);
            iv.setBackground(UI.box(0xFFF2F2F2, on ? 0xFF2E9E4F : 0xFFCCCCCC, on ? 8 : 2, UI.dp(act, 6)));
            iv.setPadding(UI.dp(act, 3), UI.dp(act, 3), UI.dp(act, 3), UI.dp(act, 3));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(UI.dp(act, 84), UI.dp(act, 84));
            lp.setMargins(UI.dp(act, 4), UI.dp(act, 6), UI.dp(act, 4), UI.dp(act, 6));
            iv.setLayoutParams(lp);
            iv.setScaleType(ImageView.ScaleType.FIT_CENTER);
            iv.setOnClickListener(v -> {
                String now = Store.getAtt(act, key);
                Store.setAtt(act, key, f.getAbsolutePath().equals(now) ? "" : f.getAbsolutePath());
                refreshGallery();
            });
            iv.setOnLongClickListener(v -> {
                new AlertDialog.Builder(act).setMessage("Obrisati ovu sliku?")
                        .setPositiveButton("Obriši", (d, w) -> {
                            f.delete();
                            act.refreshImages();
                        }).setNegativeButton("Odustani", null).show();
                return true;
            });
            gallery.addView(iv);
        }
    }

    void downloadDialog() {
        LinearLayout box = new LinearLayout(act);
        box.setOrientation(LinearLayout.VERTICAL);
        int pd = UI.dp(act, 16);
        box.setPadding(pd, pd, pd, 0);
        final EditText url = new EditText(act);
        url.setHint("Adresa slike (https://...jpg / png / gif)");
        url.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        box.addView(url);
        box.addView(UI.label(act, "Savjet: u pregledniku dugo dodirni sliku i izaberi \"Podijeli\" pa \"Bajram\" - slika se sama doda ovdje.", 12, false));
        new AlertDialog.Builder(act).setTitle("Skini sliku sa interneta").setView(box)
                .setPositiveButton("Preuzmi", (d, w) -> {
                    final String u = url.getText().toString().trim();
                    if (u.isEmpty()) return;
                    UI.toast(act, "Preuzimam...");
                    new Thread(() -> {
                        try {
                            byte[] data = Util.download(u);
                            final Bitmap b = Util.decodeBytes(data, 1024);
                            if (b == null) throw new Exception("nije slika");
                            Util.savePng(act, b);
                            act.runOnUiThread(() -> {
                                UI.toast(act, "Slika je dodana u Moje slike");
                                act.refreshImages();
                            });
                        } catch (Exception e) {
                            act.runOnUiThread(() -> UI.toast(act, "Preuzimanje nije uspjelo. Provjeri adresu i internet."));
                        }
                    }).start();
                }).setNegativeButton("Odustani", null).show();
    }

    void searchWeb() {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.google.com/search?tbm=isch&q=smajli+emoji+cestitka+bajram"));
            act.startActivity(i);
            UI.toast(act, "Dugo dodirni sliku, izaberi Podijeli pa Bajram. Ili kopiraj adresu slike i koristi \"Skini sa neta\".");
        } catch (Exception e) {
            UI.toast(act, "Preglednik nije dostupan");
        }
    }
}
