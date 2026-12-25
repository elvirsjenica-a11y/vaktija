'use strict';
/* Jezgro: fontovi, prelom teksta, 3D slova, bar-kod, crtanje. Sve mere su u milimetrima. */
const PT = 25.4 / 72;
const J = 10; // unutrasnja razmera za tekst (px po mm) da merenje slova bude tacno

/* ---------- Fontovi ---------- */
// [ime u programu, porodica u kodu, ime u Wordu, fajlovi {r,b,i,bi} ili jedan (v=varijabilni)]
const FONTOVI = [
  ['Calibri', 'Carlito', 'Calibri', { r: 'Carlito-Regular.ttf', b: 'Carlito-Bold.ttf', i: 'Carlito-Italic.ttf', bi: 'Carlito-BoldItalic.ttf' }],
  ['Cambria', 'Caladea', 'Cambria', { r: 'Caladea-Regular.ttf', b: 'Caladea-Bold.ttf', i: 'Caladea-Italic.ttf', bi: 'Caladea-BoldItalic.ttf' }],
  ['Arial', 'LiberationSans', 'Arial', { r: 'LiberationSans-Regular.ttf', b: 'LiberationSans-Bold.ttf', i: 'LiberationSans-Italic.ttf', bi: 'LiberationSans-BoldItalic.ttf' }],
  ['Times New Roman', 'LiberationSerif', 'Times New Roman', { r: 'LiberationSerif-Regular.ttf', b: 'LiberationSerif-Bold.ttf', i: 'LiberationSerif-Italic.ttf', bi: 'LiberationSerif-BoldItalic.ttf' }],
  ['Arial Narrow', 'LiberationSansNarrow', 'Arial Narrow', { r: 'LiberationSansNarrow-Regular.ttf', b: 'LiberationSansNarrow-Bold.ttf', i: 'LiberationSansNarrow-Italic.ttf', bi: 'LiberationSansNarrow-BoldItalic.ttf' }],
  ['Courier New', 'LiberationMono', 'Courier New', { r: 'LiberationMono-Regular.ttf', b: 'LiberationMono-Bold.ttf', i: 'LiberationMono-Italic.ttf', bi: 'LiberationMono-BoldItalic.ttf' }],
  ['Verdana', 'DejaVuSans', 'Verdana', { r: 'DejaVuSans.ttf', b: 'DejaVuSans-Bold.ttf' }],
  ['Georgia', 'Gelasio', 'Georgia', { v: 'Gelasio.ttf' }],
  ['Arial Black', 'ArchivoBlack', 'Arial Black', { r: 'ArchivoBlack.ttf' }],
  ['Impact', 'Anton', 'Impact', { r: 'Anton.ttf' }],
  ['Comic Sans', 'ComicRelief', 'Comic Sans MS', { r: 'ComicRelief-Regular.ttf', b: 'ComicRelief-Bold.ttf' }],
  ['Rukopis (Chancery)', 'Chorus', 'Monotype Corsiva', { r: 'Chorus.otf' }],
  ['Century Gothic', 'Adventor', 'Century Gothic', { r: 'Adventor.otf' }],
  ['Bookman', 'Bonum', 'Bookman Old Style', { r: 'Bonum.otf' }],
  ['Poppins', 'Poppins', 'Poppins', { r: 'Poppins-Regular.ttf', b: 'Poppins-Bold.ttf', i: 'Poppins-Italic.ttf', bi: 'Poppins-BoldItalic.ttf' }],
  ['Montserrat', 'Montserrat', 'Montserrat', { v: 'Montserrat.ttf' }],
  ['Roboto', 'RobotoD', 'Roboto', { v: 'Roboto.ttf' }],
  ['Bitter', 'Bitter', 'Bitter', { v: 'Bitter.ttf' }],
  ['Lora', 'Lora', 'Lora', { v: 'Lora.ttf', vi: 'Lora-Italic.ttf' }],
];
// Ovi se skidaju pri gradnji aplikacije; ako nekog nema, ne prikazuje se.
const DODATNI = ['Pacifico', 'Lobster', 'Dancing Script', 'Oswald', 'Bebas Neue', 'Great Vibes', 'Playfair Display', 'Righteous', 'Russo One',
  'Kaushan Script', 'Caveat', 'Comfortaa', 'Marck Script', 'Bangers', 'Cinzel', 'Black Ops One', 'Fredoka', 'Rye', 'Satisfy', 'Courgette',
  'Merriweather', 'Ubuntu', 'Exo 2', 'Orbitron', 'Philosopher', 'Yeseva One', 'Alfa Slab One', 'Abril Fatface', 'Monoton', 'Bungee',
  'Bungee Shade', 'Rubik Mono One', 'Titan One', 'Luckiest Guy', 'Shrikhand', 'Sansita', 'Berkshire Swash', 'Cookie', 'Allura', 'Parisienne',
  'Tangerine', 'Sacramento', 'Yellowtail', 'Permanent Marker', 'Press Start 2P', 'Special Elite', 'Limelight', 'Ultra', 'Chango', 'Modak'];
const PC_FONTOVI = ['Segoe UI', 'Segoe Print', 'Segoe Script', 'Tahoma', 'Trebuchet MS', 'Palatino Linotype', 'Garamond', 'Constantia', 'Corbel', 'Candara',
  'Consolas', 'Lucida Console', 'Franklin Gothic Medium', 'Gabriola', 'Sylfaen', 'Algerian', 'Brush Script MT', 'Cooper Black', 'Stencil', 'Broadway', 'Ravie',
  'Jokerman', 'Curlz MT', 'Edwardian Script ITC', 'French Script MT', 'Freestyle Script', 'Lucida Handwriting', 'Old English Text MT', 'Rockwell', 'Showcard Gothic', 'Snap ITC', 'Tw Cen MT', 'Vivaldi'];
let FL = []; // {ime, f, word}
const poF = {};
function dodajFont(ime, f, word) { if (poF[f]) return; const o = { ime, f, word: word || ime }; poF[f] = o; FL.push(o); }

