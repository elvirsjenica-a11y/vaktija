package com.vaktija.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.SystemClock;

/** Runs at every prayer time and at midnight: refreshes the notification and the widgets. */
public class Tick extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        refresh(c);
    }

    static void refresh(Context c) {
        Data d = Data.load(c);
        notification(c, d);
        Widgets.updateAll(c, d);
        schedule(c, d);
        Rok.scheduleAll(c);
    }

    static PendingIntent open(Context c) {
        return PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static void notificationNow(Context c) {
        notification(c, Data.load(c));
    }

    private static void notification(Context c, Data d) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (!d.notify || d.next == null) {
            nm.cancel(1);
            return;
        }
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("vakat", "Namaska vremena", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(c, "vakat");
        } else {
            b = new Notification.Builder(c).setPriority(Notification.PRIORITY_LOW);
        }
        StringBuilder all = new StringBuilder();
        for (Data.Vakat v : d.today) {
            if (all.length() > 0) all.append('\n');
            all.append(v.name).append("   ").append(v.time);
            if (v.at == d.next.at) all.append("   ◀");
        }
        String title = d.next.name + " u " + d.next.time;
        b.setSmallIcon(R.drawable.ic_stat)
                .setColor(d.acc)
                .setContentTitle(title)
                .setContentText(line(d));
        if (Nt.on(c)) {
            try {
                Nt.style(c, b, d);
            } catch (Exception e) {
                b.setStyle(new Notification.BigTextStyle().setBigContentTitle(title).bigText(all));
            }
        } else {
            b.setStyle(new Notification.BigTextStyle().setBigContentTitle(title).bigText(all));
        }
        b.setWhen(d.next.at)
                .setShowWhen(true)
                .setUsesChronometer(true)
                .setChronometerCountDown(true)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(open(c));
        try {
            nm.notify(1, b.build());
        } catch (SecurityException ignored) {
        }
    }

    private static String line(Data d) {
        StringBuilder s = new StringBuilder();
        for (Data.Vakat v : d.today) {
            if (v.minor) continue;
            if (s.length() > 0) s.append(" · ");
            s.append(v.time);
        }
        return s.toString();
    }

    private static void schedule(Context c, Data d) {
        long now = System.currentTimeMillis();
        java.util.Calendar mid = java.util.Calendar.getInstance();
        mid.add(java.util.Calendar.DAY_OF_MONTH, 1);
        mid.set(java.util.Calendar.HOUR_OF_DAY, 0);
        mid.set(java.util.Calendar.MINUTE, 0);
        mid.set(java.util.Calendar.SECOND, 5);
        long at = mid.getTimeInMillis();
        if (d.next != null && d.next.at + 1000 > now) at = Math.min(at, d.next.at + 1000);
        long warn = Dvo.alertAt(c, d);
        if (warn > now + 1000) at = Math.min(at, warn);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Tick.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        }
    }
}
