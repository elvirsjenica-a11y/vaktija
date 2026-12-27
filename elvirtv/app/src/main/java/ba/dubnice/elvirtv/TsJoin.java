package ba.dubnice.elvirtv;

import java.io.IOException;
import java.io.OutputStream;

/**
 * Upisuje MPEG-TS i poslije svakog prekida (pauza, novo spajanje) pomjera vremenske oznake
 * tako da se novi dio nastavlja odmah na prethodni. Ono što nije TS upisuje se bez izmjena.
 */
class TsJoin extends OutputStream {
    private static final int P = 188;
    private static final long MOD = 1L << 33, STEP = 9000; // desetinka sekunde

    private final OutputStream out;
    private byte[] buf = new byte[P * 1024];
    private int len = 0;
    private boolean raw = false, synced = false, waiting = false, any = false;
    private long offset = 0, last = -1;

    TsJoin(OutputStream out) { this.out = out; }

    /** Počinje novi dio snimka. */
    void cut() throws IOException {
        if (raw) return;
        len = 0;
        synced = false;
        if (any) waiting = true;
    }

    @Override public void write(int b) throws IOException { write(new byte[]{(byte) b}, 0, 1); }

    @Override public void write(byte[] b, int off, int n) throws IOException {
        if (raw) { out.write(b, off, n); return; }
        if (len + n > buf.length) buf = java.util.Arrays.copyOf(buf, Math.max(buf.length * 2, len + n));
        System.arraycopy(b, off, buf, len, n);
        len += n;
        int i = 0;
        while (true) {
            if (!synced) {
                while (i + 2 * P < len && !(buf[i] == 0x47 && buf[i + P] == 0x47 && buf[i + 2 * P] == 0x47)) i++;
                if (i + 2 * P >= len) {
                    if (!any && i > 4 * P) { raw = true; out.write(buf, 0, len); len = 0; return; }
                    break;
                }
                // prije prvog paketa se ništa ne odbacuje dok se ne zna da je ovo zaista TS
                synced = true;
            }
            if (i + P > len) break;
            if (buf[i] != 0x47) { synced = false; continue; }
            if (packet(i)) { out.write(buf, i, P); any = true; }
            i += P;
        }
        if (raw) return;
        if (i > 0 && (synced || any)) { System.arraycopy(buf, i, buf, 0, len - i); len -= i; }
    }

    /** Vraća false dok poslije prekida još nema prve vremenske oznake. */
    private boolean packet(int a) {
        int afc = (buf[a + 3] >> 4) & 3, p = a + 4, end = a + P, pcr = -1;
        if ((buf[a + 3] & 0xC0) != 0) return !waiting;
        if ((afc & 2) != 0) {
            int l = buf[a + 4] & 0xFF;
            if (l >= 7 && (buf[a + 5] & 0x10) != 0) pcr = a + 6;
            p += 1 + l;
        }
        if ((afc & 1) != 0 && (buf[a + 1] & 0x40) != 0 && p + 14 <= end && buf[p] == 0 && buf[p + 1] == 0 && buf[p + 2] == 1) {
            int id = buf[p + 3] & 0xFF, f = buf[p + 7] & 0xC0;
            if (((id >= 0xC0 && id <= 0xEF) || id == 0xBD || id == 0xFD) && f != 0) {
                boolean two = f == 0xC0 && p + 19 <= end;
                long t = ts(two ? p + 14 : p + 9);
                if (waiting) {
                    offset = last < 0 ? 0 : Math.floorMod(last + STEP - t, MOD);
                    waiting = false;
                }
                long o = (t + offset) % MOD;
                // najveća dosadašnja oznaka (uz prelaz brojača preko 2^33)
                if (last < 0 || Math.floorMod(o - last, MOD) < MOD / 2) last = o;
                if (offset != 0) {
                    put(p + 9, (ts(p + 9) + offset) % MOD);
                    if (two) put(p + 14, o);
                }
            }
        }
        if (waiting) return false;
        if (pcr > 0 && offset != 0) {
            long b = ((buf[pcr] & 0xFFL) << 25) | ((buf[pcr + 1] & 0xFFL) << 17) | ((buf[pcr + 2] & 0xFFL) << 9) | ((buf[pcr + 3] & 0xFFL) << 1) | ((buf[pcr + 4] & 0x80) >> 7);
            b = (b + offset) % MOD;
            buf[pcr] = (byte) (b >> 25); buf[pcr + 1] = (byte) (b >> 17); buf[pcr + 2] = (byte) (b >> 9); buf[pcr + 3] = (byte) (b >> 1);
            buf[pcr + 4] = (byte) ((buf[pcr + 4] & 0x7F) | ((b & 1) << 7));
        }
        return true;
    }

    private long ts(int i) {
        return ((buf[i] & 0x0EL) << 29) | ((buf[i + 1] & 0xFFL) << 22) | ((buf[i + 2] & 0xFEL) << 14) | ((buf[i + 3] & 0xFFL) << 7) | ((buf[i + 4] & 0xFEL) >> 1);
    }

    private void put(int i, long t) {
        buf[i] = (byte) ((buf[i] & 0xF1) | ((t >> 29) & 0x0E));
        buf[i + 1] = (byte) (t >> 22);
        buf[i + 2] = (byte) (((t >> 14) & 0xFE) | 1);
        buf[i + 3] = (byte) (t >> 7);
        buf[i + 4] = (byte) (((t << 1) & 0xFE) | 1);
    }

    @Override public void flush() throws IOException { out.flush(); }

    @Override public void close() throws IOException {
        // vrlo kratak ili nepoznat sadržaj koji nikad nije prepoznat kao TS
        if (!raw && !any && len > 0) out.write(buf, 0, len);
        out.close();
    }
}