async function ucitajFontove(kadJos) {
  const lice = (f, url, d) => { const x = new FontFace(f, `url("fontovi/${url}")`, d); return x.load().then(y => { document.fonts.add(y); return true; }, () => false); };
  await Promise.all(FONTOVI.map(async ([ime, f, w, a]) => {
    const p = [];
    if (a.v) { p.push(lice(f, a.v, { weight: '400 700' })); if (a.vi) p.push(lice(f, a.vi, { weight: '400 700', style: 'italic' })); }
    if (a.r) p.push(lice(f, a.r, { weight: '400' }));
    if (a.b) p.push(lice(f, a.b, { weight: '700' }));
    if (a.i) p.push(lice(f, a.i, { weight: '400', style: 'italic' }));
    if (a.bi) p.push(lice(f, a.bi, { weight: '700', style: 'italic' }));
    await Promise.all(p);
  }));
  FONTOVI.forEach(([ime, f, w]) => dodajFont(ime, f, w));
  (async () => {
    const ok = await Promise.all(DODATNI.map(n => lice(n, 'dod/' + n.replace(/ /g, '') + '.ttf', { weight: '400 700' })));
    DODATNI.forEach((n, i) => ok[i] && dodajFont(n, n, n));
    const c = document.createElement('canvas').getContext('2d');
    const m = f => { c.font = f; return c.measureText('mmmWWiilČĆŽ@#').width; };
    const a = m('80px monospace'), b = m('80px serif');
    PC_FONTOVI.forEach(n => { if (m(`80px "${n}",monospace`) !== a && m(`80px "${n}",serif`) !== b) dodajFont(n, n, n); });
    kadJos && kadJos();
  })();
}
async function svojFont(id, ime, bajtovi) {
  const x = new FontFace(id, bajtovi); await x.load(); document.fonts.add(x); dodajFont(ime, id, ime);
}

/* ---------- Pomocno ---------- */
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const platno = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const SLIKE = {}; // id -> HTMLImageElement
function ucitajSliku(id, src) {
  if (SLIKE[id] && SLIKE[id].src === src) return Promise.resolve(SLIKE[id]);
  return new Promise((ok, ne) => { const i = new Image(); i.onload = () => { SLIKE[id] = i; ok(i); }; i.onerror = ne; i.src = src; });
}
async function ucitajSlikeDok(d) {
  const p = [];
  for (const id in d.slike || {}) p.push(ucitajSliku(id, d.slike[id]).catch(() => 0));
  for (const id in d.dekl || {}) p.push(ucitajSlikeDok(d.dekl[id]));
  await Promise.all(p);
}
// lagani kes sa ogranicenjem
const KES = new Map();
function kes(k, f) {
  if (KES.has(k)) { const v = KES.get(k); KES.delete(k); KES.set(k, v); return v; }
  const v = f(); KES.set(k, v);
  let px = 0; for (const x of KES.values()) px += (x.c ? x.c.width * x.c.height : 0);
  for (const [kk, x] of KES) { if (px < 24e6 && KES.size < 120) break; if (kk === k) break; px -= x.c ? x.c.width * x.c.height : 0; KES.delete(kk); }
  return v;
}

/* ispuna: '#rrggbb' | '' | {g:[boje], u:ugao, r:1 (kruzni)} */
function ispuna(c, f, x, y, w, h) {
  if (!f) return 'rgba(0,0,0,0)';
  if (typeof f === 'string') return f;
  let g;
  if (f.r) g = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.hypot(w, h) / 2);
  else {
    const a = (f.u || 0) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), l = (Math.abs(w * dx) + Math.abs(h * dy)) / 2, cx = x + w / 2, cy = y + h / 2;
    g = c.createLinearGradient(cx - dx * l, cy - dy * l, cx + dx * l, cy + dy * l);
  }
  const n = f.g.length; f.g.forEach((b, i) => g.addColorStop(n < 2 ? 0 : i / (n - 1), b));
  return g;
}
function css(f) {
  if (!f) return 'repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/10px 10px';
  if (typeof f === 'string') return f;
  return f.r ? `radial-gradient(${f.g.join(',')})` : `linear-gradient(${(f.u || 0) + 90}deg,${f.g.join(',')})`;
}

/* ---------- Tekst ---------- */
const STIL0 = { f: 'Carlito', s: 12, c: '#000000' };
const fontStr = (r, px) => `${r.i ? 'italic ' : ''}${r.b ? 'bold ' : ''}${px}px "${r.f}", "Carlito", sans-serif`;
const mc = platno(4, 4).getContext('2d');
const velicina = r => r.s * PT * J * (r.v ? 0.62 : 1);
function sirina(r, t) { mc.font = fontStr(r, velicina(r)); return mc.measureText(t).width + (r.ls || 0) * PT * J * [...t].length; }
const slovaT = (r, t) => r.vs === 'V' ? t.toLocaleUpperCase('sr-Latn') : t;

// vraca {linije, H} u jedinicama J
function prelom(pasusi, W) {
  const L = []; let y = 0, broj = 0;
  for (const p of pasusi) {
    const lista = p.li || ''; broj = lista === '1' ? broj + 1 : 0;
    const uv = lista ? 5 * J * Math.max(.6, ((p.r[0] || STIL0).s) / 14) : (p.uv || 0) * J;
    const sir = Math.max(5, W - uv), prvi = L.length;
    y += (p.pre || 0) * PT * J;
    const reci = []; let rec = null;
    for (const r of p.r) for (const t of slovaT(r, r.t).split(/(\s+)/)) {
      if (!t) continue;
      const sp = /^\s/.test(t), k = { t: t.replace(/\t/g, '    '), r, sp }; k.w = sirina(r, k.t);
      if (sp) { reci.push({ sp: 1, w: k.w, d: [k] }); rec = null; }
      else { if (!rec) reci.push(rec = { w: 0, d: [] }); rec.d.push(k); rec.w += k.w; }
    }
    let lin = [], lw = 0;
    const gotova = kraj => {
      while (!kraj && lin.length && lin[lin.length - 1].sp) lw -= lin.pop().w;
      const kom = lin.flatMap(q => q.d); let a = 0, d = 0;
      for (const k of (kom.length ? kom : [{ r: p.r[0] || STIL0 }])) { const s = velicina(k.r) / (k.r.v ? .62 : 1); a = Math.max(a, s * .95); d = Math.max(d, s * .25); }
      const h = (a + d) * (p.pr || 1);
      L.push({ kom, w: lw, y, h, osn: y + (h - (a + d)) / 2 + a, uv, sir, al: p.al || 'l', kraj, ozn: L.length === prvi ? (lista === '1' ? broj + '.' : lista) : '', r0: p.r[0] || STIL0 });
      y += h; lin = []; lw = 0;
    };
    for (let q of reci) {
      if (!q.sp && lw + q.w > sir + .5 && lin.some(z => !z.sp)) gotova(false);
      if (q.sp && !lin.length && L.length > prvi) continue;
      if (!q.sp && q.w > sir) { // preduga rec: lomi po slovima
        for (const k of q.d) for (const z of k.t) {
          const w = sirina(k.r, z); if (lw + w > sir && lin.length) gotova(false);
          lin.push({ w, d: [{ t: z, r: k.r, w }] }); lw += w;
        }
        continue;
      }
      lin.push(q); lw += q.w;
    }
    gotova(true); y += (p.po || 0) * PT * J;
  }
  return { L, H: y };
}
const visinaTeksta = (o) => prelom(o.p, (o.w - 2 * (o.ru ?? 1)) * J).H / J + 2 * (o.ru ?? 1);

