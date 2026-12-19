/* Efekti u stilu Corel VideoStudija: video efekti, čestice, okviri, crtanje,
   ključni kadrovi (programirano kretanje), stalne animacije, audio filteri,
   brzi projekat, podijeljeni ekran, uzorci pozadine, dodatni prelazi. */
'use strict';
const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const fxC = document.createElement('canvas'), fxX = fxC.getContext('2d');
const fxA = document.createElement('canvas'), fxAX = fxA.getContext('2d');
const fxB = document.createElement('canvas'), fxBX = fxB.getContext('2d');
const fxO = document.createElement('canvas'), fxOX = fxO.getContext('2d');
let noiseC = null;
function noiseTex() {
  if (noiseC) return noiseC;
  noiseC = document.createElement('canvas'); noiseC.width = noiseC.height = 256;
  const x = noiseC.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  return noiseC;
}
function sizeTo(c, W, H) { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } }
function copyTo(dst, dx, src) { sizeTo(dst, src.width, src.height); dx.setTransform(1, 0, 0, 1, 0, 0); dx.globalAlpha = 1; dx.globalCompositeOperation = 'copy'; dx.filter = 'none'; dx.drawImage(src, 0, 0); dx.globalCompositeOperation = 'source-over'; }
function resetX(x) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }

