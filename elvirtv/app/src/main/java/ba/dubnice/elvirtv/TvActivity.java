package ba.dubnice.elvirtv;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Uključuje server i pokazuje adresu i kod za televizor. */
public class TvActivity extends Activity {
    static final String WEB = "elvirsjenica-a11y.github.io/vaktija/elvirtv";
    private TextView addr, code, bOn, hint;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable tick = new Runnable() { @Override public void run() { fill(); h.postDelayed(this, 1500); } };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout root = W.col(this);
        root.setBackgroundColor(Ui.BG1);
        root.addView(W.header(this, "Gledaj na televizoru"));
        ScrollView sv = new ScrollView(this);
        LinearLayout c = W.col(this);
        c.setPadding(W.dp(this, 18), W.dp(this, 18), W.dp(this, 18), W.dp(this, 24));
        sv.addView(c);
        root.addView(sv, new LinearLayout.LayoutParams(-1, 0, 1));

        bOn = W.pillText(this, "");
        bOn.setTextSize(16);
        bOn.setMinHeight(W.dp(this, 52));
        bOn.setOnClickListener(v -> {
            if (WebService.on()) stopService(new Intent(this, WebService.class));
            else {
                Intent i = new Intent(this, WebService.class);
                if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
            }
            h.postDelayed(this::fill, 400);
        });
        c.addView(bOn, new LinearLayout.LayoutParams(-1, -2));

        LinearLayout card = W.col(this);
        card.setBackground(Ui.round(0xFFFFFFFF, W.dp(this, 12)));
        card.setPadding(W.dp(this, 16), W.dp(this, 14), W.dp(this, 16), W.dp(this, 16));
        card.addView(W.text(this, "Adresa za televizor", 14, 0xFF52626D, false));
        addr = W.text(this, "", 24, W.INK, true);
        card.addView(addr);
        TextView t = W.text(this, "Kod", 14, 0xFF52626D, false);
        t.setPadding(0, W.dp(this, 12), 0, 0);
        card.addView(t);
        code = W.text(this, "", 34, W.INK, true);
        card.addView(code);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = W.dp(this, 14);
        c.addView(card, lp);

        hint = W.text(this, "", 15, 0xFFFFFFFF, false);
        hint.setPadding(0, W.dp(this, 16), 0, 0);
        hint.setLineSpacing(0, 1.2f);
        c.addView(hint);
        TextView o = W.text(this, "Bez telefona\nNa televizoru otvorite " + WEB + " i tamo se prijavite. To radi samo ako je vaša lista na https:// adresi.", 14, Ui.DIM, false);
        o.setPadding(0, W.dp(this, 22), 0, 0);
        c.addView(o);
        setContentView(root);
        fill();
    }

    private void fill() {
        boolean on = WebService.on();
        String ip = WebService.ip();
        bOn.setText(on ? "ISKLJUČI" : "UKLJUČI");
        bOn.setActivated(!on);
        addr.setText(!on ? "Prvo uključite" : ip == null ? "Telefon nije na Wi‑Fi mreži" : "http://" + ip + ":" + WebService.port);
        code.setText(on ? WebService.code(this) : "– – – –");
        hint.setText("1. Telefon i televizor moraju biti na istom Wi‑Fi-ju.\n2. Na televizoru otvorite pretraživač (plava kugla).\n"
                + "3. Upišite adresu, pa kod.\n4. Kanali iz telefona se sami pojave.\n\nTelefon mora ostati uključen dok gledate. Ekran se može zaključati.");
    }

    @Override protected void onResume() { super.onResume(); h.post(tick); }
    @Override protected void onPause() { super.onPause(); h.removeCallbacks(tick); }
}
