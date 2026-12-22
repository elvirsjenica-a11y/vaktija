package ba.dubnice.satovi;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Zajednicko ponasanje svih 80 vidzeta. */
public abstract class Baza extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        int i = Crtac.indeks(getClass());
        // Prvo rezervni prikaz (radi i bez servisa), pa servis preko njega crta pravi izgled.
        if (!Otkucaj.radi || !Osvjezi.trebaServis(i)) Osvjezi.rezerva(c, m, i, ids);
        Otkucaj.promjena(c);
        Budilnik.zakazi(c);
    }
    @Override public void onDeleted(Context c, int[] ids) { Otkucaj.promjena(c); }
}