/* ================= VIDEO EFEKTI NA KLIPU ================= */
const CLIP_FX = [
  ['none', 'Bez efekta'], ['oldfilm', 'Stari film'], ['vhs', 'VHS kaseta'], ['glitch', 'Glitch'], ['tv', 'Stari TV'],
  ['sketch', 'Olovka (skica)'], ['comic', 'Strip boje'], ['duotone', 'Duoton'], ['nightvision', 'Noćni vid'], ['thermal', 'Toplotna kamera'],
  ['glow', 'Sjaj'], ['dream', 'Sanjarenje'], ['rainbow', 'Duga boje'], ['mirror', 'Ogledalo ↔'], ['mirrorV', 'Ogledalo ↕'],
  ['kaleido', 'Kaleidoskop'], ['grid4', 'Mreža 2×2'], ['grid9', 'Mreža 3×3'], ['pixelart', 'Piksel art'], ['wave', 'Talas'],
  ['zoomblur', 'Zum zamućenje'], ['motionblur', 'Zamućenje pokreta'], ['shake', 'Drhtanje kamere'], ['pulse', 'Puls u ritmu'], ['strobe', 'Stroboskop'],
  ['lightleak', 'Svjetlosni odsjaj'], ['lensflare', 'Odsjaj sočiva'], ['letterbox', 'Kino trake'], ['tiltshift', 'Minijatura (tilt-shift)'], ['spotlight', 'Reflektor'],
];
function scanlines(x, W, H, a) {
  x.save(); x.globalAlpha = a; x.fillStyle = '#000';
  const step = Math.max(2, Math.round(H / 240));
  for (let y = 0; y < H; y += step * 2) x.fillRect(0, y, W, step);
  x.restore();
}
function grain(x, W, H, a, T) {
  x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = a;
  const p = x.createPattern(noiseTex(), 'repeat');
  x.translate(Math.floor(rnd(Math.floor(T * 24)) * 256), Math.floor(rnd(Math.floor(T * 24) + 7) * 256));
  x.fillStyle = p; x.fillRect(-256, -256, W + 512, H + 512);
  x.restore();
}
function vignette(x, W, H, a, col) {
  x.save();
  const r = Math.hypot(W, H) / 2, g = x.createRadialGradient(W / 2, H / 2, r * 0.3, W / 2, H / 2, r);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col || `rgba(0,0,0,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
}
function rgbShift(x, W, H, d) {
  copyTo(fxA, fxAX, x.canvas);
  sizeTo(fxB, W, H);
  resetX(fxBX); fxBX.clearRect(0, 0, W, H); fxBX.drawImage(fxA, 0, 0);
  fxBX.globalCompositeOperation = 'multiply'; fxBX.fillStyle = '#ff0000'; fxBX.fillRect(0, 0, W, H);
  resetX(x); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'lighter'; x.drawImage(fxB, -d, 0);
  resetX(fxBX); fxBX.clearRect(0, 0, W, H); fxBX.drawImage(fxA, 0, 0);
  fxBX.globalCompositeOperation = 'multiply'; fxBX.fillStyle = '#00ffff'; fxBX.fillRect(0, 0, W, H);
  x.drawImage(fxB, d, 0);
  resetX(x);
}
function clipFx(x, c, T) {
  const W = x.canvas.width, H = x.canvas.height, type = c.fx;
  const k = (c.fxA == null ? 70 : c.fxA) / 100;
  const fr = Math.floor(T * 24);
  resetX(x);
  const mixable = ['sketch', 'comic', 'duotone', 'nightvision', 'thermal', 'rainbow', 'oldfilm', 'tv'];
  if (mixable.indexOf(type) >= 0 && k < 1) copyTo(fxO, fxOX, x.canvas);
  switch (type) {
    case 'oldfilm': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = 'sepia(0.85) contrast(1.15) brightness(0.95)'; x.drawImage(fxA, 0, 0); x.filter = 'none';
      grain(x, W, H, 0.45, T);
      x.save();
      for (let i = 0; i < 4; i++) if (rnd(fr * 7 + i) > 0.55) {
        x.globalAlpha = 0.35 + rnd(fr + i) * 0.4; x.strokeStyle = rnd(i + fr * 3) > 0.5 ? '#fff' : '#222';
        x.lineWidth = Math.max(1, W / 900); const px = rnd(fr * 13 + i) * W;
        x.beginPath(); x.moveTo(px, 0); x.lineTo(px + (rnd(fr + i * 5) - 0.5) * 8, H); x.stroke();
      }
      for (let i = 0; i < 6; i++) if (rnd(fr * 3 + i * 11) > 0.7) { x.globalAlpha = 0.6; x.fillStyle = '#111'; x.beginPath(); x.arc(rnd(fr + i * 17) * W, rnd(fr * 5 + i) * H, W / 400 + rnd(i + fr) * W / 300, 0, 7); x.fill(); }
      x.globalAlpha = rnd(fr) * 0.18; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      x.restore();
      vignette(x, W, H, 0.65);
      break;
    }
    case 'vhs': {
      rgbShift(x, W, H, Math.max(1, W * 0.006 * k));
      x.save(); x.filter = 'none'; x.globalAlpha = 0.12; x.fillStyle = '#ff00aa'; x.globalCompositeOperation = 'soft-light'; x.fillRect(0, 0, W, H); x.restore();
      scanlines(x, W, H, 0.18 * k + 0.05);
      const by = ((T * 0.3) % 1.2 - 0.1) * H;
      x.save(); x.globalAlpha = 0.25; x.globalCompositeOperation = 'screen'; x.fillStyle = x.createPattern(noiseTex(), 'repeat'); x.fillRect(0, by, W, H * 0.05); x.restore();
      grain(x, W, H, 0.2, T);
      x.save(); x.font = `${Math.round(H / 18)}px monospace`; x.fillStyle = '#fff'; x.globalAlpha = 0.85; x.fillText('PLAY ▶', W * 0.05, H * 0.1); x.restore();
      break;
    }
    case 'glitch': {
      const on = rnd(Math.floor(T * 8)) < 0.3 + 0.5 * k;
      if (on) {
        copyTo(fxA, fxAX, x.canvas);
        for (let i = 0; i < 7; i++) {
          const s = Math.floor(T * 8) * 31 + i;
          const y = rnd(s) * H, h = rnd(s + 1) * H * 0.08 + 2, dx = (rnd(s + 2) - 0.5) * W * 0.12 * k;
          x.drawImage(fxA, 0, y, W, h, dx, y, W, h);
        }
        rgbShift(x, W, H, Math.max(2, W * 0.012 * k));
      }
      break;
    }
    case 'tv': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = 'saturate(0.7) contrast(1.2)'; x.drawImage(fxA, 0, 0); x.filter = 'none';
      scanlines(x, W, H, 0.3);
      grain(x, W, H, 0.3, T);
      x.save(); x.globalAlpha = 0.06 + rnd(fr) * 0.06; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.restore();
      vignette(x, W, H, 0.85);
      break;
    }
    case 'sketch': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = 'grayscale(1) contrast(1.1)'; x.drawImage(fxA, 0, 0);
      sizeTo(fxB, W, H); resetX(fxBX); fxBX.filter = `grayscale(1) invert(1) blur(${Math.max(1, W / 300)}px)`; fxBX.drawImage(fxA, 0, 0); fxBX.filter = 'none';
      x.filter = 'none'; x.globalCompositeOperation = 'color-dodge'; x.drawImage(fxB, 0, 0); resetX(x);
      break;
    }
    case 'comic': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = 'contrast(1.9) saturate(2.2) brightness(1.05)'; x.drawImage(fxA, 0, 0); x.filter = 'none';
      break;
    }
    case 'duotone': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = 'grayscale(1) contrast(1.25)'; x.drawImage(fxA, 0, 0); x.filter = 'none';
      x.globalCompositeOperation = 'multiply'; x.fillStyle = c.fxColor || '#ffd166'; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'screen'; x.fillStyle = '#2a1457'; x.fillRect(0, 0, W, H); resetX(x);
      break;
    }
    case 'nightvision': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = 'grayscale(1) brightness(1.5) contrast(1.3)'; x.drawImage(fxA, 0, 0); x.filter = 'none';
      x.globalCompositeOperation = 'multiply'; x.fillStyle = '#40ff60'; x.fillRect(0, 0, W, H); resetX(x);
      grain(x, W, H, 0.4, T); scanlines(x, W, H, 0.15);
      vignette(x, W, H, 1, 'rgba(0,0,0,1)');
      break;
    }
    case 'thermal': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = 'grayscale(1) contrast(1.4) invert(1) sepia(1) saturate(6) hue-rotate(180deg)'; x.drawImage(fxA, 0, 0); x.filter = 'none';
      break;
    }
    case 'glow': case 'dream': {
      copyTo(fxA, fxAX, x.canvas);
      sizeTo(fxB, W, H); resetX(fxBX); fxBX.filter = `blur(${W / (type === 'dream' ? 35 : 70)}px) brightness(1.25)`; fxBX.drawImage(fxA, 0, 0); fxBX.filter = 'none';
      x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.85 * k; x.drawImage(fxB, 0, 0); resetX(x);
      if (type === 'dream') { x.globalAlpha = 0.08; x.fillStyle = '#fff6e0'; x.fillRect(0, 0, W, H); resetX(x); vignette(x, W, H, 0.6, 'rgba(255,255,255,0.35)'); }
      break;
    }
    case 'rainbow': {
      copyTo(fxA, fxAX, x.canvas);
      x.filter = `hue-rotate(${(T * 120) % 360}deg) saturate(1.5)`; x.drawImage(fxA, 0, 0); x.filter = 'none';
      break;
    }
    case 'mirror': copyTo(fxA, fxAX, x.canvas); x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(fxA, 0, 0, W / 2, H, 0, 0, W / 2, H); x.restore(); break;
    case 'mirrorV': copyTo(fxA, fxAX, x.canvas); x.save(); x.translate(0, H); x.scale(1, -1); x.drawImage(fxA, 0, 0, W, H / 2, 0, 0, W, H / 2); x.restore(); break;
    case 'kaleido': {
      copyTo(fxA, fxAX, x.canvas);
      const sw = W / 2, sh = H / 2, sx = W / 4, sy = H / 4;
      x.drawImage(fxA, sx, sy, sw, sh, 0, 0, sw, sh);
      x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(fxA, sx, sy, sw, sh, 0, 0, sw, sh); x.restore();
      x.save(); x.translate(0, H); x.scale(1, -1); x.drawImage(fxA, sx, sy, sw, sh, 0, 0, sw, sh); x.restore();
      x.save(); x.translate(W, H); x.scale(-1, -1); x.drawImage(fxA, sx, sy, sw, sh, 0, 0, sw, sh); x.restore();
      break;
    }
    case 'grid4': case 'grid9': {
      copyTo(fxA, fxAX, x.canvas);
      const n = type === 'grid4' ? 2 : 3;
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) x.drawImage(fxA, i * W / n, j * H / n, W / n, H / n);
      break;
    }
    case 'pixelart': {
      copyTo(fxA, fxAX, x.canvas);
      const s = 4 + k * 40;
      const w = Math.max(1, Math.round(W / s)), h = Math.max(1, Math.round(H / s));
      sizeTo(fxB, w, h); resetX(fxBX); fxBX.drawImage(fxA, 0, 0, w, h);
      x.imageSmoothingEnabled = false; x.drawImage(fxB, 0, 0, W, H); x.imageSmoothingEnabled = true;
      break;
    }
    case 'wave': {
      copyTo(fxA, fxAX, x.canvas);
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      const st = Math.max(2, Math.round(H / 180));
      for (let y = 0; y < H; y += st) { const dx = Math.sin(y / H * 14 + T * 5) * W * 0.025 * k; x.drawImage(fxA, 0, y, W, st, dx, y, W, st); }
      break;
    }
    case 'zoomblur': case 'motionblur': {
      copyTo(fxA, fxAX, x.canvas);
      for (let i = 1; i <= 6; i++) {
        x.globalAlpha = 0.16 * k;
        if (type === 'zoomblur') { const s = 1 + i * 0.018 * k; x.drawImage(fxA, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); }
        else x.drawImage(fxA, i * W * 0.006 * k, 0);
      }
      resetX(x);
      break;
    }
    case 'shake': {
      copyTo(fxA, fxAX, x.canvas);
      const f2 = Math.floor(T * 20), dx = (rnd(f2) - 0.5) * W * 0.04 * k, dy = (rnd(f2 + 9) - 0.5) * H * 0.04 * k, s = 1 + 0.05 * k;
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      x.drawImage(fxA, W / 2 - W * s / 2 + dx, H / 2 - H * s / 2 + dy, W * s, H * s);
      break;
    }
    case 'pulse': {
      copyTo(fxA, fxAX, x.canvas);
      const ph = (T * 2) % 1, s = 1 + 0.08 * k * Math.max(0, 1 - ph * 3);
      x.drawImage(fxA, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s);
      break;
    }
    case 'strobe': if (Math.floor(T * 8) % 2 === 0) { x.globalAlpha = 0.6 * k; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); resetX(x); } break;
    case 'lightleak': leak(x, W, H, T, k); break;
    case 'lensflare': flare(x, W, H, T, k); break;
    case 'letterbox': { const b = H * (0.05 + 0.09 * k); x.fillStyle = '#000'; x.fillRect(0, 0, W, b); x.fillRect(0, H - b, W, b); break; }
    case 'tiltshift': {
      copyTo(fxA, fxAX, x.canvas);
      sizeTo(fxB, W, H); resetX(fxBX); fxBX.filter = `blur(${W / 120 * (0.5 + k)}px) saturate(1.4)`; fxBX.drawImage(fxA, 0, 0); fxBX.filter = 'none';
      x.filter = 'saturate(1.4) contrast(1.1)'; x.drawImage(fxA, 0, 0); x.filter = 'none';
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(0.65, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      fxBX.globalCompositeOperation = 'destination-in'; fxBX.fillStyle = g; fxBX.fillRect(0, 0, W, H); fxBX.globalCompositeOperation = 'source-over';
      x.drawImage(fxB, 0, 0);
      break;
    }
    case 'spotlight': {
      const cx = W * (0.5 + 0.3 * Math.sin(T * 0.8)), cy = H * (0.5 + 0.2 * Math.cos(T * 0.6)), r = Math.min(W, H) * 0.35;
      const g = x.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.3);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.5 + 0.45 * k})`);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      break;
    }
  }
  resetX(x);
  if (mixable.indexOf(type) >= 0 && k < 1) { x.globalAlpha = 1 - k; x.drawImage(fxO, 0, 0); resetX(x); }
}
function leak(x, W, H, T, k) {
  x.save(); x.globalCompositeOperation = 'screen';
  const spots = [[0.15, 0.2, '#ff7a1a'], [0.85, 0.75, '#ff2d55'], [0.6, 0.1, '#ffd166']];
  spots.forEach(([px, py, col], i) => {
    const cx = W * (px + 0.15 * Math.sin(T * 0.5 + i * 2)), cy = H * (py + 0.1 * Math.cos(T * 0.4 + i));
    const r = Math.max(W, H) * (0.45 + 0.1 * Math.sin(T + i));
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, hexA(col, 0.75 * k)); g.addColorStop(1, hexA(col, 0));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  });
  x.restore();
}
function flare(x, W, H, T, k) {
  const sx = W * (0.15 + 0.7 * (0.5 + 0.5 * Math.sin(T * 0.35))), sy = H * 0.22;
  const cx = W / 2, cy = H / 2;
  x.save(); x.globalCompositeOperation = 'lighter';
  const g = x.createRadialGradient(sx, sy, 0, sx, sy, W * 0.2);
  g.addColorStop(0, `rgba(255,250,220,${0.9 * k})`); g.addColorStop(0.2, `rgba(255,200,120,${0.35 * k})`); g.addColorStop(1, 'rgba(255,160,60,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rings = [[0.3, 0.03, '120,180,255'], [0.55, 0.05, '255,140,90'], [0.8, 0.02, '170,255,190'], [1.25, 0.07, '255,220,120'], [1.6, 0.04, '140,120,255']];
  rings.forEach(([d, r, col]) => {
    const px = sx + (cx - sx) * d * 2, py = sy + (cy - sy) * d * 2, rr = W * r;
    const gg = x.createRadialGradient(px, py, 0, px, py, rr);
    gg.addColorStop(0, `rgba(${col},${0.35 * k})`); gg.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = gg; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
  });
  x.restore();
}

/* ================= ČESTICE I SLOJ-EFEKTI ================= */
const PFX = [
  ['snow', 'Snijeg'], ['rain', 'Kiša'], ['confetti', 'Konfete'], ['hearts', 'Srca'], ['stars', 'Zvijezde'], ['bubbles', 'Mjehurići'],
  ['sparkles', 'Iskrice'], ['fireflies', 'Svitci'], ['leaves', 'Lišće'], ['petals', 'Latice ruža'], ['fireworks', 'Vatromet'], ['bokeh', 'Bokeh svjetla'],
  ['balloons', 'Baloni'], ['dust', 'Prašina filma'], ['leak', 'Svjetlosni odsjaj'], ['flare', 'Odsjaj sočiva'], ['grain', 'Filmsko zrno'], ['scan', 'TV linije'],
  ['rays', 'Zrake svjetla'], ['moon', 'Mjesec i zvijezde'],
];
const CONF = ['#ff5a4e', '#ffd166', '#2ec4b6', '#5aa9ff', '#8f7cff', '#ff7ac6', '#06d6a0'];
function drawParticles(o, T) {
  const x = ctx, W = cv.width, H = cv.height;
  const t = T - o.start, n = Math.round(o.amount), sz = o.size / 100, sp = o.speed / 100;
  const st = animState(o, T);
  x.save();
  x.globalAlpha = (o.op / 100) * st.a;
  const fall = (i, vyBase, m, up) => {
    const r1 = rnd(i * 5 + 1), r3 = rnd(i * 5 + 3), r4 = rnd(i * 5 + 4), r5 = rnd(i * 5 + 5);
    const vy = H * vyBase * (0.6 + r3) * sp, span = H + 2 * m;
    let y = ((r1 * span + vy * t) % span) - m;
    if (up) y = H - y;
    const xx = r4 * W + Math.sin(t * (0.6 + r5) * 2 + i) * W * 0.025;
    return [xx, y, r5];
  };
  switch (o.type) {
    case 'snow': x.fillStyle = o.color; for (let i = 0; i < n; i++) { const [px, py, r] = fall(i, 0.12, 20, false); x.globalAlpha = (o.op / 100) * st.a * (0.5 + r * 0.5); x.beginPath(); x.arc(px, py, W / 400 * sz * (1 + r * 3), 0, 7); x.fill(); } break;
    case 'rain': x.strokeStyle = o.color; x.lineWidth = Math.max(1, W / 900 * sz); x.globalAlpha *= 0.6; for (let i = 0; i < n; i++) { const [px, py] = fall(i, 1.1, 60, false); x.beginPath(); x.moveTo(px, py); x.lineTo(px - W * 0.006, py + H * 0.05 * sz); x.stroke(); } break;
    case 'confetti': for (let i = 0; i < n; i++) { const [px, py, r] = fall(i, 0.25, 20, false); x.save(); x.translate(px, py); x.rotate(t * (2 + r * 4) + i); x.scale(1, Math.cos(t * 5 + i)); x.fillStyle = CONF[i % CONF.length]; const s = W / 70 * sz; x.fillRect(-s / 2, -s / 3, s, s * 0.66); x.restore(); } break;
    case 'hearts': for (let i = 0; i < n; i++) { const [px, py, r] = fall(i, 0.15, 40, true); x.save(); x.translate(px, py); x.rotate(Math.sin(t * 2 + i) * 0.3); x.fillStyle = i % 3 ? o.color : '#ff7ac6'; const s = W / 40 * sz * (0.5 + r); shapePath(x, 'heart', s, s); x.fill(); x.restore(); } break;
    case 'balloons': for (let i = 0; i < n; i++) { const [px, py, r] = fall(i, 0.1, 80, true); const s = W / 30 * sz * (0.7 + r * 0.6); x.fillStyle = CONF[i % CONF.length]; x.beginPath(); x.ellipse(px, py, s * 0.42, s * 0.52, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py + s * 0.52); x.quadraticCurveTo(px + Math.sin(t * 3 + i) * s * 0.3, py + s, px, py + s * 1.6); x.stroke(); } break;
    case 'bubbles': for (let i = 0; i < n; i++) { const [px, py, r] = fall(i, 0.1, 30, true); const s = W / 60 * sz * (0.4 + r); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = Math.max(1, W / 700); x.beginPath(); x.arc(px, py, s, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(px - s * 0.35, py - s * 0.35, s * 0.18, 0, 7); x.fill(); } break;
    case 'leaves': case 'petals': for (let i = 0; i < n; i++) { const [px, py, r] = fall(i, 0.13, 30, false); x.save(); x.translate(px, py); x.rotate(t * (1 + r) + i); const s = W / 70 * sz * (0.6 + r); x.fillStyle = o.type === 'petals' ? (i % 2 ? '#ff8fb1' : '#e63973') : ['#e76f51', '#f4a261', '#d62828', '#6a994e'][i % 4]; x.beginPath(); x.ellipse(0, 0, s, s * 0.45, 0, 0, 7); x.fill(); x.restore(); } break;
    case 'stars': case 'moon': {
      if (o.type === 'moon') { const mx = W * 0.8, my = H * 0.22, mr = Math.min(W, H) * 0.09 * sz; x.fillStyle = '#fff6d5'; x.shadowColor = '#fff6d5'; x.shadowBlur = mr; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill(); x.shadowBlur = 0; x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(mx + mr * 0.45, my - mr * 0.15, mr * 0.9, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; }
      for (let i = 0; i < n; i++) { const px = rnd(i * 3) * W, py = rnd(i * 3 + 1) * H * (o.type === 'moon' ? 0.6 : 1), a = 0.5 + 0.5 * Math.sin(t * 3 * sp + i); x.globalAlpha = (o.op / 100) * st.a * a; x.save(); x.translate(px, py); const s = W / 90 * sz * (0.3 + rnd(i * 3 + 2)); x.fillStyle = o.color; shapePath(x, 'star', s, s); x.fill(); x.restore(); }
      break;
    }
    case 'sparkles': for (let i = 0; i < n; i++) { const cyc = t * 1.5 * sp + rnd(i); const ph = cyc % 1, gen = Math.floor(cyc); const px = rnd(i * 7 + gen * 31) * W, py = rnd(i * 7 + gen * 31 + 1) * H; const s = W / 50 * sz * Math.sin(ph * Math.PI); x.globalAlpha = (o.op / 100) * st.a * Math.sin(ph * Math.PI); x.fillStyle = o.color; x.beginPath(); x.moveTo(px, py - s); x.quadraticCurveTo(px, py, px + s, py); x.quadraticCurveTo(px, py, px, py + s); x.quadraticCurveTo(px, py, px - s, py); x.quadraticCurveTo(px, py, px, py - s); x.fill(); } break;
    case 'fireflies': for (let i = 0; i < n; i++) { const px = (rnd(i) + 0.06 * Math.sin(t * 0.7 * sp * (1 + rnd(i + 1)) + i)) * W, py = (rnd(i + 2) + 0.06 * Math.cos(t * 0.6 * sp * (1 + rnd(i + 3)) + i)) * H; const s = W / 120 * sz; const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); const g = x.createRadialGradient(px, py, 0, px, py, s * 4); g.addColorStop(0, hexA(o.color, a)); g.addColorStop(1, hexA(o.color, 0)); x.fillStyle = g; x.beginPath(); x.arc(px, py, s * 4, 0, 7); x.fill(); } break;
    case 'bokeh': x.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const px = (rnd(i) * 1.2 - 0.1 + 0.03 * Math.sin(t * 0.3 * sp + i)) * W, py = (rnd(i + 5) * 1.2 - 0.1 + 0.03 * Math.cos(t * 0.25 * sp + i)) * H; const s = W / 18 * sz * (0.4 + rnd(i + 9)); const col = [o.color, '#ffd166', '#ff7ac6', '#5aa9ff'][i % 4]; const g = x.createRadialGradient(px, py, s * 0.6, px, py, s); g.addColorStop(0, hexA(col, 0.35)); g.addColorStop(1, hexA(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } break;
    case 'fireworks': {
      const bursts = Math.max(1, Math.round(n / 25));
      x.globalCompositeOperation = 'lighter';
      for (let b = 0; b < bursts; b++) {
        const per = 1.8 / sp, off = b * per / bursts, cyc = (t + off) / per, gen = Math.floor(cyc), a = (cyc % 1) * per;
        const cx = (0.15 + 0.7 * rnd(b * 13 + gen * 7)) * W, cy = (0.15 + 0.4 * rnd(b * 13 + gen * 7 + 1)) * H;
        const col = CONF[(b + gen) % CONF.length], R = W * 0.16 * sz;
        for (let i = 0; i < 48; i++) {
          const an = i / 48 * Math.PI * 2, d = R * (1 - Math.exp(-a * 3)) * (0.7 + 0.3 * rnd(i + gen));
          const px = cx + Math.cos(an) * d, py = cy + Math.sin(an) * d + a * a * H * 0.05;
          x.globalAlpha = (o.op / 100) * st.a * Math.max(0, 1 - a / per);
          x.fillStyle = col; x.beginPath(); x.arc(px, py, Math.max(1.5, W / 220 * sz), 0, 7); x.fill();
        }
      }
      break;
    }
    case 'dust': { const f = Math.floor(t * 24); x.fillStyle = '#111'; for (let i = 0; i < n / 4; i++) if (rnd(f * 3 + i) > 0.6) { x.beginPath(); x.arc(rnd(f + i * 17) * W, rnd(f * 5 + i) * H, W / 500 * sz * (1 + rnd(i + f) * 2), 0, 7); x.fill(); } break; }
    case 'leak': leak(x, W, H, t * sp, 1); break;
    case 'flare': flare(x, W, H, t * sp, 1); break;
    case 'grain': grain(x, W, H, 0.5, t); break;
    case 'scan': scanlines(x, W, H, 0.3); break;
    case 'rays': {
      x.globalCompositeOperation = 'screen';
      const cx = W * 0.2, cy = -H * 0.1;
      for (let i = 0; i < 9; i++) {
        const an = 0.35 + i * 0.12 + Math.sin(t * 0.4 * sp + i) * 0.03, wdt = 0.03 + rnd(i) * 0.04;
        const g = x.createLinearGradient(cx, cy, cx + Math.cos(an) * W, cy + Math.sin(an) * W);
        g.addColorStop(0, hexA(o.color, 0.45)); g.addColorStop(1, hexA(o.color, 0));
        x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy);
        x.lineTo(cx + Math.cos(an - wdt) * W * 1.6, cy + Math.sin(an - wdt) * W * 1.6);
        x.lineTo(cx + Math.cos(an + wdt) * W * 1.6, cy + Math.sin(an + wdt) * W * 1.6); x.fill();
      }
      break;
    }
  }
  x.restore();
}

/* ================= OKVIRI ================= */
const FRAMES = [['film', 'Filmska traka'], ['polaroid', 'Polaroid'], ['rounded', 'Zaobljeni'], ['oval', 'Ovalni'], ['circle', 'Krug'], ['heart', 'Srce'],
['gold', 'Zlatni dupli'], ['ornament', 'Ukrasni uglovi'], ['arab', 'Arabeska'], ['stamp', 'Poštanska marka'], ['soft', 'Mekana vinjeta'], ['tv', 'Televizor'], ['cinema', 'Kino trake'], ['neon', 'Neon okvir']];
function star8(x, cx, cy, r) {
  x.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r * 0.62 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath();
}
function drawFrame(o, T, dst, W, H) {
  dst = dst || ctx; W = W || cv.width; H = H || cv.height;
  const th = o.th / 100 * Math.min(W, H), col = o.color;
  const st = animState(o, T);
  sizeTo(fxA, W, H); resetX(fxAX); fxAX.clearRect(0, 0, W, H);
  const x = fxAX;
  const punch = path => { x.fillStyle = col; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-out'; x.beginPath(); path(); x.fill(); x.globalCompositeOperation = 'source-over'; };
  switch (o.style) {
    case 'film': {
      const b = th * 1.6; x.fillStyle = '#0d0d0d'; x.fillRect(0, 0, W, b); x.fillRect(0, H - b, W, b);
      x.fillStyle = col; const hw = b * 0.5, hh = b * 0.42, gap = hw * 1.8, off = (T * W * 0.05) % gap;
      for (let px = -gap + off; px < W; px += gap) { x.fillRect(px, b * 0.29, hw, hh); x.fillRect(px, H - b + b * 0.29, hw, hh); }
      break;
    }
    case 'polaroid': punch(() => x.rect(th, th, W - 2 * th, H - th * 4)); break;
    case 'rounded': punch(() => { if (x.roundRect) x.roundRect(th, th, W - 2 * th, H - 2 * th, th * 3); else x.rect(th, th, W - 2 * th, H - 2 * th); }); break;
    case 'oval': punch(() => x.ellipse(W / 2, H / 2, W / 2 - th, H / 2 - th, 0, 0, 7)); break;
    case 'circle': punch(() => x.arc(W / 2, H / 2, Math.min(W, H) / 2 - th, 0, 7)); break;
    case 'heart': punch(() => { x.translate(W / 2, H / 2 + H * 0.05); const s = Math.min(W, H) * 1.1 - th * 2; shapePath(x, 'heart', s, s); x.setTransform(1, 0, 0, 1, 0, 0); }); break;
    case 'soft': { const r = Math.hypot(W, H) / 2, g = x.createRadialGradient(W / 2, H / 2, r * (0.75 - o.th / 100), W / 2, H / 2, r); g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, 1)); x.fillStyle = g; x.fillRect(0, 0, W, H); break; }
    case 'cinema': x.fillStyle = col; x.fillRect(0, 0, W, th * 2); x.fillRect(0, H - th * 2, W, th * 2); break;
    case 'tv': punch(() => { if (x.roundRect) x.roundRect(th, th, W - 2 * th, H - 2 * th, th * 4); else x.rect(th, th, W - 2 * th, H - 2 * th); }); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = th * 0.15; if (x.roundRect) { x.beginPath(); x.roundRect(th, th, W - 2 * th, H - 2 * th, th * 4); x.stroke(); } break;
    case 'gold': {
      x.strokeStyle = col; x.lineWidth = Math.max(2, th * 0.18);
      x.strokeRect(th * 0.6, th * 0.6, W - th * 1.2, H - th * 1.2);
      x.lineWidth = Math.max(1, th * 0.08);
      x.strokeRect(th, th, W - th * 2, H - th * 2);
      x.fillStyle = col;
      [[th * 0.8, th * 0.8], [W - th * 0.8, th * 0.8], [th * 0.8, H - th * 0.8], [W - th * 0.8, H - th * 0.8]].forEach(([px, py]) => { x.save(); x.translate(px, py); x.rotate(Math.PI / 4); x.fillRect(-th * 0.35, -th * 0.35, th * 0.7, th * 0.7); x.restore(); });
      break;
    }
    case 'ornament': {
      x.strokeStyle = col; x.lineWidth = Math.max(2, th * 0.12); x.lineCap = 'round';
      const L = Math.min(W, H) * 0.28;
      [[1, 1, 0, 0], [-1, 1, W, 0], [1, -1, 0, H], [-1, -1, W, H]].forEach(([sx, sy, ox, oy]) => {
        x.save(); x.translate(ox, oy); x.scale(sx, sy);
        x.beginPath(); x.moveTo(th, th + L); x.lineTo(th, th); x.lineTo(th + L, th); x.stroke();
        x.beginPath(); x.moveTo(th * 1.6, th * 1.6 + L * 0.6); x.bezierCurveTo(th * 1.6, th * 3, th * 3, th * 1.6, th * 1.6 + L * 0.6, th * 1.6); x.stroke();
        x.beginPath(); x.arc(th * 2.4, th * 2.4, th * 0.6, 0, 7); x.stroke();
        for (let i = 1; i <= 3; i++) { x.fillStyle = col; x.beginPath(); x.arc(th + L * i / 3.5, th + th * 0.7, th * 0.18, 0, 7); x.fill(); x.beginPath(); x.arc(th + th * 0.7, th + L * i / 3.5, th * 0.18, 0, 7); x.fill(); }
        x.restore();
      });
      break;
    }
    case 'arab': {
      const b = th * 1.5; x.fillStyle = '#0f3d2e'; x.fillRect(0, 0, W, b); x.fillRect(0, H - b, W, b); x.fillRect(0, 0, b, H); x.fillRect(W - b, 0, b, H);
      x.fillStyle = col; x.strokeStyle = col; x.lineWidth = Math.max(1, b * 0.06);
      const r = b * 0.34, step = b * 0.9;
      for (let px = b / 2; px < W; px += step) { star8(x, px, b / 2, r); x.fill(); star8(x, px, H - b / 2, r); x.fill(); }
      for (let py = b / 2 + step; py < H - b / 2; py += step) { star8(x, b / 2, py, r); x.fill(); star8(x, W - b / 2, py, r); x.fill(); }
      x.strokeRect(b, b, W - 2 * b, H - 2 * b);
      break;
    }
    case 'stamp': {
      x.fillStyle = col; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'destination-out';
      x.fillRect(th * 1.4, th * 1.4, W - th * 2.8, H - th * 2.8);
      const r = th * 0.45, step = r * 2.6;
      for (let px = 0; px <= W; px += step) { x.beginPath(); x.arc(px, 0, r, 0, 7); x.fill(); x.beginPath(); x.arc(px, H, r, 0, 7); x.fill(); }
      for (let py = 0; py <= H; py += step) { x.beginPath(); x.arc(0, py, r, 0, 7); x.fill(); x.beginPath(); x.arc(W, py, r, 0, 7); x.fill(); }
      x.globalCompositeOperation = 'source-over';
      break;
    }
    case 'neon': {
      x.strokeStyle = col; x.lineWidth = Math.max(2, th * 0.25); x.shadowColor = col; x.shadowBlur = th * (1.5 + 0.5 * Math.sin(T * 4));
      if (x.roundRect) { x.beginPath(); x.roundRect(th, th, W - 2 * th, H - 2 * th, th * 1.5); x.stroke(); x.stroke(); } else { x.strokeRect(th, th, W - 2 * th, H - 2 * th); }
      x.shadowBlur = 0;
      break;
    }
  }
  resetX(x);
  dst.save(); dst.globalAlpha = (o.op / 100) * st.a; dst.drawImage(fxA, 0, 0, W, H, 0, 0, W, H); dst.restore();
}

/* ================= CRTANJE (kao Painting Creator) ================= */
function drawStrokes(o, T) {
  const W = cv.width, H = cv.height, x = ctx, st = animState(o, T);
  let total = 0;
  o.strokes.forEach(s => total += s[2].length / 2);
  let budget = o.reveal ? Math.floor(total * clamp((T - o.start) / Math.max(0.2, o.rv || 3), 0, 1)) : total;
  x.save(); x.globalAlpha = (o.op / 100) * st.a; x.lineCap = 'round'; x.lineJoin = 'round';
  for (const [col, wd, p] of o.strokes) {
    if (budget <= 0) break;
    const cnt = Math.min(p.length / 2, budget); budget -= cnt;
    x.strokeStyle = col; x.lineWidth = wd * W / 1000;
    if (o.glow) { x.shadowColor = col; x.shadowBlur = wd * W / 500; }
    x.beginPath();
    for (let i = 0; i < cnt; i++) { const px = p[i * 2] * W, py = p[i * 2 + 1] * H; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
    if (cnt === 1) x.lineTo(p[0] * W + 0.1, p[1] * H);
    x.stroke();
  }
  x.restore();
}
function openDrawEditor(existing) {
  pause();
  const strokes = existing ? JSON.parse(JSON.stringify(existing.strokes)) : [];
  let col = existing && existing.strokes.length ? existing.strokes[0][0] : '#ffd166', wd = 8;
  const d = dialog(`<h2>Crtanje po videu</h2>
    <div style="position:relative;background:#000;border-radius:8px;overflow:hidden;touch-action:none"><canvas id="dwBg" style="width:100%;display:block"></canvas><canvas id="dwC" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas></div>
    <div class="sw" id="dwSw" style="margin-top:8px">${SWATCH.map(c => `<button data-c="${c}" style="background:${c}"></button>`).join('')}<input type="color" id="dwCol" value="${col}" style="width:44px;height:30px"></div>
    <div class="ctl"><label>Debljina<em id="dwWv">${wd}</em></label><input type="range" id="dwW" min="2" max="40" value="${wd}"></div>
    <label class="row"><input type="checkbox" id="dwRev" ${existing && !existing.reveal ? '' : 'checked'}> Postepeno iscrtavanje (animacija crtanja)</label>
    <label class="row" style="margin-top:6px"><input type="checkbox" id="dwGlow" ${existing && existing.glow ? 'checked' : ''}> Svijetleće linije</label>
    <div class="row wrap" style="justify-content:flex-end;margin-top:12px"><button id="dwU">Vrati potez</button><button id="dwClr">Obriši sve</button><button id="dwX">Odustani</button><button class="pri" id="dwOk">Sačuvaj</button></div>`);
  const bg = d.querySelector('#dwBg'), c = d.querySelector('#dwC');
  bg.width = c.width = cv.width; bg.height = c.height = cv.height;
  draw(S.T); bg.getContext('2d').drawImage(cv, 0, 0);
  const x = c.getContext('2d');
  const redraw = () => {
    x.clearRect(0, 0, c.width, c.height); x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [cc, w, p] of strokes) { x.strokeStyle = cc; x.lineWidth = w * c.width / 1000; x.beginPath(); for (let i = 0; i < p.length; i += 2) { const px = p[i] * c.width, py = p[i + 1] * c.height; if (i) x.lineTo(px, py); else x.moveTo(px, py); } if (p.length === 2) x.lineTo(p[0] * c.width + 0.1, p[1] * c.height); x.stroke(); }
  };
  redraw();
  let cur = null;
  const pt = e => { const r = c.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); cur = [col, wd, pt(e)]; strokes.push(cur); redraw(); };
  c.onpointermove = e => { if (!cur) return; const p = pt(e); cur[2].push(Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000); redraw(); };
  c.onpointerup = c.onpointercancel = () => { cur = null; };
  d.querySelectorAll('#dwSw [data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; d.querySelector('#dwCol').value = col; });
  d.querySelector('#dwCol').oninput = e => { col = e.target.value; };
  d.querySelector('#dwW').oninput = e => { wd = +e.target.value; d.querySelector('#dwWv').textContent = wd; };
  d.querySelector('#dwU').onclick = () => { strokes.pop(); redraw(); };
  d.querySelector('#dwClr').onclick = () => { strokes.length = 0; redraw(); };
  d.querySelector('#dwX').onclick = closeDialog;
  d.querySelector('#dwOk').onclick = () => {
    const reveal = d.querySelector('#dwRev').checked, glow = d.querySelector('#dwGlow').checked;
    closeDialog();
    if (!strokes.length) return;
    if (existing) { existing.strokes = strokes; existing.reveal = reveal; existing.glow = glow; changed(); return; }
    addItem('over', { id: uid(), kind: 'draw', strokes, reveal, glow, rv: 3, start: S.T, dur: 5, x: 50, y: 50, op: 100, ain: 'none', aout: 'fade', ad: 0.5 });
  };
}

/* ================= KLJUČNI KADROVI (programirano kretanje) ================= */
function kfAt(it, t) {
  const k = it.kf;
  if (!k || !k.length) return null;
  if (k.length === 1 || t <= k[0].t) return k[0];
  const L = k[k.length - 1];
  if (t >= L.t) return L;
  for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1].t) {
    const a = k[i], b = k[i + 1], e = it.kfEase === 'linear' ? (t - a.t) / ((b.t - a.t) || 1) : ease((t - a.t) / ((b.t - a.t) || 1));
    return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, sc: a.sc + (b.sc - a.sc) * e, rot: a.rot + (b.rot - a.rot) * e, op: a.op + (b.op - a.op) * e };
  }
  return L;
}
function effOf(it, T) {
  const v = kfAt(it, T - it.start);
  return v ? { x: v.x, y: v.y, sc: v.sc, rot: v.rot, op: v.op } : { x: it.x, y: it.y, sc: 1, rot: it.rot || 0, op: it.op == null ? 100 : it.op };
}
function kfSet(it, t, props) {
  if (!it.kf) it.kf = [];
  t = Math.round(clamp(t, 0, it._len || 999) * 100) / 100;
  let k = it.kf.find(q => Math.abs(q.t - t) < 0.06);
  if (!k) { const e = effOf(it, it.start + t); k = { t, x: e.x, y: e.y, sc: e.sc, rot: e.rot, op: e.op }; it.kf.push(k); it.kf.sort((a, b) => a.t - b.t); }
  Object.assign(k, props);
}
const PATHS = [['lr', 'Lijevo → desno'], ['rl', 'Desno → lijevo'], ['tb', 'Odozgo dolje'], ['bt', 'Odozdo gore'], ['circle', 'Kružno'], ['bounce', 'Odskakanje'], ['zigzag', 'Cik-cak'], ['zoomin', 'Dolazak zumom'], ['zoomout', 'Odlazak zumom'], ['diag', 'Dijagonalno'], ['spiral', 'Spirala'], ['corner', 'Iz ugla u centar']];
function kfPreset(it, name) {
  const d = Math.max(0.5, it._len || itemLen(it)), y = it.y, x0 = it.x, r = it.rot || 0, op = it.op == null ? 100 : it.op;
  const K = (t, o) => Object.assign({ t: Math.round(t * 100) / 100, x: x0, y, sc: 1, rot: r, op }, o);
  let k = [];
  switch (name) {
    case 'lr': k = [K(0, { x: -15 }), K(d, { x: 115 })]; break;
    case 'rl': k = [K(0, { x: 115 }), K(d, { x: -15 })]; break;
    case 'tb': k = [K(0, { y: -15 }), K(d, { y: 115 })]; break;
    case 'bt': k = [K(0, { y: 115 }), K(d, { y: -15 })]; break;
    case 'diag': k = [K(0, { x: -10, y: -10 }), K(d, { x: 110, y: 110 })]; break;
    case 'circle': for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; k.push(K(d * i / 12, { x: 50 + Math.cos(a) * 28, y: 50 + Math.sin(a) * 28 })); } break;
    case 'spiral': for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 4, rr = 35 * (1 - i / 16); k.push(K(d * i / 16, { x: 50 + Math.cos(a) * rr, y: 50 + Math.sin(a) * rr, sc: 0.4 + 0.6 * i / 16 })); } break;
    case 'bounce': [20, 80, 40, 80, 60, 80, 72, 80].forEach((v, i) => k.push(K(d * i / 7, { y: v }))); break;
    case 'zigzag': for (let i = 0; i <= 6; i++) k.push(K(d * i / 6, { x: 10 + i * 80 / 6, y: i % 2 ? 30 : 70 })); break;
    case 'zoomin': k = [K(0, { sc: 0.05, op: 0, rot: r - 30 }), K(Math.min(1, d / 2), { sc: 1, op, rot: r })]; break;
    case 'zoomout': k = [K(Math.max(0, d - 1), { sc: 1 }), K(d, { sc: 3, op: 0 })]; break;
    case 'corner': k = [K(0, { x: 8, y: 8, sc: 0.3 }), K(Math.min(1.2, d / 2), { x: 50, y: 50, sc: 1 })]; break;
  }
  it.kf = k;
}

