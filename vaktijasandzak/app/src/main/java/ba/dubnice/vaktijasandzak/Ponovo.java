package ba.dubnice.vaktijasandzak;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Poslije paljenja telefona, nadogradnje ili promjene sata ponovo zakazuje. */
public class Ponovo extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (new Postavke(c).p.contains("grad")) Raspored.zakazi(c);
    }
}
