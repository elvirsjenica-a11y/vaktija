'use strict';
/* Moduli u vrhu (Deklaracije, Word, PowerPoint), slanje prezentacije, grafikon */
let modulS = 'dekl';
function modul(m) {
  modulS = m; document.querySelectorAll('#moduli button').forEach(b => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-current', b.dataset.m === m); });
  document.querySelectorAll('#pocetak section[data-m]').forEach(s => s.classList.toggle('sak', s.dataset.m !== m)); try { localStorage.setItem('modul', m); } catch (_) { } return pocetna();
}
document.querySelectorAll('#moduli button').forEach(b => b.onclick = () => modul(b.dataset.m));
function novaPrezDij() {
  const pravi = async d => { zatvoriDij(); d.id = nid(); d.izm = Date.now(); await upisi(d); await otvori(d.id); };
  dijalog('Nova prezentacija', el('button', { kl: 'gl vel', st: 'margin-bottom:4px', onclick: () => { zatvoriDij(); AU = null; autoDij(); } }, 'Sam napravi od slika, teksta ili PDF-a'), el('p', { kl: 'siv', st: 'margin:0 0 10px' }, 'Ili kreni od šablona:'), el('div', { kl: 'st3', st: 'grid-template-columns:repeat(auto-fill,minmax(130px,1fr))' }, PSAB.map(([n, f]) => el('button', { kl: 'vis', st: 'height:106px', onclick: () => pravi(f()) }, (() => { const c = slikaMala(f(), 250); c.style.cssText = 'max-width:100%;height:auto;max-height:74px'; return c; })(), el('small', {}, n)))));
}
$('#bNovaP').onclick = novaPrezDij;
$('#bUveziP').onclick = () => izFajla('.pptx,.pdf,.json', f => uvezi(f));
$('#bAuto').onclick = () => { AU = null; autoDij(); };
$('#fZvuk').onchange = async e => { poruka('Dodajem muziku…', 60000); for (const f of [...e.target.files]) await dodajMuziku(f); if (panelFn) crtajPanel(); };
$('#fVise').onchange = e => album([...e.target.files]);

const PPTX = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
function posaljiPrez() {
  if (E) zavrsiEd(); if (!['pptx', 'pdf', 'slika'].includes(fmt)) fmt = 'pptx';
  const c = (k, n, i, b) => el('button', { st: 'background:' + b, onclick: () => radi('salji', k) }, ik(i), n), ml = ((D.muz || {}).p || []).length;
  dijalog('Pošalji ili sačuvaj', cip('Kao', [['pptx', 'PowerPoint (.pptx)'], ['pdf', 'PDF'], ['slika', 'Slika ovog slajda']], fmt, v => { fmt = v; posaljiPrez(); }),
    el('p', { kl: 'siv' }, { pptx: 'Otvara se u PowerPointu i WPS-u, tekst može da se menja.' + (ml ? ' Muzika je u fajlu.' : ''), pdf: 'Bez animacija i muzike, svaki slajd je jedna strana.', slika: '' }[fmt]),
    red('Pošalji', el('div', { kl: 'pos' }, c('whatsapp', 'WhatsApp', 'wa', '#1a8f4c'), c('viber', 'Viber', 'vib', '#6a50c7'), c('mejl', 'Mejl', 'mejl', '#c2511b'), c('ostalo', 'Ostalo', 'del', '#14505c'))),
    red('Ili', el('div', { kl: 'cip' }, (window.PC || window.Most) && el('button', { onclick: () => radi('otvori') }, fmt === 'pptx' ? 'Otvori u PowerPointu' : 'Otvori'), el('button', { onclick: () => radi('sacuvaj') }, 'Sačuvaj fajl'), el('button', { onclick: () => radi('stampaj') }, 'Štampaj'))));
}
function prezPapir() { // za PDF i stampu: slajd na polozen A4
  const q = 297 / Math.max(D.w, D.h), v = { ...D, strane: D.strane.map(vidiSe) };
  return { w: D.w * q, h: D.h * q, strane: v.strane, crtez: (i, S) => slikaStrane(v, i, S * q) };
}

/* ---------- Grafikon: slika koja pamti svoje brojeve ---------- */
const GB = ['#1f6f8b', '#e4572e', '#f2b705', '#4d9a4a', '#8a55b5', '#e0457b', '#5d3216', '#22a39f'];
const GRAF0 = () => ({ v: 'stubici', n: 'Prodaja', r: [['Januar', 40], ['Februar', 55], ['Mart', 72], ['April', 63]], pod: '', c: '#222222', jed: 1 });
function slikaGraf(g, w, h) {
  const S = Math.min(12, 2400 / Math.max(w, h)), c = platno(w * S, h * S), x = c.getContext('2d'), k = c.height / 100, W = c.width / k, R0 = g.r.filter(q => q[0] || +q[1]), R = R0.length ? R0 : [['', 0]], bo = i => GB[i % GB.length];
  const F = (s, b) => { x.font = `${b ? 'bold ' : ''}${s}px "Carlito",sans-serif`; }, br = v => String(Math.round(v * 100) / 100).replace('.', ','), v = q => Math.max(0, +q[1] || 0), tx = g.c || '#222222';
  x.scale(k, k); const podl = () => { if (g.pod) { x.fillStyle = g.pod; x.fillRect(0, 0, W, 100); } }; podl();
  x.fillStyle = tx; x.textAlign = 'center'; let t = 4; if (g.n) { F(7, 1); x.fillText(g.n, W / 2, 8, W - 6); t = 14; }
  const mx = Math.max(1e-9, ...R.map(v)), uk = R.reduce((a, q) => a + v(q), 0) || 1;
  if (g.v === 'pita' || g.v === 'krofna') {
    const r = (94 - t) / 2, cx = Math.min(r + 4, W * .36), cy = t + r + 1; let a = -Math.PI / 2;
    R.forEach((q, i) => { const d = 2 * Math.PI * v(q) / uk; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a, a + d); x.closePath(); x.fillStyle = bo(i); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = .6; x.stroke(); a += d; });
    if (g.v === 'krofna') { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx, cy, r * .55, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-over'; podl(); x.globalCompositeOperation = 'source-over'; }
    a = -Math.PI / 2; R.forEach((q, i) => { const d = 2 * Math.PI * v(q) / uk; if (d > .3) { const m = a + d / 2, z = r * (g.v === 'krofna' ? .78 : .65); x.fillStyle = kontrast('#ffffff', bo(i)) > 2.6 ? '#ffffff' : '#000000'; F(5, 1); x.fillText(Math.round(100 * v(q) / uk) + '%', cx + Math.cos(m) * z, cy + Math.sin(m) * z + 1.7); } a += d; });
    x.textAlign = 'left'; const lh = Math.min(9, (94 - t) / R.length), f = Math.min(6, lh * .75);
    R.forEach((q, i) => { const y = cy - lh * R.length / 2 + lh * (i + .7), X = cx + r + 6; x.fillStyle = bo(i); x.fillRect(X, y - f * .75, f * .8, f * .8); x.fillStyle = tx; F(f); x.fillText(`${q[0]} (${br(+q[1] || 0)})`, X + f * 1.2, y, Math.max(5, W - X - f * 1.4)); }); return c;
  }
  const n = R.length;
  if (g.v === 'lezeci') {
    const X = W * .27, ww = W - X - 14, lh = (96 - t) / n;
    R.forEach((q, i) => { const y = t + lh * i, wv = ww * v(q) / mx, f = Math.min(6, lh * .55); x.fillStyle = bo(g.jed ? 0 : i); x.fillRect(X, y + lh * .15, wv, lh * .7); x.fillStyle = tx; F(f); x.textAlign = 'right'; x.fillText(q[0], X - 2, y + lh * .5 + f * .35, X - 4); x.textAlign = 'left'; F(f, 1); x.fillText(br(+q[1] || 0), X + wv + 1.5, y + lh * .5 + f * .35); }); return c;
  }
  const L = 13, B = 88, vis = B - t - 5, red10 = 10 ** Math.floor(Math.log10(mx / 4)), st = [1, 2, 2.5, 5, 10].map(q => q * red10).find(q => mx / q <= 5) || mx / 4, gr = Math.ceil(mx / st - 1e-9) * st;
  x.textAlign = 'right'; F(4.4); for (let q = 0; q <= gr + st / 2; q += st) { const y = B - vis * q / gr; x.strokeStyle = '#88888866'; x.lineWidth = .25; x.beginPath(); x.moveTo(L, y); x.lineTo(W - 3, y); x.stroke(); x.fillStyle = tx; x.fillText(br(q), L - 1.5, y + 1.5, L - 2); }
  const dw = (W - L - 4) / n, tac = R.map((q, i) => [L + dw * (i + .5), B - vis * v(q) / gr]); x.textAlign = 'center';
  if (g.v === 'linija' || g.v === 'povrs') {
    if (g.v === 'povrs') { x.beginPath(); x.moveTo(tac[0][0], B); tac.forEach(p => x.lineTo(...p)); x.lineTo(tac[n - 1][0], B); x.fillStyle = bo(0) + '66'; x.fill(); }
    x.strokeStyle = bo(0); x.lineWidth = 1.2; x.lineJoin = 'round'; x.beginPath(); tac.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); tac.forEach(p => { x.beginPath(); x.arc(...p, 1.5, 0, 7); x.fillStyle = bo(0); x.fill(); });
  } else tac.forEach((p, i) => { x.fillStyle = bo(g.jed ? 0 : i); x.fillRect(p[0] - dw * .34, p[1], dw * .68, B - p[1]); });
  R.forEach((q, i) => { x.fillStyle = tx; F(Math.min(5, dw * .3 + 1.5)); x.fillText(q[0], tac[i][0], B + 6, dw - 1); F(4.6, 1); x.fillText(br(+q[1] || 0), tac[i][0], tac[i][1] - 2.2, dw - .5); });
  return c;
}
async function crtajGraf(o) { const id = 's' + nid(), u = slikaGraf(o.graf, o.w, o.h).toDataURL('image/png'); D.slike[id] = u; await ucitajSliku(id, u); o.sl = id; }
const uGraf = async () => { const k = kS(), o = { k: 'slika', w: 70 * k, h: 45 * k, graf: GRAF0() }; if (D.tip === 'prez') { if (D.tema && TEME[D.tema.t].tam) o.graf.c = '#ffffff'; o.w = D.w * .7; o.h = D.h * .62; } await crtajGraf(o); dodaj(o); panel('Grafikon', pGraf); };
function poljaGraf(g, f) {
  const sv = async h => { h(); await f(); }, polje = (x) => el('input', { kl: 'in', ...x });
  return [cip('Vrsta', [['stubici', 'Stubići'], ['lezeci', 'Ležeći stubići'], ['linija', 'Linija'], ['povrs', 'Površina'], ['pita', 'Pita'], ['krofna', 'Krofna']], g.v, v => sv(() => { g.v = v; })),
    red('Naslov', polje({ value: g.n, onchange: e => sv(() => { g.n = e.target.value; }) })),
    red('Podaci', g.r.map((q, i) => el('div', { kl: 'kl', st: 'margin-bottom:5px' }, polje({ st: 'flex:1;width:auto', value: q[0], placeholder: 'Naziv', onchange: e => sv(() => { q[0] = e.target.value; }) }), polje({ st: 'width:92px', value: q[1], inputMode: 'decimal', placeholder: 'Broj', onchange: e => sv(() => { q[1] = parseFloat(e.target.value.replace(',', '.')) || 0; }) }), el('button', { kl: 'ik', ariaLabel: 'Ukloni red', onclick: () => g.r.length > 1 && sv(() => g.r.splice(i, 1)) }, ik('x')))), el('button', { kl: 'obi', onclick: () => g.r.length < 24 && sv(() => g.r.push(['', 0])) }, '+ red')),
    cip('Boje', [[1, 'Jedna boja'], [0, 'Svaki druga']], g.jed || 0, v => sv(() => { g.jed = v; })), cip('Podloga', [['', 'Providna'], ['#ffffff', 'Bela'], ['#fdf5e6', 'Krem']], g.pod || '', v => sv(() => { g.pod = v; })), cip('Slova', [['#222222', 'Tamna'], ['#ffffff', 'Svetla']], g.c, v => sv(() => { g.c = v; }))];
}
const pGraf = () => { const o = jedan(); if (!o || !o.graf) return []; const g = klon(o.graf); return poljaGraf(g, async () => { zapamti(); o.graf = g; await crtajGraf(o); gotovo(); }); };

