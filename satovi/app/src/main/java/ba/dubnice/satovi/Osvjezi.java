package ba.dubnice.satovi;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Build;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.StyleSpan;
import android.text.style.TypefaceSpan;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

/** Salje izgled vidzeta na pocetni ekran. */
final class Osvjezi {
    /** Analogni od Androida 12 sami okrecu sekundaru; servis treba digitalnim i starijim telefonima. */
    static boolean trebaServis(int i) { return i >= Crtac.ANALOGNIH || Build.VERSION.SDK_INT < 31; }

    static int[] ids(Context c, AppWidgetManager m, int i) { return m.getAppWidgetIds(new ComponentName(c, Crtac.klasa(i))); }

    private static RemoteViews osnova(Context c, int i) {
        RemoteViews v = new RemoteViews(c.getPackageName(), i < Crtac.ANALOGNIH ? Crtac.res(c, "layout", Crtac.kljuc(i)) : R.layout.dig);
        v.setOnClickPendingIntent(R.id.k, PendingIntent.getActivity(c, 0, new Intent(c, Glavna.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }

    /** Prikaz koji telefon sam otkucava, bez servisa. */
    static void rezerva(Context c, AppWidgetManager m, int i, int[] ids) {
        if (ids == null || ids.length == 0) return;
        RemoteViews v = osnova(c, i);
        if (trebaServis(i)) {
            v.setViewVisibility(R.id.t, View.VISIBLE);
            v.setViewVisibility(R.id.b, View.GONE);
        }
        if (i >= Crtac.ANALOGNIH) {
            JSONObject o = Crtac.meta(c, i);
            SpannableString f = new SpannableString("HH:mm:ss");
            f.setSpan(new TypefaceSpan(o.optString("nf")), 0, 8, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            if (o.optInt("nb") == 1) f.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), 0, 8, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            v.setCharSequence(R.id.t, "setFormat12Hour", f);
            v.setCharSequence(R.id.t, "setFormat24Hour", f);
            int b = Color.WHITE;
            try { b = Color.parseColor(o.optString("nc")); } catch (IllegalArgumentException ignored) {}
            // tamna slova bez svoje plocice ne bi se vidjela
            if (Color.red(b) + Color.green(b) + Color.blue(b) < 240) b = Color.WHITE;
            v.setTextColor(R.id.t, b);
        }
        m.updateAppWidget(ids, v);
    }

    static void slika(Context c, AppWidgetManager m, int i, int[] ids, Bitmap b) {
        RemoteViews v = osnova(c, i);
        v.setViewVisibility(R.id.t, View.GONE);
        v.setViewVisibility(R.id.b, View.VISIBLE);
        v.setImageViewBitmap(R.id.b, b);
        m.updateAppWidget(ids, v);
    }

    static void sveRezerva(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int i = 0; i < Crtac.UKUPNO; i++) if (trebaServis(i)) rezerva(c, m, i, ids(c, m, i));
    }
    static boolean imaZaServis(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int i = 0; i < Crtac.UKUPNO; i++) if (trebaServis(i) && ids(c, m, i).length > 0) return true;
        return false;
    }
    private Osvjezi() {}
}
