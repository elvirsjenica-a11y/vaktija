package ba.dubnice.satovi;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.RectF;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.LruCache;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.Button;
import android.widget.GridView;
import android.widget.LinearLayout;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Calendar;

/** Galerija svih satova sa dugmetom za dodavanje na pocetni ekran. */
public class Glavna extends Activity {
    private static final int[][] POZADINE = {{0xFF286A82, 0xFF46285F}, {0xFF1B1F27, 0xFF1B1F27}, {0xFFDDE6EE, 0xFFB9C9D8}, {0xFF2E6B3E, 0xFFC9A24B}};
    private final Handler h = new Handler(Looper.getMainLooper());
    private final LruCache<Integer, Crtac.Sat> satovi = new LruCache<>(14);
    private GridView mreza;
    private Button dugmeA, dugmeD, baterija;
    private boolean digitalni;
    private int pozadina;

    private int dp(float x) { return Math.round(x * getResources().getDisplayMetrics().density); }

    private final Runnable otkucaj = new Runnable() {
        @Override public void run() {
            for (int i = 0; i < mreza.getChildCount(); i++) mreza.getChildAt(i).findViewById(1).invalidate();
            h.postDelayed(this, 1000 - System.currentTimeMillis() % 1000 + 5);
        }
    };

    private final class Prikaz extends View {
        int i;
        final RectF r = new RectF();
        Prikaz(Context c) { super(c); setId(1); }
        @Override protected void onDraw(Canvas c) {
            Crtac.Sat s = satovi.get(i);
            if (s == null) { s = new Crtac.Sat(getContext(), i); satovi.put(i, s); }
            s.crtaj(Calendar.getInstance());
            r.set(0, 0, getWidth(), getHeight());
            s.uKvadrat(c, r);
        }
    }

