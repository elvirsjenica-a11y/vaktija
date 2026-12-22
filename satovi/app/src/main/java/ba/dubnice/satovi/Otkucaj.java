package ba.dubnice.satovi;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Svake sekunde crta vidzete, ali samo dok je ekran upaljen. */
public class Otkucaj extends Service {
    static volatile boolean radi;
    private static volatile Otkucaj ovaj;

    private HandlerThread nit;
    private Handler h;
    private volatile boolean ekran;
    private static final class Stavka { int i; int[] ids; Crtac.Sat sat; }
    private List<Stavka> stavke = new ArrayList<>();
    private Map<Integer, Crtac.Sat> satovi = new HashMap<>();

    static boolean ukljucen(Context c) { return c.getSharedPreferences("p", 0).getBoolean("servis", true); }

    /** Zove se kad se vidzet doda ili ukloni, i kad se promijeni postavka. */
    static void promjena(Context c) {
        c = c.getApplicationContext();
        boolean treba = ukljucen(c) && Osvjezi.imaZaServis(c);
        Otkucaj o = ovaj;
        if (o != null) {
            if (treba) o.h.post(o::ucitaj); else c.stopService(new Intent(c, Otkucaj.class));
            return;
        }
        if (!treba) return;
        Intent n = new Intent(c, Otkucaj.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(n); else c.startService(n);
        } catch (IllegalStateException | SecurityException e) {
            // Android ne da pokretanje iz pozadine: vidzet dotle otkucava sistemskim slovima.
            Log.i("Satovi", "servis ceka otvaranje aplikacije", e);
        }
    }

    private final BroadcastReceiver prijem = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent n) {
            if (Intent.ACTION_SCREEN_OFF.equals(n.getAction())) { ekran = false; h.removeCallbacks(otkucaj); }
            else { ekran = true; h.removeCallbacks(otkucaj); h.post(otkucaj); }
        }
    };

    private final Runnable otkucaj = new Runnable() {
        @Override public void run() {
            if (!ekran || !radi) return;
            AppWidgetManager m = AppWidgetManager.getInstance(Otkucaj.this);
            Calendar k = Calendar.getInstance();
            for (Stavka s : stavke) {
                try { Osvjezi.slika(Otkucaj.this, m, s.i, s.ids, s.sat.crtaj(k)); }
                catch (RuntimeException e) { Log.w("Satovi", "vidzet " + s.i, e); }
            }
            h.removeCallbacks(this);
            h.postDelayed(this, 1000 - System.currentTimeMillis() % 1000 + 5);
        }
    };

    private void ucitaj() {
        AppWidgetManager m = AppWidgetManager.getInstance(this);
        List<Stavka> n = new ArrayList<>();
        Map<Integer, Crtac.Sat> z = new HashMap<>();
        for (int i = 0; i < Crtac.UKUPNO; i++) {
            if (!Osvjezi.trebaServis(i)) continue;
            int[] ids = Osvjezi.ids(this, m, i);
            if (ids.length == 0) continue;
            Stavka s = new Stavka();
            s.i = i; s.ids = ids; s.sat = satovi.get(i);
            if (s.sat == null) s.sat = new Crtac.Sat(this, i);
            z.put(i, s.sat);
            n.add(s);
        }
        satovi = z;
        stavke = n;
        if (n.isEmpty()) { stopSelf(); return; }
        h.removeCallbacks(otkucaj);
        h.post(otkucaj);
    }

    @Override public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel k = new NotificationChannel("sat", "Sekunde na vidžetima", NotificationManager.IMPORTANCE_MIN);
            k.setShowBadge(false);
            nm.createNotificationChannel(k);
            b = new Notification.Builder(this, "sat");
        } else b = new Notification.Builder(this).setPriority(Notification.PRIORITY_MIN);
        Notification o = b.setSmallIcon(R.drawable.ic_stat).setContentTitle("Satovi otkucavaju sekunde").setShowWhen(false).setOngoing(true)
                .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, Glavna.class), PendingIntent.FLAG_IMMUTABLE)).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, o, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(1, o);
        nit = new HandlerThread("otkucaj");
        nit.start();
        h = new Handler(nit.getLooper());
        ekran = getSystemService(PowerManager.class).isInteractive();
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_ON);
        f.addAction(Intent.ACTION_SCREEN_OFF);
        f.addAction(Intent.ACTION_TIME_CHANGED);
        registerReceiver(prijem, f);
        radi = true;
        ovaj = this;
        h.post(this::ucitaj);
    }
    @Override public int onStartCommand(Intent n, int f, int id) { return START_STICKY; }
    @Override public IBinder onBind(Intent n) { return null; }
    @Override public void onDestroy() {
        radi = false;
        ovaj = null;
        unregisterReceiver(prijem);
        h.removeCallbacksAndMessages(null);
        nit.quitSafely();
        try { nit.join(1500); } catch (InterruptedException ignored) {}
        Osvjezi.sveRezerva(this);
        super.onDestroy();
    }
}
