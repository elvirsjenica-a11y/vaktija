/* Pređi žicu – klizanje po žici pa po asfaltu (Elvir Fijuljanin) */
var ZC = null;
var L1 = 7000, L2 = 8000;

function zicaZvukInit() {
  var a = ac(); if (!a) return null;
  if (AC.resume) { try { AC.resume(); } catch (e) { } }
  var z = { a: a };
  try {
    var len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = w * 0.6 + last * 3; }
    z.buf = buf;
    z.src = a.createBufferSource(); z.src.buffer = buf; z.src.loop = true;
    z.filt = a.createBiquadFilter(); z.filt.type = 'bandpass'; z.filt.frequency.value = 3200; z.filt.Q.value = 0.8;
    z.g = a.createGain ? a.createGain() : a.createGainNode(); z.g.gain.value = 0;
    z.src.connect(z.filt); z.filt.connect(z.g); z.g.connect(a.destination);
    z.osc = a.createOscillator(); z.osc.type = 'sine'; z.osc.frequency.value = 1350;
    z.og = a.createGain ? a.createGain() : a.createGainNode(); z.og.gain.value = 0;
    z.osc.connect(z.og); z.og.connect(a.destination);
    if (z.src.start) { z.src.start(0); z.osc.start(0); } else { z.src.noteOn(0); z.osc.noteOn(0); }
  } catch (e) { }
  return z;
}
function zicaZvukStop(z) {
  if (!z) return;
  try { z.g.gain.value = 0; z.og.gain.value = 0; } catch (e) { }
  try { if (z.src.stop) { z.src.stop(0); z.osc.stop(0); } else { z.src.noteOff(0); z.osc.noteOff(0); } } catch (e) { }
}
function zicaKlizanje(z, jacina, faza, brzina) {
  if (!z || !z.g) return;
  var t = z.a.currentTime;
  try {
    var v = jacina * (faza === 1 ? 0.09 : 0.13) * (0.7 + brzina / 1600);
    z.g.gain.setTargetAtTime(v, t, 0.05);
    z.filt.frequency.setTargetAtTime(faza === 1 ? 3000 + brzina * 2 : 520 + brzina * 0.6, t, 0.1);
    z.filt.Q.setTargetAtTime(faza === 1 ? 1.4 : 0.6, t, 0.1);
    z.og.gain.setTargetAtTime(faza === 1 ? jacina * 0.018 : 0, t, 0.05);
    z.osc.frequency.setTargetAtTime(1200 + brzina * 0.5 + Math.sin(t * 9) * 25, t, 0.05);
  } catch (e) { }
}
function zicaSum(z, f0, f1, d, vol) {
  if (!z || !z.buf) return;
  try {
    var a = z.a, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain ? a.createGain() : a.createGainNode(), t = a.currentTime;
    s.buffer = z.buf; f.type = 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f); f.connect(g); g.connect(a.destination);
    if (s.start) { s.start(t, Math.random()); s.stop(t + d + 0.05); } else { s.noteOn(t); s.noteOff(t + d + 0.05); }
  } catch (e) { }
}
function zicaSkokZvuk(z) {
  try { var a = ac(), o = a.createOscillator(), g = a.createGain ? a.createGain() : a.createGainNode(), t = a.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(820, t + 0.2);
    g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28); o.connect(g); g.connect(a.destination);
    if (o.start) { o.start(t); o.stop(t + 0.3); } else { o.noteOn(t); o.noteOff(t + 0.3); } } catch (e) { }
  zicaSum(z, 900, 3500, 0.3, 0.25);
}
function zicaUdaracZvuk(z) { ton(110, 0, 0.35, 'square', 0.2); ton(70, 0.05, 0.4, 'sine', 0.3); zicaSum(z, 400, 120, 0.4, 0.5); }
function zicaTrubaZvuk() { ton(415, 0, 0.18, 'square', 0.07); ton(523, 0.2, 0.25, 'square', 0.07); }

/* ---------- pozadinski elementi (izgenerisani jednom) ---------- */
function zicaPozadina() {
  var p = { pl1: [], pl2: [], obl: [], drv: [], zgr1: [], zgr2: [] }, i, x;
  for (i = 0; i < 40; i++) p.pl1.push(60 + Math.random() * 90);
  for (i = 0; i < 40; i++) p.pl2.push(40 + Math.random() * 70);
  for (i = 0; i < 12; i++) p.obl.push({ x: i * 260 + Math.random() * 120, y: 30 + Math.random() * 90, s: 0.6 + Math.random() * 0.8 });
  for (i = 0; i < 60; i++) p.drv.push({ x: i * 45 + Math.random() * 25, h: 30 + Math.random() * 40, t: Math.random() < 0.5 });
  for (x = 0; x < 2400;) { var w = 50 + Math.random() * 70; p.zgr1.push({ x: x, w: w, h: 80 + Math.random() * 140, pr: [] }); x += w + 6; }
  for (x = 0; x < 2400;) { var w2 = 70 + Math.random() * 90, z = { x: x, w: w2, h: 60 + Math.random() * 110, pr: [], b: ['#3b2a5c', '#2d2450', '#4a2f5e', '#2a3358'][Math.floor(Math.random() * 4)] }; for (var k = 0; k < 40; k++) z.pr.push(Math.random() < 0.55); p.zgr2.push(z); x += w2 + 10; }
  for (i = 0; i < p.zgr1.length; i++) for (var k2 = 0; k2 < 60; k2++) p.zgr1[i].pr.push(Math.random() < 0.35);
  return p;
}