/* ================= STALNE ANIMACIJE ================= */
const LOOPS = [['none', 'Bez'], ['pulse', 'Puls'], ['heart', 'Otkucaj srca'], ['shake', 'Drhtanje'], ['float', 'Lebdenje'], ['swing', 'Njihanje'], ['spin', 'Okretanje'], ['blink', 'Treptanje'], ['bounce', 'Skakutanje'], ['rainbow', 'Duga boja'], ['wave', 'Talas slova (tekst)'], ['glowp', 'Pulsirajući sjaj']];
function loopApply(it, T, st) {
  const t = T - it.start, W = cv.width, H = cv.height, sp = it.lsp || 1;
  switch (it.loop) {
    case 'pulse': st.s *= 1 + 0.08 * Math.sin(t * Math.PI * 2 * sp); break;
    case 'heart': { const b = (t * sp * 1.2) % 1; st.s *= 1 + (b < 0.12 ? b / 0.12 : b < 0.24 ? (0.24 - b) / 0.12 : b < 0.36 ? (b - 0.24) / 0.12 * 0.6 : b < 0.48 ? (0.48 - b) / 0.12 * 0.6 : 0) * 0.12; break; }
    case 'shake': { const f = Math.floor(t * 25 * sp); st.dx += (rnd(f) - 0.5) * W * 0.012; st.dy += (rnd(f + 3) - 0.5) * H * 0.012; break; }
    case 'float': st.dy += Math.sin(t * 2 * sp) * H * 0.018; break;
    case 'swing': st.r += Math.sin(t * 3 * sp) * 0.18; break;
    case 'spin': st.r += t * 2 * sp; break;
    case 'blink': st.a *= Math.floor(t * 3 * sp) % 2 ? 0.2 : 1; break;
    case 'bounce': st.dy -= Math.abs(Math.sin(t * 4 * sp)) * H * 0.045; break;
    case 'rainbow': st.hue = (t * 120 * sp) % 360; break;
    case 'glowp': st.glow = 0.5 + 0.5 * Math.sin(t * 4 * sp); break;
  }
}

