/* WAV i FLAC enkoder (bez biblioteka). Ulaz: niz Float32Array kanala (-1..1). */
(function (G) {
  'use strict';

  function toInt(ch, bps) {
    const max = bps === 24 ? 8388607 : 32767;
    const out = new Int32Array(ch.length);
    for (let i = 0; i < ch.length; i++) {
      let v = ch[i];
      v = v > 1 ? 1 : v < -1 ? -1 : v;
      out[i] = Math.round(v * max);
    }
    return out;
  }

  function wav(chans, sr, bps) {
    const n = chans[0].length, c = chans.length;
    const float = bps === 32;
    const bytes = bps / 8;
    const data = n * c * bytes;
    const buf = new ArrayBuffer(44 + data);
    const v = new DataView(buf);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + data, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, float ? 3 : 1, true);
    v.setUint16(22, c, true); v.setUint32(24, sr, true); v.setUint32(28, sr * c * bytes, true);
    v.setUint16(32, c * bytes, true); v.setUint16(34, bps, true);
    str(36, 'data'); v.setUint32(40, data, true);
    let o = 44;
    const ints = float ? null : chans.map(ch => toInt(ch, bps));
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < c; k++) {
        if (float) { let s = chans[k][i]; v.setFloat32(o, s, true); o += 4; }
        else if (bps === 16) { v.setInt16(o, ints[k][i], true); o += 2; }
        else { const s = ints[k][i]; v.setUint8(o, s & 255); v.setUint8(o + 1, (s >> 8) & 255); v.setUint8(o + 2, (s >> 16) & 255); o += 3; }
      }
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  // ---------------- FLAC ----------------
  const CRC8 = new Uint8Array(256), CRC16 = new Uint16Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 0x80 ? ((c << 1) ^ 0x07) & 255 : (c << 1) & 255;
    CRC8[i] = c;
    let d = i << 8;
    for (let j = 0; j < 8; j++) d = d & 0x8000 ? ((d << 1) ^ 0x8005) & 0xffff : (d << 1) & 0xffff;
    CRC16[i] = d;
  }

  class BW {
    constructor(size) { this.b = new Uint8Array(size); this.p = 0; this.acc = 0; this.n = 0; }
    grow() { const nb = new Uint8Array(this.b.length * 2); nb.set(this.b); this.b = nb; }
    byte(x) { if (this.p >= this.b.length) this.grow(); this.b[this.p++] = x; }
    w(val, bits) { // bits <= 32, val unsigned (bits low)
      while (bits > 0) {
        const take = Math.min(bits, 8 - this.n);
        const shift = bits - take;
        const part = Math.floor(val / Math.pow(2, shift)) & ((1 << take) - 1);
        this.acc = (this.acc << take) | part;
        this.n += take;
        bits -= take;
        if (this.n === 8) { this.byte(this.acc); this.acc = 0; this.n = 0; }
      }
    }
    sw(val, bits) { // signed
      if (val < 0) val += Math.pow(2, bits);
      this.w(val, bits);
    }
    zeros(q) {
      while (q > 0) {
        const take = Math.min(q, 8 - this.n);
        this.acc = this.acc << take; this.n += take; q -= take;
        if (this.n === 8) { this.byte(this.acc); this.acc = 0; this.n = 0; }
      }
    }
    align() { if (this.n) this.w(0, 8 - this.n); }
  }

  function residual(x, s, e, order, r) {
    // r: Int32Array, vraća sumu |r|
    let sum = 0, j = 0;
    for (let i = s + order; i < e; i++) {
      let v;
      switch (order) {
        case 0: v = x[i]; break;
        case 1: v = x[i] - x[i - 1]; break;
        case 2: v = x[i] - 2 * x[i - 1] + x[i - 2]; break;
        case 3: v = x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3]; break;
        default: v = x[i] - 4 * x[i - 1] + 6 * x[i - 2] - 4 * x[i - 3] + x[i - 4];
      }
      r[j++] = v;
      sum += v < 0 ? -v : v;
    }
    return sum;
  }

  function riceParam(r, a, b) {
    let sum = 0;
    for (let i = a; i < b; i++) { const v = r[i]; sum += v < 0 ? -2 * v - 1 : 2 * v; }
    const n = b - a;
    if (n === 0) return [0, 0];
    let best = 0, bestCost = Infinity;
    for (let k = 0; k <= 30; k++) {
      const cost = n * (k + 1) + Math.floor(sum / Math.pow(2, k));
      if (cost < bestCost) { bestCost = cost; best = k; }
      if (Math.pow(2, k) > sum) break;
    }
    return [best, bestCost];
  }

  function writeSub(bw, x, s, e, bps, r) {
    const n = e - s;
    let constant = true;
    for (let i = s + 1; i < e; i++) if (x[i] !== x[s]) { constant = false; break; }
    if (constant) { bw.w(0, 1); bw.w(0, 6); bw.w(0, 1); bw.sw(x[s], bps); return; }
    let bestO = 0, bestS = Infinity;
    const maxO = Math.min(4, n - 1);
    for (let o = 0; o <= maxO; o++) {
      const sm = residual(x, s, e, o, r) + o * 4; // grubo
      if (sm < bestS) { bestS = sm; bestO = o; }
    }
    residual(x, s, e, bestO, r);
    const rn = n - bestO;
    // particije
    let bestPO = 0, bestCost = Infinity, bestKs = null;
    for (let po = 0; po <= 8; po++) {
      const parts = 1 << po;
      if (n % parts) break;
      const ps = n / parts;
      if (ps <= bestO) break;
      let cost = 0; const ks = [];
      let idx = 0;
      for (let p = 0; p < parts; p++) {
        const cnt = p === 0 ? ps - bestO : ps;
        const [k, c] = riceParam(r, idx, idx + cnt);
        ks.push(k); cost += c + 5; idx += cnt;
      }
      if (cost < bestCost) { bestCost = cost; bestPO = po; bestKs = ks; }
    }
    // verbatim ako je bolje
    if (bestCost + bestO * bps > n * bps) {
      bw.w(0, 1); bw.w(1, 6); bw.w(0, 1);
      for (let i = s; i < e; i++) bw.sw(x[i], bps);
      return;
    }
    bw.w(0, 1); bw.w(8 | bestO, 6); bw.w(0, 1);
    for (let i = 0; i < bestO; i++) bw.sw(x[s + i], bps);
    bw.w(1, 2); // RICE2, 5-bitni parametar
    bw.w(bestPO, 4);
    const parts = 1 << bestPO, ps = n / parts;
    let idx = 0;
    for (let p = 0; p < parts; p++) {
      const cnt = p === 0 ? ps - bestO : ps;
      const k = bestKs[p];
      bw.w(k, 5);
      const pk = Math.pow(2, k);
      for (let i = idx; i < idx + cnt; i++) {
        const v = r[i];
        const u = v < 0 ? -2 * v - 1 : 2 * v;
        const q = Math.floor(u / pk);
        bw.zeros(q); bw.w(1, 1);
        if (k) bw.w(u - q * pk, k);
      }
      idx += cnt;
    }
    void rn;
  }

  function utf8num(bw, v) {
    if (v < 0x80) { bw.w(v, 8); return; }
    let bytes = v < 0x800 ? 2 : v < 0x10000 ? 3 : v < 0x200000 ? 4 : v < 0x4000000 ? 5 : 6;
    const first = (0xff << (8 - bytes)) & 0xff;
    const bitsFirst = 7 - bytes;
    const total = bitsFirst + 6 * (bytes - 1);
    bw.w(first | Math.floor(v / Math.pow(2, total - bitsFirst)), 8);
    for (let i = bytes - 2; i >= 0; i--) bw.w(0x80 | (Math.floor(v / Math.pow(2, 6 * i)) & 0x3f), 8);
  }

  async function flac(chans, sr, bps, onProg) {
    const c = chans.length, n = chans[0].length, BS = 4096;
    const ints = chans.map(ch => toInt(ch, bps));
    const parts = [];
    const head = new BW(64);
    head.w(0x664c6143, 32); // fLaC
    head.w(1, 1); head.w(0, 7); head.w(34, 24); // STREAMINFO, zadnji
    head.w(BS, 16); head.w(BS, 16); head.w(0, 24); head.w(0, 24);
    head.w(sr, 20); head.w(c - 1, 3); head.w(bps - 1, 5);
    head.w(Math.floor(n / 4294967296), 4); head.w(n >>> 0, 32);
    for (let i = 0; i < 16; i++) head.w(0, 8);
    parts.push(head.b.slice(0, head.p));
    const r = new Int32Array(BS);
    let frame = 0, t0 = Date.now();
    for (let s = 0; s < n; s += BS, frame++) {
      const e = Math.min(n, s + BS), len = e - s;
      const bw = new BW(len * c * (bps / 8) + 64);
      bw.w(0xfff8, 16);
      const bsCode = len === BS ? 12 : 7;
      bw.w(bsCode, 4); bw.w(0, 4); // sample rate iz STREAMINFO
      bw.w(c - 1, 4);
      bw.w(bps === 16 ? 4 : 6, 3); bw.w(0, 1);
      utf8num(bw, frame);
      if (bsCode === 7) bw.w(len - 1, 16);
      let crc = 0;
      for (let i = 0; i < bw.p; i++) crc = CRC8[crc ^ bw.b[i]];
      bw.w(crc, 8);
      for (let k = 0; k < c; k++) writeSub(bw, ints[k], s, e, bps, r);
      bw.align();
      let c16 = 0;
      for (let i = 0; i < bw.p; i++) c16 = ((c16 << 8) ^ CRC16[(c16 >> 8) ^ bw.b[i]]) & 0xffff;
      bw.w(c16, 16);
      parts.push(bw.b.slice(0, bw.p));
      if (Date.now() - t0 > 60) {
        t0 = Date.now();
        if (onProg) onProg(e / n);
        await new Promise(res => setTimeout(res, 0));
      }
    }
    return new Blob(parts, { type: 'audio/flac' });
  }

  G.AudioEnc = { wav, flac };
})(typeof window !== 'undefined' ? window : globalThis);