/* ---------- start ---------- */
function zicaPocni(ime, gotovo) {
  zicaStop();
  var box = document.createElement('div');
  box.id = 'zicaBox';
  box.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:30;background:#000;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none';
  box.innerHTML = '<canvas id="zicaCan" style="display:block;width:100%;height:100%"></canvas>' +
    '<div style="position:absolute;left:10px;top:10px"><button class="nazad" id="zicaIzlaz">' + ico('home') + ' Izlaz</button> <button class="nazad" id="zicaPauza">❚❚</button></div>';
  document.body.appendChild(box);
  var can = $('zicaCan'), ctx = can.getContext('2d');
  ZC = {
    box: box, can: can, ctx: ctx, ime: ime || '', gotovo: gotovo, gen: GEN,
    x: 0, v: 300, y: 0, vy: 0, naZemlji: true, faza: 1, zivoti: 3, nepov: 0, bodovi: 0, preskoceno: 0,
    prep: [], sljedeca: 900, t: 0, odbrojavanje: 3.2, pauza: false, kraj: false, natpis: '', natpisT: 0,
    iskre: [], tresi: 0, poz: zicaPozadina(), zvuk: zicaZvukInit(), prelaz: 0, zadnjiT: 0, korak: 0, sjeme: rnd
  };
  zicaVelicina();
  window.addEventListener('resize', zicaVelicina, false);
  var skok = function (e) { if (e) { if (e.target && e.target.tagName === 'BUTTON') return; e.preventDefault(); } zicaSkoci(); };
  can.addEventListener('touchstart', skok, false);
  can.addEventListener('mousedown', skok, false);
  ZC.tipka = function (e) { var k = e.keyCode || e.which; if (k === 32 || k === 38 || k === 87) { e.preventDefault(); zicaSkoci(); } else if (k === 80 || k === 27) zicaPauziraj(); };
  document.addEventListener('keydown', ZC.tipka, false);
  $('zicaIzlaz').onclick = function (e) { e.stopPropagation(); zicaStop(); pocetna(); };
  $('zicaPauza').onclick = function (e) { e.stopPropagation(); zicaPauziraj(); };
  ZC.raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame || function (f) { return setTimeout(function () { f(new Date().getTime()); }, 16); };
  ZC.zadnjiT = 0;
  ZC.raf.call(window, zicaPetlja);
  try { aud.volume = MUZ.vol * 0.35; } catch (e) { }
}
function zicaVelicina() {
  if (!ZC) return;
  var r = Math.min(window.devicePixelRatio || 1, 2);
  ZC.W = window.innerWidth; ZC.H = window.innerHeight; ZC.r = r;
  ZC.can.width = ZC.W * r; ZC.can.height = ZC.H * r;
  ZC.s = Math.min(ZC.H / 400, ZC.W / 560);
  ZC.VW = ZC.W / ZC.s;
  ZC.oy = (ZC.H - 400 * ZC.s) * 0.55;
}
function zicaStop() {
  if (!ZC) return;
  var z = ZC; ZC = null;
  zicaZvukStop(z.zvuk);
  window.removeEventListener('resize', zicaVelicina, false);
  document.removeEventListener('keydown', z.tipka, false);
  if (z.box && z.box.parentNode) z.box.parentNode.removeChild(z.box);
  try { aud.volume = MUZ.vol; } catch (e) { }
}
function zicaPauziraj() { if (!ZC || ZC.kraj) return; ZC.pauza = !ZC.pauza; $('zicaPauza').innerHTML = ZC.pauza ? '▶' : '❚❚'; if (ZC.pauza) zicaKlizanje(ZC.zvuk, 0, ZC.faza, 0); }
function zicaSkoci() {
  if (!ZC || ZC.kraj) return;
  if (ZC.pauza) { zicaPauziraj(); return; }
  if (ZC.odbrojavanje > 0) return;
  if (ZC.naZemlji) { ZC.vy = 640; ZC.naZemlji = false; zicaSkokZvuk(ZC.zvuk); }
}

/* ---------- prepreke ---------- */
function zicaDodajPrepreku() {
  var Z = ZC, f = Z.sljedeca < L1 ? 1 : 2, o;
  if (f === 1) {
    var t = ZC.sjeme();
    if (t < 0.4) o = { tip: 'ptica', w: 38, h: 30, b: ['#2b2b2b', '#5a3d1a', '#1f3b5c'][ri(3)] };
    else if (t < 0.75) o = { tip: 'sanduk', w: 42, h: 42 };
    else if (t < 0.9) o = { tip: 'stezaljka', w: 26, h: 56 };
    else o = { tip: 'sanduk2', w: 46, h: 64 };
  } else {
    var t2 = ZC.sjeme();
    if (t2 < 0.65) o = { tip: 'auto', w: 132, h: 50, vx: 90 + ri(120), b: ['#c0392b', '#1a4f80', '#c9a227', '#138a6e', '#6b3fa0', '#e8e8e8', '#222'][ri(7)], truba: false };
    else if (t2 < 0.85) o = { tip: 'cunj', w: 30, h: 42 };
    else o = { tip: 'auto', w: 150, h: 62, vx: 60 + ri(60), b: '#d9871e', kombi: true, truba: false };
  }
  o.x = Z.sljedeca; o.f = f; o.prosao = false;
  Z.prep.push(o);
  var razmak = (f === 1 ? 420 : 520) + ri(f === 1 ? 380 : 480);
  if (o.tip === 'auto') razmak += o.vx * 1.2;
  Z.sljedeca += razmak;
  if (f === 1 && Z.sljedeca > L1 - 400 && Z.sljedeca < L1 + 600) Z.sljedeca = L1 + 700;
}