/* ================= DODATNI PRELAZI ================= */
const TRANS2 = [['clock', 'Sat'], ['blinds', 'Roletne'], ['blindsV', 'Roletne uspravno'], ['checker', 'Kocke'], ['diamond', 'Dijamant'], ['heartT', 'Srce'], ['starT', 'Zvijezda'],
['doors', 'Vrata'], ['barn', 'Vrata gore-dolje'], ['flip', 'Preokret'], ['cube', 'Kocka 3D'], ['zoomRot', 'Vrtlog zum'], ['bars', 'Nasumične trake'], ['push', 'Gurni'], ['whip', 'Brzi trzaj'], ['iris', 'Zjenica'], ['page', 'Okretanje stranice'], ['glitchT', 'Glitch']];
function transExtra(a, b, p, T, type) {
  const W = cv.width, H = cv.height, e = ease(p);
  switch (type) {
    case 'clock': drawMain(a, T); drawMain(b, T, { clip: x => { x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, Math.hypot(W, H), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e); x.closePath(); } }); return true;
    case 'blinds': drawMain(a, T); drawMain(b, T, { clip: x => { for (let i = 0; i < 10; i++) x.rect(0, i * H / 10, W, H / 10 * e); } }); return true;
    case 'blindsV': drawMain(a, T); drawMain(b, T, { clip: x => { for (let i = 0; i < 12; i++) x.rect(i * W / 12, 0, W / 12 * e, H); } }); return true;
    case 'checker': drawMain(a, T); drawMain(b, T, { clip: x => { for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) if (rnd(i * 8 + j + 3) < p * 1.05) x.rect(i * W / 12, j * H / 8, W / 12 + 1, H / 8 + 1); } }); return true;
    case 'bars': drawMain(a, T); drawMain(b, T, { clip: x => { for (let i = 0; i < 40; i++) if (rnd(i * 3 + 1) < p * 1.05) x.rect(i * W / 40, 0, W / 40 + 1, H); } }); return true;
    case 'diamond': drawMain(a, T); drawMain(b, T, { clip: x => { const r = (W + H) * 0.6 * e; x.moveTo(W / 2, H / 2 - r); x.lineTo(W / 2 + r, H / 2); x.lineTo(W / 2, H / 2 + r); x.lineTo(W / 2 - r, H / 2); x.closePath(); } }); return true;
    case 'iris': drawMain(a, T); drawMain(b, T, { clip: x => x.ellipse(W / 2, H / 2, W * 0.75 * e, H * 0.75 * e, 0, 0, 7) }); return true;
    case 'heartT': case 'starT': drawMain(a, T); drawMain(b, T, { clip: x => { x.translate(W / 2, H / 2); const s = Math.max(W, H) * 2.6 * e; shapePath(x, type === 'heartT' ? 'heart' : 'star', s, s); x.setTransform(1, 0, 0, 1, 0, 0); } }); return true;
    case 'doors': drawMain(b, T); drawMain(a, T, { dx: -e * W / 2, clip: x => x.rect(0, 0, W / 2, H) }); drawMain(a, T, { dx: e * W / 2, clip: x => x.rect(W / 2, 0, W / 2, H) }); return true;
    case 'barn': drawMain(b, T); drawMain(a, T, { dy: -e * H / 2, clip: x => x.rect(0, 0, W, H / 2) }); drawMain(a, T, { dy: e * H / 2, clip: x => x.rect(0, H / 2, W, H / 2) }); return true;
    case 'flip': ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); if (p < 0.5) drawMain(a, T, { sx: Math.max(0.01, 1 - ease(p * 2)) }); else drawMain(b, T, { sx: Math.max(0.01, ease((p - 0.5) * 2)) }); return true;
    case 'cube': ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); drawMain(a, T, { sx: Math.max(0.01, 1 - e), dx: -e * W / 2, alpha: 1 - e * 0.4 }); drawMain(b, T, { sx: Math.max(0.01, e), dx: (1 - e) * W / 2, alpha: 0.6 + e * 0.4 }); return true;
    case 'zoomRot': drawMain(a, T, { scale: 1 + e * 2, rot: e * 1.5, alpha: 1 - e }); drawMain(b, T, { scale: 0.3 + 0.7 * e, rot: (1 - e) * -1.5, alpha: e }); return true;
    case 'push': drawMain(a, T, { dx: -e * W }); drawMain(b, T, { dx: (1 - e) * W }); return true;
    case 'whip': { const q = p < 0.5 ? a : b, d = p < 0.5 ? -ease(p * 2) * W * 0.5 : (1 - ease((p - 0.5) * 2)) * W * 0.5; ctx.save(); ctx.filter = `blur(${(Math.sin(p * Math.PI) * W / 40).toFixed(1)}px)`; drawMain(q, T, { dx: d }); ctx.restore(); return true; }
    case 'page': drawMain(b, T); drawMain(a, T, { sx: Math.max(0.01, 1 - e), dx: -e * W / 2 }); ctx.save(); ctx.globalAlpha = 0.4 * Math.sin(p * Math.PI); const g = ctx.createLinearGradient(W * (1 - e) - W * 0.1, 0, W * (1 - e) + W * 0.05, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); return true;
    case 'glitchT': { drawMain(p < 0.5 ? a : b, T); const save = { fx: 'glitch', fxA: 100 * Math.sin(p * Math.PI) }; clipFx(ctx, save, T * 7); return true; }
  }
  return false;
}

