package ba.fijuljanin.grupnaporuka;

import android.Manifest;
import android.app.AlertDialog;
import android.database.Cursor;
import android.provider.ContactsContract;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.HashSet;

class ContactsPage extends LinearLayout {

    final MainActivity act;
    final LinearLayout list;
    final TextView count;
    ArrayList<Store.Contact> data = new ArrayList<>();

    ContactsPage(MainActivity a) {
        super(a);
        act = a;
        setOrientation(VERTICAL);
        int p = UI.dp(a, 6);
        setPadding(p, p, p, p);

        LinearLayout r1 = new LinearLayout(a);
        r1.addView(mb("＋ Dodaj", v -> edit(null)));
        r1.addView(mb("📖 Iz imenika", v -> importFromPhone()));
        r1.addView(mb("☑ Označi sve", v -> setAll(true)));
        r1.addView(mb("☐ Poništi", v -> setAll(false)));
        HorizontalScrollView hs = new HorizontalScrollView(a);
        hs.setHorizontalScrollBarEnabled(false);
        hs.addView(r1);
        addView(hs);

        LinearLayout r2 = new LinearLayout(a);
        r2.setGravity(Gravity.CENTER_VERTICAL);
        TextView l = UI.label(a, "Pozivni broj države (za brojeve koji počinju sa 0): +", 12, false);
        r2.addView(l, UI.lp(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        final EditText cc = new EditText(a);
        cc.setInputType(InputType.TYPE_CLASS_NUMBER);
        cc.setText(Store.cc(a));
        cc.setMinEms(3);
        cc.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int st, int c, int af) {
            }

            @Override
            public void onTextChanged(CharSequence s, int st, int b, int c) {
            }

            @Override
            public void afterTextChanged(Editable e) {
                Store.setCc(act, e.toString().trim());
            }
        });
        r2.addView(cc);
        addView(r2);

        count = UI.label(a, "", 14, true);
        count.setPadding(0, UI.dp(a, 6), 0, UI.dp(a, 4));
        addView(count);

