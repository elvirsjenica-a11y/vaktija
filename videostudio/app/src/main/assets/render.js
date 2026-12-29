/* Crtanje kadra, reprodukcija, zvuk i izvoz. */
'use strict';
const cv = $('#cv');
let ctx = cv.getContext('2d');
const EL = {};        // id stavke -> {el, mid, gain}
let AC = null, master = null, outGain = null, recDest = null;
let hits = [];        // za dodir na pregledu
const tmpC = document.createElement('canvas'), tmpX = tmpC.getContext('2d', { willReadFrequently: true });
const tmp2 = document.createElement('canvas'), tmp2X = tmp2.getContext('2d');

/* ---------- zvuk ---------- */
function ensureAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain();
    outGain = AC.createGain();
    recDest = AC.createMediaStreamDestination();
    master.connect(outGain); outGain.connect(AC.destination);
    master.connect(recDest);
    for (const k in EL) hook(EL[k]);
  } catch (e) { AC = null; }
}
function hook(e) {
  if (!AC || e.gain || !e.el) return;
  try {
    const src = AC.createMediaElementSource(e.el);
    e.gain = AC.createGain();
    src.connect(e.gain); e.gain.connect(master);
    e.afx = 'none';
  } catch (er) { }
}
function elFor(it) {
  const m = S.media[it.mid];
  if (!m || m.type === 'image') return null;
  let e = EL[it.id];
  if (e && e.mid === it.mid) return e.el;
  if (e) dropEl(it.id);
  const el = document.createElement(m.type === 'video' ? 'video' : 'audio');
  el.preload = 'auto'; el.playsInline = true; el.src = m.url;
  el.addEventListener('seeked', reqDraw);
  el.addEventListener('loadeddata', reqDraw);
  e = EL[it.id] = { el, mid: it.mid, gain: null };
  hook(e);
  return el;
}
function dropEl(id) {
  const e = EL[id];
  if (!e) return;
  try { e.el.pause(); } catch (er) { }
  if (e.gain) try { e.gain.disconnect(); } catch (er) { }
  e.el.removeAttribute('src'); e.el.load();
  delete EL[id];
}
function setVol(id, v) {
  const e = EL[id];
  if (!e) return;
  if (e.gain) { e.gain.gain.value = v; e.el.volume = 1; }
  else e.el.volume = clamp(v, 0, 1);
}
function fadeMul(t, len, fi, fo) {
  let g = 1;
  if (fi > 0 && t < fi) g *= t / fi;
  if (fo > 0 && t > len - fo) g *= Math.max(0, (len - t) / fo);
  return g;
}

/* Uskladi sve video/audio elemente s vremenom T */
function syncMedia(T, playing) {
  const P = S.proj, live = new Set();
  const list = [];
  for (const c of P.main) if (c.kind === 'media' && S.media[c.mid] && S.media[c.mid].type === 'video')
    list.push([c, c._start, c._len, c.mute ? 0 : c.vol / 100 * fadeMul(T - c._start, c._len, c.fadeIn, c.fadeOut)]);
  for (const o of P.over) if (o.kind === 'media' && S.media[o.mid] && S.media[o.mid].type === 'video')
    list.push([o, o.start, o._len, o.mute ? 0 : o.vol / 100 * fadeMul(T - o.start, o._len, o.fadeIn || 0, o.fadeOut || 0)]);
  for (const a of P.audio) if (S.media[a.mid])
    list.push([a, a.start, a._len, a.mute ? 0 : a.vol / 100 * fadeMul(T - a.start, a._len, a.fadeIn, a.fadeOut)]);
  for (const [it, st, len, vol] of list) {
    const el = elFor(it);
    if (!el) continue;
    live.add(it.id);
    if (AC && EL[it.id]) setAfx(EL[it.id], it.afx);
    const sp = it.speed || 1;
    const active = T >= st && T < st + len;
    if (!active) {
      if (!el.paused) el.pause();
      if (T < st && st - T < 1.2 && Math.abs(el.currentTime - it.in) > 0.1 && !el.seeking) el.currentTime = it.in;
      continue;
    }
    let lt = it.in + (T - st) * sp;
    if (el.duration) lt = Math.min(lt, el.duration - 0.03);
    setVol(it.id, vol);
    if (playing) {
      if (el.playbackRate !== sp) el.playbackRate = sp;
      if (el.paused) {
        if (Math.abs(el.currentTime - lt) > 0.12) el.currentTime = lt;
        const p = el.play(); if (p) p.catch(() => { });
      } else if (Math.abs(el.currentTime - lt) > 0.35) el.currentTime = lt;
    } else {
      if (!el.paused) el.pause();
      if (Math.abs(el.currentTime - lt) > 0.02 && !el.seeking) el.currentTime = lt;
    }
  }
  for (const k in EL) if (!live.has(k)) dropEl(k);
}
function pauseAll() { for (const k in EL) try { EL[k].el.pause(); } catch (e) { } }

