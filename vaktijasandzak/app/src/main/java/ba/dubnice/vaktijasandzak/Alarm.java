package ba.dubnice.vaktijasandzak;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class Alarm extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        int namaz = i.getIntExtra("namaz", 0);
        boolean opomena = i.getBooleanExtra("opomena", false);
        String naslov = Raspored.naslov(namaz, opomena, i.getIntExtra("min", 0));
        android.util.Log.i("Vaktija", "stiglo " + naslov + ", oglasi " + new Postavke(c).oglasi(namaz));
        Raspored.zakazi(c);
        int z = new Postavke(c).zvuk();
        if (!opomena && !new Postavke(c).oglasi(namaz)) return; // iskljuceno na zupcaniku
        // Ezan samo za namaze; za izlazak sunca i opomenu unaprijed kratki ton.
        if (z == Postavke.EZAN && (opomena || namaz == 1)) z = Postavke.TON;
        if (z != Postavke.BEZ_ZVUKA) {
            Intent s = new Intent(c, Zvuk.class).putExtra("zvuk", z).putExtra("naslov", naslov);
            try {
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
                return;
            } catch (RuntimeException e) { /* sistem nije dao servis: ostaje obavijest */ }
        }
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE))
                .notify(1, Raspored.obavijest(c, naslov, false));
    }
}
