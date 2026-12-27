package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;

import java.util.List;

/** Puštanje kanala i filmova, uz provjeru „samo preko Wi‑Fi”. */
public class Play {

    /** list = kanali kroz koje se prebacuje prevlačenjem; archive = početak u sekundama ili -1. */
    public static void channel(Activity a, Channel c, List<Channel> list, long archive) {
        guard(a, () -> {
            if (list != null && list.contains(c)) Repo.current = new java.util.ArrayList<>(list);
            else if (!Repo.current.contains(c)) Repo.current = new java.util.ArrayList<>(Repo.all);
            Intent i = new Intent(a, PlayerActivity.class);
            i.putExtra("url", c.url);
            i.putExtra("archiveStart", archive);
            i.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            a.startActivity(i);
        });
    }

    public static void movie(Activity a, String url, String title, List<Vod.Episode> eps, int index) {
        guard(a, () -> {
            PlayerActivity.episodes = eps;
            PlayerActivity.episodeIndex = index;
            a.startActivity(new Intent(a, PlayerActivity.class).putExtra("vodUrl", url).putExtra("title", title));
        });
    }

    private static void guard(Activity a, Runnable go) {
        ConnectivityManager cm = (ConnectivityManager) a.getSystemService(Context.CONNECTIVITY_SERVICE);
        if (new Store(a).wifiOnly() && cm.isActiveNetworkMetered()) {
            new AlertDialog.Builder(a).setTitle("Niste na Wi‑Fi mreži")
                    .setMessage("Gledanje troši mnogo mobilnog interneta (oko 1–3 GB na sat). Želite li ipak gledati?")
                    .setPositiveButton("Gledaj", (d, w) -> go.run()).setNegativeButton("Odustani", null).show();
        } else go.run();
    }

    /** Dug pritisak na kanal: današnji program i prošli dani. */
    public static void guide(Activity a, Channel c) {
        a.startActivity(new Intent(a, GuideActivity.class).putExtra("url", c.url));
    }
}