function crtajSlova(c, r, t, x, y) {
  const px = velicina(r); c.font = fontStr(r, px);
  const yy = y - (r.v === 1 ? r.s * PT * J * .36 : r.v === -1 ? -r.s * PT * J * .12 : 0);
  const radi = m => { if (!r.ls) return c[m](t, x, yy); let q = x; for (const z of t) { c[m](z, q, yy); q += c.measureText(z).width + r.ls * PT * J; } };
  if (r.o) { c.lineWidth = px * .09; c.strokeStyle = r.o; c.lineJoin = 'round'; radi('strokeText'); }
  c.fillStyle = r.c || '#000'; radi('fillText');
  return { yy, px };
}
function crtajTekst(c, o) {
  const ru = o.ru ?? 1, R = prelom(o.p, (o.w - 2 * ru) * J);
  c.save(); c.scale(1 / J, 1 / J); c.textBaseline = 'alphabetic';
  const vis = o.h * J - 2 * ru * J, dy = ru * J + (o.va === 'c' ? (vis - R.H) / 2 : o.va === 'b' ? vis - R.H : 0);
  for (const l of R.L) {
    let x = ru * J + l.uv, raz = 0; const vi = l.sir - l.w;
    if (l.al === 'c') x += vi / 2; else if (l.al === 'r') x += vi;
    else if (l.al === 'j' && !l.kraj) { const n = l.kom.filter(k => k.sp).length; raz = n ? vi / n : 0; }
    if (l.ozn) { const q = { ...l.r0, v: 0, u: 0 }; const zw = sirina(q, l.ozn); crtajSlova(c, q, l.ozn, x - Math.min(l.uv, zw + q.s * PT * J * .4), dy + l.osn); }
    for (const pas of [0, 1]) {
      let q = x;
      for (const k of l.kom) {
        const w = k.w + (k.sp ? raz : 0), sv = k.r.s * PT * J;
        if (!pas) { if (k.r.hl) { c.fillStyle = k.r.hl; c.fillRect(q, dy + l.osn - sv * .9, w + .5, sv * 1.15); } }
        else {
          c.save(); if (k.r.se) { c.shadowColor = 'rgba(0,0,0,.45)'; const m = c.getTransform(), z = Math.hypot(m.a, m.b); c.shadowBlur = sv * .06 * z; c.shadowOffsetX = c.shadowOffsetY = sv * .06 * z; }
          const { yy } = crtajSlova(c, k.r, k.t, q, dy + l.osn); c.restore();
          c.fillStyle = k.r.c || '#000';
          if (k.r.u) c.fillRect(q, yy + sv * .1, w + .3, sv * .055);
          if (k.r.st) c.fillRect(q, yy - sv * .28, w + .3, sv * .055);
        }
        q += w;
      }
    }
  }
  c.restore();
}

/* ---------- 3D slova (WordArt) ---------- */
const OBLICI = [['', 'Ravno'], ['lukG', 'Luk gore'], ['lukD', 'Luk dole'], ['talas', 'Talas'], ['talas2', 'Dupli talas'], ['kosoG', 'Koso gore'], ['kosoD', 'Koso dole'],
  ['naduv', 'Naduveno'], ['usko', 'Suženo'], ['desno', 'Bledi desno'], ['levo', 'Bledi levo'], ['trG', 'Krov'], ['trD', 'Dolina'], ['stomak', 'Stomak dole'], ['kapa', 'Stomak gore'], ['zastava', 'Zastava'], ['krug', 'U krug'], ['polukrug', 'Polukrug']];
