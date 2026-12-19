package ba.dubnice.balkantv;

import android.content.Context;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;

/** Jednostavna lista teksta za ListView/GridView. */
public class TextAdapter extends BaseAdapter {
    private final Context c;
    public List<String> items = new ArrayList<>();
    public List<Boolean> enabled = null;
    private final float size;

    public TextAdapter(Context c, float size) { this.c = c; this.size = size; }

    public void set(List<String> l) { items = l; enabled = null; notifyDataSetChanged(); }

    @Override public int getCount() { return items.size(); }
    @Override public Object getItem(int i) { return items.get(i); }
    @Override public long getItemId(int i) { return i; }
    @Override public boolean isEnabled(int i) { return enabled == null || enabled.get(i); }
    @Override public boolean areAllItemsEnabled() { return enabled == null; }

    @Override
    public View getView(int pos, View cv, ViewGroup parent) {
        TextView t = cv instanceof TextView ? (TextView) cv : Ui.label(c, "", size, Ui.TEXT);
        t.setPadding(Ui.dp(c, 14), Ui.dp(c, 10), Ui.dp(c, 14), Ui.dp(c, 10));
        t.setText(items.get(pos));
        t.setTextColor(isEnabled(pos) ? Ui.TEXT : 0xFF5A6890);
        return t;
    }
}