        ScrollView sv = new ScrollView(a);
        list = new LinearLayout(a);
        list.setOrientation(VERTICAL);
        sv.addView(list);
        addView(sv, UI.lp(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        reload();
    }

    private Button mb(String t, OnClickListener l) {
        Button b = UI.btn(act, t, l);
        b.setLayoutParams(UI.lpMargin(act, ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 2));
        return b;
    }

    void reload() {
        data = Store.loadContacts(act);
        rebuild();
    }

    void persist() {
        Store.saveContacts(act, data);
    }

    void setAll(boolean v) {
        for (Store.Contact c : data) c.checked = v;
        persist();
        rebuild();
    }

    void updateCount() {
        int n = 0;
        for (Store.Contact c : data) if (c.checked) n++;
        count.setText("Označeno: " + n + " od " + data.size() + " kontakata");
        act.updateSendLabel(n);
    }

    void rebuild() {
        list.removeAllViews();
        if (data.isEmpty()) {
            TextView t = UI.label(act, "Nema kontakata. Dodaj ih sa \"＋ Dodaj\" ili \"📖 Iz imenika\".", 14, false);
            t.setPadding(UI.dp(act, 8), UI.dp(act, 16), UI.dp(act, 8), 0);
            list.addView(t);
        }
        for (int i = 0; i < data.size(); i++) {
            final Store.Contact c = data.get(i);
            LinearLayout row = new LinearLayout(act);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setBackground(UI.box(i % 2 == 0 ? 0xFFF6F8FC : 0xFFFFFFFF, 0, 0, 0));
            CheckBox cb = new CheckBox(act);
            String nm = c.name.isEmpty() ? "(bez imena)" : c.name;
            cb.setText(nm + "\n" + c.number);
            cb.setChecked(c.checked);
            cb.setOnCheckedChangeListener((b, ch) -> {
                c.checked = ch;
                persist();
                updateCount();
            });
            row.addView(cb, UI.lp(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            Button ed = UI.btn(act, "✎", v -> edit(c));
            Button del = UI.btn(act, "✕", v -> {
                new AlertDialog.Builder(act).setMessage("Ukloniti kontakt " + c.name + "?")
                        .setPositiveButton("Ukloni", (d, w) -> {
                            data.remove(c);
                            persist();
                            rebuild();
                        }).setNegativeButton("Odustani", null).show();
            });
            row.addView(ed);
            row.addView(del);
            list.addView(row);
        }
        updateCount();
    }

    void edit(final Store.Contact ex) {
        LinearLayout box = new LinearLayout(act);
        box.setOrientation(VERTICAL);
        int pd = UI.dp(act, 16);
        box.setPadding(pd, pd, pd, 0);
        final EditText n = new EditText(act);
        n.setHint("Ime");
        n.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        final EditText p = new EditText(act);
        p.setHint("Broj telefona (npr. +38761123456)");
        p.setInputType(InputType.TYPE_CLASS_PHONE);
        if (ex != null) {
            n.setText(ex.name);
            p.setText(ex.number);
        }
        box.addView(n);
        box.addView(p);
        new AlertDialog.Builder(act).setTitle(ex == null ? "Novi kontakt" : "Izmijeni kontakt").setView(box)
                .setPositiveButton("Sačuvaj", (d, w) -> {
                    String num = p.getText().toString().trim();
                    if (Util.digits(num, Store.cc(act)).isEmpty()) {
                        UI.toast(act, "Upiši ispravan broj telefona");
                        return;
                    }
                    if (ex == null) {
                        Store.Contact c = new Store.Contact();
                        c.name = n.getText().toString().trim();
                        c.number = num;
                        c.checked = true;
                        data.add(c);
                    } else {
                        ex.name = n.getText().toString().trim();
                        ex.number = num;
                    }
                    persist();
                    rebuild();
                }).setNegativeButton("Odustani", null).show();
    }

    void importFromPhone() {
        act.ensurePerm(Manifest.permission.READ_CONTACTS, 11, this::doImport);
    }

    void doImport() {
        final ArrayList<String> names = new ArrayList<>();
        final ArrayList<String> nums = new ArrayList<>();
        HashSet<String> seen = new HashSet<>();
        String cc = Store.cc(act);
        for (Store.Contact c : data) seen.add(Util.digits(c.number, cc));
        Cursor cur = null;
        try {
            cur = act.getContentResolver().query(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    new String[]{ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                            ContactsContract.CommonDataKinds.Phone.NUMBER},
                    null, null, ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " COLLATE NOCASE ASC");
            if (cur != null) {
                while (cur.moveToNext()) {
                    String nm = cur.getString(0);
                    String nu = cur.getString(1);
                    if (nu == null) continue;
                    String key = Util.digits(nu, cc);
                    if (key.isEmpty() || seen.contains(key)) continue;
                    seen.add(key);
                    names.add(nm == null ? "" : nm);
                    nums.add(nu);
                }
            }
        } catch (Exception e) {
            UI.toast(act, "Imenik se ne može pročitati");
            return;
        } finally {
            if (cur != null) cur.close();
        }
        if (names.isEmpty()) {
            UI.toast(act, "Nema novih kontakata u imeniku");
            return;
        }
        String[] labels = new String[names.size()];
        for (int i = 0; i < labels.length; i++) labels[i] = names.get(i) + "  " + nums.get(i);
        final boolean[] checked = new boolean[labels.length];
        final AlertDialog dlg = new AlertDialog.Builder(act).setTitle("Izaberi kontakte iz imenika")
                .setMultiChoiceItems(labels, checked, (d, which, isChecked) -> checked[which] = isChecked)
                .setPositiveButton("Dodaj označene", (d, w) -> {
                    int added = 0;
                    for (int i = 0; i < checked.length; i++) {
                        if (!checked[i]) continue;
                        Store.Contact c = new Store.Contact();
                        c.name = names.get(i);
                        c.number = nums.get(i);
                        c.checked = true;
                        data.add(c);
                        added++;
                    }
                    persist();
                    rebuild();
                    UI.toast(act, "Dodato kontakata: " + added);
                })
                .setNeutralButton("Označi sve", null)
                .setNegativeButton("Odustani", null).create();
        dlg.show();
        dlg.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener(v -> {
            ListView lv = dlg.getListView();
            for (int i = 0; i < checked.length; i++) {
                checked[i] = true;
                lv.setItemChecked(i, true);
            }
        });
    }
}
