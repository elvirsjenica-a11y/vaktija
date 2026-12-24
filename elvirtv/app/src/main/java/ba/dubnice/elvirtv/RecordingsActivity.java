package ba.dubnice.elvirtv;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.StatFs;
import android.provider.DocumentsContract;
import android.view.KeyEvent;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.TextView;
import android.widget.Toast;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class RecordingsActivity extends Activity {

    private final List<File> files = new ArrayList<>();
    private TextAdapter adapter;
    private ListView list;
    private TextView info;
    private TextView stopAll;
    private File pendingCopy;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable tick = new Runnable() {
        @Override public void run() { refresh(); h.postDelayed(this, 3000); }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackground(Ui.bg());
        int p = Ui.dp(this, 24);
        root.setPadding(p, Ui.dp(this, 14), p, Ui.dp(this, 10));
        root.addView(Ui.title(this, "⏺ Moji snimci"));
        info = Ui.label(this, "", 15, Ui.DIM);
        root.addView(info);

        LinearLayout row = new LinearLayout(this);
        stopAll = Ui.button(this, "⏹ Zaustavi sva snimanja");
        stopAll.setBackground(Ui.selector(this, 0xFFB71C1C));
        stopAll.setOnClickListener(v -> {
            Intent i = new Intent(this, RecordService.class).setAction("stopAll");
            RecordService.launch(this, i);
            toast("Snimanja se zaustavljaju…");
        });
        row.addView(stopAll);
        TextView sch = Ui.button(this, "⏲ Zakazana snimanja");
        sch.setOnClickListener(v -> startActivity(new Intent(this, ScheduleActivity.class)));
        row.addView(sch);
        root.addView(row);

        list = new ListView(this);
        list.setSelector(Ui.round(Ui.ACCENT, Ui.dp(this, 8)));
        list.setDrawSelectorOnTop(false);
        list.setDivider(null);
        adapter = new TextAdapter(this, 18);
        list.setAdapter(adapter);
        list.setOnItemClickListener((pa, v, pos, id) -> play(files.get(pos)));
        list.setOnItemLongClickListener((pa, v, pos, id) -> { options(files.get(pos)); return true; });
        root.addView(list, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(Ui.label(this, "Dodir = pusti · drži prst = obriši ili kopiraj", 13, Ui.DIM));
        root.addView(Ui.footer(this));
        setContentView(root);
        list.requestFocus();
    }

    @Override protected void onResume() { super.onResume(); h.post(tick); }
    @Override protected void onPause() { super.onPause(); h.removeCallbacks(tick); }

    private void refresh() {
        File dir = RecordService.folder(this);
        File[] arr = dir.listFiles();
        files.clear();
        if (arr != null) {
            Arrays.sort(arr, (a, c) -> Long.compare(c.lastModified(), a.lastModified()));
            files.addAll(Arrays.asList(arr));
        }
        List<String> labels = new ArrayList<>();
        SimpleDateFormat f = new SimpleDateFormat("dd.MM.yyyy HH:mm", Locale.ROOT);
        for (File x : files) {
            String live = "";
            for (String u : activeNames()) if (x.getName().startsWith(u)) live = "  ● SNIMA SE";
            labels.add("🎬 " + x.getName().replace(".ts", "").replace('_', ' ')
                    + "   ·   " + mb(x.length()) + "   ·   " + f.format(new Date(x.lastModified())) + live);
        }
        int sel = list.getSelectedItemPosition();
        adapter.set(labels);
        if (sel >= 0 && sel < labels.size()) list.setSelection(sel);
        long free = 0;
        try { free = new StatFs(dir.getAbsolutePath()).getAvailableBytes(); } catch (Exception ignored) { }
        int n = RecordService.activeCount();
        info.setText((files.isEmpty() ? "Još nema snimaka. Dok gledate kanal, otvorite meni i izaberite „Snimaj kanal”." : "Snimaka: " + files.size())
                + "   ·   Slobodno mjesta: " + mb(free) + (n > 0 ? "   ·   Trenutno se snima: " + n : ""));
        stopAll.setVisibility(n > 0 ? android.view.View.VISIBLE : android.view.View.GONE);
    }

    private List<String> activeNames() {
        // imena fajlova počinju imenom kanala; dovoljno za oznaku
        List<String> l = new ArrayList<>();
        if (RecordService.activeCount() == 0) return l;
        long now = System.currentTimeMillis();
        for (File x : files) if (now - x.lastModified() < 15000) l.add(x.getName());
        return l;
    }

    private static String mb(long b) {
        if (b > 1024L * 1024 * 1024) return String.format(Locale.ROOT, "%.1f GB", b / 1024f / 1024f / 1024f);
        return String.format(Locale.ROOT, "%.0f MB", b / 1024f / 1024f);
    }

    private void play(File f) {
        Intent i = new Intent(this, PlayerActivity.class);
        i.putExtra("file", f.getAbsolutePath());
        startActivity(i);
    }

    private void options(File f) {
        String[] o = {"▶ Pusti", "📁 Kopiraj na USB / u folder", "🗑 Obriši"};
        new AlertDialog.Builder(this)
                .setTitle(f.getName())
                .setItems(o, (d, w) -> {
                    if (w == 0) play(f);
                    else if (w == 1) copy(f);
                    else confirmDelete(f);
                })
                .show();
    }

    private void confirmDelete(File f) {
        new AlertDialog.Builder(this)
                .setTitle("Obrisati snimak?")
                .setMessage(f.getName() + "\n\nOvo se ne može vratiti.")
                .setPositiveButton("Obriši", (d, w) -> { f.delete(); refresh(); toast("Obrisano"); })
                .setNegativeButton("Odustani", null)
                .show();
    }

    private void copy(File f) {
        pendingCopy = f;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        try { startActivityForResult(i, 9); } catch (Exception e) { toast("Ovaj uređaj ne podržava izbor foldera."); }
    }

    @Override
    protected void onActivityResult(int req, int res, android.content.Intent data) {
        super.onActivityResult(req, res, data);
        if (req != 9 || res != RESULT_OK || data == null || pendingCopy == null) return;
        Uri tree = data.getData();
        File src = pendingCopy;
        toast("Kopiram… sačekajte");
        new Thread(() -> {
            String msg;
            try {
                Uri parent = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
                Uri dst = DocumentsContract.createDocument(getContentResolver(), parent, "video/mp2t", src.getName());
                try (InputStream in = new FileInputStream(src); OutputStream out = getContentResolver().openOutputStream(dst)) {
                    byte[] buf = new byte[1 << 16];
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
                msg = "✔ Kopirano: " + src.getName();
            } catch (Exception e) {
                msg = "Kopiranje nije uspjelo: " + e.getMessage();
            }
            final String m = msg;
            h.post(() -> toast(m));
        }).start();
    }

    @Override
    public boolean onKeyDown(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_MENU) {
            int pos = list.getSelectedItemPosition();
            if (pos >= 0 && pos < files.size()) { options(files.get(pos)); return true; }
        }
        return super.onKeyDown(code, e);
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
}
