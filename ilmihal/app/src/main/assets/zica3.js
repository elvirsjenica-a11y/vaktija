/* Pređi žicu – dijelovi 12 Zimska dostava · 13 Kockasti svijet · 14 Svemirski strijelac + učenje sure između dijelova (Elvir Fijuljanin) */

/* ======================= UČENJE SURE IZMEĐU DIJELOVA ======================= */
var SURE_UCENJE = [
  { n: 'El-Fatiha', ar: 'الفاتحة', s: 1, a: 7, g: 1 },
  { n: 'El-Ihlas', ar: 'الإخلاص', s: 112, a: 4, g: 6222 },
  { n: 'El-Felek', ar: 'الفلق', s: 113, a: 5, g: 6226 },
  { n: 'En-Nas', ar: 'الناس', s: 114, a: 6, g: 6231 },
  { n: 'El-Kevser', ar: 'الكوثر', s: 108, a: 3, g: 6205 },
  { n: 'El-Asr', ar: 'العصر', s: 103, a: 3, g: 6177 },
  { n: 'En-Nasr', ar: 'النصر', s: 110, a: 3, g: 6214 },
  { n: 'Kurejš', ar: 'قريش', s: 106, a: 4, g: 6194 },
  { n: 'El-Fil', ar: 'الفيل', s: 105, a: 5, g: 6189 },
  { n: 'El-Kafirun', ar: 'الكافرون', s: 109, a: 6, g: 6208 },
  { n: 'El-Mesed', ar: 'المسد', s: 111, a: 5, g: 6217 },
  { n: 'El-Ma\'un', ar: 'الماعون', s: 107, a: 7, g: 6198 }
];
function pad3(n) { return ('00' + n).slice(-3); }
function ucenjePocni(Z, sljedeci) {
  var i = lsG('sura_idx', 0) % SURE_UCENJE.length; lsS('sura_idx', i + 1);
  var su = SURE_UCENJE[i];
  Z.uc = { su: su, ajet: 1, sljedeci: sljedeci, gotovo: false, greske: 0 };
  zicaKlizanje(Z.zvuk, 0, Z.D, 0);
  try { aud.pause(); } catch (e) { }
  var ov = document.createElement('div');
  ov.id = 'ucenjeBox';
  ov.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;background:rgba(3,12,26,.86);overflow-y:auto;z-index:5;padding:10px 0';
  ov.innerHTML = '<div class="krem" style="max-width:520px;width:90%;margin:0 auto">' +
    '<div class="pehar">' + ico('trophy', 2) + '</div><h2 style="margin:6px 0">Bravo! Prešao si dio ' + (Z.dio + 1) + '</h2>' +
    '<div class="pod">Sljedeći dio: <b>' + esc(DIJELOVI[sljedeci].naziv) + '</b></div>' +
    '<div class="dova" style="margin-top:12px"><div class="ar" style="font-size:40px;color:#ffe08a">سورة ' + su.ar + '</div>' +
    '<div class="pr">Sura ' + esc(su.n) + '</div><div class="iz">Uči: Mishary Rashid Alafasy</div><div class="iz" id="ucStatus">Učitavam…</div></div>' +
    '<button class="dz" id="ucNastavi">Nastavi igru →</button></div>';
  Z.box.appendChild(ov);
  Z.ucBox = ov;
  $('ucNastavi').onclick = function (e) { e.stopPropagation(); ucenjeKraj(Z); };
  ov.addEventListener('touchstart', function (e) { e.stopPropagation(); }, false);
  ov.addEventListener('mousedown', function (e) { e.stopPropagation(); }, false);
  var a = new Audio(); Z.ucAud = a;
  a.onended = function () { if (!Z.uc || Z.uc.gotovo) return; if (Z.uc.ajet < su.a) { Z.uc.ajet++; ucenjeAjet(Z); } else { $('ucStatus').innerHTML = 'Sadakallahul-Azim'; later(function () { ucenjeKraj(Z); }, 1500); } };
  a.onerror = function () {
    if (!Z.uc || Z.uc.gotovo) return;
    Z.uc.greske++;
    if (Z.uc.greske === 1) { a.src = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + (su.g + Z.uc.ajet - 1) + '.mp3'; try { var pp = a.play(); if (pp && pp.catch) pp.catch(function () { }); } catch (e) { } return; }
    var st = $('ucStatus'); if (st) st.innerHTML = 'Nema interneta – učenje se preskače.';
    later(function () { ucenjeKraj(Z); }, 2200);
  };
  ucenjeAjet(Z);
}
function ucenjeAjet(Z) {
  var su = Z.uc.su, a = Z.ucAud;
  Z.uc.greske = 0;
  a.src = 'https://everyayah.com/data/Alafasy_128kbps/' + pad3(su.s) + pad3(Z.uc.ajet) + '.mp3';
  var st = $('ucStatus'); if (st) st.innerHTML = 'Ajet ' + Z.uc.ajet + ' od ' + su.a;
  try { var p = a.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
}
function ucenjeKraj(Z) {
  if (!Z.uc || Z.uc.gotovo) return;
  Z.uc.gotovo = true;
  try { Z.ucAud.pause(); Z.ucAud.src = ''; } catch (e) { }
  if (Z.ucBox && Z.ucBox.parentNode) Z.ucBox.parentNode.removeChild(Z.ucBox);
  var sl = Z.uc.sljedeci; Z.uc = null; Z.ucBox = null;
  pustiMuziku(); try { aud.volume = MUZ.vol * 0.35; } catch (e) { }
  if (ZC === Z) zicaUDio(Z, sl, false);
}

/* ======================= 12. ZIMSKA DOSTAVA ======================= */
function dostavaInit(Z) {
  var sn = []; for (var i = 0; i < 70; i++) sn.push({ x: Math.random() * 1200, y: Math.random() * 420, v: 20 + Math.random() * 40, r: 1 + Math.random() * 2 });
  Z.ds = { x: 0, v: 200, y: 150, cy: 150, kuce: [], sljedeca: 400, pok: [], prep: [], zvj: [], dost: 0, cool: 0, snijeg: sn, pSljed: 900 };
}
function dostavaLog(Z, cy) { return (cy - Z.oy) / Z.s; }
function dostavaBaci(Z) {
  var ds = Z.ds; if (!ds || ds.cool > 0 || Z.odbrojavanje > 0) return;
  ds.cool = 0.35;
  ds.pok.push({ x: ds.x + 150, y: ds.y + 16, vx: ds.v * 0.55, vy: 40, b: ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'][zI(5)] });
  zicaSweep(700, 300, 0.15, 'triangle', 0.12);
}
function dostavaGenerisi(Z) {
  var ds = Z.ds, nap = ds.x / Z.D.duz, x = ds.sljedeca;
  var visok = zR() < 0.12 + nap * 0.12;
  var w = 110 + zI(90), h = visok ? 230 + zI(40) : 90 + zI(90) + nap * 60;
  var k = { x: x, w: w, h: h, b: ['#7a3b2e', '#3b5a7a', '#5a6b3b', '#6b4a7a', '#8a6a3a'][zI(5)], visok: visok, prozori: [] };
  for (var i = 0; i < 12; i++) k.prozori.push(zR() < 0.6);
  if (!visok) k.dim = { dx: 15 + zI(Math.max(10, w - 50)), w: 24, h: 30 };
  ds.kuce.push(k);
  ds.sljedeca += w + 20 + zI(110);
}
function dostavaKorak(Z, dt) {
  var ds = Z.ds; if (!ds || Z.odbrojavanje > 0) return;
  var D = Z.D, nap = ds.x / D.duz, i, j;
  ds.v = 200 + nap * 140;
  ds.x += ds.v * dt;
  var T = Z.tipke;
  if (T[38] || T[87]) ds.cy -= 260 * dt;
  if (T[40] || T[83]) ds.cy += 260 * dt;
  ds.cy = Math.max(40, Math.min(330, ds.cy));
  ds.y += (ds.cy - ds.y) * Math.min(1, dt * 6);
  if (ds.cool > 0) ds.cool -= dt;
  while (ds.sljedeca < ds.x + Z.VW + 300 && ds.sljedeca < D.duz - 200) dostavaGenerisi(Z);
  /* prepreke u zraku */
  if (ds.x + Z.VW > ds.pSljed && ds.pSljed < D.duz - 400) {
    var r = zR(), px = ds.pSljed + Z.VW;
    if (r < 0.45) { var py = 50 + zI(150); for (var b = 0; b < 3; b++) ds.prep.push({ tip: 'ptica', x: px + b * 34, y: py + (b % 2) * 18, vx: 70 + nap * 60, w: 34, h: 22 }); }
    else if (r < 0.75) ds.prep.push({ tip: 'balon', x: px, y: 70 + zI(140), vx: 15, w: 46, h: 70, b: ['#e74c3c', '#f1c40f', '#3498db'][zI(3)] });
    else ds.prep.push({ tip: 'oluja', x: px, y: 30 + zI(50), vx: 0, w: 110, h: 50 });
    if (zR() < 0.6) for (var s = 0; s < 4; s++) ds.zvj.push({ x: px + 160 + s * 40, y: 60 + zI(200) });
    ds.pSljed += 380 + zI(300) - nap * 100;
  }
  var sx = ds.x + 150, sy = ds.y;
  /* krovovi */
  for (i = ds.kuce.length - 1; i >= 0; i--) {
    var k = ds.kuce[i];
    if (k.x + k.w < ds.x - 200) { ds.kuce.splice(i, 1); continue; }
    var krov = 400 - k.h;
    if (sx + 36 > k.x && sx - 40 < k.x + k.w && sy + 16 > krov && Z.nepov <= 0) { zicaUdaren(Z, 'Udario si u krov!'); ds.cy = krov - 60; }
    if (k.dim && sx + 36 > k.x + k.dim.dx && sx - 40 < k.x + k.dim.dx + k.dim.w && sy + 16 > krov - k.dim.h && Z.nepov <= 0) { zicaUdaren(Z, 'Dimnjak!'); ds.cy = krov - k.dim.h - 60; }
  }
  for (i = ds.prep.length - 1; i >= 0; i--) {
    var o = ds.prep[i]; o.x -= o.vx * dt; if (o.tip === 'balon') o.y += Math.sin(Z.t * 1.5 + o.x) * 10 * dt;
    if (o.x + o.w < ds.x - 200) { ds.prep.splice(i, 1); continue; }
    if (sx + 34 > o.x && sx - 38 < o.x + o.w && sy + 14 > o.y && sy - 14 < o.y + o.h && Z.nepov <= 0) zicaUdaren(Z, o.tip === 'oluja' ? 'Grom iz oblaka!' : 'Sudar!');
  }
  for (i = ds.zvj.length - 1; i >= 0; i--) { var z = ds.zvj[i]; if (z.x < ds.x - 100) { ds.zvj.splice(i, 1); continue; } if (Math.abs(z.x - sx) < 34 && Math.abs(z.y - sy) < 26) { ds.zvj.splice(i, 1); Z.novcici++; Z.bodovi += 10; zicaNovcicZvuk(); } }
  /* pokloni */
  for (i = ds.pok.length - 1; i >= 0; i--) {
    var p = ds.pok[i], py0 = p.y;
    p.vx *= Math.pow(0.6, dt); p.vy += 650 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    var gotov = false;
    for (j = 0; j < ds.kuce.length && !gotov; j++) {
      var kk = ds.kuce[j], kr = 400 - kk.h;
      if (kk.dim) { var dt0 = kr - kk.dim.h, dl = kk.x + kk.dim.dx, dd = dl + kk.dim.w;
        if (py0 < dt0 && p.y >= dt0 && p.x > dl - 4 && p.x < dd + 4) {
          gotov = true; ds.dost++; Z.bodovi += 50 + (kk.pogodjen ? 0 : 25); kk.pogodjen = 1.5;
          Z.natpis = 'Poklon u dimnjaku! +' + (50 + 25); Z.natpisT = 0.9;
          ton(1047, 0, 0.1, 'triangle', 0.12); ton(1319, 0.08, 0.1, 'triangle', 0.12); ton(1568, 0.16, 0.25, 'triangle', 0.12);
        } }
      if (!gotov && p.x > kk.x && p.x < kk.x + kk.w && p.y >= kr) { gotov = true; zicaSum(Z.zvuk, 300, 120, 0.15, 0.25); }
    }
    if (gotov || p.y > 420) ds.pok.splice(i, 1);
  }
  for (i = 0; i < ds.kuce.length; i++) if (ds.kuce[i].pogodjen > 0) ds.kuce[i].pogodjen -= dt;
  zicaKlizanje(Z.zvuk, 0.35, Z.D, ds.v / 400);
  Z.bodovi += ds.v * dt / 20;
  if (ds.x >= D.duz) { Z.bodovi += ds.dost * 20; zicaSljedeciDio(Z); }
}
function dostavaCrtaj(Z, c) {
  var ds = Z.ds, s = Z.s, r = Z.r, VW = Z.VW, i, j;
  var g = c.createLinearGradient(0, 0, 0, Z.H); g.addColorStop(0, '#040a24'); g.addColorStop(0.6, '#13245a'); g.addColorStop(1, '#2a3f7a');
  c.fillStyle = g; c.fillRect(0, 0, Z.W, Z.H);
  if (!ds) return;
  var tx = Z.tresi > 0 ? (Math.random() - 0.5) * 10 : 0;
  c.setTransform(r * s, 0, 0, r * s, r * tx, r * Z.oy);
  c.fillStyle = 'rgba(255,255,255,.8)'; for (i = 0; i < 60; i++) c.fillRect((i * 97 + 13) % VW, (i * 41) % 230 - 60, i % 5 ? 1.5 : 2.5, i % 5 ? 1.5 : 2.5);
  var ag = c.createLinearGradient(0, 0, VW, 0); ag.addColorStop(0, 'rgba(60,220,160,0)'); ag.addColorStop(0.5, 'rgba(60,220,160,.18)'); ag.addColorStop(1, 'rgba(60,220,160,0)');
  c.fillStyle = ag; c.beginPath(); c.moveTo(0, 40); for (i = 0; i <= 10; i++) c.lineTo(i * VW / 10, 40 + Math.sin(Z.t * 0.6 + i) * 18); c.lineTo(VW, 110); c.lineTo(0, 110); c.fill();
  c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(VW * 0.8, 70, 34, 0, 7); c.fill();
  /* snježna brda */
  c.fillStyle = '#c9d8ee'; c.beginPath(); c.moveTo(-50, 420); var off = ds.x * 0.15;
  for (i = -1; i < 14; i++) { var xx = i * 120 - (off % 120); c.quadraticCurveTo(xx + 60, 250 + (Math.abs(Math.floor((i * 120 + off) / 120)) % 3) * 20, xx + 120, 300); }
  c.lineTo(VW + 60, 420); c.fill();
  /* kuće */
  for (i = 0; i < ds.kuce.length; i++) {
    var k = ds.kuce[i], kx = 150 + (k.x - ds.x), kr = 400 - k.h;
    if (kx > VW + 50 || kx + k.w < -50) continue;
    c.fillStyle = k.b; c.fillRect(kx, kr, k.w, k.h + 100);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(kx + k.w - 8, kr, 8, k.h + 100);
    for (j = 0; j < k.prozori.length; j++) { var wx = kx + 12 + (j % 3) * (k.w - 30) / 3, wy = kr + 24 + Math.floor(j / 3) * 36; if (wy > 395) continue; c.fillStyle = k.prozori[j] ? '#ffd98a' : '#1a1430'; c.fillRect(wx, wy, 16, 18); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(wx + 7, wy, 2, 18); }
    c.fillStyle = '#ffffff'; zicaZaobljeno(c, kx - 4, kr - 8, k.w + 8, 12, 6); c.fill();
    for (j = 0; j < k.w; j += 18) { c.beginPath(); c.arc(kx + j + 6, kr + 4, 4, 0, Math.PI); c.fill(); }
    if (k.visok) { c.strokeStyle = '#aab'; c.lineWidth = 3; c.beginPath(); c.moveTo(kx + k.w / 2, kr); c.lineTo(kx + k.w / 2, kr - 30); c.stroke(); c.fillStyle = Math.floor(Z.t * 2) % 2 ? '#ff4040' : '#802020'; c.beginPath(); c.arc(kx + k.w / 2, kr - 30, 3, 0, 7); c.fill(); }
    if (k.dim) {
      var dx = kx + k.dim.dx, dy = kr - k.dim.h;
      if (k.pogodjen > 0) { var pg = c.createRadialGradient(dx + 12, dy, 2, dx + 12, dy, 50); pg.addColorStop(0, 'rgba(255,214,90,.9)'); pg.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = pg; c.fillRect(dx - 40, dy - 50, 104, 100); }
      c.fillStyle = '#8e3b2a'; c.fillRect(dx, dy, k.dim.w, k.dim.h + 4); c.fillStyle = '#6b2a1d'; for (var b = 6; b < k.dim.h; b += 8) c.fillRect(dx, dy + b, k.dim.w, 2);
      c.fillStyle = '#fff'; c.fillRect(dx - 3, dy - 5, k.dim.w + 6, 6);
      c.fillStyle = 'rgba(220,220,240,.3)'; for (var d = 0; d < 3; d++) { c.beginPath(); c.arc(dx + 12 + Math.sin(Z.t * 2 + d + i) * 5, dy - 14 - d * 13 - (Z.t * 16) % 13, 6 + d * 2, 0, 7); c.fill(); }
    }
  }
  /* zvjezdice */
  for (i = 0; i < ds.zvj.length; i++) { var zz = ds.zvj[i]; zicaZvijezda(c, 150 + zz.x - ds.x, zz.y, 10, '#ffd65a'); }
  /* prepreke */
  for (i = 0; i < ds.prep.length; i++) {
    var o = ds.prep[i], ox = 150 + o.x - ds.x;
    if (o.tip === 'ptica') zicaPrepreka(c, { tip: 'golub', b: '#2b2b33', x: o.x, w: 34, h: 22 }, ox, o.y + 26, Z);
    else if (o.tip === 'balon') { c.fillStyle = o.b; zicaElipsa(c, ox + 23, o.y + 24, 23, 27); c.fillStyle = 'rgba(255,255,255,.35)'; zicaElipsa(c, ox + 15, o.y + 14, 6, 9); c.strokeStyle = '#555'; c.lineWidth = 1; c.beginPath(); c.moveTo(ox + 8, o.y + 42); c.lineTo(ox + 16, o.y + 58); c.moveTo(ox + 38, o.y + 42); c.lineTo(ox + 30, o.y + 58); c.stroke(); c.fillStyle = '#8a5a2a'; c.fillRect(ox + 14, o.y + 56, 18, 12); }
    else { c.fillStyle = '#3a3f55'; zicaOblak(c, ox + 10, o.y + 25, 1.3); c.fillStyle = '#2a2e40'; zicaOblak(c, ox + 30, o.y + 30, 1.1); if (Math.floor(Z.t * 5 + i) % 6 === 0) { c.strokeStyle = '#ffe96b'; c.lineWidth = 3; c.beginPath(); c.moveTo(ox + 50, o.y + 45); c.lineTo(ox + 40, o.y + 70); c.lineTo(ox + 55, o.y + 70); c.lineTo(ox + 42, o.y + 100); c.stroke(); } }
  }
  /* putanja poklona (pomoć) */
  if (ds.cool <= 0) {
    var px = ds.x + 150, py = ds.y + 16, vx = ds.v * 0.55, vy = 40;
    c.fillStyle = 'rgba(255,255,255,.35)';
    for (i = 0; i < 70; i++) { vx *= Math.pow(0.6, 1 / 60); vy += 650 / 60; px += vx / 60; py += vy / 60; if (py > 400) break; var nadKrov = false; for (j = 0; j < ds.kuce.length; j++) { var kk = ds.kuce[j]; if (px > kk.x && px < kk.x + kk.w && py > 400 - kk.h - (kk.dim ? kk.dim.h : 0)) nadKrov = true; } if (i % 4 === 0) { c.beginPath(); c.arc(150 + px - ds.x, py, 2, 0, 7); c.fill(); } if (nadKrov) { c.beginPath(); c.arc(150 + px - ds.x, py, 5, 0, 7); c.fill(); break; } }
  }
  /* pokloni */
  for (i = 0; i < ds.pok.length; i++) { var p = ds.pok[i], ppx = 150 + p.x - ds.x; c.fillStyle = p.b; c.fillRect(ppx - 8, p.y - 8, 16, 16); c.fillStyle = '#fff'; c.fillRect(ppx - 2, p.y - 8, 4, 16); c.fillRect(ppx - 8, p.y - 2, 16, 4); }
  /* sanke */
  if (!(Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) dostavaSanke(c, 150, ds.y, Z.t);
  /* snijeg */
  c.fillStyle = 'rgba(255,255,255,.85)';
  for (i = 0; i < ds.snijeg.length; i++) { var f = ds.snijeg[i]; var fx = ((f.x - ds.x * 0.6 + Math.sin(Z.t + i) * 10) % (VW + 40) + VW + 40) % (VW + 40) - 20, fy = (f.y + Z.t * f.v) % 440 - 20; c.beginPath(); c.arc(fx, fy, f.r, 0, 7); c.fill(); }
  c.setTransform(r, 0, 0, r, 0, 0);
  c.fillStyle = '#ffd65a'; c.font = 'bold 15px sans-serif'; c.fillText('Dostavljeno poklona: ' + ds.dost, 14, Z.H - 12);
  c.fillStyle = 'rgba(255,255,255,.8)'; c.font = 'bold 12px sans-serif'; var u = 'Prevuci prstom gore-dolje · kratko dodirni = baci poklon'; c.fillText(u, Math.max(6, Z.W - c.measureText(u).width - 10), Z.H - 12);
}
function dostavaSanke(c, x, y, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2) * 0.04);
  var g = c.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, 'rgba(255,214,90,0)'); g.addColorStop(1, 'rgba(255,214,90,.5)');
  c.fillStyle = g; for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(-50 - i * 10 + (t * 60) % 10, 10 + Math.sin(t * 6 + i) * 3, 2.5, 0, 7); c.fill(); }
  c.strokeStyle = '#c9a227'; c.lineWidth = 3; c.beginPath(); c.moveTo(-38, 16); c.lineTo(30, 16); c.quadraticCurveTo(44, 16, 42, 4); c.stroke();
  c.beginPath(); c.moveTo(-28, 16); c.lineTo(-24, 8); c.moveTo(18, 16); c.lineTo(14, 8); c.stroke();
  c.fillStyle = '#a3222d'; zicaZaobljeno(c, -36, -6, 62, 16, 6); c.fill(); c.fillStyle = '#c9a227'; c.fillRect(-36, -6, 62, 3);
  c.fillStyle = '#6b3fa0'; c.beginPath(); c.arc(-28, -12, 12, 0, 7); c.fill(); c.fillStyle = '#e74c3c'; c.fillRect(-36, -18, 8, 8); c.fillStyle = '#2ecc71'; c.fillRect(-26, -26, 8, 8);
  c.fillStyle = '#1f8a4c'; zicaZaobljeno(c, -6, -28, 18, 24, 6); c.fill();
  c.fillStyle = '#e8b98a'; c.beginPath(); c.arc(4, -34, 8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(4, -36, 8.5, Math.PI, 0); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-6, -40, 20, 4);
  c.strokeStyle = '#e8b98a'; c.lineWidth = 4; c.beginPath(); c.moveTo(8, -20); c.lineTo(24, -12); c.stroke();
  c.fillStyle = '#555'; c.fillRect(26, -8, 10, 8);
  c.save(); c.translate(40, -4); c.scale(1, Math.abs(Math.sin(t * 30))); c.fillStyle = 'rgba(200,200,210,.8)'; c.fillRect(-2, -14, 4, 28); c.restore();
  c.restore();
}

