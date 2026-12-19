package ba.fijuljanin.grupnaporuka;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.telephony.SmsManager;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.core.content.FileProvider;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {

    static final int REQ_EDIT = 1, REQ_ADD = 2;
    static final String[] TAB_NAMES = {"👥 Kontakti", "✉️ SMS", "🟢 WhatsApp", "🟣 Viber", "🖼 Slike", "ℹ️ Info"};

    FrameLayout content;
    View[] pages = new View[6];
    Button[] tabs = new Button[6];
    int cur = 0;
    ContactsPage contactsPage;
    MessagePanel smsPanel, waPanel, vbPanel;
    EditorPage editorPage;
    CheckBox cbSms, cbWa, cbVb;
    Button sendBtn;
    Runnable permAction;
    final Handler handler = new Handler(Looper.getMainLooper());

    // red za ručno slanje (WhatsApp / Viber)
    static class Step {
        String ch;
        Store.Contact c;
    }

    final ArrayList<Step> queue = new ArrayList<>();
    int qi = 0;
    boolean awaiting = false;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);

        TextView header = new TextView(this);
        header.setText("Grupna poruka");
        header.setTextColor(Color.WHITE);
        header.setTextSize(18);
        header.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        header.setBackgroundColor(UI.BLUE);
        header.setPadding(UI.dp(this, 14), UI.dp(this, 10), UI.dp(this, 14), UI.dp(this, 10));
        root.addView(header);

        LinearLayout tabRow = new LinearLayout(this);
        for (int i = 0; i < TAB_NAMES.length; i++) {
            final int idx = i;
            Button t = UI.btn(this, TAB_NAMES[i], v -> showTab(idx));
            t.setLayoutParams(UI.lpMargin(this, ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 2));
            tabs[i] = t;
            tabRow.addView(t);
        }
        HorizontalScrollView ts = new HorizontalScrollView(this);
        ts.setHorizontalScrollBarEnabled(false);
        ts.addView(tabRow);
        root.addView(ts);

        content = new FrameLayout(this);
        root.addView(content, UI.lp(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        contactsPage = new ContactsPage(this);
        smsPanel = new MessagePanel(this, "sms", false);
        waPanel = new MessagePanel(this, "wa", true);
        vbPanel = new MessagePanel(this, "vb", true);
        editorPage = new EditorPage(this);
        pages[0] = contactsPage;
        pages[1] = smsPanel;
        pages[2] = waPanel;
        pages[3] = vbPanel;
        pages[4] = editorPage;
        pages[5] = infoPage();
        for (View p : pages) {
            p.setVisibility(View.GONE);
            content.addView(p, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        }

        // donja traka: gdje slati + dugme
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.VERTICAL);
        bar.setBackgroundColor(UI.LIGHT);
        bar.setPadding(UI.dp(this, 8), UI.dp(this, 4), UI.dp(this, 8), UI.dp(this, 6));
        LinearLayout cr = new LinearLayout(this);
        cr.setGravity(Gravity.CENTER_VERTICAL);
        cbSms = chk("SMS", "ch_sms", true);
        cbWa = chk("WhatsApp", "ch_wa", false);
        cbVb = chk("Viber", "ch_vb", false);
        cr.addView(cbSms);
        cr.addView(cbWa);
        cr.addView(cbVb);
        bar.addView(cr);
        sendBtn = UI.btn(this, "POŠALJI", v -> onSendClicked());
        sendBtn.setTextSize(16);
        sendBtn.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        sendBtn.setTextColor(Color.WHITE);
        sendBtn.setBackground(UI.box(0xFF2E9E4F, 0, 0, UI.dp(this, 10)));
        bar.addView(sendBtn, UI.lp(ViewGroup.LayoutParams.MATCH_PARENT, UI.dp(this, 48), 0));
        root.addView(bar);

        setContentView(root);
        showTab(0);
        updateSendLabel(Store.selected(this).size());
        handleIncoming(getIntent());
    }

    private CheckBox chk(String text, final String key, boolean def) {
        CheckBox c = new CheckBox(this);
        c.setText(text);
        c.setTextSize(15);
        c.setChecked(Store.getBool(this, key, def));
        c.setOnCheckedChangeListener((b, ch) -> Store.setBool(MainActivity.this, key, ch));
        c.setLayoutParams(UI.lp(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        return c;
    }

    void showTab(int i) {
        cur = i;
        for (int k = 0; k < pages.length; k++) {
            pages[k].setVisibility(k == i ? View.VISIBLE : View.GONE);
            tabs[k].setBackgroundColor(k == i ? 0xFFBBD3F7 : 0xFFE0E0E0);
        }
    }

    void updateSendLabel(int n) {
        if (sendBtn != null) sendBtn.setText("POŠALJI  (kontakata: " + n + ")");
    }

    View infoPage() {
        ScrollView sv = new ScrollView(this);
        TextView t = new TextView(this);
        int p = UI.dp(this, 14);
        t.setPadding(p, p, p, p);
        t.setTextSize(15);
        t.setTextColor(0xFF222222);
        String ver = "";
        try {
            ver = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (Exception e) {
            ver = "1.0";
        }
        t.setText("Grupna poruka\n"
                + "Verzija: " + ver + "\n"
                + "Programer aplikacije: Elvir Fijuljanin\n\n"
                + "KAKO RADI\n"
                + "1) U tabu Kontakti dodaj brojeve (ručno ili iz imenika) i označi kome šalješ.\n"
                + "2) Napiši poruku u tabu SMS / WhatsApp / Viber, ili izaberi gotov šablon čestitke (Bajram, Hidžretska nova godina, Ramazan, Džuma, Mevlud...). Piši {IME} i svakom će se upisati njegovo ime.\n"
                + "3) Dolje označi gdje šalješ (može sve odjednom ili samo jedno) i pritisni POŠALJI.\n\n"
                + "SMS: šalje se automatski svim označenim kontaktima (po tarifi tvog operatera). Android može tražiti potvrdu kada se šalje veći broj poruka.\n\n"
                + "WhatsApp i Viber: ove aplikacije ne dozvoljavaju da druga aplikacija sama pošalje poruku. Zato Bajram otvori razgovor sa kontaktom, poruka je već spremljena, ti samo pritisneš slanje i vratiš se. Aplikacija te vodi redom kroz sve kontakte.\n"
                + "• WhatsApp: tekst (i slika ako je priložena) se sami popune.\n"
                + "• Viber: tekst se kopira, u razgovoru dugo dodirni polje za pisanje i izaberi Zalijepi. Ako je priložena slika, Viber traži da sam izabereš kontakt.\n\n"
                + "SLIKE: u tabu Slike možeš otvoriti sliku, crtati, pisati tekst, lijepiti smajlove i sačuvati. Sačuvane slike se pojave u tabovima WhatsApp i Viber, odakle ih priložiš poruci.\n"
                + "Slike sa interneta: u pregledniku dugo dodirni sliku, Podijeli, pa izaberi Bajram.");
        sv.addView(t);
        return sv;
    }

    // ---------- dozvole i izbor slika ----------
    void ensurePerm(String perm, int code, Runnable action) {
        if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED) {
            action.run();
            return;
        }
        permAction = action;
        requestPermissions(new String[]{perm}, code);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        Runnable a = permAction;
        permAction = null;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED && a != null) {
            a.run();
        } else {
            UI.toast(this, "Bez dozvole ova radnja nije moguća");
        }
    }

    void pickImages(int req) {
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.setType("image/*");
        if (req == REQ_ADD) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try {
            startActivityForResult(Intent.createChooser(i, "Izaberi sliku"), req);
        } catch (Exception e) {
            UI.toast(this, "Galerija nije dostupna");
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (res != RESULT_OK || data == null) return;
        if (req == REQ_EDIT && data.getData() != null) {
            editorPage.loadUri(data.getData());
        } else if (req == REQ_ADD) {
            int n = 0;
            if (data.getClipData() != null) {
                for (int i = 0; i < data.getClipData().getItemCount(); i++) {
                    if (importImage(data.getClipData().getItemAt(i).getUri())) n++;
                }
            } else if (data.getData() != null) {
                if (importImage(data.getData())) n++;
            }
            refreshImages();
            UI.toast(this, "Dodato slika: " + n);
        }
    }

    boolean importImage(Uri u) {
        Bitmap b = Util.decodeUri(this, u, 1024);
        if (b == null) return false;
        return Util.savePng(this, b) != null;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleIncoming(intent);
    }

    void handleIncoming(Intent i) {
        if (i == null || i.getAction() == null) return;
        String a = i.getAction();
        int n = 0;
        if (Intent.ACTION_SEND.equals(a)) {
            Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u != null && importImage(u)) n++;
        } else if (Intent.ACTION_SEND_MULTIPLE.equals(a)) {
            ArrayList<Uri> us = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (us != null) for (Uri u : us) if (importImage(u)) n++;
        } else {
            return;
        }
        refreshImages();
        UI.toast(this, n > 0 ? "Slika je dodana u Moje slike (tab WhatsApp / Viber)" : "Slika se ne može dodati");
        showTab(2);
    }

    void refreshImages() {
        waPanel.refreshGallery();
        vbPanel.refreshGallery();
    }

    void shareImage(String path) {
        try {
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".fp", new File(path));
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("image/png");
            i.putExtra(Intent.EXTRA_STREAM, u);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(i, "Podijeli sliku"));
        } catch (Exception e) {
            UI.toast(this, "Dijeljenje nije uspjelo");
        }
    }

    // ---------- slanje ----------
    String personalized(String key, Store.Contact c) {
        return Templates.personalize(Store.getMsg(this, key), c.name);
    }

    void onSendClicked() {
        final List<Store.Contact> sel = Store.selected(this);
        if (sel.isEmpty()) {
            UI.toast(this, "Označi kontakte u tabu Kontakti");
            showTab(0);
            return;
        }
        final boolean sms = cbSms.isChecked(), wa = cbWa.isChecked(), vb = cbVb.isChecked();
        if (!sms && !wa && !vb) {
            UI.toast(this, "Označi gdje šalješ: SMS, WhatsApp ili Viber");
            return;
        }
        if (sms && Store.getMsg(this, "sms").trim().isEmpty()) {
            UI.toast(this, "SMS poruka je prazna");
            showTab(1);
            return;
        }
        if (wa && Store.getMsg(this, "wa").trim().isEmpty() && Store.getAtt(this, "wa").isEmpty()) {
            UI.toast(this, "WhatsApp poruka je prazna");
            showTab(2);
            return;
        }
        if (vb && Store.getMsg(this, "vb").trim().isEmpty() && Store.getAtt(this, "vb").isEmpty()) {
            UI.toast(this, "Viber poruka je prazna");
            showTab(3);
            return;
        }
        StringBuilder where = new StringBuilder();
        if (sms) where.append("SMS");
        if (wa) where.append(where.length() > 0 ? ", " : "").append("WhatsApp");
        if (vb) where.append(where.length() > 0 ? ", " : "").append("Viber");
        new AlertDialog.Builder(this).setTitle("Pošalji poruku?")
                .setMessage("Kontakata: " + sel.size() + "\nPreko: " + where)
                .setPositiveButton("Pošalji", (d, w) -> startSending(sel, sms, wa, vb))
                .setNegativeButton("Odustani", null).show();
    }

    void startSending(final List<Store.Contact> sel, boolean sms, boolean wa, boolean vb) {
        queue.clear();
        qi = 0;
        awaiting = false;
        if (wa) for (Store.Contact c : sel) addStep("wa", c);
        if (vb) for (Store.Contact c : sel) addStep("vb", c);
        if (sms) {
            ensurePerm(Manifest.permission.SEND_SMS, 10, () -> sendSmsAll(sel));
        } else {
            openNext();
        }
    }

    void addStep(String ch, Store.Contact c) {
        Step s = new Step();
        s.ch = ch;
        s.c = c;
        queue.add(s);
    }

    void sendSmsAll(final List<Store.Contact> sel) {
        final boolean nd = Store.getBool(this, "nodia", false);
        final String cc = Store.cc(this);
        UI.toast(this, "Šaljem SMS... ostavi aplikaciju otvorenom");
        new Thread(() -> {
            int ok = 0, fail = 0;
            SmsManager sm;
            if (Build.VERSION.SDK_INT >= 31) sm = getSystemService(SmsManager.class);
            else sm = SmsManager.getDefault();
            for (Store.Contact c : sel) {
                try {
                    String d = Util.digits(c.number, cc);
                    if (d.isEmpty()) {
                        fail++;
                        continue;
                    }
                    String t = personalized("sms", c);
                    if (nd) t = Util.noDia(t);
                    ArrayList<String> parts = sm.divideMessage(t);
                    if (parts.size() > 1) sm.sendMultipartTextMessage("+" + d, null, parts, null, null);
                    else sm.sendTextMessage("+" + d, null, t, null, null);
                    ok++;
                    Thread.sleep(500);
                } catch (Exception e) {
                    fail++;
                }
            }
            final int fok = ok, ffail = fail;
            runOnUiThread(() -> {
                new AlertDialog.Builder(MainActivity.this).setTitle("SMS")
                        .setMessage("Predato za slanje: " + fok + "\nNeuspjelo: " + ffail)
                        .setPositiveButton("U redu", (d, w) -> openNext()).setCancelable(false).show();
            });
        }).start();
    }

    void openNext() {
        if (qi >= queue.size()) {
            if (!queue.isEmpty()) UI.toast(this, "Gotovo ✔");
            queue.clear();
            return;
        }
        Step s = queue.get(qi++);
        boolean ok = s.ch.equals("wa") ? openWhatsApp(s.c) : openViber(s.c);
        if (ok) {
            awaiting = true;
        } else {
            String nm = s.ch.equals("wa") ? "WhatsApp" : "Viber";
            UI.toast(this, nm + " nije instaliran ili se ne može otvoriti");
            for (int i = queue.size() - 1; i >= qi; i--) if (queue.get(i).ch.equals(s.ch)) queue.remove(i);
            openNext();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (awaiting) {
            awaiting = false;
            handler.postDelayed(this::askContinue, 400);
        }
    }

    void askContinue() {
        if (qi >= queue.size()) {
            UI.toast(this, "Gotovo ✔ Sve poruke su obrađene");
            queue.clear();
            return;
        }
        Step n = queue.get(qi);
        String nm = n.ch.equals("wa") ? "WhatsApp" : "Viber";
        String who = n.c.name.isEmpty() ? n.c.number : n.c.name;
        new AlertDialog.Builder(this).setCancelable(false)
                .setTitle("Poslano? Slijedi " + (qi + 1) + " od " + queue.size())
                .setMessage(nm + " → " + who)
                .setPositiveButton("Otvori sljedeći", (d, w) -> openNext())
                .setNegativeButton("Prekini", (d, w) -> queue.clear()).show();
    }

    boolean openWhatsApp(Store.Contact c) {
        String d = Util.digits(c.number, Store.cc(this));
        if (d.isEmpty()) return false;
        String text = personalized("wa", c);
        String att = Store.getAtt(this, "wa");
        String[] pkgs = {"com.whatsapp", "com.whatsapp.w4b"};
        for (String pkg : pkgs) {
            try {
                Intent i;
                if (!att.isEmpty()) {
                    Uri u = FileProvider.getUriForFile(this, getPackageName() + ".fp", new File(att));
                    i = new Intent(Intent.ACTION_SEND);
                    i.setType("image/png");
                    i.putExtra(Intent.EXTRA_STREAM, u);
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    i.putExtra("jid", d + "@s.whatsapp.net");
                    i.setClipData(ClipData.newRawUri("", u));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } else {
                    i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/" + d + "?text=" + Uri.encode(text)));
                }
                i.setPackage(pkg);
                startActivity(i);
                return true;
            } catch (ActivityNotFoundException e) {
                // probaj sljedeći paket
            } catch (Exception e) {
                // probaj sljedeći paket
            }
        }
        return false;
    }

    boolean openViber(Store.Contact c) {
        String d = Util.digits(c.number, Store.cc(this));
        if (d.isEmpty()) return false;
        String text = personalized("vb", c);
        String att = Store.getAtt(this, "vb");
        try {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("poruka", text));
            Intent i;
            if (!att.isEmpty()) {
                Uri u = FileProvider.getUriForFile(this, getPackageName() + ".fp", new File(att));
                i = new Intent(Intent.ACTION_SEND);
                i.setType("image/png");
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.putExtra(Intent.EXTRA_TEXT, text);
                i.setClipData(ClipData.newRawUri("", u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                UI.toast(this, "U Viberu izaberi kontakt: " + (c.name.isEmpty() ? c.number : c.name));
            } else {
                i = new Intent(Intent.ACTION_VIEW, Uri.parse("viber://chat?number=%2B" + d));
                UI.toast(this, "Poruka je kopirana. Dugo dodirni polje za pisanje pa Zalijepi.");
            }
            i.setPackage("com.viber.voip");
            startActivity(i);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
