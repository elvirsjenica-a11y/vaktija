package ba.dubnice.balkantv;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.view.View;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

public class SettingsActivity extends Activity {

    private Store store;
    private EditText m3u, server, user, pass, ua;
    private CheckBox autoplay, archiveAll;
    private TextView status, fileLabel;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        store = new Store(this);

        ScrollView sv = new ScrollView(this);
        sv.setBackground(Ui.bg());
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        int p = Ui.dp(this, 30);
        col.setPadding(p, Ui.dp(this, 18), p, p);
        sv.addView(col);

        col.addView(Ui.title(this, "⚙ Lista kanala"));
        col.addView(Ui.label(this, "Unesite podatke koje ste dobili od svog IPTV paketa. Dovoljan je JEDAN način: M3U link, M3U fajl ili Xtream prijava.", 15, Ui.DIM));

        section(col, "1. M3U link");
        m3u = field(col, "http://… (link na .m3u listu)", store.playlistUrl(), false);

        section(col, "2. M3U fajl sa uređaja ili USB-a");
        fileLabel = Ui.label(this, store.playlistFile().isEmpty() ? "Nije izabran fajl" : "Izabran: " + Uri.parse(store.playlistFile()).getLastPathSegment(), 14, Ui.DIM);
        col.addView(fileLabel);
        TextView pick = Ui.button(this, "📁 Izaberi M3U fajl");
        pick.setOnClickListener(v -> {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("*/*");
            try { startActivityForResult(i, 5); } catch (Exception e) { status.setText("Ovaj uređaj nema izbornik fajlova. Koristite M3U link."); }
        });
        col.addView(pick);

        section(col, "3. Xtream prijava (server, korisničko ime, lozinka)");
        server = field(col, "Server, npr. http://server.com:8080", store.xServer(), false);
        user = field(col, "Korisničko ime", store.xUser(), false);
        pass = field(col, "Lozinka", store.xPass(), true);
        col.addView(Ui.label(this, "Kod Xtream prijave aplikacija sama sazna koji kanali imaju arhivu (⟲ unazad).", 13, Ui.DIM));

        section(col, "Ostalo");
        autoplay = check(col, "Pri paljenju odmah pusti zadnji gledani kanal", store.autoplay());
        archiveAll = check(col, "Pokušaj „Unazad 7 dana” na svim Xtream kanalima", store.archiveAll());
        ua = field(col, "User-Agent (ostavite prazno ako ne znate)", store.get("ua", ""), false);

        LinearLayout row = new LinearLayout(this);
        TextView save = Ui.button(this, "✔ Sačuvaj i učitaj kanale");
        save.setBackground(Ui.selector(this, 0xFF2E7D32));
        save.setOnClickListener(v -> saveAndLoad());
        row.addView(save);
        TextView clear = Ui.button(this, "✖ Obriši fajl");
        clear.setOnClickListener(v -> { store.put("m3uFile", ""); fileLabel.setText("Nije izabran fajl"); });
        row.addView(clear);
        col.addView(row);

        status = Ui.label(this, "", 16, Ui.ACCENT);
        col.addView(status);

        col.addView(Ui.label(this, "\nNapomena: aplikacija ne sadrži kanale. Kanali, arhiva i kvalitet slike zavise od vašeg IPTV paketa i brzine interneta.", 13, Ui.DIM));
        col.addView(Ui.footer(this));

        setContentView(sv);
        m3u.requestFocus();
    }

    private void section(LinearLayout col, String t) {
        TextView s = Ui.label(this, t, 18, Ui.ACCENT);
        s.setPadding(0, Ui.dp(this, 16), 0, Ui.dp(this, 4));
        col.addView(s);
    }

    private EditText field(LinearLayout col, String hint, String value, boolean password) {
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setText(value);
        e.setTextColor(Color.WHITE);
        e.setHintTextColor(0xFF8090B0);
        e.setSingleLine(true);
        e.setTextSize(17);
        e.setBackground(Ui.selector(this, 0xFF24346A));
        e.setPadding(Ui.dp(this, 14), Ui.dp(this, 10), Ui.dp(this, 14), Ui.dp(this, 10));
        e.setOnFocusChangeListener((v, has) -> ((EditText) v).setTextColor(has ? Color.BLACK : Color.WHITE));
        if (password) e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        else e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.setMargins(0, Ui.dp(this, 4), 0, Ui.dp(this, 4));
        col.addView(e, lp);
        return e;
    }

    private CheckBox check(LinearLayout col, String text, boolean on) {
        CheckBox c = new CheckBox(this);
        c.setText(text);
        c.setTextColor(Color.WHITE);
        c.setTextSize(16);
        c.setChecked(on);
        c.setBackground(Ui.selector(this, 0x00000000));
        c.setPadding(Ui.dp(this, 8), Ui.dp(this, 6), Ui.dp(this, 8), Ui.dp(this, 6));
        c.setOnFocusChangeListener((v, has) -> c.setTextColor(has ? Color.BLACK : Color.WHITE));
        col.addView(c);
        return c;
    }

    private void saveAndLoad() {
        store.put("m3u", m3u.getText().toString().trim());
        store.put("xServer", server.getText().toString().trim());
        store.put("xUser", user.getText().toString().trim());
        store.put("xPass", pass.getText().toString().trim());
        store.put("ua", ua.getText().toString().trim());
        store.putBool("autoplay", autoplay.isChecked());
        store.putBool("archiveAll", archiveAll.isChecked());
        if (!store.hasSource()) { status.setText("Unesite M3U link, izaberite fajl ili upišite Xtream podatke."); return; }
        status.setText("Učitavam kanale…");
        Repo.refresh(this, (ok, msg) -> {
            if (ok) {
                status.setText("✔ " + msg);
                status.postDelayed(this::finish, 1200);
            } else {
                status.setText("✖ " + msg);
            }
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == 5 && res == RESULT_OK && data != null && data.getData() != null) {
            Uri u = data.getData();
            try { getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception ignored) { }
            store.put("m3uFile", u.toString());
            m3u.setText("");
            server.setText("");
            fileLabel.setText("Izabran: " + u.getLastPathSegment());
            status.setText("Fajl izabran. Pritisnite „Sačuvaj i učitaj kanale”.");
        }
    }
}