/* ---------- petlja ---------- */
function zicaPetlja(ts) {
  var Z = ZC; if (!Z) return;
  if (!ts) ts = new Date().getTime();
  var dt = Z.zadnjiT ? Math.min((ts - Z.zadnjiT) / 1000, 0.05) : 0.016; Z.zadnjiT = ts;
  if (!Z.pauza) zicaKorak(Z, dt);
  if (!ZC) return;
  zicaCrtaj(Z);
  if (ZC && !Z.zavrseno) Z.raf.call(window, zicaPetlja);
}
function zicaKorak(Z, dt) {
  Z.t += dt;
  if (Z.odbrojavanje > 0) { Z.odbrojavanje -= dt; zicaKlizanje(Z.zvuk, 0, Z.faza, 0); return; }
  if (Z.kraj) { Z.krajT -= dt; zicaKlizanje(Z.zvuk, 0, Z.faza, 0); if (Z.krajT <= 0 && !Z.zavrseno) { Z.zavrseno = true; var g = Z.gotovo, b = Z.bodovi, pob = Z.pobjeda; later(function () { zicaStop(); g(b, pob); }, 30); } return; }
  var cilj = Z.faza === 1 ? 300 + (Z.x / L1) * 170 : 330 + ((Z.x - L1) / L2) * 210;
  Z.v += (cilj - Z.v) * Math.min(1, dt * 0.8);
  Z.x += Z.v * dt; Z.korak += Z.v * dt;
  Z.bodovi = Math.floor(Z.x / 10) + Z.preskoceno * 25;
  /* skok */
  if (!Z.naZemlji) {
    Z.vy -= 1750 * dt; Z.y += Z.vy * dt;
    if (Z.y <= 0) { Z.y = 0; Z.vy = 0; Z.naZemlji = true; zicaSum(Z.zvuk, 300, 150, 0.15, 0.25); for (var q = 0; q < 6; q++) zicaIskra(Z); }
  }
  zicaKlizanje(Z.zvuk, Z.naZemlji ? 1 : 0, Z.faza, Z.v);
  if (Z.naZemlji && Z.faza === 1 && Math.random() < dt * 30) zicaIskra(Z);
  if (Z.nepov > 0) Z.nepov -= dt;
  if (Z.tresi > 0) Z.tresi -= dt;
  if (Z.natpisT > 0) Z.natpisT -= dt;
  if (Z.prelaz > 0) Z.prelaz -= dt;
  /* prelaz na asfalt */
  if (Z.faza === 1 && Z.x >= L1) {
    Z.faza = 2; Z.prelaz = 1.2; Z.natpis = 'DIO 2 – ASFALT! Pazi na auta!'; Z.natpisT = 2.6; Z.nepov = 1.5;
    Z.prep = []; Z.y = 0; Z.vy = 0; Z.naZemlji = true; Z.v = 330; zvuk('kraj');
  }
  if (Z.x >= L1 + L2) { Z.kraj = true; Z.pobjeda = true; Z.krajT = 2.5; Z.natpis = 'CILJ! Mašallah!'; Z.natpisT = 3; Z.bodovi += 500 + Z.zivoti * 200; zvuk('kraj'); return; }
  while (Z.sljedeca < Z.x + Z.VW + 300 && Z.sljedeca < L1 + L2 - 500) zicaDodajPrepreku();
  /* prepreke */
  var px = Z.x, sudar = false;
  for (var i = Z.prep.length - 1; i >= 0; i--) {
    var o = Z.prep[i];
    if (o.vx) { o.x -= o.vx * dt; if (!o.truba && o.x - Z.x < 520 && o.x - Z.x > 200) { o.truba = true; if (Math.random() < 0.5) zicaTrubaZvuk(); } }
    if (o.x + o.w < Z.x - 200) { Z.prep.splice(i, 1); continue; }
    if (o.f !== Z.faza) continue;
    var l = o.x + 6, r = o.x + o.w - 6, igL = px - 14, igR = px + 16;
    if (igR > l && igL < r && Z.y < o.h - 6 && Z.nepov <= 0) sudar = true;
    if (!o.prosao && o.x + o.w < px - 14) { o.prosao = true; Z.preskoceno++; }
  }
  if (sudar) {
    Z.zivoti--; Z.nepov = 1.6; Z.tresi = 0.4; zicaUdaracZvuk(Z.zvuk);
    if (navigator.vibrate) { try { navigator.vibrate(200); } catch (e) { } }
    if (Z.zivoti <= 0) { Z.kraj = true; Z.pobjeda = false; Z.krajT = 2.2; Z.natpis = 'Kraj! Pokušaj ponovo.'; Z.natpisT = 3; zvuk('ne'); }
    else { Z.natpis = 'Au! Ostalo života: ' + Z.zivoti; Z.natpisT = 1.4; }
  }
  for (var j = Z.iskre.length - 1; j >= 0; j--) { var s = Z.iskre[j]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; s.z -= dt; if (s.z <= 0) Z.iskre.splice(j, 1); }
}
function zicaIskra(Z) {
  Z.iskre.push({ x: 104 + Math.random() * 14, y: 0, vx: -80 - Math.random() * 160, vy: -60 - Math.random() * 140, z: 0.25 + Math.random() * 0.35, c: Z.faza === 1 ? (Math.random() < 0.5 ? '#ffe08a' : '#ff9f3b') : '#bbbbbb' });
}