function savij(vr, u, k) { // vrh i dno (0..1) za polozaj u
  const q = 2 * u - 1, q2 = q * q;
  switch (vr) {
    case 'lukG': return [k * q2, k * q2 + 1 - k];
    case 'lukD': return [k * (1 - q2), k * (1 - q2) + 1 - k];
    case 'talas': { const a = k / 2 * (1 - Math.sin(2 * Math.PI * u)); return [a, a + 1 - k]; }
    case 'talas2': { const a = k / 2 * (1 - Math.sin(4 * Math.PI * u)); return [a, a + 1 - k]; }
    case 'zastava': return [k / 2 * (1 - Math.sin(2 * Math.PI * u)), 1 - k / 2 * (1 + Math.sin(2 * Math.PI * u))];
    case 'kosoG': return [k * (1 - u), k * (1 - u) + 1 - k];
    case 'kosoD': return [k * u, k * u + 1 - k];
    case 'naduv': return [k / 2 * q2, 1 - k / 2 * q2];
    case 'usko': return [k / 2 * (1 - q2), 1 - k / 2 * (1 - q2)];
    case 'desno': return [k / 2 * u, 1 - k / 2 * u];
    case 'levo': return [k / 2 * (1 - u), 1 - k / 2 * (1 - u)];
    case 'trG': { const a = k * Math.abs(q); return [a, a + 1 - k]; }
    case 'trD': { const a = k * (1 - Math.abs(q)); return [a, a + 1 - k]; }
    case 'stomak': return [0, 1 - k * q2];
    case 'kapa': return [k * q2, 1];
  }
  return [0, 1];
}
function artMera(o) { // prirodna sirina i visina teksta pri 100px
  const L = (o.t || ' ').split('\n'); mc.font = fontStr(o, 100);
  let W = 1, a = 0, d = 0;
  const m = L.map((t, i) => { const z = mc.measureText(t || ' '), l = z.actualBoundingBoxLeft, r = z.actualBoundingBoxRight, w = Math.max(1, l + r) + (o.ls || 0) * [...t].length;
    if (!i) a = z.actualBoundingBoxAscent; if (i === L.length - 1) d = Math.max(0, z.actualBoundingBoxDescent); W = Math.max(W, w); return { t, l, w }; });
  return { m, W, a: a || 70, H: Math.max(10, (a || 70) + d + (L.length - 1) * 105) };
}
function maskaSlova(o, W, H) { // bela slova razvucena na W x H, savijena
  const M = platno(W, H), c = M.getContext('2d'); c.fillStyle = '#fff';
  const pisi = (c, W, H) => {
    const z = artMera(o); c.save(); c.scale(W / z.W, H / z.H); c.font = fontStr(o, 100); c.fillStyle = '#fff';
    z.m.forEach((l, i) => { const x0 = l.l + (z.W - l.w) * (o.al === 'l' ? 0 : o.al === 'r' ? 1 : .5), y = z.a + i * 105;
      if (!o.ls) c.fillText(l.t, x0, y); else { let q = x0; for (const s of l.t) { c.fillText(s, q, y); q += c.measureText(s).width + o.ls; } } });
    c.restore();
  };
  if (o.ob === 'krug' || o.ob === 'polukrug') {
    const t = (o.t || '').replace(/\n/g, ' ') + (o.ob === 'krug' ? ' ' : ''), pun = o.ob === 'krug';
    mc.font = fontStr(o, 100); const sl = [...t], w = sl.map(s => mc.measureText(s).width + (o.ls || 0)), uk = w.reduce((a, b) => a + b, 0) || 1;
    const R0 = 100, luk = pun ? 2 * Math.PI : Math.PI, sv = Math.min(R0 * .62, 100 * luk * R0 * .8 / uk), k = luk * (R0 - sv * .75) / (uk * sv / 100);
    c.save(); c.translate(W / 2, pun ? H / 2 : H); c.scale(W / 2 / R0, (pun ? H / 2 : H) / R0);
    let a = pun ? -Math.PI : -Math.PI / 2;
    sl.forEach((s, i) => { const d = luk * w[i] / uk; c.save(); c.rotate(a + d / 2); c.translate(0, -(R0 - sv * .75)); c.scale(sv / 100 * Math.min(k, 1.25), sv / 100); c.font = fontStr(o, 100); c.textAlign = 'center'; c.fillText(s, 0, 0); c.restore(); a += d; });
    c.restore(); return M;
  }
  if (!o.ob) { pisi(c, W, H); return M; }
  const F = platno(W, H); pisi(F.getContext('2d'), W, H);
  const k = Math.min(.9, Math.max(0, (o.sav ?? 45) / 100)); c.imageSmoothingQuality = 'high';
  for (let x = 0; x < W; x++) { const [a, b] = savij(o.ob, (x + .5) / W, k); c.drawImage(F, x, 0, 1, H, x, a * H, 1, Math.max(1, (b - a) * H)); }
  return M;
}
function oboji(M, st) { const c = platno(M.width, M.height), x = c.getContext('2d'); x.drawImage(M, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = typeof st === 'function' ? st(x) : st; x.fillRect(0, 0, M.width, M.height); return c; }
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mesaj = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
const RAZMAK = o => { // koliko crtez izlazi van okvira (mm)
  const d = (o.du || 0), s = o.sen ? (o.sen === 'meka' ? 2 + (o.sd || 1.5) : o.h * .7) : 0; return d + s + (o.lw || 0) + .5; };

function napraviArt(o, S) {
  S = Math.min(S, 2600 / Math.max(o.w, o.h));
  const P = Math.ceil(RAZMAK(o) * S), W = Math.max(2, Math.round(o.w * S)), H = Math.max(2, Math.round(o.h * S));
  const C = platno(W + 2 * P, H + 2 * P), c = C.getContext('2d');
  const M = platno(C.width, C.height); M.getContext('2d').drawImage(maskaSlova(o, W, H), P, P);
  let baza = M; // silueta sa konturom
  if (o.lw) { const r = o.lw * S; baza = platno(C.width, C.height); const x = baza.getContext('2d'); x.drawImage(M, 0, 0); const n = Math.max(12, Math.min(40, Math.round(r * 5))); for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n; x.drawImage(M, Math.cos(a) * r, Math.sin(a) * r); } }
  // senka
  if (o.sen) {
    c.save(); const bs = o.sb || '#808080';
    if (o.sen === 'meka') { const f = C.width * 2; c.shadowColor = bs; c.shadowBlur = 1.2 * S; c.shadowOffsetX = f + (o.sd || 1.5) * S * .7; c.shadowOffsetY = (o.sd || 1.5) * S * .7; c.globalAlpha = .75; c.drawImage(baza, -f, 0); }
    else if (o.sen === 'odsjaj') { const x = oboji(platnoOkreni(baza, P, H), q => { const g = q.createLinearGradient(0, P + H, 0, P + H * 1.7); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); return g; });
      const y = platnoOkreni(bojeno(o, M, P, W, H, S), P, H).getContext('2d'); y.globalCompositeOperation = 'destination-in'; y.drawImage(x, 0, 0); c.drawImage(y.canvas, 0, 0); }
    else { // kosa senka na podu
      const k = o.sen === 'kosaL' ? 1 : -1, dno = P + H; c.globalAlpha = .7; c.setTransform(1, 0, k * .75, .42, -k * .75 * dno, dno * .58); c.drawImage(oboji(baza, bs), 0, 0);
    }
    c.restore();
  }
  // dubina
  if (o.du) {
    const n = Math.min(90, Math.max(2, Math.ceil(o.du * S))), a = (o.dk ?? 45) * Math.PI / 180, dx = Math.cos(a) * o.du * S, dy = Math.sin(a) * o.du * S;
    const b1 = o.d1 || '#666666', b2 = o.d2 || b1, tz = 10, T = [];
    for (let i = 0; i <= tz; i++) T.push(oboji(baza, x => { const t = i / tz, g = x.createLinearGradient(P, P, P + W * .25, P + H); g.addColorStop(0, mesaj(mesaj(b1, b2, t), '#ffffff', .12)); g.addColorStop(1, mesaj(mesaj(b1, b2, Math.min(1, t + .35)), '#000000', .3)); return g; }));
    const px = (o.dp || 0) / 100, cx = P + W / 2, cy = P + H / 2;
    for (let i = n; i >= 1; i--) { const t = i / n, s = 1 - px * t; c.setTransform(s, 0, 0, s, cx - cx * s + dx * t, cy - cy * s + dy * t); c.drawImage(T[Math.round((1 - t) * tz)], 0, 0); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (o.lw) c.drawImage(oboji(baza, o.lc || '#ffffff'), 0, 0);
  c.drawImage(bojeno(o, M, P, W, H, S), 0, 0);
  return { c: C, p: P / S, S };
}
function platnoOkreni(M, P, H) { const c = platno(M.width, M.height), x = c.getContext('2d'); x.setTransform(1, 0, 0, -.7, 0, (P + H) * 1.7); x.drawImage(M, 0, 0); return c; }
function bojeno(o, M, P, W, H, S) { // prednja strana slova
  const F = oboji(M, x => ispuna(x, o.fi || '#1f4fd8', P, P, W, H)), x = F.getContext('2d');
  if (o.iv) { // iskosena ivica (svetlo/tamno)
    const b = o.iv * S, ivica = (s, boja, al) => { const t = platno(M.width, M.height), y = t.getContext('2d'); y.drawImage(M, 0, 0); y.globalCompositeOperation = 'destination-out'; y.drawImage(M, s * b, s * b); const q = oboji(t, boja); x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = al / 3; for (const d of [0, .35, .7]) x.drawImage(q, -s * b * d * .4, -s * b * d * .4); x.restore(); };
    ivica(1, '#ffffff', 1.7); ivica(-1, '#000000', 1.2);
  }
  if (o.sj) { x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, P, 0, P + H); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.48, 'rgba(255,255,255,.12)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, F.width, F.height); }
  return F;
}
function crtajArt(c, o, S) {
  const q = Math.pow(2, Math.ceil(Math.log2(Math.max(2, S)) * 2) / 2), { x, y, ro, id, op, za, ...bitno } = o;
  const a = kes('art' + q.toFixed(1) + JSON.stringify(bitno), () => napraviArt(o, S > 9 ? S : q));
  c.imageSmoothingQuality = 'high'; c.drawImage(a.c, -a.p, -a.p, o.w + 2 * a.p, o.h + 2 * a.p);
}

/* ---------- Bar-kod ---------- */
const EL = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EPAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const eR = s => [...s].map(b => b === '1' ? '0' : '1').join(''), eG = s => [...eR(s)].reverse().join('');
function kontrolna(s) { let z = 0; const n = s.length; for (let i = 0; i < n; i++) z += +s[i] * ((n - i) % 2 ? 3 : 1); return (10 - z % 10) % 10; }
const C128 = '212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/\d{6}/g).concat('2331112');
function barkod(vr, t) { // {bit, grupe, greska}
  t = String(t || '').trim();
  if (vr === '128') {
    if (!t || /[^\x20-\x7e]/.test(t)) return { gr: 'Unesi slova bez kvačica i brojeve' };
    const k = [104, ...[...t].map(z => z.charCodeAt(0) - 32)]; k.push(k.reduce((s, v, i) => s + v * Math.max(1, i), 0) % 103, 106);
    return { bit: k.map(v => [...C128[v]].map((n, i) => (i % 2 ? '0' : '1').repeat(+n)).join('')).join(''), t };
  }
  t = t.replace(/\D/g, ''); const n = vr === '8' ? 8 : 13;
  if (t.length === n - 1) t += kontrolna(t);
  if (t.length !== n) return { gr: `Treba ${n} cifara (upisano ${t.length})` };
  if (kontrolna(t.slice(0, -1)) !== +t[n - 1]) return { gr: `Zadnja cifra treba da bude ${kontrolna(t.slice(0, -1))}, a ne ${t[n - 1]}` };
  if (n === 8) return { t, bit: '101' + [...t.slice(0, 4)].map(d => EL[d]).join('') + '01010' + [...t.slice(4)].map(d => eR(EL[d])).join('') + '101' };
  const p = EPAR[t[0]];
  return { t, bit: '101' + [...t.slice(1, 7)].map((d, i) => p[i] === 'L' ? EL[d] : eG(EL[d])).join('') + '01010' + [...t.slice(7)].map(d => eR(EL[d])).join('') + '101' };
}
function crtajBar(c, o) {
  const k = barkod(o.vr, o.t); c.fillStyle = o.fi === undefined ? '#ffffff' : (o.fi || 'rgba(0,0,0,0)'); c.fillRect(0, 0, o.w, o.h);
  if (k.gr) { c.fillStyle = '#c00'; c.save(); c.scale(.1, .1); c.font = '30px "Carlito",sans-serif'; c.fillText(k.gr, 10, o.h * 5, o.w * 10 - 20); c.restore(); return; }
  const n = k.bit.length, ean = o.vr !== '128', L = o.vr === '13' || !o.vr ? 11 : ean ? 7 : 10, m = o.w / (n + L + (ean ? 7 : 10)), x0 = L * m, br = o.br !== 0, fv = br ? Math.min(o.h * .24, 8.5 * m * 1.25) : 0;
  const h = o.h - fv * .92, dug = ean ? o.h - fv * .5 : h; c.fillStyle = o.c || '#000000';
  const strazar = i => ean && (i < 3 || i >= n - 3 || (i >= n / 2 - 2.5 && i < n / 2 + 2));
  for (let i = 0; i < n;) { if (k.bit[i] === '0') { i++; continue; } let j = i; while (k.bit[j] === '1' && strazar(j) === strazar(i)) j++; c.fillRect(x0 + i * m, 0, (j - i) * m, strazar(i) ? dug : h); i = j; }
  if (!br) return;
  c.save(); c.scale(.1, .1); c.font = `${fv * 10}px "LiberationSans",Arial,sans-serif`; c.textBaseline = 'alphabetic'; const y = o.h * 10 - fv * .6;
  const u = (t, a, b) => { const s = [...t], w = (b - a) / s.length; c.textAlign = 'center'; s.forEach((z, i) => c.fillText(z, (a + w * (i + .5)) * 10, y)); };
  if (o.vr === '128') { c.textAlign = 'center'; c.fillText(k.t, (x0 + n * m / 2) * 10, y, n * m * 10); }
  else if (o.vr === '8') { u(k.t.slice(0, 4), x0 + 3 * m, x0 + 31 * m); u(k.t.slice(4), x0 + 36 * m, x0 + 64 * m); }
  else { u(k.t[0], x0 - 10 * m, x0 - 2 * m); u(k.t.slice(1, 7), x0 + 3 * m, x0 + 45 * m); u(k.t.slice(7), x0 + 50 * m, x0 + 92 * m); }
  c.restore();
}

/* ---------- Oblici ---------- */
const OBL = [['prav', 'Pravougaonik'], ['zaob', 'Zaobljen'], ['elipsa', 'Elipsa'], ['linija', 'Linija'], ['strel', 'Strelica'], ['trougao', 'Trougao'], ['romb', 'Romb'], ['sest', 'Šestougao'], ['osmo', 'Osmougao'], ['zvezda', 'Zvezda'], ['pecat', 'Pečat'], ['srce', 'Srce'], ['traka', 'Traka'], ['oblak', 'Balončić'], ['tepsija', 'Tepsija mantija']];
function put(c, v, w, h, r) {
  const pol = a => a.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * w, y * h)), krug = (n, u, r2) => { for (let i = 0; i < n * (r2 ? 2 : 1); i++) { const m = r2 ? n * 2 : n, a = u + 2 * Math.PI * i / m, q = r2 && i % 2 ? r2 : 1; c[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * q * w / 2, h / 2 + Math.sin(a) * q * h / 2); } c.closePath(); };
  c.beginPath();
  switch (v) {
    case 'zaob': { const q = Math.min(r ?? Math.min(w, h) * .18, w / 2, h / 2); c.moveTo(q, 0); c.arcTo(w, 0, w, h, q); c.arcTo(w, h, 0, h, q); c.arcTo(0, h, 0, 0, q); c.arcTo(0, 0, w, 0, q); c.closePath(); break; }
    case 'elipsa': c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); c.closePath(); break;
    case 'linija': c.moveTo(0, h / 2); c.lineTo(w, h / 2); break;
    case 'strel': pol([[0, .3], [.62, .3], [.62, 0], [1, .5], [.62, 1], [.62, .7], [0, .7]]); c.closePath(); break;
    case 'trougao': pol([[.5, 0], [1, 1], [0, 1]]); c.closePath(); break;
    case 'romb': pol([[.5, 0], [1, .5], [.5, 1], [0, .5]]); c.closePath(); break;
    case 'sest': krug(6, 0); break;
    case 'osmo': krug(8, Math.PI / 8); break;
    case 'zvezda': krug(5, -Math.PI / 2, .42); break;
    case 'pecat': krug(20, 0, .87); break;
    case 'srce': c.moveTo(w / 2, h); c.bezierCurveTo(-w * .35, h * .45, w * .12, -h * .28, w / 2, h * .22); c.bezierCurveTo(w * .88, -h * .28, w * 1.35, h * .45, w / 2, h); c.closePath(); break;
    case 'traka': pol([[0, 0], [1, 0], [.93, .5], [1, 1], [0, 1], [.07, .5]]); c.closePath(); break;
    case 'oblak': { const q = Math.min(w, h) * .15, d = h * .8; c.moveTo(q, 0); c.arcTo(w, 0, w, d, q); c.arcTo(w, d, 0, d, q); c.lineTo(w * .42, d); c.lineTo(w * .2, h); c.lineTo(w * .24, d); c.arcTo(0, d, 0, 0, q); c.arcTo(0, 0, w, 0, q); c.closePath(); break; }
    default: c.rect(0, 0, w, h);
  }
}
function crtice(c, o) { const w = o.lw || 0; c.setLineDash(o.ld === 'c' ? [w * 4, w * 2.5] : o.ld === 't' ? [0.001, w * 2.2] : []); c.lineCap = o.ld === 't' ? 'round' : 'butt'; }
function okvirIspuna(c, o, v) {
  put(c, v, o.w, o.h, o.rr); const S = Math.hypot(c.getTransform().a, c.getTransform().b);
  if (o.fi && v !== 'linija') { c.save(); if (o.sn) { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.2 * S; c.shadowOffsetX = c.shadowOffsetY = .8 * S; } c.fillStyle = ispuna(c, o.fi, 0, 0, o.w, o.h); c.fill(); c.restore(); }
  if (o.lw) { crtice(c, o); c.lineWidth = o.lw; c.strokeStyle = o.lc || '#000'; c.lineJoin = 'miter'; c.stroke(); c.setLineDash([]); }
}
function tepsija(c, w, h) { // crtez tepsije sa mantijama
  c.save(); c.scale(w / 100, h / 100); const el = (x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); }, g = (a, b, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  el(50, 54, 50, 46, g('#d9dde2', '#7d858e', 8, 100)); el(50, 50, 50, 46, g('#f7f9fb', '#aab2ba', 4, 96)); el(50, 50, 46, 42, '#7a4a17');
  let n = 0;
  for (const [R, k] of [[41, 30], [33.5, 24], [26, 18], [18.5, 13], [11, 8], [3.6, 3]]) for (let i = 0; i < k; i++) {
    const a = 2 * Math.PI * (i + (k % 2) / 2) / k, x = 50 + Math.cos(a) * R, y = 50 + Math.sin(a) * R * .91; n = (n * 7 + 3) % 11;
    c.save(); c.translate(x, y); c.rotate(a); const q = c.createRadialGradient(-.8, -1, .3, 0, 0, 5); q.addColorStop(0, '#ffeab0'); q.addColorStop(.45, n % 3 ? '#efb552' : '#e6a540'); q.addColorStop(1, '#a8651c'); c.fillStyle = q;
    const s = 3.75, z = 1.3; c.beginPath(); c.moveTo(-s + z, -s); c.arcTo(s, -s, s, s, z); c.arcTo(s, s, -s, s, z); c.arcTo(-s, s, -s, -s, z); c.arcTo(-s, -s, s, -s, z); c.fill(); c.restore();
  }
  c.restore();
}

