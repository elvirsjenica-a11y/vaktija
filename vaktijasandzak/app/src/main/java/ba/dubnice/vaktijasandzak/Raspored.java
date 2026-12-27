package ba.dubnice.vaktijasandzak;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** Zakazuje uvijek samo sljedeci dogadjaj; kad se on desi, zakazuje naredni. */
final class Raspored {
    static final String KANAL = "namaz";
    private static final int IM = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;

    static void zakazi(Context c) {
        Postavke p = new Postavke(c);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        Proracun.Mjesto m = p.mjesto();
        Proracun.Dogadjaj d = Proracun.sljedeci(p.sad() + 1000, m, p.opomene());
        Intent i = new Intent(c, Alarm.class)
                .putExtra("namaz", d.namaz).putExtra("opomena", d.opomena).putExtra("min", p.opomena(d.namaz));
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, i, IM);
        long t = d.vrijeme - m.satKorekcija;
        android.util.Log.i("Vaktija", "zakazano " + Proracun.NAZIVI[d.namaz] + (d.opomena ? " opomena " : " ") + new java.util.Date(t));
        if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms())
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        else
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, otvori(c)), pi);
    }

    static PendingIntent otvori(Context c) {
        return PendingIntent.getActivity(c, 2, new Intent(c, Glavna.class), IM);
    }

    static String naslov(int namaz, boolean opomena, int min) {
        if (!opomena) return Proracun.NAZIVI[namaz];
        String[] do_ = {"zore", "izlaska sunca", "podneva", "ikindije", "akšama", "jacije", "sabaha"};
        return "Do " + do_[namaz] + " " + min + " min";
    }

    static Notification obavijest(Context c, String naslov, boolean svira) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel k = new NotificationChannel(KANAL, "Namaska vremena", NotificationManager.IMPORTANCE_HIGH);
            k.setSound(null, null); // zvuk pusta sama aplikacija
            nm.createNotificationChannel(k);
            b = new Notification.Builder(c, KANAL);
        } else b = new Notification.Builder(c).setPriority(Notification.PRIORITY_HIGH);
        b.setSmallIcon(R.drawable.ic_stat).setContentTitle(naslov)
                .setContentText(new Postavke(c).grad()).setContentIntent(otvori(c))
                .setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC)
                .setShowWhen(true).setWhen(System.currentTimeMillis()).setAutoCancel(true);
        if (svira) {
            PendingIntent stop = PendingIntent.getService(c, 3, new Intent(c, Zvuk.class).setAction("stop"), IM);
            b.setOngoing(true).setDeleteIntent(stop)
                    .addAction(new Notification.Action.Builder(null, "Zaustavi", stop).build());
            if (Build.VERSION.SDK_INT >= 31)
                b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        }
        return b.build();
    }
}
