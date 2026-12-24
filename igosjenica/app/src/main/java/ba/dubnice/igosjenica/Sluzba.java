package ba.dubnice.igosjenica;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.os.*;

/** Obavijest koja drži GPS upaljen dok traje navigacija ili snimanje, i kad je ekran ugašen. */
public class Sluzba extends Service {
    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int f, int id) {
        String t = i != null && i.hasExtra("t") ? i.getStringExtra("t") : "Navigacija radi";
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("nav", "Navigacija", NotificationManager.IMPORTANCE_LOW));
            b = new Notification.Builder(this, "nav");
        } else b = new Notification.Builder(this);
        PendingIntent p = PendingIntent.getActivity(this, 0, new Intent(this, Glavna.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = b.setSmallIcon(R.drawable.obavijest).setContentTitle("Igo Sjenica").setContentText(t)
                .setOngoing(true).setContentIntent(p).build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            else startForeground(1, n);
        } catch (Exception e) { stopSelf(); }
        return START_NOT_STICKY;
    }

    @Override public void onTaskRemoved(Intent i) { stopSelf(); }
}