/* ---------- Slika, tabela ---------- */
function crtajSliku(c, o) {
  const im = SLIKE[o.sl]; if (!im) { c.fillStyle = '#eee'; c.fillRect(0, 0, o.w, o.h); return; }
  let iz = im; const f = [];
  if (o.sv) f.push(`brightness(${100 + o.sv}%)`); if (o.ko) f.push(`contrast(${100 + o.ko}%)`); if (o.za2) f.push(`saturate(${100 + o.za2}%)`); if (o.cb) f.push('grayscale(1)');
  if (o.bp || f.length) iz = kes('sl' + o.sl + [o.bp, o.sv, o.ko, o.za2, o.cb], () => {
    const k = platno(im.naturalWidth, im.naturalHeight), x = k.getContext('2d'); if (f.length) x.filter = f.join(' '); x.drawImage(im, 0, 0);
    if (o.bp) bezPozadine(x, k.width, k.height, o.bp); return { c: k };
  }).c;
  const W = im.naturalWidth, H = im.naturalHeight, [l, t, r, b] = o.ob || [0, 0, 0, 0], sw = W * (1 - (l + r) / 100), sh = H * (1 - (t + b) / 100);
  c.save(); if (o.mk) { put(c, o.mk, o.w, o.h, o.rr); c.clip(); }
  if (o.ox || o.oy) { c.translate(o.ox ? o.w : 0, o.oy ? o.h : 0); c.scale(o.ox ? -1 : 1, o.oy ? -1 : 1); }
  c.imageSmoothingQuality = 'high'; c.drawImage(iz, W * l / 100, H * t / 100, Math.max(1, sw), Math.max(1, sh), 0, 0, o.w, o.h); c.restore();
  if (o.lw) { put(c, o.mk || 'prav', o.w, o.h, o.rr); crtice(c, o); c.lineWidth = o.lw; c.strokeStyle = o.lc || '#000'; c.stroke(); c.setLineDash([]); }
}
function bezPozadine(x, w, h, tol) { // uklanja boju pozadine od ivica ka unutra
  const D = x.getImageData(0, 0, w, h), d = D.data, vid = new Uint8Array(w * h), st = [], T = tol * tol * 3 * 6.5;
  const b = [d[0], d[1], d[2]], dal = i => { const q = i * 4; return (d[q] - b[0]) ** 2 + (d[q + 1] - b[1]) ** 2 + (d[q + 2] - b[2]) ** 2; };
  const dod = i => { if (!vid[i] && dal(i) < T) { vid[i] = 1; st.push(i); } };
  for (let i = 0; i < w; i++) { dod(i); dod(i + (h - 1) * w); } for (let j = 0; j < h; j++) { dod(j * w); dod(j * w + w - 1); }
  while (st.length) { const i = st.pop(), X = i % w; d[i * 4 + 3] = 0; if (X) dod(i - 1); if (X < w - 1) dod(i + 1); if (i >= w) dod(i - w); if (i < w * (h - 1)) dod(i + w); }
  x.putImageData(D, 0, 0);
}
function crtajTabelu(c, o) {
  const R = o.cel.length, K = o.cel[0].length, sk = o.sk && o.sk.length === K ? o.sk : Array(K).fill(1), uk = sk.reduce((a, b) => a + b), h = o.h / R; let x;
  for (let r = 0; r < R; r++) { x = 0; for (let k = 0; k < K; k++) { const w = o.w * sk[k] / uk, zag = o.zg && !r, f = zag ? o.fz : (r % 2 && o.f2) || o.fi;
    if (f) { c.fillStyle = f; c.fillRect(x, r * h, w, h); }
    c.save(); c.beginPath(); c.rect(x, r * h, w, h); c.clip(); c.translate(x, r * h);
    crtajTekst(c, { w, h, ru: .8, va: 'c', p: [{ al: k && o.br ? 'r' : o.al || 'l', r: [{ ...o.st, t: o.cel[r][k], ...(zag ? { b: 1, c: o.cz || o.st.c } : {}) }] }] }); c.restore(); x += w; } }
  if (o.lw) { c.lineWidth = o.lw; c.strokeStyle = o.lc || '#000'; c.beginPath(); for (let r = 0; r <= R; r++) { c.moveTo(0, r * h); c.lineTo(o.w, r * h); } x = 0; for (let k = 0; k <= K; k++) { c.moveTo(x, 0); c.lineTo(x, o.h); x += o.w * (sk[k] || 0) / uk; } c.stroke(); }
}