    private GradientDrawable oblik(int boja, float r) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(boja);
        g.setCornerRadius(dp(r));
        return g;
    }
    private Button dugme(String t, int boja) {
        Button b = new Button(this);
        b.setText(t);
        b.setAllCaps(false);
        b.setTextSize(15);
        b.setTextColor(0xFFFFFFFF);
        b.setStateListAnimator(null);
        b.setBackground(oblik(boja, 12));
        b.setMinHeight(dp(48));
        b.setPadding(dp(10), 0, dp(10), 0);
        return b;
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        digitalni = b != null ? b.getBoolean("d") : getIntent().getBooleanExtra("digitalni", false);
        LinearLayout sve = new LinearLayout(this);
        sve.setOrientation(LinearLayout.VERTICAL);
        sve.setBackgroundColor(0xFF12161D);
        sve.setPadding(dp(12), dp(10), dp(12), 0);

        LinearLayout red = new LinearLayout(this);
        dugmeA = dugme("Analogni (30)", 0);
        dugmeD = dugme("Digitalni (50)", 0);
        dugmeA.setOnClickListener(v -> prikazi(false));
        dugmeD.setOnClickListener(v -> prikazi(true));
        LinearLayout.LayoutParams p1 = new LinearLayout.LayoutParams(0, -2, 1), p2 = new LinearLayout.LayoutParams(0, -2, 1);
        p2.leftMargin = dp(8);
        red.addView(dugmeA, p1);
        red.addView(dugmeD, p2);
        sve.addView(red);

        Switch s = new Switch(this);
        s.setText("Pravi fontovi i sekunde na digitalnim");
        s.setTextColor(0xFFE6EAF0);
        s.setTextSize(15);
        s.setMinHeight(dp(48));
        s.setChecked(Otkucaj.ukljucen(this));
        s.setOnCheckedChangeListener((v, da) -> {
            getSharedPreferences("p", 0).edit().putBoolean("servis", da).apply();
            Otkucaj.promjena(this);
            Budilnik.zakazi(this);
            if (!da) Toast.makeText(this, "Digitalni sada koriste obična slova telefona i ne troše bateriju.", Toast.LENGTH_LONG).show();
        });
        sve.addView(s);

        baterija = dugme("Dozvoli rad u pozadini", 0xFFB4541A);
        baterija.setOnClickListener(v -> traziBateriju());
        sve.addView(baterija, new LinearLayout.LayoutParams(-1, -2));

        mreza = new GridView(this);
        mreza.setVerticalSpacing(dp(12));
        mreza.setHorizontalSpacing(dp(12));
        mreza.setSelector(android.R.color.transparent);
        mreza.setClipToPadding(false);
        mreza.setPadding(0, dp(10), 0, dp(12));
        LinearLayout.LayoutParams pm = new LinearLayout.LayoutParams(-1, 0, 1);
        sve.addView(mreza, pm);

        LinearLayout dno = new LinearLayout(this);
        dno.setGravity(Gravity.CENTER_VERTICAL);
        TextView mail = new TextView(this);
        mail.setText("elvirfijuljanin@hotmail.com");
        mail.setTextColor(0xFFAAB4C2);
        mail.setTextSize(13);
        dno.addView(mail, new LinearLayout.LayoutParams(0, -2, 1));
        Button poz = dugme("Promijeni pozadinu", 0xFF2A3340);
        poz.setTextSize(13);
        poz.setOnClickListener(v -> { pozadina = (pozadina + 1) % POZADINE.length; ((BaseAdapter) mreza.getAdapter()).notifyDataSetChanged(); });
        dno.addView(poz);
        dno.setPadding(0, dp(6), 0, dp(8));
        sve.addView(dno);
        setContentView(sve);
        prikazi(digitalni);
        if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putBoolean("d", digitalni); }

    private void prikazi(boolean d) {
        digitalni = d;
        dugmeA.setBackground(oblik(d ? 0xFF2A3340 : 0xFF1F7A6B, 12));
        dugmeD.setBackground(oblik(d ? 0xFF1F7A6B : 0xFF2A3340, 12));
        boolean siroko = getResources().getConfiguration().screenWidthDp >= 600;
        mreza.setNumColumns(d ? (siroko ? 2 : 1) : (siroko ? 4 : 2));
        mreza.setAdapter(new Lista());
    }

    private final class Lista extends BaseAdapter {
        @Override public int getCount() { return digitalni ? 50 : 30; }
        @Override public Object getItem(int i) { return i; }
        @Override public long getItemId(int i) { return i; }
        @Override public View getView(int n, View v, ViewGroup g) {
            LinearLayout k = (LinearLayout) v;
            if (k == null) {
                k = new LinearLayout(Glavna.this);
                k.setOrientation(LinearLayout.VERTICAL);
                k.setPadding(dp(10), dp(10), dp(10), dp(10));
                k.addView(new Prikaz(Glavna.this), new LinearLayout.LayoutParams(-1, dp(digitalni ? 116 : 150)));
                TextView t = new TextView(Glavna.this);
                t.setId(2);
                t.setGravity(Gravity.CENTER);
                t.setTextSize(13);
                t.setLines(digitalni ? 1 : 2);
                t.setPadding(0, dp(6), 0, dp(6));
                k.addView(t);
                Button b = dugme("Dodaj na ekran", 0xE6202834);
                b.setId(3);
                k.addView(b, new LinearLayout.LayoutParams(-1, dp(48)));
            }
            int i = digitalni ? n + Crtac.ANALOGNIH : n;
            GradientDrawable poz = new GradientDrawable(GradientDrawable.Orientation.TL_BR, POZADINE[pozadina]);
            poz.setCornerRadius(dp(16));
            k.setBackground(poz);
            Prikaz p = k.findViewById(1);
            p.i = i;
            p.invalidate();
            TextView t = k.findViewById(2);
            t.setText(Crtac.naziv(Glavna.this, i));
            t.setTextColor(pozadina == 2 ? 0xFF1B2430 : 0xFFFFFFFF);
            k.findViewById(3).setOnClickListener(x -> dodaj(i));
            return k;
        }
    }

    private void dodaj(int i) {
        AppWidgetManager m = AppWidgetManager.getInstance(this);
        if (Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported()
                && m.requestPinAppWidget(new ComponentName(this, Crtac.klasa(i)), null, null)) return;
        Toast.makeText(this, "Dugo pritisni praznu površinu početnog ekrana, otvori Vidžeti i izaberi „Satovi vidžeti“ – " + Crtac.naziv(this, i), Toast.LENGTH_LONG).show();
    }

    @SuppressLint("BatteryLife")
    private void traziBateriju() {
        try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); }
        catch (RuntimeException e) { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); }
    }

    @Override protected void onResume() {
        super.onResume();
        baterija.setVisibility(getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()) ? View.GONE : View.VISIBLE);
        Otkucaj.promjena(this);
        Budilnik.zakazi(this);
        h.post(otkucaj);
    }
    @Override protected void onPause() { super.onPause(); h.removeCallbacks(otkucaj); }
}