/* ================= UZORCI POZADINE ================= */
const PATTERNS = [['none', 'Jednobojno'], ['stripes', 'Pruge'], ['dots', 'Tačke'], ['checker', 'Šahovnica'], ['grid', 'Mreža'], ['waves', 'Valovi'], ['radial', 'Kružni sjaj'], ['arab', 'Arabeska'], ['anim', 'Pokretni gradijent'], ['stars', 'Noćno nebo']];
function drawPattern(c, W, H, T) {
  const x = ctx, c2 = c.color2 || '#ffffff', s = Math.min(W, H) / 10;
  x.save();
  switch (c.pat) {
    case 'stripes': x.fillStyle = hexA(c2, 0.35); x.translate(W / 2, H / 2); x.rotate(-0.6); for (let i = -W * 1.5; i < W * 1.5; i += s) x.fillRect(i, -W * 1.5, s / 2, W * 3); break;
    case 'dots': x.fillStyle = hexA(c2, 0.4); for (let i = 0; i < W + s; i += s) for (let j = 0; j < H + s; j += s) { x.beginPath(); x.arc(i + ((j / s) % 2) * s / 2, j, s / 6, 0, 7); x.fill(); } break;
    case 'checker': x.fillStyle = hexA(c2, 0.3); for (let i = 0; i < W / s + 1; i++) for (let j = 0; j < H / s + 1; j++) if ((i + j) % 2) x.fillRect(i * s, j * s, s, s); break;
    case 'grid': x.strokeStyle = hexA(c2, 0.35); x.lineWidth = Math.max(1, s / 25); for (let i = 0; i < W; i += s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } break;
    case 'waves': x.strokeStyle = hexA(c2, 0.4); x.lineWidth = s / 8; for (let j = -s; j < H + s; j += s * 0.7) { x.beginPath(); for (let i = 0; i <= W; i += 8) x.lineTo(i, j + Math.sin(i / s + T * 2 + j) * s * 0.2); x.stroke(); } break;
    case 'radial': { const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2); g.addColorStop(0, hexA(c2, 0.75)); g.addColorStop(1, hexA(c2, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); break; }
    case 'arab': x.strokeStyle = hexA(c2, 0.55); x.lineWidth = Math.max(1, s / 18); for (let i = 0; i < W + s; i += s * 1.4) for (let j = 0; j < H + s; j += s * 1.4) { star8(x, i, j, s * 0.6); x.stroke(); x.beginPath(); x.arc(i, j, s * 0.2, 0, 7); x.stroke(); } break;
    case 'anim': { const a = T * 0.6, g = x.createLinearGradient(W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * H, W / 2 - Math.cos(a) * W, H / 2 - Math.sin(a) * H); g.addColorStop(0, c.color); g.addColorStop(0.5, c2); g.addColorStop(1, c.color); x.fillStyle = g; x.fillRect(0, 0, W, H); break; }
    case 'stars': for (let i = 0; i < 160; i++) { x.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 2 + i)); x.fillStyle = c2; x.beginPath(); x.arc(rnd(i) * W, rnd(i + 99) * H, (0.5 + rnd(i + 7) * 1.6) * W / 1000, 0, 7); x.fill(); } break;
  }
  x.restore();
}

