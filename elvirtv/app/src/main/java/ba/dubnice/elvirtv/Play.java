package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.widget.Toast;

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

    /** Meni kad se kanal drži prstom. */
    public static void options(Activity a, Channel c, Runnable changed) {
        Store s = new Store(a);
        boolean fav = s.isFavorite(c.url), rec = RecordService.isRecording(c.url);
        String[] o = {fav ? "Ukloni iz omiljenih" : "Dodaj u omiljene", "TV program", rec ? "Zaustavi snimanje" : "Snimaj odmah", "Zakaži snimanje"};
        new AlertDialog.Builder(a).setTitle(c.name).setItems(o, (d, w) -> {
            if (w == 0) { s.toggleFavorite(c.url); if (changed != null) changed.run(); }
            else if (w == 1) a.startActivity(new Intent(a, GuideActivity.class).putExtra("url", c.url));
            else if (w == 2) {
                if (rec) RecordService.stop(a, c.url); else RecordService.start(a, c, 0);
                Toast.makeText(a, rec ? "Snimanje zaustavljeno" : "Snimanje počelo: " + c.name, Toast.LENGTH_LONG).show();
            } else a.startActivity(new Intent(a, ScheduleActivity.class).putExtra("url", c.url));
        }).show();
    }
}
