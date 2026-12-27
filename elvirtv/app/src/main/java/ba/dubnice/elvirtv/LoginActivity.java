package ba.dubnice.elvirtv;

import android.app.Activity;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Shader;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Tri prijave: samo korisnik i lozinka, Xtream kod (server + korisnik + lozinka), ili M3U lista. */
public class LoginActivity extends Activity {

    private Store store;
    private EditText server, user, pass, link;
    private LinearLayout boxUser, boxList;
    private View rowServer;
    private final TextView[] tabs = new TextView[3];
    private TextView go, status, fileName, op;
    private String file = "";
    private int mode;            // 0 korisnik i lozinka, 1 Xtream, 2 M3U
    private boolean busy;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        store = new Store(this);
        FrameLayout root = new FrameLayout(this);
        root.addView(new Waves(this), new FrameLayout.LayoutParams(-1, -1));
        ScrollView sv = new ScrollView(this);
        sv.setFillViewport(true);
        LinearLayout out = W.col(this);
        out.setGravity(Gravity.CENTER);
        out.setPadding(W.dp(this, 24), W.dp(this, 24), W.dp(this, 24), W.dp(this, 24));
        LinearLayout c = W.col(this);
        c.setGravity(Gravity.CENTER_HORIZONTAL);
        int width = Math.min(getResources().getDisplayMetrics().widthPixels - W.dp(this, 48), W.dp(this, 420));
        out.addView(c, new LinearLayout.LayoutParams(width, -2));
        sv.addView(out);
        root.addView(sv, new FrameLayout.LayoutParams(-1, -1));

        ImageView m = new ImageView(this);
        m.setImageResource(R.drawable.mark);
        c.addView(m, new LinearLayout.LayoutParams(W.dp(this, 105), W.dp(this, 90)));
        TextView name = W.text(this, "Sjenica TV", 26, 0xFFFFFFFF, true);
        name.setGravity(Gravity.CENTER);
        c.addView(name, top(4));

