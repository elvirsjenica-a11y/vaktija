package ba.dubnice.elvirtv;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Zajednički izgled: tamna pozadina, dugmad koja zasvijetle kad su izabrana daljinskim. */
public class Ui {
    public static final int BG1 = 0xFF081119;
    public static final int BG2 = 0xFF0D1B27;
    public static final int CARD = 0xFF22333F;
    public static final int ACCENT = 0xFF2AA7E8;
    public static final int BAR = 0xFF15232E;
    public static final int RED = 0xFFE53935;
    public static final int TEXT = 0xFFFFFFFF;
    public static final int DIM = 0xFF9DB0BD;
    public static final String EMAIL = "elvirfijuljanin@hotmail.com";

    public static int dp(Context c, float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.getResources().getDisplayMetrics());
    }

    public static GradientDrawable bg() {
        return new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{BG1, BG2});
    }

    public static GradientDrawable round(int color, float r) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(r);
        return d;
    }

    public static StateListDrawable selector(Context c, int normal) {
        StateListDrawable s = new StateListDrawable();
        GradientDrawable f = round(ACCENT, dp(c, 10));
        s.addState(new int[]{android.R.attr.state_focused}, f);
        s.addState(new int[]{android.R.attr.state_pressed}, round(ACCENT, dp(c, 10)));
        s.addState(new int[]{android.R.attr.state_selected}, round(0xFF1C6E9C, dp(c, 10)));
        s.addState(new int[]{}, round(normal, dp(c, 10)));
        return s;
    }

    /** Fokus: povećaj malo i promijeni boju teksta. */
    public static void focusable(View v) {
        v.setFocusable(true);
        v.setFocusableInTouchMode(false);
        v.setClickable(true);
        View.OnFocusChangeListener old = v.getOnFocusChangeListener();
        v.setOnFocusChangeListener((view, has) -> {
            view.animate().scaleX(has ? 1.07f : 1f).scaleY(has ? 1.07f : 1f).setDuration(120).start();
            if (view instanceof TextView) ((TextView) view).setTextColor(has ? Color.BLACK : TEXT);
            if (old != null) old.onFocusChange(view, has);
        });
    }

    public static TextView button(Context c, String text) {
        TextView t = new TextView(c);
        t.setText(text);
        t.setTextColor(TEXT);
        t.setTextSize(15);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setGravity(Gravity.CENTER);
        t.setPadding(dp(c, 18), dp(c, 12), dp(c, 18), dp(c, 12));
        t.setBackground(selector(c, CARD));
        focusable(t);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.setMargins(dp(c, 6), dp(c, 6), dp(c, 6), dp(c, 6));
        t.setLayoutParams(lp);
        return t;
    }

    /** Veliki prozor na početnom ekranu. */
    public static LinearLayout bigTile(Context c, String icon, String title, int c1, int c2) {
        LinearLayout t = new LinearLayout(c);
        t.setOrientation(LinearLayout.VERTICAL);
        t.setGravity(Gravity.CENTER);
        StateListDrawable s = new StateListDrawable();
        GradientDrawable on = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{c1, c2});
        on.setCornerRadius(dp(c, 26));
        on.setStroke(dp(c, 5), 0xFFFFFFFF);
        GradientDrawable off = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{c1, c2});
        off.setCornerRadius(dp(c, 26));
        off.setAlpha(225);
        s.addState(new int[]{android.R.attr.state_focused}, on);
        s.addState(new int[]{android.R.attr.state_pressed}, on);
        s.addState(new int[]{}, off);
        t.setBackground(s);
        t.setFocusable(true);
        t.setClickable(true);
        t.setElevation(dp(c, 6));
        t.setOnFocusChangeListener((v, has) -> {
            v.animate().scaleX(has ? 1.07f : 1f).scaleY(has ? 1.07f : 1f).setDuration(150).start();
            v.setElevation(dp(c, has ? 18 : 6));
        });
        TextView i = label(c, icon, 64, TEXT);
        i.setGravity(Gravity.CENTER);
        t.addView(i);
        TextView n = label(c, title, 34, TEXT);
        n.setTypeface(Typeface.DEFAULT_BOLD);
        n.setGravity(Gravity.CENTER);
        n.setShadowLayer(6, 0, 2, 0x88000000);
        t.addView(n);
        TextView sub = label(c, "", 16, 0xFFEFF3FF);
        sub.setGravity(Gravity.CENTER);
        sub.setTag("sub");
        t.addView(sub);
        return t;
    }

    public static void setSub(LinearLayout tile, String text) {
        TextView t = tile.findViewWithTag("sub");
        if (t != null) t.setText(text);
    }

    public static TextView label(Context c, String text, float size, int color) {
        TextView t = new TextView(c);
        t.setText(text);
        t.setTextColor(color);
        t.setTextSize(size);
        return t;
    }

    public static TextView title(Context c, String text) {
        TextView t = label(c, text, 22, TEXT);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    public static TextView footer(Context c) {
        TextView t = label(c, "Elvir Fijuljanin · " + EMAIL, 13, DIM);
        t.setGravity(Gravity.END);
        return t;
    }
}
