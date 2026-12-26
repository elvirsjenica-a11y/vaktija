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
const DODATNI = [
  'Pacifico', 'Lobster', 'Dancing Script', 'Oswald', 'Bebas Neue', 'Great Vibes', 'Playfair Display', 'Righteous', 'Russo One', 'Kaushan Script', 'Caveat',
  'Comfortaa', 'Marck Script', 'Bangers', 'Cinzel', 'Black Ops One', 'Courgette', 'Merriweather', 'Ubuntu', 'Exo 2', 'Yeseva One', 'Alfa Slab One', 'Abril Fatface',
  'Monoton', 'Bungee', 'Bungee Shade', 'Rubik Mono One', 'Titan One', 'Luckiest Guy', 'Shrikhand', 'Sansita', 'Berkshire Swash', 'Allura', 'Parisienne',
  'Sacramento', 'Yellowtail', 'Press Start 2P', 'Special Elite', 'Limelight', 'Ultra', 'Modak', 'Chonburi', 'Paytone One', 'Racing Sans One', 'Baloo 2',
  'Baloo Bhai 2', 'Grandstander', 'Holtwood One SC', 'Rammetto One', 'Bevan', 'Suez One', 'Rubik', 'Rubik Bubbles', 'Rubik Dirt', 'Rubik Wet Paint', 'Rubik Glitch',
  'Dela Gothic One', 'Potta One', 'Sigmar One', 'Sigmar', 'Lemon', 'Galindo', 'Playball', 'Norican', 'Arizonia', 'Alex Brush', 'Pinyon Script', 'Italianno',
  'Petit Formal Script', 'Clicker Script', 'Merienda', 'Mali', 'Itim', 'Pangolin', 'Kalam', 'Bad Script', 'Lemonada', 'Cormorant Garamond', 'Cormorant Unicase',
  'Cinzel Decorative', 'Marcellus SC', 'Forum', 'Poiret One', 'MedievalSharp', 'Metamorphous', 'Uncial Antiqua', 'New Rocker', 'Pirata One', 'Kelly Slab',
  'Audiowide', 'Michroma', 'Saira Stencil One', 'Bungee Inline', 'Bungee Outline', 'Fascinate', 'Ribeye', 'Ribeye Marrow', 'Oregano', 'Diplomata', 'Diplomata SC',
  'Asset', 'Krona One', 'Syncopate', 'Unica One', 'Teko', 'Barlow Condensed', 'Fjalla One', 'Staatliches', 'League Gothic', 'Archivo Narrow', 'Signika',
  'Dosis', 'Quicksand', 'Nunito', 'Varela Round', 'M PLUS Rounded 1c', 'Mitr', 'Vollkorn', 'Alegreya', 'Cardo', 'Zilla Slab', 'Crete Round', 'Rokkitt', 'Libre Baskerville',
  'Spectral', 'Fraunces', 'DM Serif Display', 'Playfair Display SC', 'Gloock', 'Young Serif', 'Climate Crisis', 'Honk', 'Matemasie', 'Coiny', 'Mogra', 'Baloo Da 2',
  'Sansita Swashed', 'Gabriela', 'Milonga', 'Margarine', 'Ruslan Display', 'Seymour One', 'Kurale', 'Underdog'];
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

/* isti niz slucajnih brojeva svaki put, da slika uvek bude ista */
const sluc = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;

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
  const d = (o.du || 0), s = o.sen ? (o.sen === 'meka' ? 2 + (o.sd || 1.5) : o.h * .7) : 0; return d + s + (o.lw || 0) + (o.l2 || 0) + (o.gl ? o.gl * 1.8 : 0) + .5; };