/* ---------- Pozadina strane ---------- */
const SARE = [['tacke', 'Tačkice'], ['pruge', 'Pruge'], ['kose', 'Kose pruge'], ['karo', 'Karo (stolnjak)'], ['mreza', 'Mreža'], ['cik', 'Cik-cak'], ['krugovi', 'Krugovi'], ['zvezde', 'Zvezde'], ['arabeska', 'Arabeska'], ['saće', 'Saće'], ['talasi', 'Talasi'], ['cigla', 'Cigla'], ['drvo', 'Drvo'], ['listici', 'Listići']];
function sara(c, s, W, H) {
  const k = s.v || 5, z = c; z.save(); z.beginPath(); z.rect(0, 0, W, H); z.clip(); z.fillStyle = s.a; z.fillRect(0, 0, W, H); z.fillStyle = z.strokeStyle = s.b; z.lineWidth = k * .12; z.lineCap = 'round';
  const sv = f => { for (let j = -1, y = -k; y < H + k; y += k, j++) for (let i = -1, x = -k; x < W + k; x += k, i++) { z.save(); z.translate(x, y); f(i, j); z.restore(); } };
  switch (s.n) {
    case 'tacke': sv((i, j) => { z.beginPath(); z.arc(k / 2 + (j & 1 ? k / 2 : 0), k / 2, k * .16, 0, 7); z.fill(); }); break;
    case 'pruge': for (let x = 0; x < W; x += k) z.fillRect(x, 0, k / 2, H); break;
    case 'kose': z.lineWidth = k * .35; for (let x = -H - k; x < W + k; x += k) { z.beginPath(); z.moveTo(x, H + 1); z.lineTo(x + H + 2, -1); z.stroke(); } break;
    case 'karo': z.globalAlpha = .55; for (let x = 0; x < W; x += k) z.fillRect(x, 0, k / 2, H); for (let y = 0; y < H; y += k) z.fillRect(0, y, W, k / 2); break;
    case 'mreza': z.lineWidth = k * .05; z.beginPath(); for (let x = 0; x < W; x += k) { z.moveTo(x, 0); z.lineTo(x, H); } for (let y = 0; y < H; y += k) { z.moveTo(0, y); z.lineTo(W, y); } z.stroke(); break;
    case 'cik': for (let y = 0; y < H + k; y += k) { z.beginPath(); for (let x = -k, i = 0; x < W + k; x += k / 2, i++) z[i ? 'lineTo' : 'moveTo'](x, y + (i & 1 ? k * .4 : 0)); z.stroke(); } break;
    case 'krugovi': sv(() => { z.beginPath(); z.arc(k / 2, k / 2, k * .5, 0, 7); z.stroke(); }); break;
    case 'zvezde': sv((i, j) => { z.translate(k * .25 + (j & 1 ? k / 2 : 0), k * .25); put(z, 'zvezda', k * .5, k * .5); z.fill(); }); break;
    case 'arabeska': z.lineWidth = k * .06; sv(() => { z.translate(k / 2, k / 2); for (const r of [0, Math.PI / 4]) { z.save(); z.rotate(r); z.strokeRect(-k * .3, -k * .3, k * .6, k * .6); z.restore(); } z.beginPath(); z.arc(0, 0, k * .13, 0, 7); z.stroke(); z.beginPath(); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { z.moveTo(a * k * .42, b * k * .42); z.lineTo(a * k * .5, b * k * .5); } z.stroke(); }); break;
    case 'saće': { const a = k / 1.73; z.lineWidth = k * .07; for (let j = 0, y = 0; y < H + 2 * k; y += a * 1.5, j++) for (let x = (j & 1) * k / 2; x < W + k; x += k) { z.beginPath(); for (let i = 0; i < 7; i++) z[i ? 'lineTo' : 'moveTo'](x + Math.sin(i * Math.PI / 3) * a, y + Math.cos(i * Math.PI / 3) * a); z.stroke(); } break; }
    case 'talasi': for (let y = 0; y < H + k; y += k * .6) { z.beginPath(); for (let x = 0; x <= W + 1; x += k / 10) z[x ? 'lineTo' : 'moveTo'](x, y + Math.sin(x / k * 2 * Math.PI) * k * .18); z.stroke(); } break;
    case 'cigla': z.lineWidth = k * .08; for (let j = 0, y = 0; y < H; y += k * .5, j++) { z.beginPath(); z.moveTo(0, y); z.lineTo(W, y); for (let x = (j & 1) * k / 2; x < W; x += k) { z.moveTo(x, y); z.lineTo(x, y + k * .5); } z.stroke(); } break;
    case 'drvo': z.lineWidth = k * .04; for (let y = 0, i = 0; y < H + k; y += k * .16, i++) { z.globalAlpha = .3 + .5 * Math.abs(Math.sin(i * 2.3)); z.beginPath(); for (let x = 0; x <= W + 2; x += 2) z[x ? 'lineTo' : 'moveTo'](x, y + Math.sin(x / (k * 4) + Math.sin(i * .35) * 2) * k * .22); z.stroke(); } break;
    case 'listici': sv((i, j) => { z.translate(k / 2 + (j & 1 ? k / 2 : 0), k / 2); z.rotate((i + j) & 1 ? .8 : -.8); z.beginPath(); z.ellipse(0, 0, k * .28, k * .11, 0, 0, 7); z.fill(); }); break;
  }
  z.restore();
}
function crtajPozadinu(c, s, W, H) {
  const p = s.poz || {}; c.fillStyle = '#ffffff'; if (!p.bez) c.fillRect(0, 0, W, H);
  if (p.fi) { c.fillStyle = ispuna(c, p.fi, 0, 0, W, H); c.fillRect(0, 0, W, H); }
  if (p.sara) sara(c, p.sara, W, H);
  if (p.sl && SLIKE[p.sl]) { const i = SLIKE[p.sl], z = Math.max(W / i.naturalWidth, H / i.naturalHeight), w = W / z, h = H / z; c.save(); c.globalAlpha = p.op ?? 1; c.imageSmoothingQuality = 'high'; c.drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - h) / 2, w, h, 0, 0, W, H); c.restore(); }
}
function crtajOkvir(c, s, W, H) {
  const k = s.okv; if (!k || !k.lw) return; const u = (k.uv || 0) + k.lw / 2;
  c.save(); c.translate(u, u); put(c, k.rr ? 'zaob' : 'prav', W - 2 * u, H - 2 * u, k.rr); crtice(c, { lw: k.lw, ld: k.ld }); c.lineWidth = k.lw; c.strokeStyle = k.lc || '#000'; c.stroke();
  if (k.dup) { const q = k.lw * 2; c.setLineDash([]); c.translate(q, q); put(c, k.rr ? 'zaob' : 'prav', W - 2 * u - 2 * q, H - 2 * u - 2 * q, Math.max(0, (k.rr || 0) - q)); c.lineWidth = k.lw * .45; c.stroke(); } c.restore();
}