/* ---------- filteri ---------- */
const PRESETS = [
  ['none', 'Bez filtera', {}],
  ['vivid', 'Živo', { sat: 45, con: 15 }],
  ['warm', 'Toplo', { temp: 35, sat: 10 }],
  ['cool', 'Hladno', { temp: -35, bri: 3 }],
  ['bw', 'Crno-bijelo', { gray: 100, con: 15 }],
  ['noir', 'Noir', { gray: 100, con: 45, bri: -10, vig: 60 }],
  ['sepia', 'Sepija', { sep: 80, con: 5 }],
  ['vintage', 'Vintage', { sep: 35, con: -10, sat: -20, fade: 25, vig: 40 }],
  ['film', 'Film', { con: 20, sat: -15, temp: 12, fade: 12, vig: 30 }],
  ['dream', 'San', { bri: 10, blur: 2, sat: 20, fade: 20 }],
  ['drama', 'Drama', { con: 50, sat: -25, vig: 55 }],
  ['sunset', 'Zalazak', { temp: 50, sat: 30, hue: -8 }],
  ['ocean', 'Okean', { temp: -45, hue: 8, sat: 15 }],
  ['mint', 'Menta', { hue: 30, sat: 10, bri: 5 }],
  ['pink', 'Roza', { hue: -25, sat: 25, bri: 6 }],
  ['fade', 'Blijedo', { fade: 40, con: -15 }],
  ['bright', 'Svijetlo', { bri: 25, con: 5 }],
  ['dark', 'Tamno', { bri: -25, con: 20, vig: 30 }],
  ['invert', 'Negativ', { inv: 100 }],
  ['pop', 'Pop art', { sat: 120, con: 40 }],
];
function applyPreset(f, key) {
  const p = PRESETS.find(x => x[0] === key);
  const op = f.op;
  Object.assign(f, FILT0(), p ? p[2] : {});
  f.op = op;
}
function cssFilter(f, W) {
  if (!f) return 'none';
  let s = '';
  if (f.bri) s += `brightness(${1 + f.bri / 100}) `;
  if (f.con) s += `contrast(${1 + f.con / 100}) `;
  if (f.sat) s += `saturate(${1 + f.sat / 100}) `;
  if (f.hue) s += `hue-rotate(${f.hue}deg) `;
  if (f.gray) s += `grayscale(${f.gray / 100}) `;
  if (f.sep) s += `sepia(${f.sep / 100}) `;
  if (f.inv) s += `invert(${f.inv / 100}) `;
  if (f.blur) s += `blur(${(f.blur * W / 1000).toFixed(1)}px) `;
  return s || 'none';
}
function postFx(f, x, y, w, h) {
  if (!f) return;
  if (f.temp) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = Math.min(1, Math.abs(f.temp) / 70);
    ctx.fillStyle = f.temp > 0 ? '#ff8a1e' : '#1e8cff';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  if (f.fade) {
    ctx.save(); ctx.globalAlpha = f.fade / 160; ctx.fillStyle = '#d8d2c4'; ctx.fillRect(x, y, w, h); ctx.restore();
  }
  if (f.vig) {
    ctx.save();
    const cx = x + w / 2, cy = y + h / 2, r = Math.hypot(w, h) / 2;
    const g = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${f.vig / 100})`);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
}

/* ---------- glavni klip ---------- */
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function srcOf(it) {
  const m = S.media[it.mid];
  if (!m) return null;
  if (m.type === 'image') return m.img && m.img.complete ? [m.img, m.w, m.h] : null;
  const el = EL[it.id] && EL[it.id].el;
  if (!el || el.readyState < 2) return null;
  return [el, el.videoWidth || m.w, el.videoHeight || m.h];
}
function outerTf(o, W, H) {
  ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha);
  if (o.dx || o.dy || o.scale || o.rot || o.sx != null || o.sy != null) {
    ctx.translate(W / 2 + (o.dx || 0), H / 2 + (o.dy || 0));
    if (o.rot) ctx.rotate(o.rot);
    if (o.scale) ctx.scale(o.scale, o.scale);
    if (o.sx != null || o.sy != null) ctx.scale(o.sx == null ? 1 : o.sx, o.sy == null ? 1 : o.sy);
    ctx.translate(-W / 2, -H / 2);
  }
  if (o.clip) { ctx.beginPath(); o.clip(ctx); ctx.clip(); }
}
function drawMain(c, T, o) {
  o = o || {};
  if (!c.fx || c.fx === 'none') return drawMainBase(c, T, o);
  const W = cv.width, H = cv.height, main = ctx;
  sizeTo(fxC, W, H);
  ctx = fxX; resetX(fxX);
  try { drawMainBase(c, T, {}); clipFx(fxX, c, T - c._start); }
  finally { ctx = main; }
  ctx.save();
  outerTf(o, W, H);
  ctx.drawImage(fxC, 0, 0);
  ctx.restore();
}
function drawMainBase(c, T, o) {
  const W = cv.width, H = cv.height;
  o = o || {};
  const lp = clamp((T - c._start) / c._len, 0, 1);
  ctx.save();
  outerTf(o, W, H);
  const f = c.filt;
  if (c.kind === 'color') {
    if (c.grad) { const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, c.color); g.addColorStop(1, c.color2); ctx.fillStyle = g; }
    else ctx.fillStyle = c.color;
    ctx.fillRect(0, 0, W, H);
    if (c.pat && c.pat !== 'none') drawPattern(c, W, H, T - c._start);
    postFx(f, 0, 0, W, H);
    ctx.restore();
    return;
  }
  const s = srcOf(c);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (!s) { ctx.restore(); return; }
  const [img, iw, ih] = s;
  const rotated = Math.abs(Math.round((c.rot || 0) / 90)) % 2 === 1;
  const bw = rotated ? ih : iw, bh = rotated ? iw : ih;
  const fitS = Math.min(W / bw, H / bh), fillS = Math.max(W / bw, H / bh);
  // pozadina (zamućena / boja)
  if (c.fit === 'fit' && Math.abs(bw / bh - W / H) > 0.01) {
    const P = S.proj;
    if (P.bg === 'blur') {
      ctx.save();
      ctx.filter = `blur(${Math.round(W / 40)}px) brightness(0.6)`;
      const sc = fillS * 1.1;
      ctx.drawImage(img, (W - iw * sc) / 2, (H - ih * sc) / 2, iw * sc, ih * sc);
      ctx.restore();
    } else if (P.bg === 'color') { ctx.fillStyle = P.bgColor; ctx.fillRect(0, 0, W, H); }
  }
  let sc = (c.fit === 'fill' ? fillS : fitS) * (c.zoom || 1);
  let cx = W / 2 + (c.px || 0) * W / 100, cy = H / 2 + (c.py || 0) * H / 100;
  // Ken Burns
  const e = ease(lp);
  switch (c.kb) {
    case 'in': sc *= 1 + 0.25 * e; break;
    case 'out': sc *= 1.25 - 0.25 * e; break;
    case 'left': sc *= 1.15; cx += W * 0.06 * (1 - 2 * e); break;
    case 'right': sc *= 1.15; cx -= W * 0.06 * (1 - 2 * e); break;
    case 'up': sc *= 1.15; cy += H * 0.06 * (1 - 2 * e); break;
    case 'down': sc *= 1.15; cy -= H * 0.06 * (1 - 2 * e); break;
  }
  // Zoom i pomak (kao Camtasia)
  if (c.zp && c.zp.on) {
    const z = c.zp, zs = z.s1 + (z.s2 - z.s1) * e;
    const zx = z.x1 + (z.x2 - z.x1) * e, zy = z.y1 + (z.y2 - z.y1) * e;
    sc *= zs; cx -= zx * W / 100 * zs; cy -= zy * H / 100 * zs;
  }
  ctx.save();
  ctx.filter = cssFilter(f, W);
  ctx.translate(cx, cy);
  if (c.rot) ctx.rotate(c.rot * Math.PI / 180);
  ctx.scale(c.flipH ? -1 : 1, c.flipV ? -1 : 1);
  ctx.globalAlpha *= (f && f.op != null ? f.op / 100 : 1);
  ctx.drawImage(img, -iw * sc / 2, -ih * sc / 2, iw * sc, ih * sc);
  ctx.restore();
  postFx(f, 0, 0, W, H);
  ctx.restore();
}

const TRANS = [
  ['none', 'Bez'], ['fade', 'Pretapanje'], ['black', 'Kroz crno'], ['white', 'Kroz bijelo'],
  ['slideL', 'Klizi lijevo'], ['slideR', 'Klizi desno'], ['slideU', 'Klizi gore'], ['slideD', 'Klizi dolje'],
  ['wipeL', 'Brisanje ←'], ['wipeR', 'Brisanje →'], ['wipeD', 'Brisanje ↓'], ['circle', 'Krug'],
  ['zoom', 'Zum'], ['zoomOut', 'Odzum'], ['blur', 'Zamućenje'], ['spin', 'Okret'],
  ['split', 'Zavjesa'], ['diag', 'Dijagonala'], ['flash', 'Bljesak'], ['pixel', 'Pikseli'],
];
function drawTrans(a, b, p, T) {
  const W = cv.width, H = cv.height, e = ease(p);
  switch (a.tr.type) {
    case 'fade': drawMain(a, T); drawMain(b, T, { alpha: e }); break;
    case 'black': case 'white': case 'flash': {
      const col = a.tr.type === 'black' ? '#000' : '#fff';
      if (a.tr.type === 'flash') { drawMain(a, T); drawMain(b, T, { alpha: e }); ctx.save(); ctx.globalAlpha = 1 - Math.abs(p - .5) * 2; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); break; }
      if (p < .5) { drawMain(a, T); ctx.save(); ctx.globalAlpha = p * 2; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      else { drawMain(b, T); ctx.save(); ctx.globalAlpha = (1 - p) * 2; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      break;
    }
    case 'slideL': drawMain(a, T, { dx: -e * W }); drawMain(b, T, { dx: (1 - e) * W }); break;
    case 'slideR': drawMain(a, T, { dx: e * W }); drawMain(b, T, { dx: -(1 - e) * W }); break;
    case 'slideU': drawMain(a, T, { dy: -e * H }); drawMain(b, T, { dy: (1 - e) * H }); break;
    case 'slideD': drawMain(a, T, { dy: e * H }); drawMain(b, T, { dy: -(1 - e) * H }); break;
    case 'wipeL': drawMain(a, T); drawMain(b, T, { clip: x => x.rect(W * (1 - e), 0, W * e, H) }); break;
    case 'wipeR': drawMain(a, T); drawMain(b, T, { clip: x => x.rect(0, 0, W * e, H) }); break;
    case 'wipeD': drawMain(a, T); drawMain(b, T, { clip: x => x.rect(0, 0, W, H * e) }); break;
    case 'circle': drawMain(a, T); drawMain(b, T, { clip: x => x.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * e, 0, 7) }); break;
    case 'zoom': drawMain(a, T, { scale: 1 + e, alpha: 1 - e }); drawMain(b, T, { scale: 0.5 + 0.5 * e, alpha: e }); break;
    case 'zoomOut': drawMain(a, T, { scale: 1 - 0.5 * e, alpha: 1 - e }); drawMain(b, T, { scale: 2 - e, alpha: e }); break;
    case 'blur': {
      ctx.save(); ctx.filter = `blur(${(e * W / 50).toFixed(1)}px)`; drawMain(a, T); ctx.restore();
      ctx.save(); ctx.filter = `blur(${((1 - e) * W / 50).toFixed(1)}px)`; drawMain(b, T, { alpha: e }); ctx.restore();
      break;
    }
    case 'spin': drawMain(a, T); drawMain(b, T, { rot: (1 - e) * Math.PI, scale: Math.max(0.01, e) }); break;
    case 'split': drawMain(a, T); drawMain(b, T, { clip: x => x.rect(W / 2 * (1 - e), 0, W * e, H) }); break;
    case 'diag': drawMain(a, T); drawMain(b, T, { clip: x => { const d = (W + H) * e; x.moveTo(0, 0); x.lineTo(d, 0); x.lineTo(0, d); x.closePath(); } }); break;
    case 'pixel': {
      drawMain(p < .5 ? a : b, T);
      const k = Math.max(1, Math.round((1 - Math.abs(p - .5) * 2) * 40));
      if (k > 1) {
        tmp2.width = Math.max(1, Math.round(W / k)); tmp2.height = Math.max(1, Math.round(H / k));
        tmp2X.drawImage(cv, 0, 0, tmp2.width, tmp2.height);
        ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp2, 0, 0, W, H); ctx.restore();
      }
      break;
    }
    default: if (!transExtra(a, b, p, T, a.tr.type)) drawMain(p < .5 ? a : b, T);
  }
}

/* ---------- animacije ulaza/izlaza ---------- */
const ANIM_IN = [['none', 'Bez'], ['fade', 'Pojava'], ['letters', 'Slovo po slovo (tekst)'], ['words', 'Riječ po riječ (tekst)'], ['slideU', 'Odozdo'], ['slideD', 'Odozgo'], ['slideL', 'S desna'], ['slideR', 'S lijeva'], ['zoom', 'Zum'], ['pop', 'Iskok'], ['spin', 'Okret'], ['blur', 'Izoštri'], ['type', 'Kucanje (tekst)'], ['bounce', 'Odskok']];
const ANIM_OUT = [['none', 'Bez'], ['fade', 'Nestajanje'], ['slideU', 'Gore'], ['slideD', 'Dolje'], ['slideL', 'Lijevo'], ['slideR', 'Desno'], ['zoom', 'Zum'], ['spin', 'Okret'], ['blur', 'Zamuti']];
function animState(it, T) {
  const t = T - it.start, len = it._len, d = it.ad || 0.6;
  const st = { a: 1, dx: 0, dy: 0, s: 1, r: 0, blur: 0, chars: 1, hue: 0, glow: 0, lt: t };
  const W = cv.width, H = cv.height;
  const apply = (type, k, out) => { // k: 0 skriveno -> 1 normalno
    const e = ease(clamp(k, 0, 1));
    switch (type) {
      case 'fade': st.a *= e; break;
      case 'slideU': st.dy += (1 - e) * H * (out ? -0.25 : 0.25); st.a *= e; break;
      case 'slideD': st.dy += (1 - e) * H * (out ? 0.25 : -0.25); st.a *= e; break;
      case 'slideL': st.dx += (1 - e) * W * (out ? -0.3 : 0.3); st.a *= e; break;
      case 'slideR': st.dx += (1 - e) * W * (out ? 0.3 : -0.3); st.a *= e; break;
      case 'zoom': st.s *= e; break;
      case 'pop': { const kk = clamp(k, 0, 1); st.s *= kk < .7 ? kk / .7 * 1.15 : 1.15 - (kk - .7) / .3 * .15; break; }
      case 'bounce': { const kk = clamp(k, 0, 1); st.dy -= Math.abs(Math.sin(kk * Math.PI * 2.5)) * (1 - kk) * H * 0.15; st.a *= Math.min(1, kk * 4); break; }
      case 'spin': st.r += (1 - e) * Math.PI * 2; st.s *= e; break;
      case 'blur': st.blur += (1 - e) * 20; st.a *= e; break;
      case 'type': st.chars = clamp(k, 0, 1); break;
    }
  };
  if (it.ain && it.ain !== 'none') apply(it.ain, it.ain === 'type' ? t / Math.max(d, len * 0.5) : t / d, false);
  if (it.aout && it.aout !== 'none') apply(it.aout, (len - t) / d, true);
  if (it.loop && it.loop !== 'none') loopApply(it, T, st);
  return st;
}

/* ---------- slojevi (slike, video, oblici, zamućenje) ---------- */
function chroma(img, iw, ih, w, h, ch) {
  const sc = Math.min(1, 480 / Math.max(w, h));
  tmpC.width = Math.max(1, Math.round(w * sc)); tmpC.height = Math.max(1, Math.round(h * sc));
  tmpX.clearRect(0, 0, tmpC.width, tmpC.height);
  tmpX.drawImage(img, 0, 0, tmpC.width, tmpC.height);
  const d = tmpX.getImageData(0, 0, tmpC.width, tmpC.height), a = d.data;
  const kr = parseInt(ch.color.slice(1, 3), 16), kg = parseInt(ch.color.slice(3, 5), 16), kb = parseInt(ch.color.slice(5, 7), 16);
  const tol = ch.tol * 4.4, soft = Math.max(1, ch.soft * 3);
  for (let i = 0; i < a.length; i += 4) {
    const dist = Math.abs(a[i] - kr) + Math.abs(a[i + 1] - kg) + Math.abs(a[i + 2] - kb);
    if (dist < tol) a[i + 3] = 0;
    else if (dist < tol + soft) a[i + 3] = a[i + 3] * (dist - tol) / soft;
  }
  tmpX.putImageData(d, 0, 0);
  return tmpC;
}
function shapePath(x, sh, w, h) {
  x.beginPath();
  switch (sh) {
    case 'circle': x.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); break;
    case 'round': x.roundRect ? x.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.2) : x.rect(-w / 2, -h / 2, w, h); break;
    case 'arrow': {
      const sh2 = h * 0.35, hw = Math.min(w * 0.4, h);
      x.moveTo(-w / 2, -sh2 / 2); x.lineTo(w / 2 - hw, -sh2 / 2); x.lineTo(w / 2 - hw, -h / 2); x.lineTo(w / 2, 0);
      x.lineTo(w / 2 - hw, h / 2); x.lineTo(w / 2 - hw, sh2 / 2); x.lineTo(-w / 2, sh2 / 2); x.closePath(); break;
    }
    case 'line': x.rect(-w / 2, -Math.max(2, h * 0.08) / 2, w, Math.max(2, h * 0.08)); break;
    case 'star': for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, an = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(an) * w / 2 * r, Math.sin(an) * h / 2 * r); } x.closePath(); break;
    case 'heart': {
      x.moveTo(0, h * 0.35);
      x.bezierCurveTo(-w * 0.6, -h * 0.05, -w * 0.3, -h * 0.55, 0, -h * 0.2);
      x.bezierCurveTo(w * 0.3, -h * 0.55, w * 0.6, -h * 0.05, 0, h * 0.35); x.closePath(); break;
    }
    case 'callout': {
      const r = Math.min(w, h) * 0.15, bh = h * 0.78;
      x.moveTo(-w / 2 + r, -h / 2); x.arcTo(w / 2, -h / 2, w / 2, -h / 2 + bh, r); x.arcTo(w / 2, -h / 2 + bh, -w / 2, -h / 2 + bh, r);
      x.lineTo(-w * 0.1, -h / 2 + bh); x.lineTo(-w * 0.25, h / 2); x.lineTo(-w * 0.25, -h / 2 + bh);
      x.arcTo(-w / 2, -h / 2 + bh, -w / 2, -h / 2, r); x.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); x.closePath(); break;
    }
    case 'tri': x.moveTo(0, -h / 2); x.lineTo(w / 2, h / 2); x.lineTo(-w / 2, h / 2); x.closePath(); break;
    default: x.rect(-w / 2, -h / 2, w, h);
  }
}
function hexA(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}
function drawOver(o, T) {
  const W = cv.width, H = cv.height;
  if (o.kind === 'fx') { drawParticles(o, T); return; }
  if (o.kind === 'frame') { drawFrame(o, T); return; }
  if (o.kind === 'draw') { drawStrokes(o, T); return; }
  const st = animState(o, T);
  const ef = effOf(o, T);
  const cx = ef.x / 100 * W + st.dx, cy = ef.y / 100 * H + st.dy;
  let w = o.w / 100 * W * ef.sc, h;
  let src = null;
  if (o.kind === 'media') {
    src = srcOf(o);
    const m = S.media[o.mid];
    h = o.box ? o.h / 100 * H * ef.sc : w * ((m && m.h) || 9) / ((m && m.w) || 16);
  } else h = o.h / 100 * H * ef.sc;
  if (o.kind === 'blur') {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2), ww = Math.max(2, Math.round(w)), hh = Math.max(2, Math.round(h));
    tmp2.width = ww; tmp2.height = hh;
    tmp2X.drawImage(cv, x0, y0, ww, hh, 0, 0, ww, hh);
    ctx.save();
    ctx.beginPath();
    if (o.shape === 'circle') ctx.ellipse(cx, cy, ww / 2, hh / 2, 0, 0, 7); else ctx.rect(x0, y0, ww, hh);
    ctx.clip();
    if (o.mode === 'pixel') {
      const k = Math.max(2, o.amount);
      const sw = Math.max(1, Math.round(ww / k)), sh = Math.max(1, Math.round(hh / k));
      tmpC.width = sw; tmpC.height = sh;
      tmpX.drawImage(tmp2, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmpC, x0, y0, ww, hh);
    } else {
      ctx.filter = `blur(${o.amount * W / 1000}px)`;
      ctx.drawImage(tmp2, x0 - 0, y0 - 0);
      ctx.drawImage(tmp2, x0, y0);
    }
    ctx.restore();
    hits.push({ id: o.id, list: 'over', cx, cy, w, h });
    return;
  }
  ctx.save();
  ctx.globalAlpha = (ef.op / 100) * st.a;
  if (o.blend && o.blend !== 'normal') ctx.globalCompositeOperation = o.blend;
  if (o.diag) { ctx.beginPath(); if (o.diag === 'tl') { ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(0, H); } else { ctx.moveTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(0, H); } ctx.closePath(); ctx.clip(); }
  ctx.translate(cx, cy);
  ctx.rotate(ef.rot * Math.PI / 180 + st.r);
  ctx.scale(st.s * (o.flipH ? -1 : 1), st.s);
  if (st.blur || st.hue) ctx.filter = (st.blur ? `blur(${st.blur}px) ` : '') + (st.hue ? `hue-rotate(${st.hue}deg)` : '');
  if (st.glow) { ctx.shadowColor = o.fill || '#fff'; ctx.shadowBlur = W / 40 * st.glow; }
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = W / 60; ctx.shadowOffsetY = W / 200; }
  if (o.kind === 'shape') {
    shapePath(ctx, o.shape, w, h);
    if (o.fillA > 0) { ctx.fillStyle = hexA(o.fill, o.fillA / 100); ctx.fill(); }
    ctx.shadowColor = 'transparent';
    if (o.sw > 0) { ctx.lineWidth = o.sw * W / 1000; ctx.strokeStyle = o.stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
  } else if (src) {
    const [img, iw, ih] = src;
    let draw = img;
    if (o.chroma && o.chroma.on) { draw = chroma(img, iw, ih, w, h, o.chroma); }
    if (o.radius > 0 || o.mask === 'circle') {
      ctx.beginPath();
      if (o.mask === 'circle') ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 7);
      else if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * o.radius / 100); else ctx.rect(-w / 2, -h / 2, w, h);
      ctx.clip();
    }
    const fs = cssFilter(o.filt, W);
    if (fs !== 'none') ctx.filter = (st.blur ? `blur(${st.blur}px) ` : '') + (st.hue ? `hue-rotate(${st.hue}deg) ` : '') + fs;
    ctx.shadowColor = 'transparent';
    if (o.box && !(o.chroma && o.chroma.on)) {
      const r = Math.max(w / iw, h / ih), sw = w / r, sh = h / r;
      ctx.drawImage(draw, (iw - sw) / 2, (ih - sh) / 2, sw, sh, -w / 2, -h / 2, w, h);
    } else ctx.drawImage(draw, -w / 2, -h / 2, w, h);
    if (o.bw > 0) {
      ctx.filter = 'none';
      ctx.lineWidth = o.bw * W / 1000; ctx.strokeStyle = o.bc;
      ctx.beginPath();
      if (o.mask === 'circle') ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 7);
      else if (o.radius > 0 && ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * o.radius / 100); else ctx.rect(-w / 2, -h / 2, w, h);
      ctx.stroke();
    }
  }
  ctx.restore();
  hits.push({ id: o.id, list: 'over', cx: ef.x / 100 * W, cy: ef.y / 100 * H, w, h });
}

/* ---------- tekst ---------- */
const GENERIC = { 'sans-serif': 1, serif: 1, monospace: 1, cursive: 1, fantasy: 1 };
function fontCss(f) { f = f || 'sans-serif'; return GENERIC[f] ? f : `"${f}", sans-serif`; }
function drawText(t, T) {
  const W = cv.width, H = cv.height;
  const st = animState(t, T);
  const ef = effOf(t, T);
  const fs = t.size / 100 * H * ef.sc;
  ctx.save();
  ctx.font = `${t.italic ? 'italic ' : ''}${t.bold ? '700 ' : '400 '}${fs}px ${fontCss(t.font)}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = (t.ls || 0) * fs / 100 + 'px';
  const full = (t.text || '').split('\n');
  const perChar = t.ain === 'letters' || t.ain === 'words' || t.loop === 'wave';
  let txt = t.text || '';
  if (st.chars < 1) txt = txt.slice(0, Math.floor(txt.length * st.chars));
  const lines = txt.split('\n');
  const lh = fs * (t.lh || 1.2);
  const widths = full.map(l => ctx.measureText(l).width);
  const mw = Math.max(1, ...widths), th = lh * full.length;
  const pad = fs * (t.pad == null ? 0.35 : t.pad / 100);
  const cx = ef.x / 100 * W + st.dx, cy = ef.y / 100 * H + st.dy;
  ctx.globalAlpha = (ef.op / 100) * st.a;
  ctx.translate(cx, cy);
  ctx.rotate(ef.rot * Math.PI / 180 + st.r);
  ctx.scale(st.s, st.s);
  if (t.tiltX || t.tiltY) ctx.transform(1, Math.tan((t.tiltY || 0) * Math.PI / 180), Math.tan((t.tiltX || 0) * Math.PI / 180), 1, 0, 0);
  if (st.blur || st.hue) ctx.filter = (st.blur ? `blur(${st.blur}px) ` : '') + (st.hue ? `hue-rotate(${st.hue}deg)` : '');
  if (t.bg) {
    ctx.fillStyle = hexA(t.bgColor, t.bgA / 100);
    ctx.beginPath();
    const bx = -mw / 2 - pad, by = -th / 2 - pad * 0.6, bw2 = mw + pad * 2, bh2 = th + pad * 1.2;
    if (ctx.roundRect) ctx.roundRect(bx, by, bw2, bh2, (t.bgR || 0) / 100 * Math.min(bw2, bh2) / 2); else ctx.rect(bx, by, bw2, bh2);
    ctx.fill();
  }
  ctx.textBaseline = 'middle';
  const glowK = st.glow ? 1 + st.glow * 2 : 1;
  const paint = (l, x, y) => paintWord(t, l, x, y, fs, glowK, null);
  if (!perChar) {
    ctx.textAlign = t.align || 'center';
    const ax = t.align === 'left' ? -mw / 2 : t.align === 'right' ? mw / 2 : 0;
    if (t.refl) { // odraz ispod teksta
      ctx.save();
      ctx.translate(0, th + fs * 0.08); ctx.scale(1, -1);
      const g = ctx.createLinearGradient(0, th / 2, 0, -th / 2);
      g.addColorStop(0, hexA(t.color && t.color[0] === '#' ? t.color : '#ffffff', (t.reflA == null ? 30 : t.reflA) / 100)); g.addColorStop(0.7, hexA('#ffffff', 0));
      lines.forEach((l, i) => { const y = -th / 2 + lh * (i + 0.5); const tf = textFill(t, y, fs, ax, mw); ctx.fillStyle = tf || t.color; ctx.globalAlpha = (ef.op / 100) * st.a * (t.reflA == null ? 30 : t.reflA) / 100; ctx.fillText(l, ax, y); });
      ctx.globalCompositeOperation = 'destination-out'; void g;
      ctx.restore();
    }
    lines.forEach((l, i) => paint(l, ax, -th / 2 + lh * (i + 0.5)));
  } else {
    ctx.textAlign = 'left';
    const total = (t.text || '').replace(/\n/g, '').length || 1;
    const words = (t.text || '').split(/\s+/).length || 1;
    const rev = Math.max(0.5, t.ad || 0.6) * 1.6;
    const baseA = ctx.globalAlpha;
    let g = 0, wi = 0;
    full.forEach((l, i) => {
      const lw = widths[i];
      let x0 = t.align === 'left' ? -mw / 2 : t.align === 'right' ? mw / 2 - lw : -lw / 2;
      const y = -th / 2 + lh * (i + 0.5);
      for (let j = 0; j < l.length; j++, g++) {
        const ch = l[j];
        if (ch === ' ') wi++;
        const cx2 = x0 + ctx.measureText(l.slice(0, j)).width;
        let a = 1, dy = 0, sc = 1;
        if (t.ain === 'letters') { const k = clamp((st.lt - g * rev / total) / 0.35, 0, 1); a = k; dy = (1 - ease(k)) * fs * 0.6; sc = 0.6 + 0.4 * ease(k); }
        if (t.ain === 'words') { const k = clamp((st.lt - wi * rev / words) / 0.3, 0, 1); a = k; dy = (1 - ease(k)) * fs * 0.4; }
        if (t.loop === 'wave') dy += Math.sin(st.lt * 5 * (t.lsp || 1) + g * 0.55) * fs * 0.15;
        if (a <= 0) continue;
        ctx.save();
        ctx.globalAlpha = baseA * a;
        const cw = ctx.measureText(ch).width;
        ctx.translate(cx2 + cw / 2, y + dy);
        ctx.scale(sc, sc);
        paint(ch, -cw / 2, 0);
        ctx.restore();
      }
      g += 0;
      wi++;
    });
  }
  ctx.restore();
  hits.push({ id: t.id, list: 'text', cx: ef.x / 100 * W, cy: ef.y / 100 * H, w: mw + pad * 2, h: th + pad });
}

