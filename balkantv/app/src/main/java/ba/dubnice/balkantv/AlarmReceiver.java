package ba.dubnice.balkantv;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Pokreće zakazano snimanje. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        long id = intent.getLongExtra("id", -1);
        Schedules.Item it = Schedules.get(c, id);
        if (it == null) return;
        Schedules.remove(c, id);
        long end = it.start + it.minutes * 60000L;
        if (end <= System.currentTimeMillis()) return;
        Intent i = new Intent(c, RecordService.class);
        i.setAction("start");
        i.putExtra("url", it.url);
        i.putExtra("name", it.name);
        i.putExtra("ua", it.ua);
        i.putExtra("ref", it.ref);
        i.putExtra("stopAt", end);
        try {
            RecordService.launch(c, i);
        } catch (Exception ignored) { }
    }
}