/* ======================= 13. KOCKASTI SVIJET ======================= */
var KC_TEME = [
  { vrh: '#79d64f', vrh2: '#62bd3c', str: '#a86f3c', str2: '#8a5a2e', nebo: ['#59b7ff', '#bfe6ff'] },
  { vrh: '#f2d27a', vrh2: '#e0bd5c', str: '#c99a50', str2: '#a87d3a', nebo: ['#ff9f6b', '#ffe0b0'] },
  { vrh: '#ffffff', vrh2: '#e3f0fa', str: '#8fb3cf', str2: '#6f93b0', nebo: ['#7a8fd8', '#dfe7ff'] }
];
function kockeInit(Z) {
  Z.kc = { dist: 0, v: 9, lane: 0, laneX: 0, y: 0, vy: 0, naZemlji: true, redovi: [], lvl: 0, zadnjaPromjena: 0, camY: 0, kov: [], rupaNiz: 0 };
  for (var i = 0; i < 8; i++) Z.kc.redovi.push({ z: i * 2 - 4, lvl: 0, t: [1, 1, 1] });
  Z.kc.sljedeci = 12;
}
function kockeGenerisi(Z) {
  var kc = Z.kc, z = kc.sljedeci, nap = kc.dist / Z.D.duz, r = zR(), red = { z: z, lvl: kc.lvl, t: [1, 1, 1] };
  var zad = kc.redovi[kc.redovi.length - 1], zadRupa = zad && zad.t[0] === 0 && zad.t[1] === 0 && zad.t[2] === 0;
  if (!zadRupa && kc.zadnjaPromjena > 2 && r < 0.18 + nap * 0.06) { red.t = [0, 0, 0]; kc.zadnjaPromjena = 0; }
  else if (!zadRupa && kc.zadnjaPromjena > 3 && r < 0.42) { kc.lvl = Math.max(0, Math.min(4, kc.lvl + (zR() < 0.55 ? 1 : -1))); red.lvl = kc.lvl; kc.zadnjaPromjena = 0; }
  else {
    var sig = zI(3);
    for (var l = 0; l < 3; l++) { if (l === sig) continue; var q = zR(); if (q < 0.12 + nap * 0.1) red.t[l] = 0; else if (q < 0.26 + nap * 0.12) red.t[l] = 2; }
    if (zR() < 0.45) kc.kov.push({ z: z + 1, lane: sig - 1, h: red.lvl * 0.6 + 0.7 });
    kc.zadnjaPromjena++;
  }
  if (zadRupa && red.t[0] === 0) red.t = [1, 1, 1];
  kc.redovi.push(red); kc.sljedeci += 2;
}
function kockeRed(kc, p) { for (var i = 0; i < kc.redovi.length; i++) { var r = kc.redovi[i]; if (p >= r.z && p < r.z + 2) return r; } return null; }
function kockeTlo(kc, p, lane) { var r = kockeRed(kc, p); if (!r) return null; var t = r.t[lane + 1]; if (!t) return null; return { h: r.lvl * 0.6, siljak: t === 2 }; }
function kockeStrana(Z, d) {
  var kc = Z.kc; if (!kc || Z.odbrojavanje > 0 || Z.pauza) return;
  var n = Math.max(-1, Math.min(1, kc.lane + d)); if (n === kc.lane) return;
  var tl = kockeTlo(kc, kc.dist + 0.8, n);
  if (tl && tl.h > kc.y + 0.35) { zicaSum(Z.zvuk, 200, 100, 0.1, 0.2); return; }
  kc.lane = n; zicaSum(Z.zvuk, 800, 2400, 0.15, 0.2);
}
function kockeSkoci(Z) { var kc = Z.kc; if (!kc) return; if (kc.naZemlji) { kc.vy = 8.2; kc.naZemlji = false; zicaSkokZvuk(Z.zvuk); } }
function kockeSagni(Z) { var kc = Z.kc; if (!kc) return; if (!kc.naZemlji) kc.vy = -14; }
function kockeKorak(Z, dt) {
  var kc = Z.kc, D = Z.D; if (!kc || Z.odbrojavanje > 0) return;
  var nap = kc.dist / D.duz;
  kc.v += ((9 + nap * 6) - kc.v) * dt;
  kc.dist += kc.v * dt; Z.korak += kc.v * dt * 30;
  kc.laneX += (kc.lane - kc.laneX) * Math.min(1, dt * 12);
  while (kc.sljedeci < kc.dist + 70 && kc.sljedeci < D.duz) kockeGenerisi(Z);
  while (kc.redovi.length && kc.redovi[0].z + 2 < kc.dist - 6) kc.redovi.shift();
  var p = kc.dist + 0.8, lane = Math.round(kc.laneX), tl = kockeTlo(kc, p, lane), stariY = kc.y;
  if (kc.naZemlji) {
    if (!tl) { kc.naZemlji = false; kc.vy = 0; }
    else if (tl.h > kc.y + 0.35) { zicaUdaren(Z, 'Udario si u kocku! Skoči!'); kc.y = tl.h; }
    else if (tl.h < kc.y - 0.05) { kc.naZemlji = false; kc.vy = 0; }
    else kc.y = tl.h;
  } else {
    kc.vy -= 20 * dt; kc.y += kc.vy * dt;
    if (tl && kc.y <= tl.h && stariY >= tl.h - 0.35) { kc.y = tl.h; kc.vy = 0; kc.naZemlji = true; zicaSum(Z.zvuk, 300, 150, 0.12, 0.2); }
    else if (tl && kc.y < tl.h - 0.35 && kc.y > tl.h - 1.4) { zicaUdaren(Z, 'Udario si u kocku!'); kc.y = tl.h; kc.vy = 0; kc.naZemlji = true; }
  }
  if (kc.naZemlji && tl && tl.siljak && Z.nepov <= 0) zicaUdaren(Z, 'Šiljci!');
  if (kc.y < kc.camY - 4) {
    zicaPadZvuk(); Z.nepov = 0; zicaUdaren(Z, 'Pao si s ostrva!');
    for (var i = 0; i < kc.redovi.length; i++) { var r = kc.redovi[i]; if (r.z > p && r.t[1]) { kc.dist = r.z + 0.4 - 0.8; kc.y = r.lvl * 0.6; kc.lane = 0; kc.laneX = 0; break; } }
    kc.vy = 0; kc.naZemlji = true; Z.nepov = 1.8;
  }
  kc.camY += ((kc.naZemlji ? kc.y : Math.max(kc.y, kc.camY - 0.5)) - kc.camY) * Math.min(1, dt * 3);
  for (var k = kc.kov.length - 1; k >= 0; k--) { var n = kc.kov[k]; if (n.z < kc.dist - 2) { kc.kov.splice(k, 1); continue; } if (Math.abs(n.z - p) < 0.8 && n.lane === lane && Math.abs(n.h - (kc.y + 0.7)) < 1) { kc.kov.splice(k, 1); Z.novcici++; Z.bodovi += 15; zicaNovcicZvuk(); } }
  zicaKlizanje(Z.zvuk, kc.naZemlji ? 0.8 : 0, D, kc.v / 15);
  Z.bodovi += kc.v * dt * 1.5;
  if (kc.dist >= D.duz) zicaSljedeciDio(Z);
}
function kockeCrtaj(Z, c) {
  var kc = Z.kc, s = Z.s, r = Z.r, VW = Z.VW, i;
  var tema = KC_TEME[kc ? Math.min(2, Math.floor(kc.dist / Z.D.duz * 3)) : 0];
  var g = c.createLinearGradient(0, 0, 0, Z.H); g.addColorStop(0, tema.nebo[0]); g.addColorStop(1, tema.nebo[1]);
  c.fillStyle = g; c.fillRect(0, 0, Z.W, Z.H);
  if (!kc) return;
  var tx = Z.tresi > 0 ? (Math.random() - 0.5) * 10 : 0;
  c.setTransform(r * s, 0, 0, r * s, r * tx, r * Z.oy);
  var cx = VW / 2 - kc.laneX * 30, hor = 140;
  for (i = 0; i < 7; i++) { var ox = ((i * 190 - kc.dist * 2) % (VW + 300) + VW + 300) % (VW + 300) - 150; zicaOblak(c, ox, 40 + (i * 37) % 80, 0.9); }
  for (i = 0; i < 5; i++) { var ix = ((i * 260 - kc.dist * 0.8) % (VW + 300) + VW + 300) % (VW + 300) - 150, iy = 110 + (i * 23) % 40; c.fillStyle = tema.vrh2; c.fillRect(ix, iy, 60, 8); c.fillStyle = tema.str2; c.beginPath(); c.moveTo(ix, iy + 8); c.lineTo(ix + 60, iy + 8); c.lineTo(ix + 30, iy + 34); c.fill(); }
  function S(z) { return 220 / (z + 3); }
  function Y(z, h) { return hor + (3.42 - (h - kc.camY)) * S(z); }
  function kocka(l, z1, z2, h, t) {
    if (z2 < -0.6) return; if (z1 < -0.6) z1 = -0.6;
    var lx = l * 1.3, w = 0.62, s1 = S(z1), s2 = S(z2), yt1 = Y(z1, h), yt2 = Y(z2, h), yb1 = Y(z1, h - 1.3);
    var L1 = cx + (lx - w) * s1, R1 = cx + (lx + w) * s1, L2 = cx + (lx - w) * s2, R2 = cx + (lx + w) * s2;
    var rel = lx - kc.laneX * 1.3;
    c.fillStyle = tema.str2;
    if (rel < -0.1) { c.beginPath(); c.moveTo(R1, yt1); c.lineTo(R2, yt2); c.lineTo(R2, Y(z2, h - 1.3)); c.lineTo(R1, yb1); c.fill(); }
    else if (rel > 0.1) { c.beginPath(); c.moveTo(L1, yt1); c.lineTo(L2, yt2); c.lineTo(L2, Y(z2, h - 1.3)); c.lineTo(L1, yb1); c.fill(); }
    c.fillStyle = tema.vrh; c.beginPath(); c.moveTo(L1, yt1); c.lineTo(R1, yt1); c.lineTo(R2, yt2); c.lineTo(L2, yt2); c.fill();
    c.fillStyle = tema.vrh2; c.fillRect(L1, yt1 - Math.max(1, s1 * 0.04), R1 - L1, Math.max(1, s1 * 0.04));
    c.fillStyle = tema.str; c.fillRect(L1, yt1, R1 - L1, yb1 - yt1);
    c.fillStyle = tema.vrh2; c.fillRect(L1, yt1, R1 - L1, (yb1 - yt1) * 0.18);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(L1 + (R1 - L1) * 0.2, yt1 + (yb1 - yt1) * 0.45, (R1 - L1) * 0.12, (yb1 - yt1) * 0.12); c.fillRect(L1 + (R1 - L1) * 0.65, yt1 + (yb1 - yt1) * 0.7, (R1 - L1) * 0.1, (yb1 - yt1) * 0.1);
    if (t === 2) { c.fillStyle = '#b8bec6'; for (var q = 0; q < 3; q++) { var sx = L1 + (R1 - L1) * (0.2 + q * 0.3), ss = s1 * 0.18; c.beginPath(); c.moveTo(sx - ss, yt1 - 1); c.lineTo(sx, yt1 - ss * 2.2); c.lineTo(sx + ss, yt1 - 1); c.fill(); } }
  }
  var p = 0.8, ispred = [];
  for (i = kc.redovi.length - 1; i >= 0; i--) {
    var rd = kc.redovi[i], z1 = rd.z - kc.dist, z2 = z1 + 2;
    if (z1 > 60) continue;
    if (z2 <= p) { ispred.push(rd); continue; }
    var red = [-1, 1, 0];
    for (var o = 0; o < 3; o++) { var l = red[o]; if (rd.t[l + 1]) kocka(l, z1, z2, rd.lvl * 0.6, rd.t[l + 1]); }
  }
  for (i = 0; i < kc.kov.length; i++) { var n = kc.kov[i], nz = n.z - kc.dist; if (nz < -0.5 || nz > 60) continue; var ns = S(nz), nx = cx + n.lane * 1.3 * ns, ny = Y(nz, n.h), sw = Math.abs(Math.cos(Z.t * 3 + i)); c.fillStyle = ['#ff4fa3', '#4fd1ff', '#ffd65a'][i % 3]; c.beginPath(); c.moveTo(nx, ny - 0.3 * ns); c.lineTo(nx + 0.22 * ns * sw + 1, ny); c.lineTo(nx, ny + 0.3 * ns); c.lineTo(nx - 0.22 * ns * sw - 1, ny); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(nx, ny - 0.3 * ns); c.lineTo(nx + 0.1 * ns * sw, ny - 0.05 * ns); c.lineTo(nx, ny); c.fill(); }
  if (!(Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) {
    var ps = S(p), px = cx + kc.laneX * 1.3 * ps, py = Y(p, kc.y);
    var tl = kockeTlo(kc, kc.dist + p, Math.round(kc.laneX));
    if (tl) { c.fillStyle = 'rgba(0,0,0,.25)'; zicaElipsa(c, px, Y(p, tl.h), 0.4 * ps, 0.1 * ps); }
    kockeLik(c, px, py, ps, Z, kc);
  }
  for (i = 0; i < ispred.length; i++) { var rd2 = ispred[i], a1 = rd2.z - kc.dist; for (var o2 = 0; o2 < 3; o2++) { var l2 = [-1, 1, 0][o2]; if (rd2.t[l2 + 1]) kocka(l2, a1, a1 + 2, rd2.lvl * 0.6, rd2.t[l2 + 1]); } }
  c.setTransform(r, 0, 0, r, 0, 0);
  c.fillStyle = 'rgba(0,0,0,.6)'; c.font = 'bold 12px sans-serif'; var u = 'Prevuci: ↑ skok na višu kocku · ← → staza · ↓ brže dolje'; c.fillText(u, Math.max(6, (Z.W - c.measureText(u).width) / 2), Z.H - 10);
}
function kockeLik(c, x, y, s, Z, kc) {
  var k = s / 57, a = kc.naZemlji ? Math.sin(Z.korak * 0.35) : 0.6;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = '#16294a'; c.fillRect(-12, -24 - Math.max(0, a) * 6, 10, 24); c.fillRect(2, -24 - Math.max(0, -a) * 6, 10, 24);
  c.fillStyle = '#d63a46'; c.fillRect(-13, -4 - Math.max(0, a) * 6, 12, 6); c.fillRect(1, -4 - Math.max(0, -a) * 6, 12, 6);
  c.fillStyle = '#1f8a4c'; c.fillRect(-15, -54, 30, 32); c.fillStyle = '#18703f'; c.fillRect(-15, -54, 30, 6);
  c.fillStyle = '#1f8a4c'; c.fillRect(-24, -52 - a * 8, 9, 24); c.fillRect(15, -52 + a * 8, 9, 24);
  c.fillStyle = '#e8b98a'; c.fillRect(-24, -30 - a * 8, 9, 7); c.fillRect(15, -30 + a * 8, 9, 7);
  c.fillStyle = '#e8b98a'; c.fillRect(-14, -80, 28, 26); c.fillStyle = '#d9a77a'; c.fillRect(-14, -62, 28, 8);
  c.fillStyle = '#ffffff'; c.fillRect(-15, -84, 30, 12); c.fillStyle = '#e6e6e6'; c.fillRect(-15, -74, 30, 3);
  c.restore();
}

/* ======================= 14. SVEMIRSKI STRIJELAC ======================= */
function svemirInit(Z) {
  var zv = []; for (var i = 0; i < 120; i++) zv.push({ x: Math.random(), y: Math.random(), v: 0.03 + Math.random() * 0.25, r: Math.random() < 0.15 ? 2 : 1 });
  Z.sv = { x: Z.W / 2, y: Z.H - 120, cx: Z.W / 2, cy: Z.H - 120, met: [], nep: [], nmet: [], eks: [], poj: [], zv: zv, vrijeme: 0, pucT: 0, spT: 1, nivoPuc: 1, stit: 0, boss: null, gotov: false, ubijeno: 0, trajanje: 80 };
}
function svemirDolje(Z, x, y) { var sv = Z.sv; if (!sv) return; sv.drag = { x: x, y: y, sx: sv.cx, sy: sv.cy }; }
function svemirPomak(Z, x, y) { var sv = Z.sv; if (!sv || !sv.drag) return; sv.cx = sv.drag.sx + (x - sv.drag.x) * 1.3; sv.cy = sv.drag.sy + (y - sv.drag.y) * 1.3; }
function svemirGore(Z) { if (Z.sv) Z.sv.drag = null; }
function svemirEks(sv, x, y, vel, boja) { for (var i = 0; i < vel * 8; i++) { var a = Math.random() * 7, b = 40 + Math.random() * 200 * vel; sv.eks.push({ x: x, y: y, vx: Math.cos(a) * b, vy: Math.sin(a) * b, z: 0.4 + Math.random() * 0.5, c: boja || (i % 2 ? '#ffd65a' : '#ff7b2e'), r: 2 + Math.random() * 3 * vel }); } }
function svemirKorak(Z, dt) {
  var sv = Z.sv; if (!sv || Z.odbrojavanje > 0) return;
  var W = Z.W, H = Z.H, i, j, T = Z.tipke;
  sv.vrijeme += dt;
  var nap = Math.min(1, sv.vrijeme / sv.trajanje);
  if (T[37] || T[65]) sv.cx -= 380 * dt; if (T[39] || T[68]) sv.cx += 380 * dt; if (T[38] || T[87]) sv.cy -= 380 * dt; if (T[40] || T[83]) sv.cy += 380 * dt;
  sv.cx = Math.max(24, Math.min(W - 24, sv.cx)); sv.cy = Math.max(110, Math.min(H - 30, sv.cy));
  sv.x += (sv.cx - sv.x) * Math.min(1, dt * 14); sv.y += (sv.cy - sv.y) * Math.min(1, dt * 14);
  if (sv.stit > 0) sv.stit -= dt;
  /* pucanje */
  sv.pucT -= dt;
  if (sv.pucT <= 0) {
    sv.pucT = 0.17;
    var n = sv.nivoPuc;
    if (n === 1) sv.met.push({ x: sv.x, y: sv.y - 26, vx: 0 });
    else if (n === 2) { sv.met.push({ x: sv.x - 10, y: sv.y - 22, vx: 0 }); sv.met.push({ x: sv.x + 10, y: sv.y - 22, vx: 0 }); }
    else { sv.met.push({ x: sv.x, y: sv.y - 26, vx: 0 }); sv.met.push({ x: sv.x - 12, y: sv.y - 20, vx: -110 }); sv.met.push({ x: sv.x + 12, y: sv.y - 20, vx: 110 }); }
    ton(1400, 0, 0.05, 'square', 0.03);
  }
  for (i = sv.met.length - 1; i >= 0; i--) { var m = sv.met[i]; m.y -= 720 * dt; m.x += m.vx * dt; if (m.y < 90) sv.met.splice(i, 1); }
  /* neprijatelji */
  if (!sv.boss && !sv.gotov) {
    sv.spT -= dt;
    if (sv.spT <= 0) {
      sv.spT = Math.max(0.35, 1.1 - nap * 0.7);
      var r = zR(), x = 30 + zR() * (W - 60);
      if (r < 0.45) sv.nep.push({ tip: 'mali', x: x, y: 80, vy: 110 + nap * 80, hp: 1, f: zR() * 6, w: 30 });
      else if (r < 0.7) sv.nep.push({ tip: 'asteroid', x: x, y: 80, vy: 70 + zR() * 60, vx: (zR() - 0.5) * 60, hp: 3, rot: 0, w: 22 + zI(14) });
      else if (r < 0.9) sv.nep.push({ tip: 'veliki', x: x, y: 80, vy: 60 + nap * 30, hp: 3 + Math.round(nap * 2), pucT: 1 + zR(), w: 40 });
      else { var fx = 60 + zR() * (W - 120); for (j = 0; j < 4; j++) sv.nep.push({ tip: 'mali', x: fx + (j - 1.5) * 36, y: 80 - j * 30, vy: 120, hp: 1, f: j, w: 30 }); }
    }
    if (sv.vrijeme >= sv.trajanje && !sv.gotov) { sv.boss = { x: W / 2, y: 60, cilj: 170, hp: 70, maxHp: 70, pucT: 1.5, dir: 1, w: 120 }; Z.natpis = 'VELIKI BROD!'; Z.natpisT = 2.5; zicaSweep(200, 60, 1, 'sawtooth', 0.2); }
  }
  for (i = sv.nep.length - 1; i >= 0; i--) {
    var e = sv.nep[i];
    e.y += e.vy * dt;
    if (e.tip === 'mali') e.x += Math.sin(sv.vrijeme * 3 + e.f) * 90 * dt;
    if (e.tip === 'asteroid') { e.x += e.vx * dt; e.rot += dt * 2; }
    if (e.tip === 'veliki') { e.pucT -= dt; if (e.pucT <= 0 && e.y < H - 150) { e.pucT = 1.6 - nap * 0.6; var ang = Math.atan2(sv.y - e.y, sv.x - e.x); sv.nmet.push({ x: e.x, y: e.y + 16, vx: Math.cos(ang) * 220, vy: Math.sin(ang) * 220 }); } }
    if (e.y > H + 40) { sv.nep.splice(i, 1); continue; }
    for (j = sv.met.length - 1; j >= 0; j--) { var m2 = sv.met[j]; if (Math.abs(m2.x - e.x) < e.w * 0.6 && Math.abs(m2.y - e.y) < e.w * 0.6) { sv.met.splice(j, 1); e.hp--; if (e.hp <= 0) break; } }
    if (e.hp <= 0) {
      svemirEks(sv, e.x, e.y, e.tip === 'veliki' ? 1.5 : 1, e.tip === 'asteroid' ? '#a08060' : null);
      zicaSum(Z.zvuk, 900, 80, 0.35, 0.4); Z.bodovi += e.tip === 'veliki' ? 60 : (e.tip === 'asteroid' ? 30 : 20); sv.ubijeno++;
      if (zR() < (e.tip === 'veliki' ? 0.45 : 0.08)) sv.poj.push({ x: e.x, y: e.y, tip: zR() < 0.6 ? 'puc' : 'stit' });
      sv.nep.splice(i, 1); continue;
    }
    if (Math.abs(e.x - sv.x) < e.w * 0.55 + 14 && Math.abs(e.y - sv.y) < e.w * 0.55 + 16) { svemirEks(sv, e.x, e.y, 1); sv.nep.splice(i, 1); svemirPogodak(Z); }
  }
  /* veliki brod */
  var b = sv.boss;
  if (b) {
    if (b.y < b.cilj) b.y += 40 * dt;
    b.x += b.dir * (70 + (1 - b.hp / b.maxHp) * 90) * dt; if (b.x < 90 || b.x > W - 90) b.dir = -b.dir;
    b.pucT -= dt;
    if (b.pucT <= 0) { b.pucT = 1.1 - (1 - b.hp / b.maxHp) * 0.5; for (var k = -2; k <= 2; k++) sv.nmet.push({ x: b.x + k * 18, y: b.y + 30, vx: k * 55, vy: 200 }); zicaSweep(300, 150, 0.2, 'square', 0.08); }
    for (j = sv.met.length - 1; j >= 0; j--) { var m3 = sv.met[j]; if (Math.abs(m3.x - b.x) < b.w * 0.5 && Math.abs(m3.y - b.y) < 34) { sv.met.splice(j, 1); b.hp--; if (Math.random() < 0.3) svemirEks(sv, m3.x, m3.y, 0.3); } }
    if (b.hp <= 0 && !sv.gotov) {
      sv.gotov = true; for (var q = 0; q < 6; q++) svemirEks(sv, b.x + (Math.random() - 0.5) * 120, b.y + (Math.random() - 0.5) * 40, 2);
      zicaSum(Z.zvuk, 1200, 60, 1.2, 0.6); Z.bodovi += 1000; sv.boss = null; Z.natpis = 'Pobijedio si veliki brod!'; Z.natpisT = 2.5;
      later(function () { if (ZC === Z && !Z.kraj) zicaSljedeciDio(Z); }, 2600);
    }
  }
  for (i = sv.nmet.length - 1; i >= 0; i--) { var nm = sv.nmet[i]; nm.x += nm.vx * dt; nm.y += nm.vy * dt; if (nm.y > H + 20 || nm.x < -20 || nm.x > W + 20 || nm.y < 60) { sv.nmet.splice(i, 1); continue; } if (Math.abs(nm.x - sv.x) < 14 && Math.abs(nm.y - sv.y) < 18) { sv.nmet.splice(i, 1); svemirPogodak(Z); } }
  for (i = sv.poj.length - 1; i >= 0; i--) { var pj = sv.poj[i]; pj.y += 90 * dt; if (pj.y > H + 20) { sv.poj.splice(i, 1); continue; } if (Math.abs(pj.x - sv.x) < 26 && Math.abs(pj.y - sv.y) < 26) { sv.poj.splice(i, 1); if (pj.tip === 'puc') { sv.nivoPuc = Math.min(3, sv.nivoPuc + 1); Z.natpis = 'Jače oružje!'; } else { sv.stit = 8; Z.natpis = 'Štit!'; } Z.natpisT = 1; zicaNovcicZvuk(); } }
  for (i = sv.eks.length - 1; i >= 0; i--) { var ex = sv.eks[i]; ex.x += ex.vx * dt; ex.y += ex.vy * dt; ex.vx *= 0.96; ex.vy *= 0.96; ex.z -= dt; if (ex.z <= 0) sv.eks.splice(i, 1); }
  zicaKlizanje(Z.zvuk, 0.25, Z.D, 0.2);
}
function svemirPogodak(Z) {
  var sv = Z.sv; if (sv.stit > 0 || Z.nepov > 0) return;
  svemirEks(sv, sv.x, sv.y, 1.2, '#7ee2ff');
  if (zicaUdaren(Z, 'Pogođen si!')) sv.nivoPuc = Math.max(1, sv.nivoPuc - 1);
}
function svemirCrtaj(Z, c) {
  var sv = Z.sv, W = Z.W, H = Z.H, i;
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05010f'); g.addColorStop(1, '#120a2e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (!sv) return;
  var ng = c.createRadialGradient(W * 0.3, H * 0.35, 10, W * 0.3, H * 0.35, W * 0.5); ng.addColorStop(0, 'rgba(120,60,200,.25)'); ng.addColorStop(1, 'rgba(120,60,200,0)'); c.fillStyle = ng; c.fillRect(0, 0, W, H);
  for (i = 0; i < sv.zv.length; i++) { var z = sv.zv[i], zy = ((z.y * H + sv.vrijeme * z.v * 600) % H); c.fillStyle = z.v > 0.2 ? '#fff' : 'rgba(255,255,255,.55)'; c.fillRect(z.x * W, zy, z.r, z.r * (z.v > 0.2 ? 3 : 1)); }
  c.fillStyle = '#c96b3a'; c.beginPath(); c.arc(W * 0.85, ((H * 0.3 + sv.vrijeme * 6) % (H + 200)) - 100, 40, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(W * 0.85 + 12, ((H * 0.3 + sv.vrijeme * 6) % (H + 200)) - 92, 36, 0, 7); c.fill();
  for (i = 0; i < sv.poj.length; i++) { var pj = sv.poj[i]; c.fillStyle = pj.tip === 'puc' ? '#ff4fa3' : '#4fd1ff'; c.beginPath(); c.arc(pj.x, pj.y, 13, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif'; c.fillText(pj.tip === 'puc' ? 'P' : 'Š', pj.x - 5, pj.y + 5); }
  for (i = 0; i < sv.nep.length; i++) svemirNeprijatelj(c, sv.nep[i], Z.t);
  if (sv.boss) svemirBoss(c, sv.boss, Z.t, W);
  c.fillStyle = '#7ee2ff'; for (i = 0; i < sv.met.length; i++) { c.fillRect(sv.met[i].x - 2, sv.met[i].y - 9, 4, 14); }
  c.fillStyle = '#ff5a5a'; for (i = 0; i < sv.nmet.length; i++) { c.beginPath(); c.arc(sv.nmet[i].x, sv.nmet[i].y, 5, 0, 7); c.fill(); }
  for (i = 0; i < sv.eks.length; i++) { var e = sv.eks[i]; c.globalAlpha = Math.max(0, e.z * 1.8); c.fillStyle = e.c; c.beginPath(); c.arc(e.x, e.y, e.r, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  if (!(Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) svemirBrod(c, sv.x, sv.y, Z.t, sv.stit);
  var ost = Math.max(0, Math.ceil(sv.trajanje - sv.vrijeme));
  c.fillStyle = '#ffd65a'; c.font = 'bold 14px sans-serif';
  c.fillText(sv.boss ? 'Veliki brod: ' + sv.boss.hp + ' / ' + sv.boss.maxHp : 'Do velikog broda: ' + ost + ' s · Uništeno: ' + sv.ubijeno, 14, H - 10);
}
function svemirBrod(c, x, y, t, stit) {
  c.save(); c.translate(x, y);
  var pl = 8 + Math.random() * 8; c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(-6, 18); c.lineTo(0, 18 + pl); c.lineTo(6, 18); c.fill(); c.fillStyle = '#fff3b0'; c.beginPath(); c.moveTo(-3, 18); c.lineTo(0, 18 + pl * 0.6); c.lineTo(3, 18); c.fill();
  c.fillStyle = '#c9a227'; c.beginPath(); c.moveTo(0, -26); c.lineTo(22, 14); c.lineTo(8, 10); c.lineTo(0, 20); c.lineTo(-8, 10); c.lineTo(-22, 14); c.closePath(); c.fill();
  c.fillStyle = '#1f8a4c'; c.beginPath(); c.moveTo(0, -20); c.lineTo(9, 8); c.lineTo(-9, 8); c.fill();
  c.fillStyle = '#7ee2ff'; c.beginPath(); c.arc(0, -4, 5, 0, 7); c.fill();
  if (stit > 0) { c.strokeStyle = 'rgba(126,226,255,' + (0.5 + 0.3 * Math.sin(t * 10)) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 32, 0, 7); c.stroke(); }
  c.restore();
}
function svemirNeprijatelj(c, e, t) {
  c.save(); c.translate(e.x, e.y);
  if (e.tip === 'mali') { c.fillStyle = '#e74c3c'; c.beginPath(); c.moveTo(0, 14); c.lineTo(14, -6); c.lineTo(6, -12); c.lineTo(0, -6); c.lineTo(-6, -12); c.lineTo(-14, -6); c.closePath(); c.fill(); c.fillStyle = '#ffd65a'; c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fill(); }
  else if (e.tip === 'veliki') { c.fillStyle = '#6b3fa0'; zicaElipsa(c, 0, 0, 24, 12); c.fillStyle = '#9b59b6'; zicaElipsa(c, 0, -6, 12, 9); c.fillStyle = '#7ee2ff'; c.beginPath(); c.arc(0, -7, 5, 0, 7); c.fill(); c.fillStyle = Math.floor(t * 6) % 2 ? '#ffd65a' : '#ff7b2e'; for (var i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * 9, 4, 2.5, 0, 7); c.fill(); } }
  else { c.rotate(e.rot); c.fillStyle = '#8a7a6a'; c.beginPath(); for (var k = 0; k < 9; k++) { var a = k / 9 * Math.PI * 2, rr = e.w * (0.8 + 0.25 * Math.sin(k * 2.3)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(-e.w * 0.25, -e.w * 0.2, e.w * 0.22, 0, 7); c.arc(e.w * 0.3, e.w * 0.25, e.w * 0.15, 0, 7); c.fill(); }
  c.restore();
}
function svemirBoss(c, b, t, W) {
  c.save(); c.translate(b.x, b.y);
  c.fillStyle = '#3a2a6b'; c.beginPath(); c.moveTo(-70, -10); c.lineTo(-40, -34); c.lineTo(40, -34); c.lineTo(70, -10); c.lineTo(55, 24); c.lineTo(-55, 24); c.closePath(); c.fill();
  c.fillStyle = '#5a3fa0'; c.fillRect(-90, -6, 180, 16);
  c.fillStyle = '#c0392b'; for (var i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * 18, 26, 6, 0, 7); c.fill(); }
  c.fillStyle = Math.floor(t * 4) % 2 ? '#7ee2ff' : '#4fd1ff'; zicaElipsa(c, 0, -14, 22, 12);
  c.restore();
  var bw = Math.min(300, W - 40); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect((W - bw) / 2, 104, bw, 10); c.fillStyle = '#e74c3c'; c.fillRect((W - bw) / 2, 104, bw * b.hp / b.maxHp, 10);
}