/* ---------- cijeli kadar ---------- */
let drawQ = false;
function reqDraw() {
  if (drawQ || S.playing) return;
  drawQ = true;
  requestAnimationFrame(() => { drawQ = false; draw(S.T); });
}
function draw(T) {
  const P = S.proj;
  const W = cv.width, H = cv.height;
  hits = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (!P) return;
  const act = P.main.filter(c => T >= c._start && T < c._start + c._len);
  if (act.length === 1) drawMain(act[0], T);
  else if (act.length >= 2) {
    const a = act[0], b = act[1];
    drawTrans(a, b, clamp((T - b._start) / Math.max(0.01, a._tr), 0, 1), T);
  }
  for (const o of P.over) if (T >= o.start && T < o.start + o._len) drawOver(o, T);
  for (const t of P.text) if (T >= t.start && T < t.start + t._len) drawText(t, T);
  // okvir oko odabranog
  if (!S.exporting && S.sel && (S.sel.list === 'over' || S.sel.list === 'text')) {
    const h = hits.find(x => x.id === S.sel.id);
    if (h) {
      ctx.save();
      ctx.setLineDash([W / 100, W / 160]);
      ctx.lineWidth = Math.max(2, W / 500);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(h.cx - h.w / 2, h.cy - h.h / 2, h.w, h.h);
      ctx.restore();
    }
  }
}

