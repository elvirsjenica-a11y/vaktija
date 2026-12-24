package ba.dubnice.elvirtv;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

/** Dijelovi izgleda: svijetle kartice na tamnoj podlozi, plavi okvir za izabrano. */
public class W {
    static final int INK = 0xFF15232E, GREY = 0xFF7C8A94, PAPER = 0xFFFFFFFF;

    static int dp(Context c, float v) { return Ui.dp(c, v); }

    static LinearLayout col(Context c) { LinearLayout l = new LinearLayout(c); l.setOrientation(LinearLayout.VERTICAL); return l; }

    static LinearLayout row(Context c) { LinearLayout l = new LinearLayout(c); l.setGravity(Gravity.CENTER_VERTICAL); return l; }

    static StateListDrawable card(Context c, int color, float r) {
        StateListDrawable s = new StateListDrawable();
        GradientDrawable f = Ui.round(color, dp(c, r));
        f.setStroke(dp(c, 3), Ui.ACCENT);
        s.addState(new int[]{android.R.attr.state_focused}, f);
        GradientDrawable a = Ui.round(color == PAPER ? 0xFFE3EEF5 : 0xFF2B4252, dp(c, r));
        a.setStroke(dp(c, 3), Ui.ACCENT);
        s.addState(new int[]{android.R.attr.state_pressed}, a);
        s.addState(new int[]{android.R.attr.state_activated}, a);
        s.addState(new int[]{}, Ui.round(color, dp(c, r)));
        return s;
    }

    static StateListDrawable pill(Context c, int fill) {
        StateListDrawable s = new StateListDrawable();
        s.addState(new int[]{android.R.attr.state_pressed}, Ui.round(Ui.ACCENT, dp(c, 30)));
        GradientDrawable f = Ui.round(0xFF1C6E9C, dp(c, 30));
        f.setStroke(dp(c, 2), 0xFFFFFFFF);
        s.addState(new int[]{android.R.attr.state_focused}, f);
        s.addState(new int[]{android.R.attr.state_activated}, Ui.round(Ui.ACCENT, dp(c, 30)));
        GradientDrawable n = Ui.round(fill, dp(c, 30));
        n.setStroke(dp(c, 1.5f), Ui.ACCENT);
        s.addState(new int[]{}, n);
        return s;
    }

    static ImageView icon(Context c, int res, int color, float size) {
        ImageView i = new ImageView(c);
        i.setImageResource(res);
        i.setImageTintList(ColorStateList.valueOf(color));
        i.setLayoutParams(new LinearLayout.LayoutParams(dp(c, size), dp(c, size)));
        return i;
    }

    /** Dugme samo sa ikonom, dovoljno veliko za prst. */
    static ImageView iconButton(Context c, int res, String what, int color, View.OnClickListener l) {
        ImageView i = icon(c, res, color, 48);
        int p = dp(c, 12);
        i.setPadding(p, p, p, p);
        i.setContentDescription(what);
        StateListDrawable s = new StateListDrawable();
        s.addState(new int[]{android.R.attr.state_focused}, Ui.round(0x662AA7E8, dp(c, 24)));
        s.addState(new int[]{android.R.attr.state_pressed}, Ui.round(0x662AA7E8, dp(c, 24)));
        s.addState(new int[]{}, Ui.round(0, dp(c, 24)));
        i.setBackground(s);
        i.setFocusable(true);
        i.setOnClickListener(l);
        return i;
    }

    static TextView pillText(Context c, String t) {
        TextView v = text(c, t, 14, 0xFFFFFFFF, true);
        v.setGravity(Gravity.CENTER);
        v.setMinHeight(dp(c, 40));
        v.setPadding(dp(c, 16), dp(c, 8), dp(c, 16), dp(c, 8));
        v.setBackground(pill(c, 0));
        v.setFocusable(true);
        v.setClickable(true);
        return v;
    }

    static TextView text(Context c, String t, float size, int color, boolean bold) {
        TextView v = Ui.label(c, t, size, color);
        if (bold) v.setTypeface(Typeface.DEFAULT_BOLD);
        return v;
    }

    static TextView line(Context c, float size, int color, boolean bold) {
        TextView v = text(c, "", size, color, bold);
        v.setSingleLine(true);
        v.setEllipsize(TextUtils.TruncateAt.END);
        return v;
    }

    static ProgressBar bar(Context c) {
        ProgressBar b = new ProgressBar(c, null, android.R.attr.progressBarStyleHorizontal);
        b.setMax(100);
        b.setProgressTintList(ColorStateList.valueOf(Ui.ACCENT));
        b.setProgressBackgroundTintList(ColorStateList.valueOf(0xFF8496A2));
        return b;
    }

    /** Okrugli znak za puštanje. */
    static ImageView playDot(Context c, float size) {
        ImageView i = icon(c, R.drawable.ic_play, 0xFFFFFFFF, size);
        int p = dp(c, size * 0.2f);
        i.setPadding(p, p, p, p);
        i.setBackground(Ui.round(0xE615232E, dp(c, size)));
        return i;
    }

    /** Slika kanala: logo na tamnoj podlozi, a ako ga nema početno slovo. */
    static FrameLayout logo(Context c, float r) {
        FrameLayout f = new FrameLayout(c);
        f.setBackground(Ui.round(0xFF22333F, dp(c, r)));
        TextView t = text(c, "", 20, 0xFFCFE0EA, true);
        t.setGravity(Gravity.CENTER);
        f.addView(t, new FrameLayout.LayoutParams(-1, -1));
        ImageView i = new ImageView(c);
        i.setScaleType(ImageView.ScaleType.FIT_CENTER);
        int p = dp(c, 5);
        i.setPadding(p, p, p, p);
        f.addView(i, new FrameLayout.LayoutParams(-1, -1));
        return f;
    }

    static void setLogo(FrameLayout f, String name, String url) {
        TextView t = (TextView) f.getChildAt(0);
        String n = name == null ? "" : name.trim();
        t.setText(n.length() > 4 ? n.substring(0, n.indexOf(' ') > 0 && n.indexOf(' ') <= 5 ? n.indexOf(' ') : 3).toUpperCase() : n);
        ImageLoader.load((ImageView) f.getChildAt(1), url, t);
    }

    static LinearLayout header(android.app.Activity a, String title) {
        LinearLayout h = row(a);
        h.setBackgroundColor(Ui.BAR);
        h.setPadding(dp(a, 4), dp(a, 4), dp(a, 8), dp(a, 4));
        h.addView(iconButton(a, R.drawable.ic_back, "Nazad", 0xFFFFFFFF, v -> a.finish()));
        TextView t = line(a, 18, 0xFFFFFFFF, true);
        t.setText(title);
        h.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
        return h;
    }
}