/* fajl .pptx ili .docx: otvori u svom delu ili napravi deklaraciju */
function staSaFajlom(f, jep) {
  const m = jep ? 'prez' : 'word'; if (modulS === m) return uvezi(f, m);
  dijalog(jep ? 'PowerPoint fajl' : 'Word fajl', el('button', { kl: 'gl vel', onclick: () => { zatvoriDij(); uvezi(f, m); } }, jep ? 'Otvori kao prezentaciju' : 'Otvori kao Word dokument'), el('button', { kl: 'obi vel', onclick: () => { zatvoriDij(); uvezi(f, 'dekl'); } }, 'Napravi deklaraciju od ovoga'));
}
async function zvuciZa(d) { const zv = {}; for (const q of d) for (const z of (q.muz || { p: [] }).p) { const x = await dajZvuk(z.id); if (x && x.b) zv[z.id] = { ime: x.ime, mime: x.mime, b: await b64(new Blob([x.b])) }; } return zv; }
async function primiZvuke(j) { for (const id in j) { const z = j[id]; if (/^z[a-z0-9]+$/.test(id) && z && /^audio\//.test(z.mime)) await tr('zvuk', 'readwrite', s => s.put({ id, ime: String(z.ime), mime: z.mime, b: Uint8Array.from(atob(z.b), c => c.charCodeAt(0)).buffer })); } }