/* ---------- reprodukcija ---------- */
let clock0 = 0, T0 = 0, rafId = 0;
function play() {
  if (!S.proj || S.playing) return;
  if (S.T >= S.total - 0.05) S.T = 0;
  ensureAudio();
  S.playing = true;
  T0 = S.T; clock0 = performance.now();
  syncMedia(S.T, true);
  $('#bPlay').innerHTML = ic('pause');
  loop();
}
function pause() {
  if (!S.playing) return;
  S.playing = false;
  cancelAnimationFrame(rafId);
  pauseAll();
  $('#bPlay').innerHTML = ic('play');
  syncMedia(S.T, false);
  reqDraw();
  updTime();
}
function loop() {
  if (!S.playing) return;
  const now = performance.now();
  let T = T0 + (now - clock0) / 1000;
  const end = S.exporting ? S.exporting.end : S.total;
  if (T >= end) {
    T = end;
    S.T = T;
    draw(Math.max(0, T - 0.001));
    if (S.exporting) { S.exporting.finish(); return; }
    pause();
    setScrollFromT();
    return;
  }
  S.T = T;
  syncMedia(T, true);
  draw(T);
  if (S.exporting) S.exporting.prog(T / end);
  else { setScrollFromT(); updTime(); }
  rafId = requestAnimationFrame(loop);
}
function seek(T) {
  S.T = clamp(T, 0, S.total);
  if (S.playing) { T0 = S.T; clock0 = performance.now(); syncMedia(S.T, true); }
  else { syncMedia(S.T, false); reqDraw(); }
  updTime();
}
function updTime() {
  $('#tm').innerHTML = `<b>${fmtT(S.T)}</b> / ${fmtT(S.total)}`;
}