/* ---------- Crtanje predmeta i strane ---------- */
function crtaj(c, o, S, dok) {
  c.save(); c.translate(o.x + o.w / 2, o.y + o.h / 2); if (o.ro) c.rotate(o.ro * Math.PI / 180); c.translate(-o.w / 2, -o.h / 2);
  if (o.op !== undefined) c.globalAlpha = o.op;
  switch (o.k) {
    case 'tekst': if (o.fi || o.lw) okvirIspuna(c, o, o.rr ? 'zaob' : 'prav'); crtajTekst(c, o); break;
    case 'art': crtajArt(c, o, S); break;
    case 'slika': crtajSliku(c, o); break;
    case 'bar': crtajBar(c, o); break;
    case 'oblik': o.v === 'tepsija' ? tepsija(c, o.w, o.h) : okvirIspuna(c, o, o.v); break;
    case 'tabela': crtajTabelu(c, o); break;
    case 'dekl': { const d = dok.dekl[o.d]; if (!d) { c.strokeRect(0, 0, o.w, o.h); break; }
      const q = Math.min(S * o.w / d.w, 16), b = kes('d' + o.d + (d.izm || 0) + '_' + q.toFixed(2), () => ({ c: slikaStrane(d, 0, q) })); c.imageSmoothingQuality = 'high'; c.drawImage(b.c, 0, 0, o.w, o.h);
      if (o.rez) { c.lineWidth = .15; c.strokeStyle = '#888'; c.setLineDash([1.2, 1]); c.strokeRect(0, 0, o.w, o.h); c.setLineDash([]); } break; }
  }
  c.restore();
}
function crtajStranu(c, d, i, S, bezId) {
  const s = d.strane[i]; crtajPozadinu(c, s, d.w, d.h); for (const o of s.p) if (o.id !== bezId) crtaj(c, o, S, d); crtajOkvir(c, s, d.w, d.h);
}
function slikaStrane(d, i, S) { const c = platno(d.w * S, d.h * S), x = c.getContext('2d'); x.scale(c.width / d.w, c.height / d.h); crtajStranu(x, d, i, S); return c; }