/* ================= AUDIO FILTERI ================= */
const AFX = [['none', 'Bez'], ['bass', 'Jaki basovi'], ['treble', 'Jasni visoki'], ['voice', 'Jasan glas'], ['phone', 'Telefon'], ['radio', 'Stari radio'], ['muffled', 'Prigušeno'], ['echo', 'Eho'], ['hall', 'Dvorana'], ['cave', 'Pećina / džamija'], ['robot', 'Robot'], ['pan8d', '8D zvuk']];
let impCache = {};
function impulse(sec, decay) {
  const k = sec + '_' + decay;
  if (impCache[k]) return impCache[k];
  const n = Math.floor(AC.sampleRate * sec), b = AC.createBuffer(2, n, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return impCache[k] = b;
}
function setAfx(e, type) {
  if (!AC || !e || !e.gain) return;
  type = type || 'none';
  if (e.afx === type) return;
  try { e.gain.disconnect(); } catch (er) { }
  (e.nodes || []).forEach(n => { try { n.disconnect(); if (n.stop) n.stop(); } catch (er) { } });
  e.nodes = [];
  e.afx = type;
  const mk = n => { e.nodes.push(n); return n; };
  const bq = (t, f, g, q) => { const b = mk(AC.createBiquadFilter()); b.type = t; b.frequency.value = f; if (g != null) b.gain.value = g; if (q != null) b.Q.value = q; return b; };
  const chain = arr => { let prev = e.gain; arr.forEach(n => { prev.connect(n); prev = n; }); prev.connect(master); };
  switch (type) {
    case 'bass': chain([bq('lowshelf', 180, 12)]); break;
    case 'treble': chain([bq('highshelf', 3500, 10)]); break;
    case 'voice': chain([bq('highpass', 110), bq('peaking', 2800, 6, 1), bq('lowshelf', 200, -4)]); break;
    case 'phone': chain([bq('highpass', 450), bq('lowpass', 3000), bq('peaking', 1500, 8, 1)]); break;
    case 'radio': { const ws = mk(AC.createWaveShaper()); const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 128 - 1; c[i] = Math.tanh(v * 2.5); } ws.curve = c; chain([bq('highpass', 350), bq('lowpass', 3800), ws]); break; }
    case 'muffled': chain([bq('lowpass', 550)]); break;
    case 'echo': case 'hall': case 'cave': {
      const out = mk(AC.createGain());
      e.gain.connect(out);
      if (type === 'echo') {
        const dl = mk(AC.createDelay(2)), fb = mk(AC.createGain()), wet = mk(AC.createGain());
        dl.delayTime.value = 0.32; fb.gain.value = 0.42; wet.gain.value = 0.55;
        e.gain.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(out);
      } else {
        const cv2 = mk(AC.createConvolver()), wet = mk(AC.createGain());
        cv2.buffer = type === 'hall' ? impulse(2.4, 2.5) : impulse(4.5, 1.8);
        wet.gain.value = type === 'hall' ? 0.5 : 0.7;
        e.gain.connect(cv2); cv2.connect(wet); wet.connect(out);
      }
      out.connect(master);
      break;
    }
    case 'robot': {
      const rm = mk(AC.createGain()); rm.gain.value = 0;
      const osc = mk(AC.createOscillator()); osc.frequency.value = 55; osc.connect(rm.gain); osc.start();
      e.gain.connect(rm); rm.connect(master);
      break;
    }
    case 'pan8d': {
      if (!AC.createStereoPanner) { e.gain.connect(master); break; }
      const pn = mk(AC.createStereoPanner()), osc = mk(AC.createOscillator()), dep = mk(AC.createGain());
      osc.frequency.value = 0.15; dep.gain.value = 0.95; osc.connect(dep); dep.connect(pn.pan); osc.start();
      e.gain.connect(pn); pn.connect(master);
      break;
    }
    default: e.gain.connect(master);
  }
}

