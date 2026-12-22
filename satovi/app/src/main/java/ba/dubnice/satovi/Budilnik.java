package ba.dubnice.satovi;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Poslije paljenja telefona i otprilike svake minute provjeri da li servis zivi; ako ne, vraca rezervni prikaz. */
public class Budilnik extends BroadcastReceiver {
    static void zakazi(Context c) {
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Budilnik.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager a = c.getSystemService(AlarmManager.class);
        if (Otkucaj.ukljucen(c) && Osvjezi.imaZaServis(c)) a.setRepeating(AlarmManager.RTC, System.currentTimeMillis() + 60000, 60000, p);
        else a.cancel(p);
    }
    @Override public void onReceive(Context c, Intent n) {
        if (n.getAction() != null) zakazi(c);
        if (Otkucaj.radi) return;
        Osvjezi.sveRezerva(c);
        Otkucaj.promjena(c);
    }
}
