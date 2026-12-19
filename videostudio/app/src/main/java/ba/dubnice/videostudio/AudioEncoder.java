package ba.dubnice.videostudio;

import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.os.Build;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.ByteBuffer;

/**
 * Pretvara PCM (16-bit) u AAC / Opus / AMR-WB pomoću ugrađenih enkodera telefona.
 * m4a, 3gp, ogg, webm idu kroz MediaMuxer; aac (ADTS) i amr se pišu direktno.
 */
public class AudioEncoder {
    private final String fmt;
    private final int sampleRate, channels;
    private final File out;
    private MediaCodec codec;
    private MediaMuxer muxer;
    private FileOutputStream raw;
    private int track = -1;
    private boolean muxStarted = false;
    private long samplesIn = 0;
    private final MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
    private final int frameBytes;
    private byte[] carry = new byte[0];

    static String mimeFor(String fmt) {
        switch (fmt) {
            case "m4a":
            case "aac": return MediaFormat.MIMETYPE_AUDIO_AAC;
            case "ogg":
            case "webm": return MediaFormat.MIMETYPE_AUDIO_OPUS;
            case "3gp":
            case "amr": return MediaFormat.MIMETYPE_AUDIO_AMR_WB;
        }
        return null;
    }

    static boolean supported(String fmt) {
        String mime = mimeFor(fmt);
        if (mime == null) return false;
        if (fmt.equals("ogg") && Build.VERSION.SDK_INT < 29) return false;
        try {
            MediaCodecList l = new MediaCodecList(MediaCodecList.REGULAR_CODECS);
            for (MediaCodecInfo ci : l.getCodecInfos()) {
                if (!ci.isEncoder()) continue;
                for (String t : ci.getSupportedTypes()) if (t.equalsIgnoreCase(mime)) return true;
            }
        } catch (Exception ignored) {}
        return false;
    }

    public AudioEncoder(String fmt, int sampleRate, int channels, int bitrate, File out) throws Exception {
        this.fmt = fmt;
        this.sampleRate = sampleRate;
        this.channels = channels;
        this.out = out;
        this.frameBytes = 2 * channels;
        String mime = mimeFor(fmt);
        if (mime == null) throw new Exception("Nepoznat format " + fmt);
        if (!supported(fmt)) throw new Exception("Telefon nema enkoder za " + fmt.toUpperCase());

        MediaFormat f = MediaFormat.createAudioFormat(mime, sampleRate, channels);
        f.setInteger(MediaFormat.KEY_BIT_RATE, bitrate);
        f.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 65536);
        if (mime.equals(MediaFormat.MIMETYPE_AUDIO_AAC))
            f.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
        codec = MediaCodec.createEncoderByType(mime);
        codec.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
        codec.start();

        String p = out.getAbsolutePath();
        switch (fmt) {
            case "m4a": muxer = new MediaMuxer(p, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4); break;
            case "3gp": muxer = new MediaMuxer(p, MediaMuxer.OutputFormat.MUXER_OUTPUT_3GPP); break;
            case "webm": muxer = new MediaMuxer(p, MediaMuxer.OutputFormat.MUXER_OUTPUT_WEBM); break;
            case "ogg": muxer = new MediaMuxer(p, MediaMuxer.OutputFormat.MUXER_OUTPUT_OGG); break;
            case "amr":
                raw = new FileOutputStream(out);
                raw.write("#!AMR-WB\n".getBytes("US-ASCII"));
                break;
            default:
                raw = new FileOutputStream(out);
        }
    }

    public void feed(byte[] pcm) throws Exception {
        byte[] data = pcm;
        if (carry.length > 0) {
            data = new byte[carry.length + pcm.length];
            System.arraycopy(carry, 0, data, 0, carry.length);
            System.arraycopy(pcm, 0, data, carry.length, pcm.length);
        }
        int usable = data.length - (data.length % frameBytes);
        int off = 0;
        int guard = 0;
        while (off < usable) {
            int idx = codec.dequeueInputBuffer(10000);
            if (idx >= 0) {
                ByteBuffer b = codec.getInputBuffer(idx);
                b.clear();
                int n = Math.min(b.remaining(), usable - off);
                n -= n % frameBytes;
                b.put(data, off, n);
                long pts = samplesIn * 1000000L / sampleRate;
                codec.queueInputBuffer(idx, 0, n, pts, 0);
                samplesIn += n / frameBytes;
                off += n;
                guard = 0;
            } else if (++guard > 500) {
                throw new Exception("Enkoder ne prima podatke");
            }
            drain(false);
        }
        int rest = data.length - usable;
        carry = new byte[rest];
        if (rest > 0) System.arraycopy(data, usable, carry, 0, rest);
    }

    private void drain(boolean eos) throws Exception {
        int tries = 0;
        while (true) {
            int o = codec.dequeueOutputBuffer(info, eos ? 10000 : 0);
            if (o == MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!eos || ++tries > 300) return;
            } else if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                if (muxer != null && !muxStarted) {
                    track = muxer.addTrack(codec.getOutputFormat());
                    muxer.start();
                    muxStarted = true;
                }
            } else if (o >= 0) {
                ByteBuffer b = codec.getOutputBuffer(o);
                boolean config = (info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0;
                if (!config && info.size > 0 && b != null) {
                    b.position(info.offset);
                    b.limit(info.offset + info.size);
                    if (muxer != null) {
                        if (muxStarted) muxer.writeSampleData(track, b, info);
                    } else {
                        byte[] bytes = new byte[info.size];
                        b.get(bytes);
                        if (fmt.equals("aac")) raw.write(adts(info.size));
                        raw.write(bytes);
                    }
                }
                codec.releaseOutputBuffer(o, false);
                if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) return;
            }
        }
    }

    private byte[] adts(int len) {
        int[] rates = {96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350};
        int fi = 4;
        for (int i = 0; i < rates.length; i++) if (rates[i] == sampleRate) fi = i;
        int full = len + 7;
        int profile = 2; // AAC LC
        byte[] h = new byte[7];
        h[0] = (byte) 0xFF;
        h[1] = (byte) 0xF1;
        h[2] = (byte) (((profile - 1) << 6) + (fi << 2) + (channels >> 2));
        h[3] = (byte) (((channels & 3) << 6) + (full >> 11));
        h[4] = (byte) ((full & 0x7FF) >> 3);
        h[5] = (byte) (((full & 7) << 5) + 0x1F);
        h[6] = (byte) 0xFC;
        return h;
    }

    public File finish() throws Exception {
        int guard = 0;
        while (true) {
            int idx = codec.dequeueInputBuffer(10000);
            if (idx >= 0) {
                long pts = samplesIn * 1000000L / sampleRate;
                codec.queueInputBuffer(idx, 0, 0, pts, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                break;
            }
            drain(false);
            if (++guard > 500) throw new Exception("Enkoder ne završava");
        }
        drain(true);
        codec.stop();
        codec.release();
        codec = null;
        if (muxer != null) {
            if (muxStarted) muxer.stop();
            muxer.release();
            muxer = null;
            if (!muxStarted) throw new Exception("Prazan zapis");
        }
        if (raw != null) {
            raw.close();
            raw = null;
        }
        return out;
    }

    public void abort() {
        try { if (codec != null) { codec.stop(); codec.release(); } } catch (Exception ignored) {}
        try { if (muxer != null) { if (muxStarted) muxer.stop(); muxer.release(); } } catch (Exception ignored) {}
        try { if (raw != null) raw.close(); } catch (Exception ignored) {}
        codec = null;
        muxer = null;
        raw = null;
        out.delete();
    }
}