/* ---------- veličina platna ---------- */
function setCanvasSize(res) {
  const [w, h] = dims(S.proj, res);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  fitCanvas();
}
function fitCanvas() {
  const st = $('#stage'), r = st.getBoundingClientRect();
  const ar = cv.width / cv.height;
  let w = r.width, h = w / ar;
  if (h > r.height) { h = r.height; w = h * ar; }
  cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(h) + 'px';
}

/* ---------- izvoz videa ---------- */
function bestMime() {
  if (!window.MediaRecorder) return [];
  const c = [
    ['mp4', 'video/mp4;codecs=avc1.640028,mp4a.40.2'], ['mp4', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2'], ['mp4', 'video/mp4;codecs=avc1,mp4a.40.2'], ['mp4', 'video/mp4;codecs=avc1.42E01F,opus'], ['mp4', 'video/mp4;codecs=avc1'],
    ['webm', 'video/webm;codecs=vp9,opus'], ['webm', 'video/webm;codecs=vp8,opus'], ['webm', 'video/webm'],
  ];
  const out = [], seen = {};
  for (const [e, m] of c) if (!seen[e] && MediaRecorder.isTypeSupported(m)) { seen[e] = 1; out.push([e, m]); }
  return out;
}

async function runExport(opt) {
  pause();
  const P = S.proj;
  const prevRes = cv.height < cv.width ? cv.height : cv.width;
  setCanvasSize(opt.res);
  ensureAudio();
  if (AC && AC.state === 'suspended') await AC.resume();
  if (!AC || !recDest) { toast('Zvuk nije dostupan za izvoz'); }
  outGain && (outGain.gain.value = opt.mute ? 0 : 1);
  const chunks = [];
  const stream = cv.captureStream(opt.fps);
  if (recDest) recDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  let rec;
  try {
    rec = new MediaRecorder(stream, { mimeType: opt.mime, videoBitsPerSecond: opt.vbr, audioBitsPerSecond: 192000 });
  } catch (e) {
    try { rec = new MediaRecorder(stream, { mimeType: opt.mime }); } catch (e2) { toast('Izvoz nije podržan: ' + e2.message); setCanvasSize(prevRes); return; }
  }
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  NT && NT.keepAwake(true);
  const box = dialog(`<h2>Izvoz videa</h2><div class="mut" id="exInfo">Pripremam…</div><div class="bar" style="height:10px;margin:12px 0"><i id="exBar"></i></div>
    <div class="mut">Drži aplikaciju otvorenu i ekran upaljen dok izvoz traje (video se snima u stvarnom vremenu).</div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button id="exStop">Prekini</button></div>`);
  let cancelled = false;
  const done = new Promise(res => {
    rec.onstop = res;
    S.exporting = {
      end: S.total,
      prog: p => { const b = $('#exBar'); if (b) b.style.width = (p * 100).toFixed(1) + '%'; const i = $('#exInfo'); if (i) i.textContent = `Snimam ${fmtT(S.T, false)} / ${fmtT(S.total, false)}`; },
      finish: () => { S.playing = false; pauseAll(); setTimeout(() => { try { rec.stop(); } catch (e) { res(); } }, 250); },
    };
  });
  box.querySelector('#exStop').onclick = () => { cancelled = true; S.exporting && S.exporting.finish(); };
  // pripremi prvi kadar
  S.T = 0;
  syncMedia(0, false);
  await sleep(700);
  draw(0);
  rec.start(1000);
  await sleep(120);
  S.playing = true;
  T0 = 0; clock0 = performance.now();
  syncMedia(0, true);
  loop();
  await done;
  S.exporting = null;
  S.playing = false;
  outGain && (outGain.gain.value = 1);
  stream.getVideoTracks().forEach(t => t.stop());
  NT && NT.keepAwake(false);
  $('#bPlay').innerHTML = ic('play');
  setCanvasSize(prevRes);
  seek(0); setScrollFromT();
  if (cancelled) { closeDialog(); toast('Izvoz prekinut'); return; }
  const blob = new Blob(chunks, { type: opt.mime.split(';')[0] });
  const info = $('#exInfo'); if (info) info.textContent = 'Spremam na telefon… (' + (blob.size / 1048576).toFixed(1) + ' MB)';
  const bar = p => { const b = $('#exBar'); if (b) b.style.width = (p * 100) + '%'; };
  let res, outMime = opt.mime.split(';')[0];
  if (opt.tc) {
    const tmp = await saveBlob(blob, 'vs_izvoz_' + Date.now() + '.webm', 'video/webm', 'video', bar, { type: 'temp' });
    if (!tmp.ok) res = tmp;
    else {
      const i2 = $('#exInfo'); if (i2) i2.textContent = 'Pretvaram u MP4…';
      outMime = 'video/mp4';
      res = await new Promise(r => {
        window.__tc = j => { if (j.p != null) bar(j.p); if (j.done) r(j); };
        NT.transcode(tmp.file, opt.name + '.mp4', JSON.stringify(LOC.get('video')), opt.vbr);
      });
    }
  } else res = await saveBlob(blob, opt.name + '.' + opt.ext, outMime, 'video', bar);
  closeDialog();
  savedDialog(res, outMime, 'Video je gotov');
}