/* 3D format kao u Wordu: zakosenje (visina po rastojanju od ivice), materijal i svetlo */
const ZAKOS = [['', 'Bez'], ['krug', 'Oblo'], ['mek', 'Meko oblo'], ['koso', 'Koso'], ['ugao', 'Ugao'], ['krst', 'Krst'], ['kosina', 'Blaga kosina'], ['konveks', 'Ispupčeno'], ['hladno', 'Hladna kosina'], ['udub', 'Udubljenje'], ['rebra', 'Rebra'], ['tvrdo', 'Tvrda ivica'], ['deko', 'Art deko']];
const MATER = { mat: ['Mat', .45, .55, .06, 8, 0], topla: ['Topla mat', .5, .5, .16, 6, 0], plast: ['Plastika', .4, .6, .75, 38, 0], metal: ['Metal', .22, .78, .8, 16, .42], puder: ['Puder', .62, .38, .02, 4, 0], tamna: ['Tamna ivica', .12, .88, .2, 12, 0], staklo: ['Staklo', .5, .5, 1, 60, .22], sjajna: ['Mokri sjaj', .35, .65, 1.3, 80, .1] };
const PROFIL = { krug: t => Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))), mek: t => t * t * (3 - 2 * t), koso: t => t, ugao: t => t < .5 ? t * 1.6 : .8 + (t - .5) * .4, krst: t => t < .4 ? t * 1.5 : t < .6 ? .6 : .6 + (t - .6), kosina: t => t * .5, konveks: t => 1 - (1 - t) ** 3, hladno: t => t < .3 ? 0 : (t - .3) / .7, udub: t => t < .5 ? 1 - Math.sin(Math.PI * t) * .8 : .2 + (t - .5) * 1.6, rebra: t => t * .55 + .22 * Math.sin(t * Math.PI * 5), tvrdo: t => Math.min(1, t * 2.4), deko: t => (Math.floor(t * 3.999) + Math.min(1, (t * 3.999 % 1) * 3)) / 4 };
function zakosi(F, M, o, S) {
  const w = F.width, h = F.height, m = M.getContext('2d').getImageData(0, 0, w, h).data, x = F.getContext('2d'), I = x.getImageData(0, 0, w, h), D = I.data, bw = Math.max(1.5, (o.zw || .8) * S), d = new Float32Array(w * h), Q = PROFIL[o.zk] || PROFIL.krug, [, am, di, sp, sh, en] = MATER[o.mt] || MATER.plast;
  for (let i = 0; i < d.length; i++) d[i] = m[i * 4 + 3] > 127 ? 1e6 : m[i * 4 + 3] / 255 - .5; const mi = (i, j, k) => { const v = d[j] + k; if (v < d[i]) d[i] = v; };
  for (let y = 1; y < h - 1; y++) for (let q = 1; q < w - 1; q++) { const i = y * w + q; if (d[i] <= .5) continue; mi(i, i - 1, 1); mi(i, i - w, 1); mi(i, i - w - 1, 1.414); mi(i, i - w + 1, 1.414); } for (let y = h - 2; y > 0; y--) for (let q = w - 2; q > 0; q--) { const i = y * w + q; if (d[i] <= .5) continue; mi(i, i + 1, 1); mi(i, i + w, 1); mi(i, i + w + 1, 1.414); mi(i, i + w - 1, 1.414); }
  let H = new Float32Array(w * h); for (let i = 0; i < d.length; i++) H[i] = d[i] > 0 ? Q(Math.min(1, d[i] / bw)) * bw : 0; for (let k = 0; k < 2; k++) { const G = new Float32Array(w * h); for (let y = 1; y < h - 1; y++) for (let q = 1; q < w - 1; q++) { const i = y * w + q; if (d[i] > 0) G[i] = (H[i] * 4 + (H[i - 1] + H[i + 1] + H[i - w] + H[i + w]) * 2 + H[i - w - 1] + H[i - w + 1] + H[i + w - 1] + H[i + w + 1]) / 16; } H = G; }
  const a = (o.sk3 ?? 225) * Math.PI / 180, lx = Math.cos(a) * .66, ly = Math.sin(a) * .66, lz = .75, hz = Math.hypot(lx, ly, lz + 1), hx = lx / hz, hy = ly / hz, hh = (lz + 1) / hz, ravno = am + di * lz, sp0 = Math.pow(hh, sh) * sp;
  for (let y = 1; y < h - 1; y++) for (let q = 1; q < w - 1; q++) { const i = y * w + q, j = i * 4; if (!D[j + 3]) continue; let nx = (H[i - 1] - H[i + 1]) * .75, ny = (H[i - w] - H[i + w]) * .75; const n = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= n; ny *= n; const f = (am + di * Math.max(0, nx * lx + ny * ly + n * lz)) / ravno; let s = Math.pow(Math.max(0, nx * hx + ny * hy + n * hh), sh) * sp - sp0 * .75; let e = 1; if (en) { const v = (y / h * 2.2 + ny * 1.4 + nx * .5); e = 1 + en * Math.sin(v * 5.2) * (n < .97 ? 1 : .55); } s = Math.max(-.12, s) * 255; const u = f * e; D[j] = D[j] * u + s; D[j + 1] = D[j + 1] * u + s; D[j + 2] = D[j + 2] * u + s; if (o.mt === 'staklo') D[j + 3] *= n > .985 ? .62 : .9; }
  x.putImageData(I, 0, 0); return F;
}
/* okretanje u prostoru: rx, ry stepeni, pz perspektiva 0-100 */
function prostor(o, P, W, H) {
  const rx = (o.rx || 0) * Math.PI / 180, ry = (o.ry || 0) * Math.PI / 180, D = o.pz ? Math.max(W, H) * 90 / o.pz : 1e9, t = (X, Y) => { const x1 = X * Math.cos(ry), z1 = -X * Math.sin(ry), y2 = Y * Math.cos(rx) - z1 * Math.sin(rx), z2 = Y * Math.sin(rx) + z1 * Math.cos(rx), s = D / Math.max(D * .2, D + z2); return [x1 * s, y2 * s]; }, a = W / 2, b = H / 2, U = [[-a, -b], [a, -b], [a, b], [-a, b]].map(q => t(...q)), x0 = Math.min(...U.map(q => q[0])), x1 = Math.max(...U.map(q => q[0])), y0 = Math.min(...U.map(q => q[1])), y1 = Math.max(...U.map(q => q[1])), k = Math.min(W / (x1 - x0), H / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const V = U.map(([x, y]) => [P + W / 2 + (x - cx) * k, P + H / 2 + (y - cy) * k]), Z = [[P, P], [P + W, P], [P + W, P + H], [P, P + H]], A = []; for (let i = 0; i < 4; i++) { const [u, v] = V[i], [x, y] = Z[i]; A.push([u, v, 1, 0, 0, 0, -x * u, -x * v, x], [0, 0, 0, u, v, 1, -y * u, -y * v, y]); } for (let i = 0; i < 8; i++) { let m = i; for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; const p = A[i][i] || 1e-12; for (let j = i; j < 9; j++) A[i][j] /= p; for (let q = 0; q < 8; q++) if (q !== i) { const f = A[q][i]; if (f) for (let j = i; j < 9; j++) A[q][j] -= f * A[i][j]; } } const G = A.map(q => q[8]), dir = [Math.sin(ry), -Math.cos(ry) * Math.sin(rx)];
  return { dir, k, kroz: C => { const w = C.width, h = C.height, s = C.getContext('2d').getImageData(0, 0, w, h).data, van = platno(w, h), x = van.getContext('2d'), I = x.createImageData(w, h), d = I.data, zn = Math.sign(G[6] * w / 2 + G[7] * h / 2 + 1); for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const z = G[6] * q + G[7] * y + 1; if (z * zn <= 0) continue; const u = (G[0] * q + G[1] * y + G[2]) / z, v = (G[3] * q + G[4] * y + G[5]) / z; if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) continue; const a = u | 0, b = v | 0, f = u - a, g = v - b, i = (b * w + a) * 4, j = (y * w + q) * 4, p0 = (1 - f) * (1 - g) * s[i + 3], p1 = f * (1 - g) * s[i + 7], p2 = (1 - f) * g * s[i + w * 4 + 3], p3 = f * g * s[i + w * 4 + 7], A_ = p0 + p1 + p2 + p3; if (A_ < 1) continue; for (let c = 0; c < 3; c++) d[j + c] = (s[i + c] * p0 + s[i + 4 + c] * p1 + s[i + w * 4 + c] * p2 + s[i + w * 4 + 4 + c] * p3) / A_; d[j + 3] = A_; } x.putImageData(I, 0, 0); return van; } };
}
const CIST3 = { lw: 0, du: 0, sen: '', iv: 0, sj: 0, ob: '', dp: 0, l2: 0, gl: 0, un: 0, sl3: 0, zk: '', mt: '', rx: 0, ry: 0, pz: 0 };
function napraviArt(o, S) {
  S = Math.min(S, 2600 / Math.max(o.w, o.h));
  const P = Math.ceil(RAZMAK(o) * S), W = Math.max(2, Math.round(o.w * S)), H = Math.max(2, Math.round(o.h * S));
  const C = platno(W + 2 * P, H + 2 * P), c = C.getContext('2d');
  const M = platno(C.width, C.height); M.getContext('2d').drawImage(maskaSlova(o, W, H), P, P);
  let baza = M; // silueta sa konturom
  if (o.lw) { const r = o.lw * S; baza = platno(C.width, C.height); const x = baza.getContext('2d'); x.drawImage(M, 0, 0); const n = Math.max(12, Math.min(40, Math.round(r * 5))); for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n; x.drawImage(M, Math.cos(a) * r, Math.sin(a) * r); } }
  let F = bojeno(o, M, P, W, H, S), K = o.lw ? oboji(baza, o.lc || '#ffffff') : null, sm = null; if (o.rx || o.ry) { const q = prostor(o, P, W, H); F = q.kroz(F); if (K) K = q.kroz(K); baza = q.kroz(baza); sm = q.dir; }
  // senka
  if (o.sen) {
    c.save(); const bs = o.sb || '#808080';
    if (o.sen === 'meka') { const f = C.width * 2; c.shadowColor = bs; c.shadowBlur = 1.2 * S; c.shadowOffsetX = f + (o.sd || 1.5) * S * .7; c.shadowOffsetY = (o.sd || 1.5) * S * .7; c.globalAlpha = .75; c.drawImage(baza, -f, 0); }
    else if (o.sen === 'odsjaj') { const x = oboji(platnoOkreni(baza, P, H), q => { const g = q.createLinearGradient(0, P + H, 0, P + H * 1.7); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); return g; });
      const y = platnoOkreni(F, P, H).getContext('2d'); y.globalCompositeOperation = 'destination-in'; y.drawImage(x, 0, 0); c.drawImage(y.canvas, 0, 0); }
    else { // kosa senka na podu
      const k = o.sen === 'kosaL' ? 1 : -1, dno = P + H; c.globalAlpha = .7; c.setTransform(1, 0, k * .75, .42, -k * .75 * dno, dno * .58); c.drawImage(oboji(baza, bs), 0, 0);
    }
    c.restore();
  }
  if (o.gl) { c.save(); const f = C.width * 2; c.shadowColor = o.gb || '#ffd54f'; c.shadowOffsetX = f; for (const k of [1, .55, .3]) { c.shadowBlur = o.gl * S * k * 1.5; c.drawImage(baza, -f, 0); c.drawImage(baza, -f, 0); } c.restore(); }
  if (o.l2) { const r = (o.l2) * S, d = oboji(baza, o.c2 || '#000000'); for (let i = 0; i < 28; i++) { const a = 2 * Math.PI * i / 28; c.drawImage(d, Math.cos(a) * r, Math.sin(a) * r); } }
  // dubina
  if (o.du) {
    const n = Math.min(90, Math.max(2, Math.ceil(o.du * S))), a = (o.dk ?? 45) * Math.PI / 180, dx = (sm ? sm[0] * 1.25 : Math.cos(a)) * o.du * S, dy = (sm ? sm[1] * 1.25 : Math.sin(a)) * o.du * S;
    const b1 = o.d1 || '#666666', b2 = o.d2 || b1, tz = 10, T = [];
    for (let i = 0; i <= tz; i++) T.push(oboji(baza, x => { const t = i / tz, g = x.createLinearGradient(P, P, P + W * .25, P + H); g.addColorStop(0, mesaj(mesaj(b1, b2, t), '#ffffff', .12)); g.addColorStop(1, mesaj(mesaj(b1, b2, Math.min(1, t + .35)), '#000000', .3)); return g; }));
    const px = (o.dp || 0) / 100, cx = P + W / 2, cy = P + H / 2;
    for (let i = n; i >= 1; i--) { const t = i / n, s = 1 - px * t; c.setTransform(s, 0, 0, s, cx - cx * s + dx * t, cy - cy * s + dy * t); c.drawImage(T[Math.round((1 - t) * tz)], 0, 0); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (K) c.drawImage(K, 0, 0);
  c.drawImage(F, 0, 0);
  return { c: C, p: P / S, S };
}
function platnoOkreni(M, P, H) { const c = platno(M.width, M.height), x = c.getContext('2d'); x.setTransform(1, 0, 0, -.7, 0, (P + H) * 1.7); x.drawImage(M, 0, 0); return c; }
function bojeno(o, M, P, W, H, S) { // prednja strana slova
  const F = oboji(M, x => ispuna(x, o.fi || '#1f4fd8', P, P, W, H)), x = F.getContext('2d');
  if (o.tk) { x.save(); x.globalCompositeOperation = 'source-atop'; x.translate(P, P); x.scale(S, S); sara(x, o.tk, W / S, H / S); x.restore(); }
  if (o.sl3) { // sljokice
    const R = sluc(7), n = Math.min(9000, Math.round(W * H / S / S * 9 * o.sl3)); x.save(); x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < n; i++) { const q = R(), a = (.06 + R() * .13) * S; x.globalAlpha = .35 + R() * .65; x.fillStyle = q < .45 ? '#ffffff' : q < .75 ? '#ffe9a8' : '#00000055'; x.fillRect(P + R() * W, P + R() * H, a, a); } x.restore(); }
  if (o.un) { // senka unutra
    const n = platno(M.width, M.height), y = n.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, n.width, n.height); y.globalCompositeOperation = 'destination-out'; y.drawImage(M, 0, 0); x.save(); x.globalCompositeOperation = 'source-atop'; const f = n.width * 2; x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowOffsetX = f + o.un * S * .35; x.shadowOffsetY = o.un * S * .35; x.shadowBlur = o.un * S; x.drawImage(n, -f, 0); x.restore(); }
  if (o.iv) { // iskosena ivica (svetlo/tamno)
    const b = o.iv * S, ivica = (s, boja, al) => { const t = platno(M.width, M.height), y = t.getContext('2d'); y.drawImage(M, 0, 0); y.globalCompositeOperation = 'destination-out'; y.drawImage(M, s * b, s * b); const q = oboji(t, boja); x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = al / 3; for (const d of [0, .35, .7]) x.drawImage(q, -s * b * d * .4, -s * b * d * .4); x.restore(); };
    ivica(1, '#ffffff', 1.7); ivica(-1, '#000000', 1.2);
  }
  if (o.zk) zakosi(F, M, o, S);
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
const OBL = [['prav', 'Pravougaonik'], ['zaob', 'Zaobljen'], ['elipsa', 'Elipsa'], ['linija', 'Linija'], ['strel', 'Strelica'], ['trougao', 'Trougao'], ['romb', 'Romb'], ['sest', 'Šestougao'], ['osmo', 'Osmougao'], ['zvezda', 'Zvezda'], ['pecat', 'Pečat'], ['srce', 'Srce'], ['traka', 'Traka'], ['oblak', 'Balončić'], ['tepsija', 'Tepsija mantija'], ['val', 'Talas'], ['kosa', 'Kosa traka'], ['cosak', 'Ćošak'], ['sunce', 'Sunce'], ['cvet', 'Cvet'], ['list', 'List'], ['stit', 'Štit'], ['tag', 'Privezak'], ['petougao', 'Petougao'], ['trapez', 'Trapez'], ['paralel', 'Paralelogram'], ['polukrug', 'Polukrug'], ['mesec', 'Polumesec'], ['munja', 'Munja'], ['strel2', 'Dupla strelica'], ['plus', 'Plus'], ['prsten', 'Prsten'], ['kapsula', 'Kapsula'], ['sevron', 'Ševron'], ['pstrel', 'Korak'], ['ugaoluk', 'Ugao sa lukom'], ['zdela', 'Luk dole'], ['bres', 'Breg'], ['lenta', 'Lenta talas'], ['lenta2', 'Lenta luk'], ['lenta3', 'Lenta presavijena'], ['siljak', 'Šiljata linija'], ['pahulja', 'Pahulja'], ['telefon', 'Telefon'], ['klas', 'Klas žita'], ['grana', 'Grančica'], ['ruza', 'Ruža'], ['tanjir', 'Tanjir']];
const CRTEZ = { tepsija: (c, w, h) => tepsija(c, w, h), ruza: (c, w, h) => ruza(c, w, h), tanjir: (c, w, h) => tanjir(c, w, h) }; // crtezi sa svojim bojama
function put(c, v, w, h, r) {
  const pol = a => a.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * w, y * h)), krug = (n, u, r2) => { for (let i = 0; i < n * (r2 ? 2 : 1); i++) { const m = r2 ? n * 2 : n, a = u + 2 * Math.PI * i / m, q = r2 && i % 2 ? r2 : 1; c[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * q * w / 2, h / 2 + Math.sin(a) * q * h / 2); } c.closePath(); };
  c.beginPath();
  switch (v) {
    case 'zaob': { const q = Math.min(r ?? Math.min(w, h) * .18, w / 2, h / 2); c.moveTo(q, 0); c.arcTo(w, 0, w, h, q); c.arcTo(w, h, 0, h, q); c.arcTo(0, h, 0, 0, q); c.arcTo(0, 0, w, 0, q); c.closePath(); break; }
    case 'elipsa': c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); c.closePath(); break;
    case 'linija': c.moveTo(0, h / 2); c.lineTo(w, h / 2); break;
    case 'sevron': pol([[0, 0], [.8, 0], [1, .5], [.8, 1], [0, 1], [.2, .5]]); c.closePath(); break;
    case 'pstrel': pol([[0, 0], [.8, 0], [1, .5], [.8, 1], [0, 1]]); c.closePath(); break;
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
    case 'val': c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * .74); c.bezierCurveTo(w * .78, h * .5, w * .55, h * 1.06, w * .3, h * .9); c.bezierCurveTo(w * .16, h * .8, w * .08, h * .84, 0, h * .97); c.closePath(); break;
    case 'kosa': pol([[0, 0], [1, 0], [1, .5], [0, 1]]); c.closePath(); break;
    case 'cosak': pol([[0, 0], [1, 0], [0, 1]]); c.closePath(); break;
    case 'sunce': krug(24, 0, .55); break;
    case 'cvet': for (let i = 0; i <= 96; i++) { const a = 2 * Math.PI * i / 96, q = .74 + .26 * Math.cos(8 * a); c[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * q * w / 2, h / 2 + Math.sin(a) * q * h / 2); } c.closePath(); break;
    case 'list': c.moveTo(0, h); c.bezierCurveTo(-w * .05, h * .3, w * .4, 0, w, 0); c.bezierCurveTo(w, h * .6, w * .7, h * 1.05, 0, h); c.closePath(); break;
    case 'stit': c.moveTo(0, h * .1); c.quadraticCurveTo(w * .28, h * .12, w / 2, 0); c.quadraticCurveTo(w * .72, h * .12, w, h * .1); c.bezierCurveTo(w, h * .62, w * .82, h * .86, w / 2, h); c.bezierCurveTo(w * .18, h * .86, 0, h * .62, 0, h * .1); c.closePath(); break;
    case 'tag': pol([[.18, 0], [1, 0], [1, 1], [.18, 1], [0, .5]]); c.closePath(); break;
    case 'petougao': krug(5, -Math.PI / 2); break;
    case 'trapez': { const q = r > 0 && r < .5 ? r : .2; pol([[q, 0], [1 - q, 0], [1, 1], [0, 1]]); } c.closePath(); break;
    case 'paralel': pol([[.22, 0], [1, 0], [.78, 1], [0, 1]]); c.closePath(); break;
    case 'polukrug': c.ellipse(w / 2, h, w / 2, h, 0, Math.PI, 0); c.closePath(); break;
    case 'mesec': c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, -Math.PI * .32, Math.PI * .32, true); c.ellipse(w * .66, h / 2, w * .36, h * .39, 0, Math.PI * .34, -Math.PI * .34); c.closePath(); break;
    case 'munja': pol([[.55, 0], [.1, .56], [.44, .56], [.3, 1], [.9, .38], [.54, .38], [.78, 0]]); c.closePath(); break;
    case 'strel2': pol([[0, .5], [.25, 0], [.25, .3], [.75, .3], [.75, 0], [1, .5], [.75, 1], [.75, .7], [.25, .7], [.25, 1]]); c.closePath(); break;
    case 'plus': pol([[.33, 0], [.67, 0], [.67, .33], [1, .33], [1, .67], [.67, .67], [.67, 1], [.33, 1], [.33, .67], [0, .67], [0, .33], [.33, .33]]); c.closePath(); break;
    case 'prsten': c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI); c.closePath(); c.moveTo(w * .8, h / 2); c.ellipse(w / 2, h / 2, w * .3, h * .3, 0, 0, -2 * Math.PI, true); c.closePath(); break;
    case 'kapsula': { const q = Math.min(w, h) / 2 - .001; c.moveTo(q, 0); c.arcTo(w, 0, w, h, q); c.arcTo(w, h, 0, h, q); c.arcTo(0, h, 0, 0, q); c.arcTo(0, 0, w, 0, q); c.closePath(); break; }
    case 'ugaoluk': c.moveTo(0, 0); c.lineTo(w, 0); c.bezierCurveTo(w * .6, h * .06, w * .14, h * .34, 0, h); c.closePath(); break;
    case 'zdela': c.moveTo(0, 0); c.bezierCurveTo(w * .22, h * .85, w * .62, h * 1.02, w, h * .1); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); break;
    case 'bres': c.moveTo(0, h * .62); c.bezierCurveTo(w * .22, -h * .1, w * .5, h * .1, w * .66, h * .42); c.bezierCurveTo(w * .8, h * .66, w * .92, h * .5, w, h * .12); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); break;
    case 'lenta': pol([[0, .3]]); c.bezierCurveTo(w * .05, h * .16, w * .1, h * .06, w * .2, h * .03); c.bezierCurveTo(w * .4, -h * .04, w * .62, h * .28, w * .82, h * .2); c.quadraticCurveTo(w * .92, h * .16, w, h * .1); c.lineTo(w * .965, h * .52); c.lineTo(w * .99, h * .98); c.quadraticCurveTo(w * .9, h * .76, w * .8, h * .78); c.bezierCurveTo(w * .6, h * .84, w * .38, h * .5, w * .18, h * .62); c.quadraticCurveTo(w * .08, h * .7, w * .02, h * .96); c.lineTo(w * .045, h * .6); c.closePath(); break;
    case 'lenta2': c.moveTo(0, h * .42); c.quadraticCurveTo(w / 2, -h * .36, w, h * .42); c.lineTo(w * .955, h * .68); c.lineTo(w, h); c.quadraticCurveTo(w / 2, h * .28, 0, h); c.lineTo(w * .045, h * .68); c.closePath(); break;
    case 'lenta3': pol([[.1, 0], [.9, 0], [.9, .22], [1, .22], [.955, .61], [1, 1], [.84, 1], [.84, .78], [.16, .78], [.16, 1], [0, 1], [.045, .61], [0, .22], [.1, .22]]); c.closePath(); break;
    case 'siljak': pol([[0, .55], [1, 0], [1, 1]]); c.closePath(); break;
    case 'pahulja': { const X = w / 2, Y = h / 2, kr = (x, y, a, l, d) => { const p = (u, v) => [X + (x + Math.cos(a) * u - Math.sin(a) * v) * X, Y + (y + Math.sin(a) * u + Math.cos(a) * v) * Y]; c.moveTo(...p(0, -d)); c.lineTo(...p(l, -d)); c.lineTo(...p(l, d)); c.lineTo(...p(0, d)); c.closePath(); }; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; kr(0, 0, a, .98, .055); for (const q of [.42, .68]) for (const s of [-1, 1]) kr(Math.cos(a) * q, Math.sin(a) * q, a + s * .95, q === .42 ? .36 : .28, .05); } break; }
    case 'telefon': c.moveTo(w * .22, h * .06); c.bezierCurveTo(w * .02, h * .16, -w * .02, h * .4, w * .16, h * .62); c.bezierCurveTo(w * .36, h * .9, w * .64, h * 1.04, w * .84, h * .94); c.quadraticCurveTo(w * .95, h * .87, w * .95, h * .78); c.quadraticCurveTo(w * .82, h * .66, w * .68, h * .62); c.quadraticCurveTo(w * .62, h * .72, w * .55, h * .72); c.quadraticCurveTo(w * .36, h * .62, w * .3, h * .42); c.quadraticCurveTo(w * .32, h * .36, w * .42, h * .32); c.quadraticCurveTo(w * .38, h * .16, w * .3, h * .05); c.closePath(); break;
    case 'klas': case 'grana': { const el = (x, y, a, b, u) => { const p = t => [x * w + (Math.cos(t) * a * Math.cos(u) - Math.sin(t) * b * Math.sin(u)) * w, y * h + (Math.cos(t) * a * Math.sin(u) + Math.sin(t) * b * Math.cos(u)) * h]; for (let i = 0; i <= 16; i++) c[i ? 'lineTo' : 'moveTo'](...p(i * Math.PI / 8)); c.closePath(); }; pol([[.47, .2], [.53, .2], [.53, 1], [.47, 1]]); c.closePath(); const n = v === 'klas' ? 6 : 4; for (let i = 0; i < n; i++) { const y = .16 + i * (v === 'klas' ? .105 : .19); el(.27, y + .02, .2, v === 'klas' ? .055 : .07, .75); el(.73, y + .02, .2, v === 'klas' ? .055 : .07, -.75); } el(.5, .08, .1, .08, Math.PI / 2); break; }
    default: c.rect(0, 0, w, h);
  }
}
function crtice(c, o) { const w = o.lw || 0; c.setLineDash(o.ld === 'c' ? [w * 4, w * 2.5] : o.ld === 't' ? [0.001, w * 2.2] : []); c.lineCap = o.ld === 't' ? 'round' : 'butt'; }
function okvirIspuna(c, o, v) {
  if (o.k === 'oblik' && (o.ox || o.oy)) { c.translate(o.ox ? o.w : 0, o.oy ? o.h : 0); c.scale(o.ox ? -1 : 1, o.oy ? -1 : 1); }
  put(c, v, o.w, o.h, v === 'trapez' ? o.ad : o.rr); const S = Math.hypot(c.getTransform().a, c.getTransform().b);
  if (o.fi && v !== 'linija') { c.save(); if (o.sn) { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 1.2 * S; c.shadowOffsetX = c.shadowOffsetY = .8 * S; } c.fillStyle = ispuna(c, o.fi, 0, 0, o.w, o.h); c.fill(); c.restore(); }
  if (o.lw) { crtice(c, o); c.lineWidth = o.lw; c.strokeStyle = o.lc || '#000'; c.lineJoin = 'miter'; c.stroke(); c.setLineDash([]); }
}
function tanjir(c, w, h) { // beli tanjir sa zlatnim rubom
  c.save(); c.scale(w / 100, h / 100); const el = (x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); }, g = (a, b, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  el(50, 54, 49, 46, 'rgba(60,70,90,.22)'); el(50, 49, 50, 47, g('#f6dd8c', '#b0781a', 4, 96)); el(50, 48.5, 48.6, 45.4, g('#ffffff', '#dfe4ec', 4, 96)); el(50, 50, 36, 32, g('#d6dce6', '#ffffff', 18, 82)); el(50, 51, 34.5, 30, g('#f1f4f8', '#fbfcfe', 20, 80)); c.restore();
}
function ruza(c, w, h) { // ruza sa listovima
  c.save(); c.scale(w / 100, h / 100); const R = sluc(5);
  for (const [x, y, a, s] of [[16, 74, 2.6, 1], [84, 76, .6, 1], [24, 26, -2.5, .8], [80, 24, -.7, .8], [50, 88, 1.5, .8]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const q = c.createLinearGradient(-20, -10, 20, 10); q.addColorStop(0, '#1f5a26'); q.addColorStop(.6, '#4f9a45'); q.addColorStop(1, '#2c6b2c'); c.fillStyle = q; c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(-2, -19, 24, 0); c.quadraticCurveTo(-2, 19, -22, 0); c.fill(); c.strokeStyle = '#a8d08a88'; c.lineWidth = .8; c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.stroke(); c.restore(); }
  for (const [n, d, r, i] of [[7, 21, 20, 0], [6, 16, 17, 1], [5, 11, 14, 2], [5, 7, 10.5, 3], [4, 3.6, 7.5, 4], [3, 1.4, 4.5, 5]]) for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n + i * .55 + R() * .15, x = 50 + Math.cos(a) * d, y = 48 + Math.sin(a) * d, q = c.createRadialGradient(50, 48, d * .2, x + Math.cos(a) * r * .2, y + Math.sin(a) * r * .2, r * 1.15); q.addColorStop(0, mesaj('#a3123f', '#d42b62', i / 5)); q.addColorStop(.55, mesaj('#ee5d92', '#f06a9b', i / 5)); q.addColorStop(1, '#ffc0d7'); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, r, r * .86, a + Math.PI / 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(140,16,60,.28)'; c.lineWidth = .5; c.stroke(); }
  c.strokeStyle = '#8f0f38'; c.lineWidth = 1.1; c.beginPath(); for (let t = 0; t < 9; t += .3) c.lineTo(50 + Math.cos(t) * t * .62, 48 + Math.sin(t) * t * .56); c.stroke(); c.restore();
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
const FILTERI = { sepija: ['Sepija', 'sepia(.85)'], topla: ['Topla', 'sepia(.3) saturate(1.45) brightness(1.04)'], hladna: ['Hladna', 'hue-rotate(-14deg) saturate(.9) brightness(1.05)'], stara: ['Stara slika', 'sepia(.55) contrast(.85) brightness(1.1) saturate(.75)'], ukusno: ['Ukusno (hrana)', 'saturate(1.55) contrast(1.1) brightness(1.06)'], ostro: ['Jak kontrast', 'contrast(1.45) saturate(1.15)'], pastel: ['Pastel', 'saturate(.65) brightness(1.18) contrast(.88)'], noir: ['Crno-beli film', 'grayscale(1) contrast(1.4)'], sanjivo: ['Meko', 'blur(2px) brightness(1.08) saturate(1.15)'], jarko: ['Jarko', 'saturate(2.1)'], zalazak: ['Zalazak', 'sepia(.4) saturate(1.9) hue-rotate(-18deg)'], ljub: ['Ljubičasta', 'sepia(.5) hue-rotate(220deg) saturate(1.7)'], zelen: ['Zelenkasta', 'sepia(.45) hue-rotate(55deg) saturate(1.4)'], negativ: ['Negativ', 'invert(1)'] };
function crtajSliku(c, o) {
  const im = SLIKE[o.sl]; if (!im) { c.fillStyle = '#eee'; c.fillRect(0, 0, o.w, o.h); return; }
  let iz = im; const f = [];
  if (o.sv) f.push(`brightness(${100 + o.sv}%)`); if (o.ko) f.push(`contrast(${100 + o.ko}%)`); if (o.za2) f.push(`saturate(${100 + o.za2}%)`); if (o.cb) f.push('grayscale(1)'); if (o.fl && FILTERI[o.fl]) f.push(FILTERI[o.fl][1]);
  if (o.bp || f.length) iz = kes('sl' + o.sl + [o.bp, o.sv, o.ko, o.za2, o.cb, o.fl], () => {
    const k = platno(im.naturalWidth, im.naturalHeight), x = k.getContext('2d'); if (f.length) x.filter = f.join(' '); x.drawImage(im, 0, 0);
    if (o.bp) bezPozadine(x, k.width, k.height, o.bp); return { c: k };
  }).c;
  const W = im.naturalWidth, H = im.naturalHeight, [l, t, r, b] = o.ob || [0, 0, 0, 0], sw = W * (1 - (l + r) / 100), sh = H * (1 - (t + b) / 100);
  if (o.sn || o.gl) { const S = Math.hypot(c.getTransform().a, c.getTransform().b); c.save(); if (o.gl) { c.shadowColor = o.gb || '#ffd54f'; c.shadowBlur = o.gl * 2 * S; } else { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 1.6 * S; c.shadowOffsetX = c.shadowOffsetY = 1 * S; } if (o.bp) c.drawImage(iz, W * l / 100, H * t / 100, Math.max(1, sw), Math.max(1, sh), 0, 0, o.w, o.h); else { put(c, o.mk || 'prav', o.w, o.h, o.rr); c.fillStyle = '#fff'; c.fill(); if (o.gl) c.fill(); } c.restore(); }
  if (o.me) { // meke ivice (kao u PowerPointu)
    const q = 1000 / Math.max(o.w, o.h), a = kes('me' + o.sl + [o.mk, o.me, o.w / o.h, o.ob, o.bp, o.sv, o.ko, o.za2, o.cb, o.fl, o.rr], () => { const k = platno(o.w * q, o.h * q), x = k.getContext('2d'), m = platno(k.width, k.height), y = m.getContext('2d'), u = Math.min(o.me, o.w * .24, o.h * .24); x.imageSmoothingQuality = 'high'; x.drawImage(iz, W * l / 100, H * t / 100, Math.max(1, sw), Math.max(1, sh), 0, 0, k.width, k.height); y.filter = `blur(${u * q * .42}px)`; y.scale(q, q); y.translate(u * .8, u * .8); put(y, o.mk || 'prav', o.w - 1.6 * u, o.h - 1.6 * u, o.rr); y.fill(); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0); return { c: k }; }).c;
    c.save(); if (o.ox || o.oy) { c.translate(o.ox ? o.w : 0, o.oy ? o.h : 0); c.scale(o.ox ? -1 : 1, o.oy ? -1 : 1); } c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, o.w, o.h); c.restore(); return; }
  c.save(); if (o.mk) { put(c, o.mk, o.w, o.h, o.rr); c.clip(); }
  if (o.ox || o.oy) { c.translate(o.ox ? o.w : 0, o.oy ? o.h : 0); c.scale(o.ox ? -1 : 1, o.oy ? -1 : 1); }
  c.imageSmoothingQuality = 'high'; c.drawImage(iz, W * l / 100, H * t / 100, Math.max(1, sw), Math.max(1, sh), 0, 0, o.w, o.h);
  if (o.vin) { const g = c.createRadialGradient(o.w / 2, o.h / 2, Math.min(o.w, o.h) * .3, o.w / 2, o.h / 2, Math.hypot(o.w, o.h) / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${o.vin})`); c.fillStyle = g; c.fillRect(0, 0, o.w, o.h); }
  c.restore();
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
  crtajEfekat(c, s.ef, W, H);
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
    case 'oblik': CRTEZ[o.v] ? CRTEZ[o.v](c, o.w, o.h) : okvirIspuna(c, o, o.v); break;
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

/* ---------- Efekti pozadine strane ---------- */
const EFEKTI = [['', 'Bez'], ['papir', 'Papir'], ['stari', 'Stari papir'], ['vinjeta', 'Tamne ivice'], ['svetlo', 'Svetla sredina'], ['zraci', 'Sunčevi zraci'], ['sjaj', 'Sjajna traka'], ['konfete', 'Konfete'], ['zvezdice', 'Zvezdice'], ['pahulje', 'Pahulje'], ['srca', 'Srca'], ['mehur', 'Mehurići'], ['listovi', 'Lišće'], ['platno', 'Platno'], ['zlprah', 'Zlatni prah'], ['uglovi', 'Ukrasni uglovi'], ['talas', 'Talasi dole'], ['bokeh', 'Svetlosni krugovi'], ['oblaci', 'Meki oblaci']];
function crtajEfekat(c, e, W, H) {
  if (!e || !e.n) return; const R = sluc(31), j = e.j ?? .6, b = e.b || '#d4a640', D = Math.min(W, H), pov = W * H / D / D; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  const rad = (a, z) => { const g = c.createRadialGradient(W / 2, H / 2, D * .2, W / 2, H / 2, Math.hypot(W, H) / 2); g.addColorStop(0, a); g.addColorStop(1, z); c.fillStyle = g; c.fillRect(0, 0, W, H); }, al = v => Math.round(Math.min(1, v) * 255).toString(16).padStart(2, '0');
  const pros = (n, f) => { for (let i = 0; i < n * pov; i++) { c.save(); c.translate(R() * W, R() * H); f(i); c.restore(); } };
  switch (e.n) {
    case 'papir': case 'stari': for (let i = 0; i < 1500 * Math.min(3, pov); i++) { c.fillStyle = R() < .5 ? `rgba(90,60,20,${.1 * j})` : `rgba(255,255,255,${.35 * j})`; const a = D * (.002 + R() * .006); c.fillRect(R() * W, R() * H, a * (1 + R() * 4), a); } if (e.n === 'stari') { rad('rgba(214,170,90,' + .1 * j + ')', 'rgba(120,70,15,' + .62 * j + ')'); pros(7, () => { c.fillStyle = `rgba(120,75,20,${.07 * j})`; c.beginPath(); c.ellipse(0, 0, D * R() * .2, D * R() * .14, R() * 3, 0, 7); c.fill(); }); } break;
    case 'vinjeta': rad('rgba(0,0,0,0)', `rgba(0,0,0,${.75 * j})`); break;
    case 'svetlo': rad(`rgba(255,255,255,${j})`, 'rgba(255,255,255,0)'); break;
    case 'zraci': c.translate(W / 2, H * .3); c.fillStyle = b + al(.3 * j); for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(0, 0); const a = i * Math.PI / 10, L = W + H; c.lineTo(Math.cos(a) * L, Math.sin(a) * L); c.lineTo(Math.cos(a + .157) * L, Math.sin(a + .157) * L); c.fill(); } break;
    case 'sjaj': { const g = c.createLinearGradient(0, 0, W, H * .6); [[0, 0], [.32, 0], [.42, .75 * j], [.47, .15 * j], [.52, .55 * j], [.6, 0], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); c.fillStyle = g; c.fillRect(0, 0, W, H); break; }
    case 'konfete': pros(70, i => { c.rotate(R() * 6); c.globalAlpha = j; c.fillStyle = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00'][i % 6]; c.fillRect(0, 0, D * .025, D * .011); }); break;
    case 'zvezdice': pros(34, () => { const a = D * (.015 + R() * .045); c.globalAlpha = j * (.4 + R() * .6); c.fillStyle = b; put(c, 'zvezda', a, a); c.fill(); }); break;
    case 'srca': pros(26, () => { const a = D * (.02 + R() * .05); c.rotate(R() - .5); c.globalAlpha = j * (.3 + R() * .6); c.fillStyle = e.b || '#e53935'; put(c, 'srce', a, a); c.fill(); }); break;
    case 'pahulje': pros(40, () => { const a = D * (.01 + R() * .022); c.globalAlpha = j; c.strokeStyle = e.b || '#9cc8ea'; c.lineWidth = a * .16; c.beginPath(); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3; c.moveTo(0, 0); c.lineTo(Math.cos(q) * a, Math.sin(q) * a); for (const s of [-.5, .5]) { c.moveTo(Math.cos(q) * a * .6, Math.sin(q) * a * .6); c.lineTo(Math.cos(q + s) * a * .95, Math.sin(q + s) * a * .95); } } c.stroke(); }); break;
    case 'mehur': pros(24, () => { const a = D * (.015 + R() * .06); c.globalAlpha = j * .7; c.strokeStyle = b; c.lineWidth = D * .003; c.beginPath(); c.arc(0, 0, a, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, a * .7, 3.6, 4.5); c.stroke(); }); break;
    case 'bokeh': pros(22, () => { const a = D * (.03 + R() * .11); c.globalAlpha = j * (.12 + R() * .28); c.fillStyle = b; c.beginPath(); c.arc(0, 0, a, 0, 7); c.fill(); }); break;
    case 'oblaci': for (let i = 0; i < 9; i++) { const x = W * [.8, .68, .95, .5, .1, .3, .62, .9, .05][i], y = H * [.12, .7, .55, .82, .5, .95, .4, .9, .1][i], r = D * (.16 + R() * .2), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, b + al(.55 * j)); g.addColorStop(1, b + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } break;
    case 'listovi': pros(26, () => { const a = D * (.03 + R() * .05); c.rotate(R() * 6); c.globalAlpha = j * (.3 + R() * .5); c.fillStyle = e.b || (R() < .5 ? '#5a9a3c' : '#8fb84a'); put(c, 'list', a, a * .8); c.fill(); }); break;
    case 'platno': c.globalAlpha = .22 * j; c.lineWidth = D * .003; for (const s of [0, 1]) { c.strokeStyle = s ? '#ffffff' : '#6b5a3a'; c.beginPath(); for (let x = s * D * .005; x < W; x += D * .012) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = s * D * .005; y < H; y += D * .012) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); } break;
    case 'zlprah': pros(420, () => { const a = D * (.002 + R() * .006); c.globalAlpha = j * (.3 + R() * .7); c.fillStyle = R() < .5 ? b : mesaj(b, '#ffffff', .5); c.beginPath(); c.arc(0, 0, a, 0, 7); c.fill(); }); break;
    case 'uglovi': c.strokeStyle = b; c.globalAlpha = Math.min(1, j + .3); c.lineWidth = D * .008; for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) { c.save(); c.translate(x, y); c.scale(sx, sy); const a = D * .16, m = D * .02; c.beginPath(); c.moveTo(m, a); c.lineTo(m, m); c.lineTo(a, m); c.moveTo(m * 1.8, a * .7); c.quadraticCurveTo(m * 1.8, m * 1.8, a * .7, m * 1.8); c.stroke(); c.beginPath(); c.arc(m * 2.6, m * 2.6, m * .55, 0, 7); c.fillStyle = b; c.fill(); c.restore(); } break;
    case 'talas': for (const [k, a] of [[.2, .3], [.13, .5], [.07, .9]]) { c.globalAlpha = a * j; c.fillStyle = b; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 1; x += W / 60) c.lineTo(x, H - H * k * (.75 + .35 * Math.sin(x / W * 6.3 * 1.5 + k * 30))); c.lineTo(W, H); c.fill(); } break;
  }
  c.restore();
}
