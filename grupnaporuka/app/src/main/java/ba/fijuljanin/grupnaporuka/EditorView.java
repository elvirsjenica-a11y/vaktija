package ba.fijuljanin.grupnaporuka;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;
import android.view.MotionEvent;
import android.view.View;

import java.util.ArrayList;

/** Jednostavan editor: pozadina/slika + crtež + tekst + smajli (nalijepljene slike). */
class EditorView extends View {

    static final int DRAW = 0, TEXT = 1, STICKER = 2, MOVE = 3;

    interface Host {
        void askText(float x, float y);

        void selected(int sv);
    }

    Host host;
    int mode = DRAW;
    int color = Color.BLACK;
    int sv = 20;
    int bgColor = Color.WHITE;
    Bitmap base;
    int bw = 1024, bh = 1024;
    float f = 1f;
    Bitmap curSticker;
    final ArrayList<Op> ops = new ArrayList<>();
    Op sel;

    float scale = 1f, ox = 0f, oy = 0f;
    float downX, downY, lastX, lastY;
    boolean moved;
    StrokeOp cur;
    final Paint bmpPaint = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG);
    final Paint selPaint = new Paint(Paint.ANTI_ALIAS_FLAG);

    EditorView(Context c) {
        super(c);
        setBackgroundColor(0xFFCCCCCC);
        selPaint.setStyle(Paint.Style.STROKE);
        selPaint.setColor(0xFF1E6FE0);
    }

    // ---------- dokument ----------
    void setDoc(Bitmap b, int w, int h) {
        base = b;
        bw = w;
        bh = h;
        f = Math.max(bw, bh) / 1024f;
        ops.clear();
        sel = null;
        cur = null;
        recalc();
        invalidate();
    }

    void blank(int w, int h, int bg) {
        bgColor = bg;
        setDoc(null, w, h);
    }

    void loadBitmap(Bitmap b) {
        setDoc(b, b.getWidth(), b.getHeight());
    }

    void setBg(int c) {
        if (base == null) {
            bgColor = c;
            invalidate();
        }
    }

    void setColorValue(int c) {
        color = c;
        if (mode == MOVE && sel != null) {
            sel.setColor(c);
            invalidate();
        }
    }

    void setSv(int v) {
        sv = Math.max(1, v);
        if (mode == MOVE && sel != null) {
            sel.sv = sv;
            invalidate();
        }
    }

    void setMode(int m) {
        mode = m;
        sel = null;
        invalidate();
    }

    void undo() {
        if (!ops.isEmpty()) {
            Op o = ops.remove(ops.size() - 1);
            if (o == sel) sel = null;
            invalidate();
        }
    }

    void clearAll() {
        ops.clear();
        sel = null;
        invalidate();
    }

    void addText(float x, float y, String text, boolean bold) {
        TextOp t = new TextOp();
        t.text = text;
        t.x = x;
        t.y = y;
        t.color = color;
        t.bold = bold;
        t.sv = sv;
        ops.add(t);
        invalidate();
    }

    Bitmap render() {
        Bitmap out = Bitmap.createBitmap(bw, bh, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(out);
        drawDoc(c);
        return out;
    }

    void drawDoc(Canvas c) {
        if (base != null) c.drawBitmap(base, 0, 0, bmpPaint);
        else c.drawColor(bgColor);
        for (Op o : ops) o.draw(c);
    }

    // ---------- crtanje ----------
    void recalc() {
        if (getWidth() <= 0 || getHeight() <= 0) return;
        scale = Math.min(getWidth() / (float) bw, getHeight() / (float) bh);
        ox = (getWidth() - bw * scale) / 2f;
        oy = (getHeight() - bh * scale) / 2f;
    }

    @Override
    protected void onSizeChanged(int w, int h, int ow, int oh) {
        super.onSizeChanged(w, h, ow, oh);
        recalc();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        canvas.save();
        canvas.translate(ox, oy);
        canvas.scale(scale, scale);
        canvas.clipRect(0, 0, bw, bh);
        drawDoc(canvas);
        if (mode == MOVE && sel != null) {
            RectF b = sel.bounds();
            if (b != null) {
                selPaint.setStrokeWidth(3f / scale);
                selPaint.setPathEffect(new DashPathEffect(new float[]{10f / scale, 8f / scale}, 0));
                canvas.drawRect(b, selPaint);
            }
        }
        canvas.restore();
    }

    @Override
    public boolean onTouchEvent(MotionEvent e) {
        float x = (e.getX() - ox) / scale;
        float y = (e.getY() - oy) / scale;
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                downX = x;
                downY = y;
                lastX = x;
                lastY = y;
                moved = false;
                if (mode == DRAW) {
                    cur = new StrokeOp();
                    cur.sv = sv;
                    cur.pt.setColor(color);
                    cur.pt.setStrokeWidth(sv * f);
                    cur.path.moveTo(x, y);
                    cur.path.lineTo(x + 0.01f, y + 0.01f);
                    ops.add(cur);
                } else if (mode == MOVE) {
                    sel = null;
                    for (int i = ops.size() - 1; i >= 0; i--) {
                        RectF b = ops.get(i).bounds();
                        if (b != null && b.contains(x, y)) {
                            sel = ops.get(i);
                            break;
                        }
                    }
                    if (sel != null && host != null) host.selected(sel.sv);
                }
                invalidate();
                return true;
            case MotionEvent.ACTION_MOVE:
                if (Math.hypot(x - downX, y - downY) * scale > 12) moved = true;
                if (mode == DRAW && cur != null) {
                    cur.path.lineTo(x, y);
                } else if (mode == MOVE && sel != null) {
                    sel.shift(x - lastX, y - lastY);
                }
                lastX = x;
                lastY = y;
                invalidate();
                return true;
            case MotionEvent.ACTION_UP:
            case MotionEvent.ACTION_CANCEL:
                if (!moved && e.getActionMasked() == MotionEvent.ACTION_UP) {
                    if (mode == TEXT && host != null) {
                        host.askText(x, y);
                    } else if (mode == STICKER && curSticker != null) {
                        StickerOp s = new StickerOp();
                        s.bmp = curSticker;
                        s.cx = x;
                        s.cy = y;
                        s.sv = sv;
                        ops.add(s);
                    }
                }
                cur = null;
                invalidate();
                return true;
            default:
                return true;
        }
    }

    // ---------- elementi ----------
    abstract class Op {
        int sv;

        abstract void draw(Canvas c);

        RectF bounds() {
            return null;
        }

        void shift(float dx, float dy) {
        }

        void setColor(int c) {
        }
    }

    class StrokeOp extends Op {
        final Path path = new Path();
        final Paint pt = new Paint(Paint.ANTI_ALIAS_FLAG);

        StrokeOp() {
            pt.setStyle(Paint.Style.STROKE);
            pt.setStrokeCap(Paint.Cap.ROUND);
            pt.setStrokeJoin(Paint.Join.ROUND);
        }

        @Override
        void draw(Canvas c) {
            c.drawPath(path, pt);
        }
    }

    class TextOp extends Op {
        String text = "";
        float x, y;
        int color;
        boolean bold;
        final TextPaint tp = new TextPaint(Paint.ANTI_ALIAS_FLAG);

        StaticLayout layout() {
            tp.setTextSize(sv * 3f * f);
            tp.setColor(color);
            tp.setTypeface(bold ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
            tp.setShadowLayer(sv * 0.12f * f, 1f, 1f, 0x55000000);
            int w = (int) Math.min(bw * 0.94f, Layout.getDesiredWidth(text, tp) + 2);
            if (w < 1) w = 1;
            return new StaticLayout(text, tp, w, Layout.Alignment.ALIGN_CENTER, 1f, 0f, false);
        }

        @Override
        void draw(Canvas c) {
            StaticLayout l = layout();
            c.save();
            c.translate(x - l.getWidth() / 2f, y - l.getHeight() / 2f);
            l.draw(c);
            c.restore();
        }

        @Override
        RectF bounds() {
            StaticLayout l = layout();
            return new RectF(x - l.getWidth() / 2f, y - l.getHeight() / 2f,
                    x + l.getWidth() / 2f, y + l.getHeight() / 2f);
        }

        @Override
        void shift(float dx, float dy) {
            x += dx;
            y += dy;
        }

        @Override
        void setColor(int c) {
            color = c;
        }
    }

    class StickerOp extends Op {
        Bitmap bmp;
        float cx, cy;

        RectF rect() {
            float w = sv * 6f * f;
            float h = w * bmp.getHeight() / (float) bmp.getWidth();
            return new RectF(cx - w / 2f, cy - h / 2f, cx + w / 2f, cy + h / 2f);
        }

        @Override
        void draw(Canvas c) {
            c.drawBitmap(bmp, null, rect(), bmpPaint);
        }

        @Override
        RectF bounds() {
            return rect();
        }

        @Override
        void shift(float dx, float dy) {
            cx += dx;
            cy += dy;
        }
    }
}