/* ---------- crtanje ---------- */
function zicaCrtaj(Z) {
  var c = Z.ctx, s = Z.s, r = Z.r;
  c.setTransform(r, 0, 0, r, 0, 0);
  var tx = 0, ty = 0;
  if (Z.tresi > 0) { tx = (Math.random() - 0.5) * 12; ty = (Math.random() - 0.5) * 12; }
  /* nebo preko cijelog ekrana */
  var g = c.createLinearGradient(0, 0, 0, Z.H);
  if (Z.faza === 1) { g.addColorStop(0, '#1d5fa3'); g.addColorStop(0.55, '#7fb6e0'); g.addColorStop(1, '#f3d29a'); }
  else { g.addColorStop(0, '#1b1440'); g.addColorStop(0.5, '#5a2d6b'); g.addColorStop(0.8, '#e0794a'); g.addColorStop(1, '#2a2a33'); }
  c.fillStyle = g; c.fillRect(0, 0, Z.W, Z.H);
  c.setTransform(r * s, 0, 0, r * s, r * tx, r * (Z.oy + ty));
  if (Z.faza === 1) zicaSvijet1(Z, c); else zicaSvijet2(Z, c);
  c.fillStyle = Z.faza === 1 ? '#173d2a' : '#22222a'; c.fillRect(-50, 410, Z.VW + 100, 3000);
  if (Z.faza === 1) { c.fillStyle = '#5a3d1a'; var px0 = Math.floor((Z.x - 200) / 600) * 600; for (var xx = px0; xx < Z.x + Z.VW + 600; xx += 600) if (xx >= 0 && xx <= L1 + 200) c.fillRect(110 + (xx - Z.x) - 7, 400, 14, 3000); }
  /* prepreke */
  var tlo = Z.faza === 1 ? 250 : 335;
  for (var i = 0; i < Z.prep.length; i++) { var o = Z.prep[i]; if (o.f !== Z.faza) continue; var sx = 110 + (o.x - Z.x); if (sx > Z.VW + 200 || sx < -200) continue; zicaPrepreka(c, o, sx, tlo, Z); }
  /* iskre */
  for (var j = 0; j < Z.iskre.length; j++) { var k = Z.iskre[j]; c.globalAlpha = Math.max(0, k.z * 2.5); c.fillStyle = k.c; c.fillRect(k.x, tlo + k.y - 2, 3, 3); }
  c.globalAlpha = 1;
  /* igrač */
  if (!(Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) zicaCovjek(c, 110, tlo - Z.y, Z);
  /* prednji plan */
  if (Z.faza === 2) zicaPrednji2(Z, c);
  /* tamni prelaz */
  if (Z.prelaz > 0) { c.fillStyle = 'rgba(0,0,0,' + Math.min(1, Z.prelaz) + ')'; c.fillRect(-50, -400, Z.VW + 100, 1200); }
  /* HUD u koordinatama ekrana */
  c.setTransform(r, 0, 0, r, 0, 0);
  zicaHud(Z, c);
}
function zicaSvijet1(Z, c) {
  var VW = Z.VW, p = Z.poz, i, x;
  /* sunce */
  var sg = c.createRadialGradient(VW * 0.78, 70, 5, VW * 0.78, 70, 90); sg.addColorStop(0, 'rgba(255,248,200,1)'); sg.addColorStop(0.3, 'rgba(255,230,150,.8)'); sg.addColorStop(1, 'rgba(255,230,150,0)');
  c.fillStyle = sg; c.fillRect(VW * 0.78 - 90, -20, 180, 180);
  c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(VW * 0.78, 70, 26, 0, 7); c.fill();
  /* oblaci */
  for (i = 0; i < p.obl.length; i++) { var o = p.obl[i], ox = ((o.x - Z.x * 0.08) % 3120 + 3120) % 3120 - 200; zicaOblak(c, ox, o.y, o.s); }
  /* planine daleke */
  zicaPlanine(c, Z.x * 0.12, p.pl1, 200, '#6f8fb3', 140, VW);
  zicaPlanine(c, Z.x * 0.25, p.pl2, 240, '#4f6f8f', 110, VW);
  /* dolina i šuma */
  var dg = c.createLinearGradient(0, 260, 0, 420); dg.addColorStop(0, '#2f6b4a'); dg.addColorStop(1, '#173d2a');
  c.fillStyle = dg; c.fillRect(-50, 300, VW + 100, 200);
  var off = Z.x * 0.5;
  for (i = 0; i < p.drv.length; i++) { var d = p.drv[i]; x = ((d.x - off) % 2700 + 2700) % 2700 - 100; if (x > VW + 50) continue; zicaDrvo(c, x, 330 + (i % 3) * 14, d.h, d.t); }
  /* rijeka */
  c.fillStyle = 'rgba(120,190,230,.55)'; c.fillRect(-50, 385, VW + 100, 10);
  /* stubovi i žica */
  var razmak = 600, prvi = Math.floor((Z.x - 200) / razmak) * razmak;
  for (x = prvi; x < Z.x + VW + razmak; x += razmak) {
    var sx = 110 + (x - Z.x);
    if (x < 0 || x > L1 + 200) continue;
    c.fillStyle = '#5a3d1a'; c.fillRect(sx - 7, 236, 14, 200);
    c.fillStyle = '#3f2a12'; c.fillRect(sx - 18, 236, 36, 8);
    c.fillStyle = '#7a5a2b'; c.fillRect(sx - 7, 236, 4, 200);
  }
  c.strokeStyle = '#2b2b2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(-50, 250); c.lineTo(Math.min(VW + 50, 110 + L1 + 200 - Z.x), 250); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-50, 249); c.lineTo(Math.min(VW + 50, 110 + L1 + 200 - Z.x), 249); c.stroke();
  /* platforma na kraju žice */
  var kx = 110 + (L1 + 150 - Z.x);
  if (kx < VW + 100) { c.fillStyle = '#7a5a2b'; c.fillRect(kx, 250, 400, 14); c.fillStyle = '#c9a227'; c.font = 'bold 22px sans-serif'; c.fillText('ASFALT →', kx + 30, 238); }
  /* zastavica za pola puta */
  zicaZastavica(c, 110 + (L1 / 2 - Z.x), 250, '½');
}
function zicaSvijet2(Z, c) {
  var VW = Z.VW, p = Z.poz, i, x, k;
  /* mjesec i zvijezde */
  c.fillStyle = 'rgba(255,255,255,.7)'; for (i = 0; i < 30; i++) c.fillRect((i * 97) % VW, (i * 37) % 120, 2, 2);
  c.fillStyle = '#fff1c1'; c.beginPath(); c.arc(VW * 0.8, 60, 20, 0, Math.PI * 2, false); c.arc(VW * 0.8 + 9, 55, 18, Math.PI * 2, 0, true); c.fill();
  /* daleke zgrade */
  var off = Z.x * 0.15;
  for (i = 0; i < p.zgr1.length; i++) {
    var z = p.zgr1[i]; x = ((z.x - off) % 2400 + 2400) % 2400 - 100; if (x > VW + 60) continue;
    c.fillStyle = '#2a1f45'; c.fillRect(x, 290 - z.h, z.w, z.h);
    c.fillStyle = 'rgba(255,214,120,.55)';
    for (k = 0; k < z.pr.length; k++) if (z.pr[k]) { var wx = x + 6 + (k % 4) * (z.w - 12) / 4, wy = 300 - z.h + 4 + Math.floor(k / 4) * 13; if (wy < 285) c.fillRect(wx, wy, 5, 6); }
  }
  /* džamija u daljini */
  var dx = ((900 - Z.x * 0.15) % 2400 + 2400) % 2400 - 100;
  c.fillStyle = '#21183a'; c.fillRect(dx, 215, 90, 75); c.beginPath(); c.arc(dx + 45, 215, 32, Math.PI, 0); c.fill(); c.fillRect(dx + 100, 150, 12, 140); c.beginPath(); c.moveTo(dx + 98, 150); c.lineTo(dx + 106, 120); c.lineTo(dx + 114, 150); c.fill();
  c.fillStyle = '#ffd65a'; c.beginPath(); c.arc(dx + 45, 176, 4, 0, 7); c.fill();
  /* bliže zgrade */
  off = Z.x * 0.4;
  for (i = 0; i < p.zgr2.length; i++) {
    var z2 = p.zgr2[i]; x = ((z2.x - off) % 2400 + 2400) % 2400 - 120; if (x > VW + 60) continue;
    c.fillStyle = z2.b; c.fillRect(x, 300 - z2.h, z2.w, z2.h);
    for (k = 0; k < z2.pr.length; k++) { var wx2 = x + 8 + (k % 5) * (z2.w - 16) / 5, wy2 = 308 - z2.h + Math.floor(k / 5) * 16; if (wy2 > 290) continue; c.fillStyle = z2.pr[k] ? '#ffd98a' : '#1d1733'; c.fillRect(wx2, wy2, 8, 9); }
  }
  /* trotoar */
  c.fillStyle = '#8a8a93'; c.fillRect(-50, 300, VW + 100, 22);
  c.fillStyle = '#6d6d76'; for (x = -((Z.x) % 40); x < VW + 40; x += 40) c.fillRect(x, 300, 2, 22);
  c.fillStyle = '#c9c9d0'; c.fillRect(-50, 320, VW + 100, 4);
  /* cesta */
  var cg = c.createLinearGradient(0, 324, 0, 420); cg.addColorStop(0, '#3a3a42'); cg.addColorStop(1, '#22222a');
  c.fillStyle = cg; c.fillRect(-50, 324, VW + 100, 200);
  c.fillStyle = '#f2f2f2'; for (x = -((Z.x * 1) % 90); x < VW + 90; x += 90) c.fillRect(x, 372, 46, 5);
  c.fillStyle = 'rgba(255,255,255,.08)'; for (x = -((Z.x * 1) % 23); x < VW; x += 23) c.fillRect(x, 340 + (x % 5) * 8, 2, 2);
  /* rasvjeta */
  var razmak = 360, prvi = Math.floor((Z.x - 200) / razmak) * razmak;
  for (x = prvi; x < Z.x + VW + razmak; x += razmak) {
    var sx = 110 + (x - Z.x) + 60;
    c.fillStyle = '#2b2b33'; c.fillRect(sx, 200, 6, 104); c.fillRect(sx, 200, 34, 5);
    var lg = c.createRadialGradient(sx + 32, 210, 2, sx + 32, 250, 80); lg.addColorStop(0, 'rgba(255,220,140,.55)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = lg; c.beginPath(); c.moveTo(sx + 26, 206); c.lineTo(sx - 10, 330); c.lineTo(sx + 80, 330); c.closePath(); c.fill();
    c.fillStyle = '#ffe6a8'; c.fillRect(sx + 26, 204, 12, 4);
  }
  /* cilj */
  var cx = 110 + (L1 + L2 - Z.x);
  if (cx < VW + 100) {
    c.fillStyle = '#ddd'; c.fillRect(cx - 4, 220, 8, 115); c.fillRect(cx + 150, 220, 8, 115);
    for (i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#111' : '#fff'; c.fillRect(cx + i * 10, 220, 10, 12); c.fillStyle = i % 2 ? '#fff' : '#111'; c.fillRect(cx + i * 10, 232, 10, 12); }
    c.fillStyle = '#ffd65a'; c.font = 'bold 24px sans-serif'; c.fillText('CILJ', cx + 50, 212);
  }
}
function zicaPrednji2(Z, c) { /* ništa dodatno – mjesto za buduće efekte */ }
function zicaOblak(c, x, y, s) {
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath();
  c.arc(x, y, 18 * s, 0, 7); c.arc(x + 22 * s, y - 10 * s, 22 * s, 0, 7); c.arc(x + 48 * s, y, 18 * s, 0, 7); c.arc(x + 24 * s, y + 6 * s, 18 * s, 0, 7); c.fill();
}
function zicaPlanine(c, off, vis, baza, boja, korak, VW) {
  c.fillStyle = boja; c.beginPath(); c.moveTo(-50, 420);
  var n = vis.length, x0 = -((off % korak) + korak) % korak - korak, idx = Math.floor(off / korak);
  for (var x = x0, j = 0; x < VW + korak * 2; x += korak, j++) { var h = vis[((idx + j) % n + n) % n]; c.lineTo(x, baza - h); c.lineTo(x + korak / 2, baza - h * 0.6 + 20); }
  c.lineTo(VW + 50, 420); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  for (var x2 = x0, j2 = 0; x2 < VW + korak * 2; x2 += korak, j2++) { var h2 = vis[((idx + j2) % n + n) % n]; if (h2 > 80) { c.beginPath(); c.moveTo(x2, baza - h2); c.lineTo(x2 - 12, baza - h2 + 16); c.lineTo(x2 + 12, baza - h2 + 16); c.closePath(); c.fill(); } }
}
function zicaDrvo(c, x, y, h, t) {
  c.fillStyle = '#4a3216'; c.fillRect(x - 2, y - 6, 4, 10);
  c.fillStyle = t ? '#1f6b3f' : '#2a8a52'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - h * 0.32, y - 4); c.lineTo(x + h * 0.32, y - 4); c.closePath(); c.fill();
}
function zicaZastavica(c, x, y, t) {
  c.fillStyle = '#ddd'; c.fillRect(x, y - 60, 3, 60);
  c.fillStyle = '#1f8a4c'; c.beginPath(); c.moveTo(x + 3, y - 60); c.lineTo(x + 30, y - 52); c.lineTo(x + 3, y - 44); c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 10px sans-serif'; c.fillText(t, x + 7, y - 49);
}
function zicaPrepreka(c, o, x, tlo, Z) {
  var t = Z.t;
  if (o.tip === 'ptica') {
    var mah = Math.sin(t * 14 + o.x) * 8;
    c.fillStyle = o.b; c.beginPath(); c.ellipse ? c.ellipse(x + 19, tlo - 14, 17, 11, 0, 0, 7) : c.arc(x + 19, tlo - 14, 13, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 6, tlo - 22, 8, 0, 7); c.fill();
    c.fillStyle = '#f39c12'; c.beginPath(); c.moveTo(x - 1, tlo - 23); c.lineTo(x - 9, tlo - 20); c.lineTo(x - 1, tlo - 18); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 4, tlo - 24, 2.5, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(x + 3.5, tlo - 24, 1.2, 0, 7); c.fill();
    c.strokeStyle = o.b; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 18, tlo - 18); c.lineTo(x + 30, tlo - 26 - mah); c.stroke();
    c.strokeStyle = '#f39c12'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 16, tlo - 4); c.lineTo(x + 16, tlo); c.moveTo(x + 22, tlo - 4); c.lineTo(x + 22, tlo); c.stroke();
  } else if (o.tip === 'sanduk' || o.tip === 'sanduk2') {
    var h = o.h;
    c.fillStyle = '#a8742f'; c.fillRect(x, tlo - h, o.w, h);
    c.strokeStyle = '#6b4a22'; c.lineWidth = 3; c.strokeRect(x + 1.5, tlo - h + 1.5, o.w - 3, h - 3);
    c.beginPath(); c.moveTo(x + 3, tlo - h + 3); c.lineTo(x + o.w - 3, tlo - 3); c.moveTo(x + o.w - 3, tlo - h + 3); c.lineTo(x + 3, tlo - 3); c.stroke();
    if (o.tip === 'sanduk2') { c.beginPath(); c.moveTo(x, tlo - h / 2); c.lineTo(x + o.w, tlo - h / 2); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 3, tlo - h + 3, o.w - 6, 5);
  } else if (o.tip === 'stezaljka') {
    c.fillStyle = '#7f8c8d'; c.fillRect(x + 8, tlo - o.h, 10, o.h);
    c.fillStyle = '#c0392b'; c.fillRect(x, tlo - o.h, o.w, 12); c.fillStyle = '#fff'; c.fillRect(x + 4, tlo - o.h + 3, 6, 6); c.fillRect(x + 16, tlo - o.h + 3, 6, 6);
    c.fillStyle = '#95a5a6'; c.fillRect(x + 2, tlo - 10, o.w - 4, 10);
  } else if (o.tip === 'cunj') {
    c.fillStyle = '#e8611a'; c.beginPath(); c.moveTo(x + o.w / 2, tlo - o.h); c.lineTo(x + o.w - 2, tlo - 4); c.lineTo(x + 2, tlo - 4); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.fillRect(x + 8, tlo - 26, o.w - 16, 6);
    c.fillStyle = '#c94f12'; c.fillRect(x - 3, tlo - 5, o.w + 6, 5);
  } else if (o.tip === 'auto') {
    var w = o.w, hh = o.h, k = o.kombi;
    /* svjetla naprijed (auto ide prema igraču, lijevo) */
    var sg = c.createLinearGradient(x, 0, x - 120, 0); sg.addColorStop(0, 'rgba(255,240,180,.45)'); sg.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = sg; c.beginPath(); c.moveTo(x + 4, tlo - 26); c.lineTo(x - 130, tlo - 45); c.lineTo(x - 130, tlo + 5); c.lineTo(x + 4, tlo - 14); c.fill();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse ? c.ellipse(x + w / 2, tlo + 2, w / 2, 5, 0, 0, 7) : c.fillRect(x, tlo, w, 4); c.fill();
    c.fillStyle = o.b;
    zicaZaobljeno(c, x, tlo - hh * 0.55 - 6, w, hh * 0.55, 8); c.fill();
    if (k) { zicaZaobljeno(c, x + 14, tlo - hh - 4, w - 18, hh * 0.55, 8); c.fill(); }
    else { c.beginPath(); c.moveTo(x + 28, tlo - hh * 0.55 - 6); c.lineTo(x + 46, tlo - hh - 2); c.lineTo(x + w - 34, tlo - hh - 2); c.lineTo(x + w - 14, tlo - hh * 0.55 - 6); c.closePath(); c.fill(); }
    c.fillStyle = '#9fd3f0';
    if (k) { c.fillRect(x + 20, tlo - hh + 2, 26, 16); c.fillRect(x + 52, tlo - hh + 2, 34, 16); c.fillRect(x + 92, tlo - hh + 2, 34, 16); }
    else { c.beginPath(); c.moveTo(x + 34, tlo - hh * 0.55 - 8); c.lineTo(x + 48, tlo - hh + 3); c.lineTo(x + w / 2 - 2, tlo - hh + 3); c.lineTo(x + w / 2 - 2, tlo - hh * 0.55 - 8); c.fill();
      c.beginPath(); c.moveTo(x + w / 2 + 3, tlo - hh * 0.55 - 8); c.lineTo(x + w / 2 + 3, tlo - hh + 3); c.lineTo(x + w - 37, tlo - hh + 3); c.lineTo(x + w - 20, tlo - hh * 0.55 - 8); c.fill(); }
    c.fillStyle = '#fff6c4'; c.fillRect(x, tlo - 26, 7, 8);
    c.fillStyle = '#e74c3c'; c.fillRect(x + w - 5, tlo - 26, 5, 8);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 8, tlo - hh * 0.55 - 3, w - 16, 3);
    var tr = (Z.x + o.x) * 0.08;
    zicaTocak(c, x + 28, tlo - 8, 12, tr); zicaTocak(c, x + w - 28, tlo - 8, 12, tr);
  }
}
function zicaZaobljeno(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w - r, y + r, r, -Math.PI / 2, 0); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); c.closePath(); }
function zicaTocak(c, x, y, r, a) {
  c.fillStyle = '#151515'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = '#9aa0a6'; c.beginPath(); c.arc(x, y, r * 0.5, 0, 7); c.fill();
  c.strokeStyle = '#555'; c.lineWidth = 2; c.beginPath();
  for (var i = 0; i < 3; i++) { var u = -a + i * 2.094; c.moveTo(x, y); c.lineTo(x + Math.cos(u) * r * 0.5, y + Math.sin(u) * r * 0.5); }
  c.stroke();
}
function zicaUd(c, x1, y1, x2, y2, deb, boja) { c.strokeStyle = boja; c.lineWidth = deb; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function zicaCovjek(c, x, y, Z) {
  var t = Z.t, uZraku = !Z.naZemlji, f = Z.faza;
  var kuk = y - 34, rame = y - 60, glava = y - 72;
  var njih = f === 1 ? Math.sin(t * 3) * 0.12 : 0;
  c.save(); c.translate(x, y); c.rotate(njih * 0.4); c.translate(-x, -y);
  /* sjena */
  if (f === 2) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse ? c.ellipse(x, 336, 18 - Math.min(10, Z.y / 12), 4, 0, 0, 7) : c.fillRect(x - 15, 334, 30, 4); c.fill(); }
  var hlace = '#1d3557', jakna = '#1f8a4c', koza = '#e8b98a';
  var n1x, n1y, n2x, n2y, k1x, k1y, k2x, k2y;
  if (uZraku) { k1x = x + 12; k1y = kuk + 6; n1x = x + 4; n1y = y - 10; k2x = x + 6; k2y = kuk + 10; n2x = x - 6; n2y = y - 8; }
  else if (f === 1) { k1x = x + 8; k1y = kuk + 16; n1x = x + 12; n1y = y; k2x = x - 6; k2y = kuk + 16; n2x = x - 12; n2y = y; }
  else { var a = Math.sin(Z.korak / 26); k1x = x + 6 + a * 8; k1y = kuk + 16; n1x = x + a * 18; n1y = y - (a > 0 ? 0 : 3); k2x = x + 2 - a * 8; k2y = kuk + 16; n2x = x - a * 18; n2y = y - (a < 0 ? 0 : 3); }
  /* zadnja noga */
  zicaUd(c, x, kuk, k2x, k2y, 9, '#16294a'); zicaUd(c, k2x, k2y, n2x, n2y, 8, '#16294a');
  zicaPatika(c, n2x, n2y, f, Z, true);
  /* tijelo */
  zicaUd(c, x, kuk, x + 3, rame, 15, jakna);
  /* zadnja ruka */
  var r2x, r2y;
  if (f === 1) { r2x = x - 30; r2y = rame - 4 + Math.sin(t * 3) * 8; } else if (uZraku) { r2x = x - 18; r2y = rame - 22; } else { r2x = x - Math.sin(Z.korak / 26) * 18; r2y = rame + 22; }
  zicaUd(c, x + 2, rame + 2, r2x, r2y, 7, '#18703f'); c.fillStyle = koza; c.beginPath(); c.arc(r2x, r2y, 4, 0, 7); c.fill();
  /* prednja noga */
  zicaUd(c, x, kuk, k1x, k1y, 9, hlace); zicaUd(c, k1x, k1y, n1x, n1y, 8, hlace);
  zicaPatika(c, n1x, n1y, f, Z, false);
  /* prednja ruka */
  var r1x, r1y;
  if (f === 1) { r1x = x + 32; r1y = rame - 4 - Math.sin(t * 3) * 8; } else if (uZraku) { r1x = x + 22; r1y = rame - 20; } else { r1x = x + Math.sin(Z.korak / 26) * 18; r1y = rame + 22; }
  zicaUd(c, x + 3, rame + 2, r1x, r1y, 7, jakna); c.fillStyle = koza; c.beginPath(); c.arc(r1x, r1y, 4, 0, 7); c.fill();
  /* glava */
  c.fillStyle = koza; c.beginPath(); c.arc(x + 5, glava, 10, 0, 7); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 5, glava - 3, 10.5, Math.PI, 0); c.fill();
  c.fillStyle = '#e6e6e6'; c.fillRect(x - 6, glava - 4, 22, 3);
  c.fillStyle = '#222'; c.beginPath(); c.arc(x + 10, glava + 1, 1.6, 0, 7); c.fill();
  c.strokeStyle = '#7a4a2a'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 9, glava + 4, 3, 0.2, 1.4); c.stroke();
  /* ime iznad glave */
  if (Z.ime) { c.fillStyle = 'rgba(0,0,0,.45)'; c.font = 'bold 11px sans-serif'; var tw = c.measureText(Z.ime).width; c.fillRect(x + 5 - tw / 2 - 5, glava - 32, tw + 10, 16); c.fillStyle = '#ffe08a'; c.fillText(Z.ime, x + 5 - tw / 2, glava - 20); }
  c.restore();
}
function zicaPatika(c, x, y, f, Z, zad) {
  c.fillStyle = zad ? '#b0303a' : '#d63a46'; zicaZaobljeno(c, x - 7, y - 7, 17, 7, 3); c.fill();
  if (f === 1) { c.fillStyle = '#555'; c.fillRect(x - 6, y - 1, 15, 2); }
  else { c.fillStyle = '#333'; c.fillRect(x - 7, y - 1, 17, 2); var a = Z.korak * 0.2; zicaTocak(c, x - 4, y + 3, 3, a); zicaTocak(c, x + 1.5, y + 3, 3, a); zicaTocak(c, x + 7, y + 3, 3, a); }
}
function zicaHud(Z, c) {
  var W = Z.W, H = Z.H;
  /* napredak */
  var bw = Math.min(W * 0.5, 360), bx = W - bw - 14, by = 16;
  c.fillStyle = 'rgba(0,0,0,.45)'; zicaZaobljeno(c, bx - 8, by - 8, bw + 16, 32, 12); c.fill();
  c.fillStyle = '#555'; c.fillRect(bx, by + 4, bw, 8);
  c.fillStyle = '#2b8f73'; c.fillRect(bx, by + 4, bw * L1 / (L1 + L2), 8);
  c.fillStyle = '#8a8a93'; c.fillRect(bx + bw * L1 / (L1 + L2), by + 4, bw * L2 / (L1 + L2), 8);
  var pr = Math.min(1, Z.x / (L1 + L2));
  c.fillStyle = '#ffd65a'; c.beginPath(); c.arc(bx + bw * pr, by + 8, 8, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.fillText('ŽICA', bx + 4, by + 26); c.fillText('ASFALT', bx + bw * L1 / (L1 + L2) + 4, by + 26); c.fillText('CILJ', bx + bw - 24, by + 26);
  /* životi i bodovi */
  var ly = 64;
  c.fillStyle = 'rgba(0,0,0,.45)'; zicaZaobljeno(c, 10, ly, 210, 36, 14); c.fill();
  for (var i = 0; i < 3; i++) zicaSrce(c, 30 + i * 28, ly + 18, i < Z.zivoti);
  c.fillStyle = '#ffd65a'; c.font = 'bold 20px sans-serif'; c.fillText(Z.bodovi + '', 118, ly + 26);
  if (btIgra()) { c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif'; c.fillText((BT.prot || 'Protivnik') + ': ' + BT.protS, 14, ly + 56); }
  /* natpisi */
  var tekst = '', vel = 34;
  if (Z.odbrojavanje > 0) {
    var n = Math.ceil(Z.odbrojavanje - 0.2); tekst = n > 0 ? String(n) : 'KRENI!'; vel = 80;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, H * 0.62, W, 60);
    c.fillStyle = '#fff'; c.font = 'bold 20px sans-serif'; var u = 'Dodirni ekran (ili SPACE) da skočiš!'; c.fillText(u, (W - c.measureText(u).width) / 2, H * 0.62 + 38);
  } else if (Z.natpisT > 0) tekst = Z.natpis;
  else if (Z.pauza) tekst = 'PAUZA – dodirni za nastavak';
  if (tekst) {
    c.font = 'bold ' + vel + 'px sans-serif';
    while (c.measureText(tekst).width > W - 30 && vel > 16) { vel -= 2; c.font = 'bold ' + vel + 'px sans-serif'; }
    var tw = c.measureText(tekst).width;
    c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(tekst, (W - tw) / 2, H * 0.4);
    c.fillStyle = '#ffd65a'; c.fillText(tekst, (W - tw) / 2, H * 0.4);
  }
  if (H > W * 1.15 && Z.odbrojavanje > 0) { c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; var o = '↻ Za veći prikaz okreni telefon položeno'; c.fillText(o, (W - c.measureText(o).width) / 2, H * 0.62 + 90); }
}
function zicaSrce(c, x, y, puno) {
  c.fillStyle = puno ? '#e74c3c' : 'rgba(255,255,255,.25)';
  c.beginPath(); c.moveTo(x, y + 8); c.bezierCurveTo(x - 14, y - 2, x - 8, y - 14, x, y - 6); c.bezierCurveTo(x + 8, y - 14, x + 14, y - 2, x, y + 8); c.fill();
}

/* ---------- uključivanje u kviz ---------- */
var ZD = null;
function zicaSolo(par, sj) {
  zapocni('zica', par, sj);
  zicaPocni(btIgra() ? BT.ime : '', function (b, pob) {
    javiBodove(b);
    kraj({ id: 'zica', naslov: pob ? 'Pređena žica i asfalt!' : 'Kraj igre', pod: pob ? 'Stigao si do cilja. Mašallah!' : 'Udario si u prepreku tri puta. Pokušaj ponovo!', bodovi: b });
  });
  javiBodove(0);
}
function zicaDuel() {
  zapocni('zica');
  ZD = { s: [0, 0], cur: 0 };
  zicaNajava();
}
function zicaNajava() {
  app.innerHTML = vrh() + rezDva({ cur: ZD.cur, s: ZD.s }) + '<div class="krem"><div class="pehar">' + ico('bolt', 2) + '</div><h2>Pređi žicu</h2><div class="pod" style="font-size:28px">Na redu je: <b style="color:#b5541f">' + esc(IGR.imena[ZD.cur]) + '</b></div><div class="mala" style="margin-top:8px">Dodirni ekran da skočiš. Tri udarca i igra je gotova.</div><button class="dz" data-a="zicaStart">Počni</button></div>';
}
function zicaDuelStart() {
  zicaPocni(IGR.imena[ZD.cur], function (b) {
    ZD.s[ZD.cur] = b;
    if (ZD.cur === 0) { ZD.cur = 1; zicaNajava(); }
    else kraj({ naslov: 'Pređi žicu – kraj', pod: 'Ko je stigao dalje?', dva: ZD.s });
  });
}