/* ================= BRZI PROJEKAT (Instant Project) ================= */
const THEMES = [
  ['family', 'Porodični album', { tr: 'fade', kb: true, preset: 'warm', title: 'Naš porodični album', end: 'Hvala na gledanju', tstyle: 'hand', col: '#3d2a1e', col2: '#f4a261', pfx: 'hearts', frame: null }],
  ['travel', 'Putovanje', { tr: 'slideL', kb: true, preset: 'vivid', title: 'Naše putovanje', end: 'Do sljedećeg puta', tstyle: 'title', col: '#023047', col2: '#219ebc', pfx: null, frame: null }],
  ['bajram', 'Bajram / svečano', { tr: 'fade', kb: true, preset: 'film', title: 'Bajram šerif mubarek olsun', end: 'Sretan Bajram', tstyle: 'gold', col: '#0f3d2e', col2: '#d4af37', pfx: 'sparkles', frame: 'arab', pat: 'arab' }],
  ['wedding', 'Svadba', { tr: 'iris', kb: true, preset: 'dream', title: 'Naše vjenčanje', end: 'Zauvijek zajedno', tstyle: 'hand', col: '#fff1f2', col2: '#e63973', pfx: 'petals', frame: 'gold' }],
  ['modern', 'Moderno', { tr: 'whip', kb: false, preset: 'pop', title: 'MOJ VIDEO', end: 'Prati za još', tstyle: 'box', col: '#111111', col2: '#ff5a4e', pfx: null, frame: null }],
  ['oldfilm', 'Stari film', { tr: 'black', kb: true, preset: 'none', fx: 'oldfilm', title: 'Davno jednom…', end: 'Kraj', tstyle: 'quote', col: '#000000', col2: '#555555', pfx: null, frame: 'film' }],
  ['birthday', 'Rođendan', { tr: 'zoom', kb: true, preset: 'bright', title: 'Sretan rođendan!', end: 'Živio/živjela!', tstyle: 'title', col: '#3a0ca3', col2: '#f72585', pfx: 'confetti', frame: null }],
  ['social', 'Za društvene mreže', { tr: 'push', kb: true, preset: 'vivid', title: 'Pogledaj ovo', end: 'Lajkaj i podijeli', tstyle: 'title', col: '#000000', col2: '#5aa9ff', pfx: null, frame: null, aspect: '9:16' }],
];
function instantProject() {
  if (!S.proj.main.length) { toast('Prvo dodaj videe ili slike (Mediji)'); $('#fMedia').click(); return; }
  const d = dialog(`<h2>Brzi projekat</h2><div class="mut" style="margin-bottom:10px">Izaberi temu. Dodaju se prelazi, pokret, boje, naslov na početku i kraju, i ukrasi.</div>
    <div class="grid">${THEMES.map(([k, l, o]) => `<button data-t="${k}"><canvas width="128" height="80" data-p="${k}"></canvas>${l}</button>`).join('')}</div>
    <div class="ctl"><label>Naslov (prazno = prijedlog teme)</label><input id="ipT" placeholder="Naslov videa"></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="ipX">Zatvori</button></div>`);
  d.querySelectorAll('canvas').forEach(c => { const t = THEMES.find(q => q[0] === c.dataset.p)[2]; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 128, 80); g.addColorStop(0, t.col); g.addColorStop(1, t.col2); x.fillStyle = g; x.fillRect(0, 0, 128, 80); x.fillStyle = '#fff'; x.font = 'bold 13px sans-serif'; x.textAlign = 'center'; x.fillText(t.title.slice(0, 16), 64, 45); });
  d.querySelector('#ipX').onclick = closeDialog;
  d.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const th = THEMES.find(q => q[0] === b.dataset.t)[2], title = d.querySelector('#ipT').value.trim() || th.title;
    closeDialog();
    applyTheme(th, title);
  });
}
function applyTheme(th, title) {
  const P = S.proj;
  if (th.aspect) { P.aspect = th.aspect; P.autoAspect = false; setCanvasSize(Math.min(P.res, 720)); }
  P.main = P.main.filter(c => !c.auto);
  P.text = P.text.filter(c => !c.auto);
  P.over = P.over.filter(c => !c.auto);
  P.main.forEach((c, i) => {
    c.tr = { type: th.tr, dur: 0.8 };
    if (c.kind === 'media') {
      const m = S.media[c.mid];
      if (th.kb && m && m.type === 'image') c.kb = ['in', 'out', 'left', 'right'][i % 4];
      applyPreset(c.filt, th.preset); c.preset = th.preset;
      c.fx = th.fx || 'none';
    }
  });
  const intro = colorClip(th.col); intro.color2 = th.col2; intro.grad = !th.pat; intro.pat = th.pat || 'none'; intro.dur = 3; intro.auto = true; intro.tr = { type: 'fade', dur: 0.8 };
  const outro = colorClip(th.col); outro.color2 = th.col2; outro.grad = !th.pat; outro.pat = th.pat || 'none'; outro.dur = 3; outro.auto = true;
  P.main.unshift(intro);
  P.main[P.main.length - 1].tr = { type: 'fade', dur: 0.8 };
  P.main.push(outro);
  layout();
  const ts = TSTYLES.find(s => s[0] === th.tstyle);
  P.text.push(Object.assign(newText({ text: title, start: 0.2, dur: 2.6, ain: 'letters', aout: 'fade', size: 9 }), ts ? ts[2] : {}, { auto: true, start: 0.2, dur: 2.6, y: 50, x: 50, ain: 'letters' }));
  P.text.push(Object.assign(newText({ text: th.end, start: outro._start + 0.2, dur: 2.6, ain: 'zoom', aout: 'fade' }), ts ? ts[2] : {}, { auto: true, start: outro._start + 0.2, dur: 2.6, y: 50, x: 50 }));
  if (th.pfx) P.over.push(Object.assign(newPfx(th.pfx), { auto: true, start: 0, dur: 3, ain: 'fade', aout: 'fade' }));
  if (th.frame) P.over.push(Object.assign(newFrame(th.frame), { auto: true, start: 0, dur: S.mainEnd || outro._start + 3, color: th.frame === 'arab' || th.frame === 'gold' ? '#d4af37' : '#ffffff' }));
  S.sel = null;
  changed();
  seek(0); setScrollFromT();
  toast('Brzi projekat je spreman. Pusti ga ili izmijeni po želji.');
}

