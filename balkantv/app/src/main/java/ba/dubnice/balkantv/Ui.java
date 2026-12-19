package ba.dubnice.balkantv;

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
    public static final int BG1 = 0xFF0B1430;
    public static final int BG2 = 0xFF17295C;
    public static final int CARD = 0xFF1E2C55;
    public static final int ACCENT = 0xFFFFB72B;
    public static final int RED = 0xFFE53935;
    public static final int TEXT = 0xFFFFFFFF;
    public static final int DIM = 0xFFB8C3E0;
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
        s.addState(new int[]{android.R.attr.state_selected}, round(0xFF3A5BB5, dp(c, 10)));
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
        t.setTextSize(17);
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

    public static TextView label(Context c, String text, float size, int color) {
        TextView t = new TextView(c);
        t.setText(text);
        t.setTextColor(color);
        t.setTextSize(size);
        return t;
    }

    public static TextView title(Context c, String text) {
        TextView t = label(c, text, 28, TEXT);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    public static TextView footer(Context c) {
        TextView t = label(c, "Elvir Fijuljanin · " + EMAIL, 13, DIM);
        t.setGravity(Gravity.END);
        return t;
    }
}