        LinearLayout bar = W.row(this);
        String[] names = {"Korisnik", "Xtream kod", "M3U lista"};
        for (int i = 0; i < 3; i++) {
            final int k = i;
            tabs[i] = W.pillText(this, names[i]);
            tabs[i].setPadding(W.dp(this, 4), W.dp(this, 8), W.dp(this, 4), W.dp(this, 8));
            tabs[i].setSingleLine(true);
            tabs[i].setOnClickListener(v -> mode(k));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1);
            if (i > 0) lp.leftMargin = W.dp(this, 8);
            bar.addView(tabs[i], lp);
        }
        c.addView(bar, top(24));

        boxUser = W.col(this);
        server = field(boxUser, R.drawable.ic_server, "Server, npr. http://adresa.com:8080", store.xServer().isEmpty() ? store.opServer() : store.xServer(), false);
        rowServer = (View) server.getParent();
        user = field(boxUser, R.drawable.ic_user, "Korisničko ime", store.xUser(), false);
        pass = field(boxUser, R.drawable.ic_lock, "Lozinka", store.xPass(), true);
        op = W.text(this, "", 14, 0xFFB4C4CE, false);
        op.setGravity(Gravity.CENTER);
        op.setMinHeight(W.dp(this, 44));
        op.setFocusable(true);
        op.setBackground(W.card(this, 0, 10));
        op.setOnClickListener(v -> askServer(false));
        boxUser.addView(op, top(8));
        c.addView(boxUser, top(8));

        boxList = W.col(this);
        link = field(boxList, R.drawable.ic_link, "Link na M3U listu (http://…)", store.playlistUrl(), false);
        TextView or = W.text(this, "ili", 14, Ui.DIM, false);
        or.setGravity(Gravity.CENTER);
        boxList.addView(or, top(10));
        TextView pick = W.pillText(this, "Izaberi M3U fajl iz telefona");
        pick.setOnClickListener(v -> {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
            try { startActivityForResult(i, 5); } catch (Exception e) { say("Ovaj uređaj nema izbor fajlova. Upišite link.", true); }
        });
        boxList.addView(pick, top(10));
        fileName = W.text(this, "", 14, Ui.DIM, false);
        fileName.setGravity(Gravity.CENTER);
        boxList.addView(fileName, top(6));
        c.addView(boxList, top(8));

        go = W.pillText(this, "PRIJAVI SE");
        go.setTextSize(16);
        go.setMinHeight(W.dp(this, 52));
        go.setActivated(true);
        go.setOnClickListener(v -> submit());
        c.addView(go, top(20));
        status = W.text(this, "", 15, 0xFFFFFFFF, false);
        status.setGravity(Gravity.CENTER);
        c.addView(status, top(14));

        file = store.playlistFile();
        if (!file.isEmpty()) fileName.setText("Izabran fajl: " + Uri.parse(file).getLastPathSegment());
        int m0 = (int) store.getLong("loginMode", !store.xServer().isEmpty() ? 1 : store.playlistUrl().isEmpty() && file.isEmpty() ? 0 : 2);
        mode(b != null ? b.getInt("mode") : m0);
        setContentView(root);
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); o.putInt("mode", mode); }

    private LinearLayout.LayoutParams top(int m) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = W.dp(this, m);
        return p;
    }

    private void mode(int m) {
        mode = m;
        for (int i = 0; i < 3; i++) tabs[i].setActivated(i == m);
        boxUser.setVisibility(m == 2 ? View.GONE : View.VISIBLE);
        boxList.setVisibility(m == 2 ? View.VISIBLE : View.GONE);
        rowServer.setVisibility(m == 1 ? View.VISIBLE : View.GONE);
        op.setVisibility(m == 0 ? View.VISIBLE : View.GONE);
        String s = store.opServer();
        op.setText(s.isEmpty() ? "Server operatera nije podešen. Dodirni i podesi jednom." : "Server: " + s.replaceFirst("^https?://", "") + "  (promijeni)");
        go.setText(m == 2 ? "UČITAJ LISTU" : "PRIJAVI SE");
        status.setText("");
    }

    /** Adresa servera se traži samo prvi put. */
    private android.app.AlertDialog ask;
    private void askServer(boolean thenLogin) {
        if (ask != null && ask.isShowing()) return;
        EditText e = new EditText(this);
        e.setHint("http://adresa:port");
        e.setContentDescription("Adresa servera");
        e.setText(store.opServer());
        e.setSingleLine(true);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        FrameLayout f = new FrameLayout(this);
        f.setPadding(W.dp(this, 20), W.dp(this, 8), W.dp(this, 20), 0);
        f.addView(e);
        ask = new android.app.AlertDialog.Builder(this).setTitle("Server operatera")
                .setMessage("Adresu daje vaš TV operater. Upisuje se samo jednom, poslije su dovoljni ime i lozinka.")
                .setView(f)
                .setPositiveButton("Sačuvaj", (d, w) -> {
                    String v = e.getText().toString().trim();
                    store.put("opServer", v.isEmpty() ? "" : Store.cleanServer(v));
                    mode(0);
                    if (thenLogin && !v.isEmpty()) submit();
                }).setNegativeButton("Odustani", null).show();
    }

    private EditText field(LinearLayout box, int icon, String hint, String val, boolean secret) {
        LinearLayout r = W.row(this);
        android.graphics.drawable.GradientDrawable bg = Ui.round(0xE622333F, W.dp(this, 28));
        bg.setStroke(W.dp(this, 1.5f), 0xFF6C7F8C);
        r.setBackground(bg);
        r.setPadding(W.dp(this, 16), 0, W.dp(this, 6), 0);
        r.addView(W.icon(this, icon, 0xFFB4C4CE, 22));
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setText(val);
        e.setTextSize(16);
        e.setTextColor(0xFFFFFFFF);
        e.setHintTextColor(0xFFA3B3BD);
        e.setBackground(null);
        e.setSingleLine(true);
        e.setContentDescription(hint);
        int text = InputType.TYPE_CLASS_TEXT, hide = text | InputType.TYPE_TEXT_VARIATION_PASSWORD, show = text | InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD;
        e.setInputType(secret ? hide : text | InputType.TYPE_TEXT_VARIATION_URI);
        e.setTypeface(android.graphics.Typeface.DEFAULT);
        e.setPadding(W.dp(this, 12), 0, W.dp(this, 6), 0);
        e.setOnFocusChangeListener((v, has) -> bg.setStroke(W.dp(this, has ? 2.5f : 1.5f), has ? Ui.ACCENT : 0xFF6C7F8C));
        boolean last = secret || icon == R.drawable.ic_link;
        e.setImeOptions(last ? EditorInfo.IME_ACTION_GO : EditorInfo.IME_ACTION_NEXT);
        if (last) e.setOnEditorActionListener((v, a, k) -> { if (a == EditorInfo.IME_ACTION_GO) { submit(); return true; } return false; });
        r.addView(e, new LinearLayout.LayoutParams(0, W.dp(this, 54), 1));
        if (secret) {
            r.addView(W.iconButton(this, R.drawable.ic_eye, "Prikaži lozinku", 0xFFB4C4CE, v -> {
                boolean hidden = e.getInputType() == hide;
                e.setInputType(hidden ? show : hide);
                e.setTypeface(android.graphics.Typeface.DEFAULT);
                e.setSelection(e.length());
                ((ImageView) v).setImageTintList(ColorStateList.valueOf(hidden ? Ui.ACCENT : 0xFFB4C4CE));
            }));
        }
        box.addView(r, top(12));
        return e;
    }

    @Override
    protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d);
        if (q != 5 || r != RESULT_OK || d == null || d.getData() == null) return;
        try { getContentResolver().takePersistableUriPermission(d.getData(), Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception ignored) { }
        file = d.getData().toString();
        link.setText("");
        fileName.setText("Izabran fajl: " + d.getData().getLastPathSegment());
    }

    private void say(String t, boolean error) {
        status.setText(t);
        status.setTextColor(error ? 0xFFFF9E94 : 0xFFFFFFFF);
    }

    private void submit() {
        if (busy) return;
        String sv = server.getText().toString().trim(), u = user.getText().toString().trim(), p = pass.getText().toString().trim();
        String l = link.getText().toString().trim();
        // u polje za server se može zalijepiti i cijeli get.php link
        if (mode == 1 && sv.contains("username=")) {
            Uri x = Uri.parse(sv);
            String a = x.getQueryParameter("username"), b = x.getQueryParameter("password");
            if (a != null && b != null) { u = a; p = b; user.setText(a); pass.setText(b); sv = Store.cleanServer(sv); server.setText(sv); }
        }
        final boolean listMode = mode == 2;
        if (mode == 0) {
            if (u.isEmpty() || p.isEmpty()) { say("Upišite korisničko ime i lozinku.", true); return; }
            sv = store.opServer();
            if (sv.isEmpty()) { askServer(true); return; }
        }
        if (mode == 1 && (sv.isEmpty() || u.isEmpty() || p.isEmpty())) { say("Upišite server, korisničko ime i lozinku.", true); return; }
        if (listMode && l.isEmpty() && file.isEmpty()) { say("Upišite link ili izaberite M3U fajl.", true); return; }
        ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(go.getWindowToken(), 0);

        // stari podaci se vraćaju ako nova prijava ne uspije
        final String[] keys = {"xServer", "xUser", "xPass", "m3u", "m3uFile"};
        final String[] old = new String[keys.length];
        for (int i = 0; i < keys.length; i++) old[i] = store.get(keys[i], "");
        String[] now = listMode ? new String[]{"", "", "", l, l.isEmpty() ? file : ""}
                : new String[]{Store.cleanServer(sv), u, p, "", ""};
        for (int i = 0; i < keys.length; i++) store.put(keys[i], now[i]);
        store.put("acc", "");
        busy = true;
        go.setAlpha(0.5f);
        say("Učitavam kanale… velika lista može potrajati minut.", false);
        Repo.refresh(this, (ok, msg) -> {
            busy = false;
            go.setAlpha(1f);
            if (!ok) {
                for (int i = 0; i < keys.length; i++) store.put(keys[i], old[i]);
                if (!isDestroyed()) say(msg, true);
                return;
            }
            Epg.clear(this);
            store.putLong("loginMode", mode);
            if (mode == 1 && store.opServer().isEmpty()) store.put("opServer", now[0]);
            if (isDestroyed()) return;
            startActivity(new Intent(this, MainActivity.class).putExtra("fresh", true)
                    .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NEW_TASK));
            finish();
        });
    }

    /** Pozadina: krugovi signala koji se šire iz donjeg ugla. */
    static class Waves extends View {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG), bg = new Paint();
        Waves(android.content.Context c) { super(c); p.setStyle(Paint.Style.STROKE); }
        @Override protected void onSizeChanged(int w, int h, int ow, int oh) {
            bg.setShader(new LinearGradient(0, 0, 0, h, Ui.BG1, 0xFF10394F, Shader.TileMode.CLAMP));
        }
        @Override protected void onDraw(Canvas c) {
            c.drawRect(0, 0, getWidth(), getHeight(), bg);
            float d = Ui.dp(getContext(), 1);
            p.setStrokeWidth(d * 22);
            for (int i = 0; i < 5; i++) {
                p.setColor((0x3A - i * 9) << 24 | 0x2AA7E8);
                c.drawCircle(getWidth(), getHeight(), d * (70 + i * 62), p);
            }
        }
    }
}