/* ================= PODIJELJENI EKRAN ================= */
const SPLITS = [
  ['2h', '2 jedan pored drugog', [[25, 50, 50, 100], [75, 50, 50, 100]]],
  ['2v', '2 jedan iznad drugog', [[50, 25, 100, 50], [50, 75, 100, 50]]],
  ['3', '3 (veliki + 2 mala)', [[33.3, 50, 66.6, 100], [83.3, 25, 33.4, 50], [83.3, 75, 33.4, 50]]],
  ['3v', '3 uspravne trake', [[16.66, 50, 33.33, 100], [50, 50, 33.34, 100], [83.33, 50, 33.33, 100]]],
  ['4', '4 mreža', [[25, 25, 50, 50], [75, 25, 50, 50], [25, 75, 50, 50], [75, 75, 50, 50]]],
  ['diag', 'Dijagonalno 2', [[50, 50, 100, 100, 'tl'], [50, 50, 100, 100, 'br']]],
];
let splitPending = null;
function splitScreen() {
  const d = dialog(`<h2>Podijeljeni ekran</h2><div class="mut" style="margin-bottom:10px">Izaberi raspored, pa odaberi onoliko videa ili slika koliko ima polja.</div>
    <div class="grid">${SPLITS.map(([k, l]) => `<button data-s="${k}"><canvas width="128" height="80" data-p="${k}"></canvas>${l}</button>`).join('')}</div>
    <label class="row" style="margin-top:10px"><input type="checkbox" id="spB" checked> Bijela linija između polja</label>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="spX">Zatvori</button></div>`);
  d.querySelectorAll('canvas').forEach(c => {
    const L = SPLITS.find(q => q[0] === c.dataset.p)[2], x = c.getContext('2d');
    x.fillStyle = '#111'; x.fillRect(0, 0, 128, 80);
    L.forEach(([cx, cy, w, h, dg], i) => { x.fillStyle = CONF[i]; if (dg) { x.beginPath(); if (dg === 'tl') { x.moveTo(0, 0); x.lineTo(128, 0); x.lineTo(0, 80); } else { x.moveTo(128, 0); x.lineTo(128, 80); x.lineTo(0, 80); } x.fill(); } else x.fillRect((cx - w / 2) * 1.28 + 1, (cy - h / 2) * 0.8 + 1, w * 1.28 - 2, h * 0.8 - 2); });
  });
  d.querySelector('#spX').onclick = closeDialog;
  d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    splitPending = { layout: SPLITS.find(q => q[0] === b.dataset.s), border: d.querySelector('#spB').checked };
    closeDialog();
    toast('Odaberi ' + splitPending.layout[2].length + ' videa/slike');
    $('#fSplit').click();
  });
}
async function splitFiles(files) {
  if (!splitPending || !files.length) return;
  const L = splitPending.layout[2], border = splitPending.border;
  const ms = [];
  for (const f of files.slice(0, L.length)) { const m = await addFile(f); if (m && m.type !== 'audio') ms.push(m); }
  if (!ms.length) return;
  let dur = 0;
  ms.forEach(m => { dur = Math.max(dur, m.type === 'video' ? m.dur : 5); });
  const start = S.T;
  ms.forEach((m, i) => {
    const [cx, cy, w, h, dg] = L[i];
    const o = newOverMedia(m);
    Object.assign(o, { start, x: cx, y: cy, w, h, box: true, ain: 'fade', aout: 'fade', bw: border ? 4 : 0, bc: '#ffffff', diag: dg || null });
    if (m.type === 'image') o.dur = dur;
    if (i > 0) o.vol = 0;
    S.proj.over.push(o);
  });
  splitPending = null;
  S.sel = null;
  changed();
  toast('Podijeljeni ekran je dodan na traku Slojevi');
}

/* ================= NOVE STAVKE ================= */
function newPfx(type) { return { id: uid(), kind: 'fx', type, start: S.T, dur: 5, amount: type === 'fireworks' ? 75 : type === 'bokeh' ? 25 : 80, size: 100, speed: 100, color: type === 'snow' ? '#ffffff' : type === 'rain' ? '#aecbff' : type === 'fireflies' ? '#d4ff6a' : type === 'rays' ? '#fff3c4' : type === 'stars' || type === 'moon' ? '#fff6d5' : type === 'hearts' ? '#ff2d55' : '#ffd166', op: 100, ain: 'fade', aout: 'fade', ad: 0.8, x: 50, y: 50 }; }
function newFrame(style) { return { id: uid(), kind: 'frame', style, start: S.T, dur: 5, th: style === 'polaroid' ? 4 : style === 'film' ? 6 : style === 'soft' ? 30 : 5, color: style === 'gold' || style === 'arab' || style === 'ornament' ? '#d4af37' : style === 'neon' ? '#2ec4b6' : style === 'soft' || style === 'cinema' || style === 'tv' ? '#000000' : '#ffffff', op: 100, ain: 'fade', aout: 'fade', ad: 0.5, x: 50, y: 50 }; }
function pickPfx() {
  const d = dialog(`<h2>Efekti (čestice i svjetla)</h2><div class="grid">${PFX.map(([k, l]) => `<button data-k="${k}">${l}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="pfX">Zatvori</button></div>`);
  d.querySelector('#pfX').onclick = closeDialog;
  d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { closeDialog(); addItem('over', newPfx(b.dataset.k)); });
}
function pickFrame() {
  const d = dialog(`<h2>Okviri</h2><div class="grid">${FRAMES.map(([k, l]) => `<button data-k="${k}"><canvas width="128" height="80" data-p="${k}"></canvas>${l}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="frX">Zatvori</button></div>`);
  d.querySelectorAll('canvas').forEach(c => {
    // mali pregled okvira
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 128, 80); g.addColorStop(0, '#5aa9ff'); g.addColorStop(1, '#ff5a4e'); x.fillStyle = g; x.fillRect(0, 0, 128, 80);
    const o = newFrame(c.dataset.p); o.start = 0; o._len = 5; o.ain = 'none'; o.aout = 'none';
    drawFrame(o, 1, x, 128, 80);
  });
  d.querySelector('#frX').onclick = closeDialog;
  d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { closeDialog(); const o = newFrame(b.dataset.k); o.dur = Math.max(5, S.total - S.T); addItem('over', o); });
}

TRANS.push.apply(TRANS, TRANS2);
