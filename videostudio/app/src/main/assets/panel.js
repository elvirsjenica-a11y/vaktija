/* Panel za uređivanje, alati, odabir, dodavanje. */
'use strict';
let tlT = 0;
function changed(tl = true, hist = true) {
  if (!S.proj) return;
  layout();
  if (tl) { clearTimeout(tlT); renderTimeline(); }
  else { clearTimeout(tlT); tlT = setTimeout(renderTimeline, 150); }
  if (S.T > S.total) S.T = S.total;
  syncMedia(S.T, S.playing);
  reqDraw();
  updTime();
  updEmpty();
  updSelbar();
  if (hist) pushHist();
}
function updEmpty() {
  $('#empty').classList.toggle('hide', !!(S.proj && (S.proj.main.length || S.proj.over.length || S.proj.text.length || S.proj.audio.length)));
  $('#projName').textContent = S.proj ? S.proj.name : '';
}

/* ---------- odabir ---------- */
function select(list, id) {
  S.sel = list ? { list, id } : null;
  if (!S.sel) closeSheet();
  renderTimeline();
  updSelbar();
  reqDraw();
  if (sheetOpen && S.sel) openSheet();
}
function updSelbar() {
  const it = findSel(), bar = $('#selbar');
  if (!it) { bar.classList.add('hide'); $('#tools').classList.remove('hide'); return; }
  bar.classList.remove('hide'); $('#tools').classList.add('hide');
  const L = S.sel.list, m = it.mid ? S.media[it.mid] : null;
  const B = [['edit', 'Uredi', () => openSheet()], ['split', 'Podijeli', splitSel], ['copy', 'Duplikat', dupSel]];
  if (L === 'main') {
    B.push(['left', 'Lijevo', () => moveMain(-1)], ['right', 'Desno', () => moveMain(1)]);
    if (m && m.type === 'video') B.push(['freeze', 'Zamrzni', freezeFrame], ['detach', 'Izvuci zvuk', detachAudio]);
    if (it.kind === 'media') B.push(['replace', 'Zamijeni', () => $('#fRepl').click()]);
    B.push(['trans', 'Prelaz', () => openSheet('trans')]);
  }
  if (L === 'over' && it.kind === 'draw') B.push(['edit3', 'Uredi crtež', () => openDrawEditor(it)]);
  if (L === 'over' || L === 'text') B.push(['right', 'Kretanje', () => openSheet('move')], ['right', 'Naprijed', () => layerMove(1)], ['left', 'Nazad', () => layerMove(-1)]);
  B.push(['trash', 'Obriši', delSel], ['x', 'Gotovo', () => select(null)]);
  B.unshift(['blur', 'Sve opcije', () => allOptions(B)]);
  bar.innerHTML = B.map(([i, l], k) => `<button data-k="${k}" class="${i === 'trash' ? 'del' : k === 0 ? 'allb' : ''}">${ic(i)}${l}</button>`).join('');
  bar.querySelectorAll('button').forEach(b => b.onclick = () => B[+b.dataset.k][2]());
}

function allOptions(B) {
  const it = findSel(); if (!it) return;
  const tabs = tabsFor(S.sel.list, it);
  const acts = B.slice(1);
  const d = dialog(`<h2>Sve opcije</h2><div class="sec">Radnje</div><div class="grid">${acts.map(([i, l], k) => `<button data-a="${k}">${ic(i)}${l}</button>`).join('')}</div>
    <div class="sec">Podešavanja</div><div class="grid">${tabs.map(([k, l]) => `<button data-t="${k}">${ic('edit')}${l}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="aoX">Zatvori</button></div>`);
  d.querySelector('#aoX').onclick = closeDialog;
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { closeDialog(); acts[+b.dataset.a][2](); });
  d.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { closeDialog(); openSheet(b.dataset.t); });
}

/* ---------- akcije ---------- */
function splitSel() {
  const it = findSel(); if (!it) return;
  const L = S.sel.list, P = S.proj, T = S.T;
  const st = L === 'main' ? it._start : it.start, len = it._len;
  if (T <= st + 0.05 || T >= st + len - 0.05) { toast('Postavi crvenu liniju unutar klipa'); return; }
  const b = JSON.parse(JSON.stringify(it));
  b.id = uid();
  const m = it.mid ? S.media[it.mid] : null;
  const timed = m && m.type !== 'image';
  if (timed) { const cut = it.in + (T - st) * (it.speed || 1); it.out = cut; b.in = cut; }
  else { it.dur = T - st; b.dur = len - it.dur; }
  if (L === 'main') { b.tr = it.tr; it.tr = { type: 'none', dur: 0.8 }; b.fadeIn = 0; it.fadeOut = 0; }
  else b.start = T;
  const arr = P[L];
  arr.splice(arr.indexOf(it) + 1, 0, b);
  S.sel = { list: L, id: b.id };
  changed();
  toast('Podijeljeno');
}
function dupSel() {
  const it = findSel(); if (!it) return;
  const L = S.sel.list, b = JSON.parse(JSON.stringify(it));
  b.id = uid();
  if (L !== 'main') b.start = it.start + it._len;
  const arr = S.proj[L];
  arr.splice(arr.indexOf(it) + 1, 0, b);
  S.sel = { list: L, id: b.id };
  changed();
}
function delSel() {
  const it = findSel(); if (!it) return;
  const arr = S.proj[S.sel.list];
  arr.splice(arr.indexOf(it), 1);
  dropEl(it.id);
  S.sel = null;
  closeSheet();
  changed();
}
function moveMain(d) {
  const it = findSel(), a = S.proj.main, i = a.indexOf(it), j = i + d;
  if (j < 0 || j >= a.length) return;
  a.splice(i, 1); a.splice(j, 0, it);
  changed();
}
function layerMove(d) {
  const it = findSel(), a = S.proj[S.sel.list], i = a.indexOf(it), j = clamp(i + d, 0, a.length - 1);
  a.splice(i, 1); a.splice(j, 0, it);
  changed();
  toast(d > 0 ? 'Pomjereno naprijed' : 'Pomjereno nazad');
}
function detachAudio() {
  const c = findSel(); if (!c) return;
  S.proj.audio.push({ id: uid(), mid: c.mid, start: c._start, in: c.in, out: c.out, speed: c.speed, vol: c.vol, mute: false, fadeIn: c.fadeIn, fadeOut: c.fadeOut });
  c.mute = true;
  changed();
  toast('Zvuk je izdvojen na traku Zvuk');
}
async function freezeFrame() {
  const c = findSel(); if (!c) return;
  const e = EL[c.id]; const T = S.T;
  if (!e || T < c._start || T >= c._start + c._len) { toast('Postavi liniju na ovaj klip'); return; }
  const v = e.el;
  if (v.readyState < 2) { toast('Sačekaj da se kadar učita'); return; }
  const k = document.createElement('canvas');
  k.width = v.videoWidth; k.height = v.videoHeight;
  k.getContext('2d').drawImage(v, 0, 0);
  const blob = await new Promise(r => k.toBlob(r, 'image/jpeg', 0.93));
  const m = await addFile(new File([blob], 'zamrznuti kadar.jpg', { type: 'image/jpeg' }));
  if (!m) return;
  const a = S.proj.main, idx = a.indexOf(c);
  const st = c._start;
  const ic2 = mainClip(m.id);
  ic2.dur = 2; ic2.kb = 'none'; ic2.filt = JSON.parse(JSON.stringify(c.filt)); ic2.fit = c.fit; ic2.zoom = c.zoom; ic2.px = c.px; ic2.py = c.py; ic2.rot = c.rot; ic2.flipH = c.flipH; ic2.flipV = c.flipV;
  if (T > st + 0.05 && T < st + c._len - 0.05) {
    const b = JSON.parse(JSON.stringify(c)); b.id = uid();
    const cut = c.in + (T - st) * c.speed; c.out = cut; b.in = cut; b.tr = c.tr; c.tr = { type: 'none', dur: .8 };
    a.splice(idx + 1, 0, ic2, b);
  } else a.splice(idx + 1, 0, ic2);
  S.sel = { list: 'main', id: ic2.id };
  changed();
  toast('Dodan zamrznuti kadar (2 s)');
}
async function snapshotPNG() {
  if (!S.proj) return;
  draw(S.T);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const res = await saveBlob(blob, 'Kadar ' + fmtT(S.T, false).replace(':', '-') + ' ' + Date.now() % 100000 + '.png', 'image/png', 'image');
  savedDialog(res, 'image/png', 'Slika kadra sačuvana');
  reqDraw();
}

/* ---------- dodavanje ---------- */
function newText(over) {
  return Object.assign({
    id: uid(), start: S.T, dur: 4, text: 'Tvoj tekst', font: 'sans-serif', size: 8, color: '#ffffff', color2: '#ffd166', grad: false,
    bold: true, italic: false, align: 'center', lh: 1.2, ls: 0, stroke: '#000000', sw: 8, shadow: true, shColor: '#000000', shBlur: 20,
    bg: false, bgColor: '#000000', bgA: 60, bgR: 20, pad: 35, x: 50, y: 50, rot: 0, op: 100, ain: 'fade', aout: 'fade', ad: 0.6,
    d3: 'none', d3depth: 12, d3color: '#555555', d3ang: 45, fillT: 'none', refl: false, reflA: 30, sw2: 0, stroke2: '#ffffff', tiltX: 0, tiltY: 0,
  }, over || {});
}
function newOverMedia(m) {
  return {
    id: uid(), kind: 'media', mid: m.id, start: S.T, in: 0, out: m.type === 'video' ? m.dur : 0, dur: 5, speed: 1, vol: 100, mute: false, fadeIn: 0, fadeOut: 0,
    x: 50, y: 50, w: 40, rot: 0, op: 100, filt: FILT0(), chroma: { on: false, color: '#00ff00', tol: 30, soft: 25 },
    mask: 'rect', radius: 0, bw: 0, bc: '#ffffff', shadow: false, blend: 'normal', flipH: false, ain: 'fade', aout: 'fade', ad: 0.5,
  };
}
function newShape(shape, over) {
  return Object.assign({
    id: uid(), kind: 'shape', shape, start: S.T, dur: 5, x: 50, y: 50, w: 30, h: 20, rot: 0, op: 100,
    fill: '#ff5a4e', fillA: 100, stroke: '#ffffff', sw: 0, shadow: true, blend: 'normal', flipH: false, ain: 'pop', aout: 'fade', ad: 0.5,
  }, over || {});
}
function addItem(list, it) {
  S.proj[list].push(it);
  S.sel = { list, id: it.id };
  changed();
  openSheet();
}
async function importMain(files) {
  if (!files.length) return;
  toast('Učitavam…');
  const P = S.proj;
  let at = P.main.findIndex(c => S.T >= c._start && S.T < c._start + c._len);
  at = at < 0 ? P.main.length : at + 1;
  let firstId = null;
  for (const f of files) {
    const m = await addFile(f);
    if (!m || m.type === 'audio') { if (m) { P.audio.push({ id: uid(), mid: m.id, start: S.T, in: 0, out: m.dur, speed: 1, vol: 100, mute: false, fadeIn: 0, fadeOut: 0 }); } continue; }
    if (P.autoAspect && !P.main.length && m.w && m.h) {
      const r = m.w / m.h;
      P.aspect = r < 0.7 ? '9:16' : r < 0.9 ? '4:5' : r < 1.1 ? '1:1' : '16:9';
      setCanvasSize(Math.min(P.res, 720));
    }
    const c = mainClip(m.id);
    P.main.splice(at++, 0, c);
    if (!firstId) firstId = c.id;
  }
  changed();
  if (firstId) { layout(); const c = P.main.find(x => x.id === firstId); if (c) { seek(c._start + 0.01); setScrollFromT(); } }
}

const SHAPES = [['rect', 'Pravougaonik'], ['round', 'Zaobljeni'], ['circle', 'Krug'], ['arrow', 'Strelica'], ['line', 'Linija'], ['tri', 'Trokut'], ['star', 'Zvijezda'], ['heart', 'Srce'], ['callout', 'Oblačić']];
const STICKERS = ['★', '♥', '✓', '✗', '➜', '⬅', '⬆', '⬇', '☀', '☾', '☁', '☂', '❄', '✿', '❀', '♪', '♫', '☎', '✈', '⚑', '✉', '⚠', '✚', '☺', '♛', '⚽', '☕', '✂', '⌛', '☪', '۞', '❝', '❞', '✦', '❖', '😀', '😂', '😍', '😎', '🤩', '😢', '👍', '👏', '🙏', '🎉', '🎂', '🎁', '🔥', '❤️', '💯', '⭐', '🌙', '🕌', '📿', '🌹', '⚡', '🎵', '📍', '✅', '❌'];

function clipAtT() { return S.proj.main.find(x => S.T >= x._start && S.T < x._start + x._len) || S.proj.main[S.proj.main.length - 1]; }
function clipTab(tab) {
  const c = clipAtT();
  if (!c) { toast('Prvo dodaj video ili sliku'); return; }
  S.sel = { list: 'main', id: c.id };
  changed(true, false);
  openSheet(tab);
}
function addColorClip() { const c = colorClip(); const P = S.proj; let at = P.main.findIndex(x => S.T >= x._start && S.T < x._start + x._len); at = at < 0 ? P.main.length : at + 1; P.main.splice(at, 0, c); S.sel = { list: 'main', id: c.id }; changed(); openSheet(); }
function addBlur() { addItem('over', { id: uid(), kind: 'blur', mode: 'blur', shape: 'rect', amount: 20, start: S.T, dur: 5, x: 50, y: 50, w: 30, h: 25, rot: 0, op: 100, ain: 'none', aout: 'none', ad: .5 }); }
function moveTool() {
  const it = findSel();
  if (it && (S.sel.list === 'over' || S.sel.list === 'text')) { openSheet('move'); return; }
  const t = S.proj.text.concat(S.proj.over).find(o => S.T >= o.start && S.T < o.start + o._len);
  if (t) { S.sel = { list: S.proj.text.indexOf(t) >= 0 ? 'text' : 'over', id: t.id }; changed(true, false); openSheet('move'); return; }
  toast('Prvo dodaj tekst, sliku ili oblik, pa mu daj kretanje');
}
const TOOLS = [
  ['Dodaj', [
    ['media', 'Mediji', () => $('#fMedia').click()],
    ['layer', 'Slika u slici', () => $('#fOver').click()],
    ['music', 'Muzika', () => $('#fAudio').click()],
    ['mic', 'Snimi glas', recordVoice],
    ['text', 'Tekst', () => addItem('text', newText())],
    ['star', 'Word 3D tekst', () => { const w = WORDART[0]; addItem('text', newText(Object.assign({ text: 'Naslov', size: 12 }, w[2]))); openSheet('word'); }],
    ['sticker', 'Naljepnice', pickSticker],
    ['shape', 'Oblici', pickShape],
    ['edit3', 'Crtanje', () => openDrawEditor(null)],
  ]],
  ['Efekti', [
    ['star', 'Efekti', pickPfx],
    ['film', 'Video efekt', () => clipTab('fx')],
    ['color', 'Filteri', () => clipTab('filt')],
    ['trans', 'Prelazi', () => clipTab('trans')],
    ['gear', 'Okviri', pickFrame],
    ['blur', 'Zamagli dio', addBlur],
    ['color', 'Pozadine', pickBackground],
  ]],
  ['Corel alati', [
    ['play', 'Brzi projekat', instantProject],
    ['layer', 'Podijeljeni ekran', splitScreen],
    ['zoom', 'Zum i pomak', zoomPan],
    ['right', 'Kretanje', moveTool],
    ['detach', 'Audio filteri', () => { const a = S.proj.audio[0]; if (a) { S.sel = { list: 'audio', id: a.id }; changed(true, false); openSheet('vol'); } else clipTab('vol'); }],
  ]],
  ['Projekat', [
    ['gear', 'Format', projectSettings],
    ['cam', 'Slika kadra', snapshotPNG],
    ['open', 'Izvezi video', exportDialog],
  ]],
];
function allTools() {
  const d = dialog(`<h2>Svi alati</h2>${TOOLS.map(([g, list], gi) => `<div class="sec">${g}</div><div class="grid">${list.map(([i, l], k) => `<button data-g="${gi}" data-k="${k}">${ic(i)}${l}</button>`).join('')}</div>`).join('')}
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="atX">Zatvori</button></div>`);
  d.querySelector('#atX').onclick = closeDialog;
  d.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { closeDialog(); TOOLS[+b.dataset.g][1][+b.dataset.k][2](); });
}
function toolsInit() {
  const flat = [];
  TOOLS.forEach(([, l]) => l.forEach(t => flat.push(t)));
  $('#tools').innerHTML = `<button class="allb" data-k="-1">${ic('blur')}Svi alati</button>` + flat.map(([i, l], k) => `<button data-k="${k}">${ic(i)}${l}</button>`).join('');
  $('#tools').querySelectorAll('button').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (k < 0) allTools(); else flat[k][2](); });
}
function zoomPan() {
  const c = S.proj.main.find(x => S.T >= x._start && S.T < x._start + x._len);
  if (!c) { toast('Postavi liniju na video klip'); return; }
  c.zp.on = true;
  S.sel = { list: 'main', id: c.id };
  changed();
  openSheet('anim');
}
function pickShape() {
  const d = dialog(`<h2>Oblici i oznake</h2><div class="grid">${SHAPES.map(([k, l]) => `<button data-s="${k}"><canvas width="120" height="75" data-c="${k}"></canvas>${l}</button>`).join('')}
    <button data-s="hl"><canvas width="120" height="75" data-c="hl"></canvas>Marker</button><button data-s="frame"><canvas width="120" height="75" data-c="frame"></canvas>Okvir</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="shX">Zatvori</button></div>`);
  d.querySelectorAll('canvas').forEach(c => {
    const x = c.getContext('2d'), k = c.dataset.c;
    x.translate(60, 37);
    if (k === 'hl') { x.fillStyle = 'rgba(255,230,0,.6)'; x.fillRect(-45, -14, 90, 28); return; }
    if (k === 'frame') { x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(-45, -28, 90, 56); return; }
    shapePath(x, k, 80, 52); x.fillStyle = '#ff5a4e'; x.fill();
  });
  d.querySelector('#shX').onclick = closeDialog;
  d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const k = b.dataset.s; closeDialog();
    if (k === 'hl') addItem('over', newShape('rect', { fill: '#ffe600', fillA: 45, blend: 'multiply', shadow: false, w: 40, h: 10, ain: 'fade' }));
    else if (k === 'frame') addItem('over', newShape('rect', { fillA: 0, sw: 20, stroke: '#ffffff', shadow: false, w: 40, h: 30 }));
    else addItem('over', newShape(k, k === 'line' ? { h: 10, fill: '#ffffff' } : k === 'callout' ? { fill: '#ffffff', w: 32, h: 24 } : k === 'circle' ? { w: 20, h: 35 } : {}));
  });
}
function pickSticker() {
  const d = dialog(`<h2>Naljepnice</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(52px,1fr))">${STICKERS.map((s, i) => `<button data-i="${i}" style="font-size:28px;min-height:56px">${s}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button id="stX">Zatvori</button></div>`);
  d.querySelector('#stX').onclick = closeDialog;
  d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    closeDialog();
    addItem('text', newText({ text: STICKERS[+b.dataset.i], size: 18, bold: false, sw: 0, shadow: true, shBlur: 15, color: '#ffd166', ain: 'pop', aout: 'zoom' }));
  });
}

/* ---------- snimanje glasa ---------- */
async function recordVoice() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Snimanje nije podržano'); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { toast('Nema dozvole za mikrofon'); return; }
  const T0r = S.T;
  const d = dialog(`<h2>Snimanje glasa</h2><div class="mut">Glas se dodaje od mjesta crvene linije (${fmtT(T0r)}). Video se pušta bez zvuka dok snimaš.</div>
    <div style="font-size:34px;text-align:center;margin:14px 0;font-variant-numeric:tabular-nums" id="rvT">00:00.0</div>
    <label class="row" style="margin-bottom:10px"><input type="checkbox" id="rvPlay" checked> Puštaj video dok snimam</label>
    <div class="row" style="justify-content:flex-end"><button id="rvX">Odustani</button><button class="pri" id="rvGo">${ic('mic')} Snimaj</button></div>`, () => { stop(true); });
  let rec = null, chunks = [], t0 = 0, iv = 0, cancel = false;
  const stop = c => {
    cancel = !!c;
    clearInterval(iv);
    if (rec && rec.state !== 'inactive') rec.stop();
    else stream.getTracks().forEach(t => t.stop());
    if (S.playing) pause();
    if (master) master.gain.value = 1;
  };
  d.querySelector('#rvX').onclick = () => closeDialog();
  d.querySelector('#rvGo').onclick = () => {
    if (rec) { dlgClose = null; stop(false); closeDialog(); return; }
    rec = new MediaRecorder(stream);
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      if (cancel || !chunks.length) return;
      const type = (rec.mimeType || 'audio/webm').split(';')[0];
      const f = new File(chunks, 'Glas ' + new Date().toLocaleTimeString('bs') + (type.includes('ogg') ? '.ogg' : type.includes('mp4') ? '.m4a' : '.webm'), { type });
      const m = await addFile(f);
      if (!m) return;
      if (!m.dur || !isFinite(m.dur)) m.dur = (Date.now() - t0) / 1000;
      S.proj.audio.push({ id: uid(), mid: m.id, start: T0r, in: 0, out: m.dur, speed: 1, vol: 100, mute: false, fadeIn: 0, fadeOut: 0 });
      changed();
      toast('Glas je dodan');
    };
    rec.start(500);
    t0 = Date.now();
    d.querySelector('#rvGo').innerHTML = 'Zaustavi';
    if (d.querySelector('#rvPlay').checked && S.proj.main.length) { ensureAudio(); if (master) master.gain.value = 0; play(); }
    iv = setInterval(() => { const e = $('#rvT'); if (e) e.textContent = fmtT((Date.now() - t0) / 1000); }, 100);
  };
}

/* ---------- format projekta ---------- */
function projectSettings() {
  const P = S.proj;
  const AS = [['16:9', 'Široko 16:9'], ['9:16', 'Uspravno 9:16'], ['1:1', 'Kvadrat 1:1'], ['4:5', 'Objava 4:5'], ['4:3', 'Klasično 4:3'], ['21:9', 'Kino 21:9']];
  const d = dialog(`<h2>Format projekta</h2>
    <div class="ctl"><label>Naziv projekta</label><input id="psN" value="${esc(P.name)}"></div>
    <div class="sec">Omjer slike</div><div class="chips" id="psA">${AS.map(([k, l]) => `<button data-v="${k}" class="${P.aspect === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="sec">Pozadina kad se video ne uklapa</div><div class="chips" id="psB">${[['blur', 'Zamućena'], ['black', 'Crna'], ['color', 'Boja']].map(([k, l]) => `<button data-v="${k}" class="${P.bg === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px"><input type="color" id="psC" value="${P.bgColor}"><span class="mut">Boja pozadine</span></div>
    <div class="sec">Svi klipovi</div>
    <div class="row wrap"><button id="psFit">Uklopi sve</button><button id="psFill">Popuni sve</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="pri" id="psOk">Gotovo</button></div>`);
  d.querySelector('#psA').onclick = e => { const b = e.target.closest('button'); if (!b) return; P.aspect = b.dataset.v; P.autoAspect = false; d.querySelectorAll('#psA button').forEach(x => x.classList.toggle('on', x === b)); setCanvasSize(Math.min(P.res, 720)); changed(); };
  d.querySelector('#psB').onclick = e => { const b = e.target.closest('button'); if (!b) return; P.bg = b.dataset.v; d.querySelectorAll('#psB button').forEach(x => x.classList.toggle('on', x === b)); changed(false); };
  d.querySelector('#psC').oninput = e => { P.bgColor = e.target.value; P.bg = 'color'; changed(false); };
  d.querySelector('#psFit').onclick = () => { P.main.forEach(c => c.fit = 'fit'); changed(false); toast('Svi klipovi uklopljeni'); };
  d.querySelector('#psFill').onclick = () => { P.main.forEach(c => c.fit = 'fill'); changed(false); toast('Svi klipovi popunjavaju kadar'); };
  d.querySelector('#psOk').onclick = () => { P.name = d.querySelector('#psN').value.trim() || P.name; closeDialog(); changed(false); };
}

/* ---------- izvoz ---------- */
function exportDialog() {
  if (!S.proj || !S.total) { toast('Prvo dodaj video ili slike'); return; }
  pause();
  const fm = bestMime();
  if (!fm.length) { toast('Ovaj uređaj ne podržava izvoz videa'); return; }
  if (IS_WIN && NT.canTranscode && NT.canTranscode() && !fm.some(x => x[0] === 'mp4')) fm.unshift(['mp4', fm[0][1], 'tc']);
  const P = S.proj;
  const o = { fmt: fm[0][0], res: 720, fps: P.fps || 30, q: 'hi', mute: true, name: P.name.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'Video' };
  const Q = { lo: ['Niska', 0.06], mid: ['Srednja', 0.1], hi: ['Visoka', 0.16], max: ['Najveća', 0.26] };
  const vbr = () => { const [w, h] = dims(P, o.res); return Math.round(w * h * o.fps * Q[o.q][1]); };
  const chips = (id, arr, key) => `<div class="chips" data-g="${key}">${arr.map(([v, l]) => `<button data-v="${v}" class="${String(o[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const d = dialog(`<h2>Izvoz videa</h2>
    <div class="ctl"><label>Naziv datoteke</label><input id="exN" value="${esc(o.name)}"></div>
    <div class="sec">Format</div>${chips('f', fm.map(([e]) => [e, e.toUpperCase()]), 'fmt')}
    <div class="sec">Rezolucija</div>${chips('r', [[360, '360p'], [480, '480p'], [720, '720p HD'], [1080, '1080p Full HD'], [1440, '1440p 2K']], 'res')}
    <div class="sec">Sličica u sekundi</div>${chips('p', [[24, '24'], [25, '25'], [30, '30'], [50, '50'], [60, '60']], 'fps')}
    <div class="sec">Kvalitet</div>${chips('q', Object.entries(Q).map(([k, v]) => [k, v[0]]), 'q')}
    <div class="sec">Gdje spremiti</div><div id="exLoc"></div>
    <label class="row" style="margin-top:12px"><input type="checkbox" id="exM" checked> Utišaj zvučnik tokom izvoza</label>
    <div class="mut" id="exEst" style="margin-top:10px"></div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button id="exX">Odustani</button><button class="pri" id="exGo">Izvezi</button></div>`);
  const est = () => {
    const [w, h] = dims(P, o.res);
    const mb = (vbr() + 192000) * S.total / 8 / 1048576;
    d.querySelector('#exEst').textContent = `${w}×${h}, oko ${mb.toFixed(0)} MB, trajanje izvoza oko ${fmtT(S.total, false)} (snima se u stvarnom vremenu). Sprema se u: ${locLabel('video', LOC.get('video'))}`;
  };
  est();
  locPicker(d.querySelector('#exLoc'), 'video', est);
  d.querySelectorAll('[data-g]').forEach(g => g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = g.dataset.g; o[k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
    g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    est();
  });
  d.querySelector('#exX').onclick = closeDialog;
  d.querySelector('#exGo').onclick = () => {
    o.name = cleanName(d.querySelector('#exN').value) || 'Video';
    o.mute = d.querySelector('#exM').checked;
    const pick = fm.find(x => x[0] === o.fmt);
    o.mime = pick[1];
    o.tc = pick[2] === 'tc';
    o.ext = o.fmt;
    o.vbr = vbr();
    P.fps = o.fps;
    closeDialog();
    runExport(o);
  };
}

/* ---------- panel (donji list) ---------- */
let sheetOpen = false, curTab = null;
function closeSheet() { sheetOpen = false; $('#sheet').classList.remove('open'); }
function openSheet(tab) {
  const it = findSel(); if (!it) return;
  const tabs = tabsFor(S.sel.list, it);
  if (tab && tabs.find(t => t[0] === tab)) curTab = tab;
  else if (!tabs.find(t => t[0] === curTab)) curTab = tabs[0][0];
  sheetOpen = true;
  $('#sheet').classList.add('open');
  $('#stitle').textContent = { main: 'Klip', over: { shape: 'Oblik', blur: 'Zamućenje', fx: 'Efekt', frame: 'Okvir', draw: 'Crtež' }[it.kind] || 'Sloj', text: 'Tekst', audio: 'Zvuk' }[S.sel.list];
  $('#stabs').innerHTML = tabs.map(([k, l]) => `<button data-t="${k}" class="${k === curTab ? 'on' : ''}">${l}</button>`).join('');
  $('#stabs').querySelectorAll('button').forEach(b => b.onclick = () => { curTab = b.dataset.t; openSheet(); });
  const body = $('#sbody');
  body.innerHTML = '';
  build(body, it, tabs.find(t => t[0] === curTab)[2]);
}
function refreshSheet() { if (sheetOpen) { const y = $('#sbody').scrollTop; openSheet(); $('#sbody').scrollTop = y; } }

const SWATCH = ['#ffffff', '#000000', '#ff5a4e', '#ffd166', '#2ec4b6', '#5aa9ff', '#8f7cff', '#ff7ac6', '#06d6a0', '#f77f00', '#1d3557', '#e9c46a'];
function build(body, obj, specs) {
  for (const sp of specs) {
    const w = document.createElement('div');
    w.className = 'ctl';
    let val = sp.k ? getP(obj, sp.k) : null;
    if (sp.k && val == null) {
      if (sp.t === 'range') val = sp.def != null ? sp.def : clamp(1, sp.min, sp.max);
      else if (sp.t === 'color') val = sp.def || '#ffd166';
      else if (sp.t === 'chips' || sp.t === 'sel') val = sp.o[0][0];
      else if (sp.t === 'text') val = '';
    }
    const set = v => { setP(obj, sp.k, v); if (sp.on) sp.on(v, obj); changed(!!sp.tl, true); };
    switch (sp.t) {
      case 'sec': w.className = 'sec'; w.textContent = sp.l; break;
      case 'note': w.className = 'mut'; w.textContent = sp.l; break;
      case 'range': {
        const fmt = v => sp.f ? sp.f(v) : (Math.round(v * 100) / 100) + (sp.u || '');
        w.innerHTML = `<label>${esc(sp.l)}<em>${esc(fmt(val))}</em></label><input type="range" min="${sp.min}" max="${sp.max}" step="${sp.step || 1}" value="${val}">`;
        const inp = w.querySelector('input'), em = w.querySelector('em');
        inp.oninput = () => { const v = +inp.value; em.textContent = fmt(v); setP(obj, sp.k, v); if (sp.on) sp.on(v, obj); changed(false, false); };
        inp.onchange = () => { changed(true, true); };
        break;
      }
      case 'chips': {
        w.innerHTML = (sp.l ? `<label>${esc(sp.l)}</label>` : '') + `<div class="chips">${sp.o.map(([v, l]) => `<button data-v="${esc(v)}" class="${String(val) === String(v) ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
        w.querySelectorAll('button').forEach(b => b.onclick = () => {
          const raw = b.dataset.v; const v = typeof val === 'number' ? +raw : raw === 'true' ? true : raw === 'false' ? false : raw;
          set(v); w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); if (sp.re) refreshSheet();
        });
        break;
      }
      case 'sel': {
        w.innerHTML = `<label>${esc(sp.l)}</label><select>${sp.o.map(([v, l]) => `<option value="${esc(v)}"${String(val) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
        const s = w.querySelector('select');
        if (sp.font) s.querySelectorAll('option').forEach(o => o.style.fontFamily = o.value);
        s.onchange = () => set(s.value);
        break;
      }
      case 'color': {
        w.innerHTML = `<label>${esc(sp.l)}</label><div class="row"><input type="color" value="${val}"><div class="sw">${SWATCH.map(c => `<button data-c="${c}" style="background:${c}"></button>`).join('')}</div></div>`;
        const inp = w.querySelector('input');
        inp.oninput = () => { setP(obj, sp.k, inp.value); if (sp.on) sp.on(inp.value, obj); changed(false, false); };
        inp.onchange = () => changed(true, true);
        w.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { inp.value = b.dataset.c; set(b.dataset.c); });
        break;
      }
      case 'chk': {
        w.innerHTML = `<label class="row" style="justify-content:flex-start;color:var(--ink);font-size:15px"><input type="checkbox"${val ? ' checked' : ''}> ${esc(sp.l)}</label>`;
        const c = w.querySelector('input'); c.onchange = () => set(c.checked);
        break;
      }
      case 'text': {
        w.innerHTML = `<label>${esc(sp.l)}</label><textarea>${esc(val)}</textarea>`;
        const ta = w.querySelector('textarea');
        ta.oninput = () => { setP(obj, sp.k, ta.value); changed(false, true); };
        break;
      }
      case 'btns': {
        w.innerHTML = `<div class="row wrap">${sp.b.map(([l], i) => `<button data-i="${i}">${esc(l)}</button>`).join('')}</div>`;
        w.querySelectorAll('button').forEach(b => b.onclick = () => { sp.b[+b.dataset.i][1](obj); changed(true, true); refreshSheet(); });
        break;
      }
      case 'grid': {
        w.innerHTML = `<div class="grid">${sp.o.map(([v, l]) => `<button data-v="${esc(v)}" class="${(sp.cur ? sp.cur(obj) : val) === v ? 'on' : ''}">${sp.prev ? `<canvas width="128" height="80" data-p="${esc(v)}"></canvas>` : ''}${esc(l)}</button>`).join('')}</div>`;
        w.querySelectorAll('button').forEach(b => b.onclick = () => {
          if (sp.pick) sp.pick(obj, b.dataset.v); else setP(obj, sp.k, b.dataset.v);
          changed(true, true);
          w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
          if (sp.re) refreshSheet();
        });
        if (sp.prev) w.querySelectorAll('canvas').forEach(c => sp.prev(c, c.dataset.p, obj));
        break;
      }
    }
    body.appendChild(w);
  }
}

/* --- pregledi filtera i prelaza --- */
function previewFilter(c, key, it) {
  const x = c.getContext('2d');
  const m = it.mid ? S.media[it.mid] : null;
  const f = FILT0(); applyPreset(f, key);
  x.filter = cssFilter(f, 128);
  if (m && m.thumb) {
    const img = new Image(); img.onload = () => { x.drawImage(img, 0, 0, 128, 80); x.filter = 'none'; vig(); }; img.src = m.thumb;
  } else { const g = x.createLinearGradient(0, 0, 128, 80); g.addColorStop(0, '#5aa9ff'); g.addColorStop(1, '#ff5a4e'); x.fillStyle = g; x.fillRect(0, 0, 128, 80); x.filter = 'none'; vig(); }
  function vig() {
    if (f.temp) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = Math.abs(f.temp) / 70; x.fillStyle = f.temp > 0 ? '#ff8a1e' : '#1e8cff'; x.fillRect(0, 0, 128, 80); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    if (f.vig) { const g = x.createRadialGradient(64, 40, 20, 64, 40, 76); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${f.vig / 100})`); x.fillStyle = g; x.fillRect(0, 0, 128, 80); }
  }
}
function previewClipFx(c, key, it) {
  const x = c.getContext('2d');
  const m = it.mid ? S.media[it.mid] : null;
  const go = img => {
    if (img) x.drawImage(img, 0, 0, 128, 80);
    else { const g = x.createLinearGradient(0, 0, 128, 80); g.addColorStop(0, '#5aa9ff'); g.addColorStop(1, '#ff5a4e'); x.fillStyle = g; x.fillRect(0, 0, 128, 80); }
    if (key !== 'none') try { clipFx(x, { fx: key, fxA: 85, fxColor: it.fxColor }, 1.3); } catch (e) { }
  };
  if (m && m.thumb) { const img = new Image(); img.onload = () => go(img); img.src = m.thumb; } else go(null);
}
function previewTrans(c, key) {
  const x = c.getContext('2d');
  x.fillStyle = '#5aa9ff'; x.fillRect(0, 0, 128, 80);
  x.fillStyle = '#ff5a4e';
  const p = 0.5;
  switch (key) {
    case 'none': x.fillStyle = '#333'; x.fillRect(0, 0, 128, 80); break;
    case 'fade': case 'blur': case 'flash': x.globalAlpha = .5; x.fillRect(0, 0, 128, 80); break;
    case 'black': x.fillStyle = '#000'; x.fillRect(0, 0, 128, 80); break;
    case 'white': x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 80); break;
    case 'slideL': case 'wipeL': x.fillRect(64, 0, 64, 80); break;
    case 'slideR': case 'wipeR': x.fillRect(0, 0, 64, 80); break;
    case 'slideU': x.fillRect(0, 40, 128, 40); break;
    case 'slideD': case 'wipeD': x.fillRect(0, 0, 128, 40); break;
    case 'circle': x.beginPath(); x.arc(64, 40, 28, 0, 7); x.fill(); break;
    case 'zoom': case 'zoomOut': x.fillRect(32, 20, 64, 40); break;
    case 'spin': x.translate(64, 40); x.rotate(.5); x.fillRect(-30, -20, 60, 40); break;
    case 'split': x.fillRect(32, 0, 64, 80); break;
    case 'diag': x.beginPath(); x.moveTo(0, 0); x.lineTo(110, 0); x.lineTo(0, 80); x.fill(); break;
    case 'pixel': for (let i = 0; i < 128; i += 16) for (let j = 0; j < 80; j += 16) { x.fillStyle = (i + j) % 32 ? '#ff5a4e' : '#5aa9ff'; x.fillRect(i, j, 16, 16); } break;
    case 'clock': x.beginPath(); x.moveTo(64, 40); x.arc(64, 40, 90, -Math.PI / 2, Math.PI * 0.6); x.fill(); break;
    case 'blinds': for (let i = 0; i < 8; i++) x.fillRect(0, i * 10, 128, 5); break;
    case 'blindsV': for (let i = 0; i < 8; i++) x.fillRect(i * 16, 0, 8, 80); break;
    case 'checker': case 'bars': for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) if (rnd(i * 10 + j) < .5) x.fillRect(i * 8, key === 'bars' ? 0 : j * 8, 8, key === 'bars' ? 80 : 8); break;
    case 'diamond': x.beginPath(); x.moveTo(64, 5); x.lineTo(110, 40); x.lineTo(64, 75); x.lineTo(18, 40); x.fill(); break;
    case 'iris': x.beginPath(); x.ellipse(64, 40, 44, 28, 0, 0, 7); x.fill(); break;
    case 'heartT': case 'starT': x.translate(64, 42); shapePath(x, key === 'heartT' ? 'heart' : 'star', 70, 64); x.fill(); break;
    case 'doors': x.fillRect(0, 0, 40, 80); x.fillRect(88, 0, 40, 80); break;
    case 'barn': x.fillRect(0, 0, 128, 25); x.fillRect(0, 55, 128, 25); break;
    case 'flip': case 'cube': case 'page': x.fillRect(20, 10, 60, 60); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(80, 10, 30, 60); break;
    case 'zoomRot': x.translate(64, 40); x.rotate(.8); x.fillRect(-25, -18, 50, 36); break;
    case 'push': x.fillRect(64, 0, 64, 80); x.fillStyle = '#fff'; x.fillRect(62, 0, 4, 80); break;
    case 'whip': x.filter = 'blur(4px)'; x.fillRect(30, 0, 98, 80); break;
    case 'glitchT': for (let i = 0; i < 8; i++) x.fillRect(rnd(i) * 40, i * 10, 88, 6); break;
  }
  void p;
}

/* --- kartice po vrsti stavke --- */
const FONTS = [['sans-serif', 'Obični'], ['serif', 'Serif'], ['monospace', 'Mašina'], ['Roboto', 'Roboto'], ['sans-serif-condensed', 'Uski'], ['sans-serif-light', 'Tanki'], ['sans-serif-black', 'Debeli'], ['sans-serif-smallcaps', 'Mala velika'], ['Noto Serif', 'Noto Serif'], ['cursive', 'Rukopis'], ['Dancing Script', 'Dancing Script'], ['casual', 'Opušteni'], ['Coming Soon', 'Coming Soon'], ['Cutive Mono', 'Cutive Mono'], ['Carrois Gothic SC', 'Carrois Gothic'], ['serif-monospace', 'Pisaća mašina'], ['fantasy', 'Ukrasni'], ['Georgia', 'Georgia'], ['Impact', 'Impact']];
const TSTYLES = [
  ['title', 'Naslov', { font: 'sans-serif-black', bold: true, size: 10, color: '#ffffff', sw: 12, stroke: '#000000', shadow: true, bg: false, grad: false }],
  ['sub', 'Titl', { font: 'sans-serif', bold: false, size: 5, color: '#ffffff', sw: 0, shadow: false, bg: true, bgColor: '#000000', bgA: 60, bgR: 20, y: 86, grad: false }],
  ['ysub', 'Žuti titl', { font: 'sans-serif', size: 5.5, bold: true, color: '#ffd166', sw: 12, stroke: '#000000', bg: false, y: 86, grad: false }],
  ['neon', 'Neon', { color: '#ffffff', shadow: true, shColor: '#ff2fd6', shBlur: 80, sw: 0, bold: true, bg: false, grad: false }],
  ['quote', 'Citat', { font: 'serif', italic: true, bold: false, size: 6, color: '#ffffff', bg: false, sw: 0, shadow: true, shColor: '#000000', grad: false }],
  ['box', 'Okvir', { bg: true, bgColor: '#ff5a4e', bgA: 100, bgR: 40, color: '#ffffff', bold: true, sw: 0, shadow: false, grad: false }],
  ['gold', 'Zlatni', { grad: true, color: '#fff3b0', color2: '#d4a017', bold: true, sw: 6, stroke: '#4a3000', shadow: true, shColor: '#000000', bg: false }],
  ['type', 'Kucanje', { font: 'monospace', ain: 'type', color: '#e9ffe9', bg: true, bgColor: '#000000', bgA: 70, sw: 0, shadow: false, grad: false }],
  ['hand', 'Rukopis', { font: 'cursive', bold: false, size: 10, color: '#ffffff', sw: 0, shadow: true, shColor: '#000000', bg: false, grad: false }],
  ['lower', 'Ime i prezime', { font: 'sans-serif', size: 5, bold: true, color: '#ffffff', bg: true, bgColor: '#1d3557', bgA: 90, bgR: 0, x: 28, y: 80, align: 'left', ain: 'slideR', aout: 'slideL', sw: 0, shadow: false, grad: false }],
];
const SPEEDS = [[0.25, '0,25×'], [0.5, '0,5×'], [0.75, '0,75×'], [1, '1×'], [1.5, '1,5×'], [2, '2×'], [3, '3×'], [4, '4×']];
const pct = v => Math.round(v) + '%';
const sec = v => (Math.round(v * 100) / 100).toFixed(2) + ' s';
const deg = v => Math.round(v) + '°';

function colorTabs(full) {
  const a = [
    { t: 'range', l: 'Svjetlina', k: 'filt.bri', min: -100, max: 100 },
    { t: 'range', l: 'Kontrast', k: 'filt.con', min: -100, max: 100 },
    { t: 'range', l: 'Zasićenost', k: 'filt.sat', min: -100, max: 200 },
    { t: 'range', l: 'Nijansa', k: 'filt.hue', min: -180, max: 180, f: deg },
    { t: 'range', l: 'Zamućenje', k: 'filt.blur', min: 0, max: 50 },
    { t: 'range', l: 'Crno-bijelo', k: 'filt.gray', min: 0, max: 100, f: pct },
    { t: 'range', l: 'Sepija', k: 'filt.sep', min: 0, max: 100, f: pct },
    { t: 'range', l: 'Negativ', k: 'filt.inv', min: 0, max: 100, f: pct },
  ];
  if (full) a.splice(4, 0,
    { t: 'range', l: 'Temperatura (hladno ↔ toplo)', k: 'filt.temp', min: -100, max: 100 },
    { t: 'range', l: 'Izblijedjelo', k: 'filt.fade', min: 0, max: 100 },
    { t: 'range', l: 'Vinjeta', k: 'filt.vig', min: 0, max: 100 });
  a.push({ t: 'range', l: 'Prozirnost', k: 'filt.op', min: 0, max: 100, f: pct });
  a.push({ t: 'btns', b: [['Poništi boje', o => { const op = o.filt.op; o.filt = FILT0(); o.filt.op = op; o.preset = 'none'; }]] });
  return a;
}
function filterTab() {
  return [{ t: 'grid', o: PRESETS.map(p => [p[0], p[1]]), cur: o => o.preset || 'none', pick: (o, v) => { o.preset = v; applyPreset(o.filt, v); }, prev: previewFilter }];
}
function animTab() {
  return [
    { t: 'chips', l: 'Ulaz', k: 'ain', o: ANIM_IN },
    { t: 'chips', l: 'Izlaz', k: 'aout', o: ANIM_OUT },
    { t: 'range', l: 'Trajanje animacije', k: 'ad', min: 0.2, max: 3, step: 0.1, f: sec },
  ];
}
function kfMirror(v, o) { if (o.kf && o.kf.length) kfSet(o, S.T - o.start, { x: o.x, y: o.y, rot: o.rot || 0, op: o.op == null ? 100 : o.op }); }
function moveTab(it) {
  it._ksc = it.kf && it.kf.length ? effOf(it, S.T).sc : 1;
  const a = [
    { t: 'sec', l: 'Stalna animacija (dok traje)' },
    { t: 'chips', k: 'loop', o: LOOPS },
    { t: 'range', l: 'Brzina animacije', k: 'lsp', min: 0.2, max: 4, step: 0.1, f: v => v.toFixed(1) + '×' },
    { t: 'sec', l: 'Putanja kretanja (ključni kadrovi)' },
    { t: 'grid', o: PATHS, pick: (o, v) => { o._len = itemLen(o); kfPreset(o, v); }, re: true },
    { t: 'note', l: (it.kf && it.kf.length ? `Ključnih kadrova: ${it.kf.length}. ` : 'Nema ključnih kadrova. ') + 'Postavi crvenu liniju, pomjeri stavku prstom na pregledu i ona se tu zapamti. Između tačaka kretanje je glatko.' },
    { t: 'btns', b: [['Dodaj tačku ovdje', o => { o._len = itemLen(o); kfSet(o, S.T - o.start, {}); toast('Tačka dodana na ' + fmtT(S.T - o.start)); }], ['Obriši tačku ovdje', o => { if (!o.kf) return; const t = S.T - o.start; const i = o.kf.findIndex(k => Math.abs(k.t - t) < 0.15); if (i >= 0) o.kf.splice(i, 1); else toast('Nema tačke na ovom mjestu'); }], ['Obriši sve tačke', o => { o.kf = []; }]] },
    { t: 'chips', l: 'Kretanje između tačaka', k: 'kfEase', o: [['ease', 'Glatko'], ['linear', 'Ravnomjerno']] },
  ];
  if (it.kf && it.kf.length) {
    a.push({ t: 'range', l: 'Veličina u ovoj tački', k: '_ksc', min: 0.05, max: 4, step: 0.05, f: v => Math.round(v * 100) + '%', on: (v, o) => { kfSet(o, S.T - o.start, { sc: v }); } });
    a.push({ t: 'btns', b: it.kf.map(k => [fmtT(k.t), o => { seek(o.start + k.t + 0.001); setScrollFromT(); }]) });
  }
  return a;
}
function timeTab(it) {
  const m = it.mid ? S.media[it.mid] : null;
  const a = [{ t: 'range', l: 'Početak na liniji', k: 'start', min: 0, max: Math.max(10, Math.ceil(S.total + 10)), step: 0.05, f: sec, tl: true }];
  if (m && m.type !== 'image') {
    a.push({ t: 'range', l: 'Od (u datoteci)', k: 'in', min: 0, max: m.dur, step: 0.05, f: sec, on: (v, o) => { if (o.out < v + 0.1) o.out = Math.min(m.dur, v + 0.1); } });
    a.push({ t: 'range', l: 'Do (u datoteci)', k: 'out', min: 0, max: m.dur, step: 0.05, f: sec, on: (v, o) => { if (v < o.in + 0.1) o.out = o.in + 0.1; } });
  } else a.push({ t: 'range', l: 'Trajanje', k: 'dur', min: 0.2, max: 60, step: 0.1, f: sec });
  a.push({ t: 'btns', b: [['Počni na crvenoj liniji', o => { o.start = S.T; }], ['Završi na crvenoj liniji', o => { const e = S.T; if (e > o.start + 0.1) { if (m && m.type !== 'image') o.out = Math.min(m.dur, o.in + (e - o.start) * (o.speed || 1)); else o.dur = e - o.start; } }]] });
  return a;
}
function posTab(it, hasH) {
  const a = [
    { t: 'range', l: 'Vodoravno', k: 'x', min: -20, max: 120, step: 0.5, f: pct },
    { t: 'range', l: 'Uspravno', k: 'y', min: -20, max: 120, step: 0.5, f: pct },
  ];
  a.forEach(q => q.on = kfMirror);
  if (it.w != null) a.push({ t: 'range', l: hasH ? 'Širina' : 'Veličina', k: 'w', min: 3, max: 150, step: 0.5, f: pct });
  if (hasH) a.push({ t: 'range', l: 'Visina', k: 'h', min: 2, max: 150, step: 0.5, f: pct });
  if (it.size != null) a.push({ t: 'range', l: 'Veličina slova', k: 'size', min: 1, max: 40, step: 0.25 });
  a.push({ t: 'range', l: 'Rotacija', k: 'rot', min: -180, max: 180, f: deg, on: kfMirror });
  a.push({ t: 'range', l: 'Prozirnost', k: 'op', min: 0, max: 100, f: pct, on: kfMirror });
  a.push({ t: 'btns', b: [['Sredina', o => { o.x = 50; o.y = 50; }], ['Gore', o => { o.y = 14; }], ['Dolje', o => { o.y = 86; }], ['Lijevo', o => { o.x = 22; }], ['Desno', o => { o.x = 78; }]] });
  if (it.kind === 'media') a.push({ t: 'btns', b: [['Preko cijelog ekrana', o => { o.x = 50; o.y = 50; o.w = 100; }], ['Ugao (slika u slici)', o => { o.w = 32; o.x = 80; o.y = 78; o.radius = 10; o.bw = 6; }], ['Zrcali', o => { o.flipH = !o.flipH; }]] });
  return a;
}

function tabsFor(list, it) {
  const m = it.mid ? S.media[it.mid] : null;
  const isVid = m && m.type === 'video';
  if (list === 'main') {
    const T = [];
    if (it.kind === 'color') {
      T.push(['col', 'Boja', [
        { t: 'color', l: 'Boja', k: 'color' }, { t: 'chk', l: 'Prelaz boja (gradijent)', k: 'grad' }, { t: 'color', l: 'Druga boja', k: 'color2' },
        { t: 'range', l: 'Trajanje', k: 'dur', min: 0.2, max: 60, step: 0.1, f: sec, tl: true },
        { t: 'chips', l: 'Uzorak (koristi drugu boju)', k: 'pat', o: PATTERNS },
        { t: 'note', l: 'Dodaj tekst preko ove pozadine za naslovnu ili završnu karticu.' },
      ]]);
    } else if (isVid) {
      T.push(['trim', 'Izreži', [
        { t: 'range', l: 'Početak', k: 'in', min: 0, max: m.dur, step: 0.05, f: sec, on: (v, o) => { if (o.out < v + 0.1) o.out = Math.min(m.dur, v + 0.1); } },
        { t: 'range', l: 'Kraj', k: 'out', min: 0, max: m.dur, step: 0.05, f: sec, on: (v, o) => { if (v < o.in + 0.1) o.out = o.in + 0.1; } },
        { t: 'btns', b: [['Odreži sve prije linije', o => { if (S.T > o._start && S.T < o._start + o._len) o.in = o.in + (S.T - o._start) * o.speed; }], ['Odreži sve poslije linije', o => { if (S.T > o._start && S.T < o._start + o._len) o.out = o.in + (S.T - o._start) * o.speed; }], ['Vrati cijeli', o => { o.in = 0; o.out = m.dur; }]] },
        { t: 'note', l: 'Možeš i povući bijele ručke na krajevima klipa na liniji.' },
      ]]);
      T.push(['speed', 'Brzina', [
        { t: 'chips', l: 'Brzo biranje', k: 'speed', o: SPEEDS, re: true },
        { t: 'range', l: 'Brzina', k: 'speed', min: 0.1, max: 8, step: 0.05, f: v => v.toFixed(2) + '×' },
        { t: 'note', l: 'Usporeno ispod 1×, ubrzano iznad 1×.' },
      ]]);
      T.push(['vol', 'Zvuk', [
        { t: 'range', l: 'Jačina', k: 'vol', min: 0, max: 200, f: pct },
        { t: 'chk', l: 'Bez zvuka', k: 'mute', tl: true },
        { t: 'range', l: 'Postepeno pojačavanje', k: 'fadeIn', min: 0, max: 5, step: 0.1, f: sec },
        { t: 'range', l: 'Postepeno utišavanje', k: 'fadeOut', min: 0, max: 5, step: 0.1, f: sec },
        { t: 'chips', l: 'Audio filter', k: 'afx', o: AFX },
        { t: 'btns', b: [['Izvuci zvuk na posebnu traku', () => setTimeout(detachAudio, 0)]] },
      ]]);
    } else {
      T.push(['dur', 'Trajanje', [{ t: 'range', l: 'Trajanje slike', k: 'dur', min: 0.2, max: 60, step: 0.1, f: sec, tl: true }, { t: 'chips', k: 'dur', o: [[1, '1 s'], [2, '2 s'], [3, '3 s'], [5, '5 s'], [8, '8 s'], [10, '10 s']], tl: true, re: true }]]);
    }
    if (it.kind !== 'color') T.push(['filt', 'Filteri', filterTab()]);
    if (it.kind !== 'color') T.push(['fx', 'Efekti', [
      { t: 'grid', k: 'fx', o: CLIP_FX, cur: o => o.fx || 'none', prev: previewClipFx },
      { t: 'range', l: 'Jačina efekta', k: 'fxA', min: 0, max: 100, f: pct, def: 70 },
      { t: 'color', l: 'Boja (za Duoton)', k: 'fxColor' },
      { t: 'btns', b: [['Isti efekt na sve klipove', o => { S.proj.main.forEach(c => { if (c.kind === 'media') { c.fx = o.fx; c.fxA = o.fxA; c.fxColor = o.fxColor; } }); toast('Primijenjeno na sve'); }]] },
    ]]);
    T.push(['adj', 'Boje', colorTabs(true)]);
    if (it.kind !== 'color') T.push(['frame', 'Kadar', [
      { t: 'chips', l: 'Uklapanje', k: 'fit', o: [['fit', 'Uklopi'], ['fill', 'Popuni']] },
      { t: 'range', l: 'Uvećanje', k: 'zoom', min: 0.3, max: 4, step: 0.01, f: v => Math.round(v * 100) + '%' },
      { t: 'range', l: 'Pomak lijevo-desno', k: 'px', min: -100, max: 100, step: 0.5 },
      { t: 'range', l: 'Pomak gore-dolje', k: 'py', min: -100, max: 100, step: 0.5 },
      { t: 'range', l: 'Rotacija', k: 'rot', min: -180, max: 180, f: deg },
      { t: 'btns', b: [['Okreni 90°', o => { o.rot = ((o.rot + 90 + 180) % 360) - 180; }], ['Zrcali ↔', o => { o.flipH = !o.flipH; }], ['Zrcali ↕', o => { o.flipV = !o.flipV; }], ['Vrati', o => { o.zoom = 1; o.px = 0; o.py = 0; o.rot = 0; o.flipH = false; o.flipV = false; }]] },
    ]]);
    T.push(['anim', 'Pokret', [
      { t: 'chips', l: 'Ken Burns efekt', k: 'kb', o: [['none', 'Bez'], ['in', 'Približi'], ['out', 'Udalji'], ['left', 'Ka lijevo'], ['right', 'Ka desno'], ['up', 'Gore'], ['down', 'Dolje']] },
      { t: 'sec', l: 'Zum i pomak (kao Camtasia)' },
      { t: 'chk', l: 'Uključi zum i pomak', k: 'zp.on' },
      { t: 'range', l: 'Početni zum', k: 'zp.s1', min: 1, max: 4, step: 0.05, f: v => v.toFixed(2) + '×' },
      { t: 'range', l: 'Početni pomak X', k: 'zp.x1', min: -50, max: 50, step: 0.5 },
      { t: 'range', l: 'Početni pomak Y', k: 'zp.y1', min: -50, max: 50, step: 0.5 },
      { t: 'range', l: 'Krajnji zum', k: 'zp.s2', min: 1, max: 4, step: 0.05, f: v => v.toFixed(2) + '×' },
      { t: 'range', l: 'Krajnji pomak X', k: 'zp.x2', min: -50, max: 50, step: 0.5 },
      { t: 'range', l: 'Krajnji pomak Y', k: 'zp.y2', min: -50, max: 50, step: 0.5 },
    ]]);
    T.push(['trans', 'Prelaz', [
      { t: 'note', l: 'Prelaz na sljedeći klip.' },
      { t: 'grid', k: 'tr.type', o: TRANS, cur: o => o.tr.type, prev: previewTrans },
      { t: 'range', l: 'Trajanje prelaza', k: 'tr.dur', min: 0.2, max: 3, step: 0.1, f: sec, tl: true },
      { t: 'btns', b: [['Isti prelaz na sve klipove', o => { S.proj.main.forEach(c => { c.tr = { type: o.tr.type, dur: o.tr.dur }; }); toast('Primijenjeno na sve'); }]] },
    ]]);
    return T;
  }
  if (list === 'text') {
    return [
      ['txt', 'Tekst', [{ t: 'text', l: 'Tekst (Enter za novi red)', k: 'text' }, { t: 'sec', l: 'Brzi stilovi' }, { t: 'grid', o: TSTYLES.map(s => [s[0], s[1]]), pick: (o, v) => Object.assign(o, { fillT: 'none', d3: 'none', sw2: 0, refl: false, tiltX: 0, tiltY: 0 }, TSTYLES.find(s => s[0] === v)[2]), re: true }]],
      ['word', 'Word 3D', [
        { t: 'sec', l: 'WordArt stilovi (dodirni za primjenu)' },
        { t: 'grid', o: WORDART.map(w => [w[0], w[1]]), pick: (o, v) => Object.assign(o, { fillT: 'none', d3: 'none', sw2: 0, refl: false, tiltX: 0, tiltY: 0, grad: false, loop: o.loop === 'glowp' ? 'none' : o.loop }, WORDART.find(w => w[0] === v)[2]), prev: previewWordArt, re: true },
        { t: 'sec', l: '3D efekat' },
        { t: 'chips', k: 'd3', o: D3 },
        { t: 'range', l: 'Dubina 3D', k: 'd3depth', min: 0, max: 100, def: 12 },
        { t: 'range', l: 'Smjer 3D', k: 'd3ang', min: 0, max: 360, f: deg, def: 45 },
        { t: 'color', l: 'Boja 3D strane / sjene', k: 'd3color', def: '#555555' },
        { t: 'sec', l: 'Ispuna slova' },
        { t: 'chips', k: 'fillT', o: FILLS },
        { t: 'sec', l: 'Dvostruki obrub' },
        { t: 'range', l: 'Vanjski obrub', k: 'sw2', min: 0, max: 40, def: 0 },
        { t: 'color', l: 'Boja vanjskog obruba', k: 'stroke2', def: '#ffffff' },
        { t: 'sec', l: 'Odraz i nagib' },
        { t: 'chk', l: 'Odraz ispod teksta', k: 'refl' },
        { t: 'range', l: 'Jačina odraza', k: 'reflA', min: 5, max: 80, f: pct, def: 30 },
        { t: 'range', l: 'Nagib lijevo-desno', k: 'tiltX', min: -45, max: 45, f: deg, def: 0 },
        { t: 'range', l: 'Nagib gore-dolje', k: 'tiltY', min: -45, max: 45, f: deg, def: 0 },
        { t: 'btns', b: [['Ukloni sve Word efekte', o => Object.assign(o, { fillT: 'none', d3: 'none', sw2: 0, refl: false, tiltX: 0, tiltY: 0 })]] },
      ]],
      ['font', 'Font', [
        { t: 'sel', l: 'Font', k: 'font', o: FONTS.concat(XFONTS), font: true },
        { t: 'range', l: 'Veličina', k: 'size', min: 1, max: 40, step: 0.25 },
        { t: 'chk', l: 'Podebljano', k: 'bold' }, { t: 'chk', l: 'Koso', k: 'italic' },
        { t: 'chips', l: 'Poravnanje', k: 'align', o: [['left', 'Lijevo'], ['center', 'Sredina'], ['right', 'Desno']] },
        { t: 'range', l: 'Razmak redova', k: 'lh', min: 0.8, max: 2.5, step: 0.05 },
        { t: 'range', l: 'Razmak slova', k: 'ls', min: -10, max: 60 },
      ]],
      ['col', 'Boja', [
        { t: 'color', l: 'Boja slova', k: 'color' },
        { t: 'chk', l: 'Prelaz boje (gradijent)', k: 'grad' }, { t: 'color', l: 'Druga boja', k: 'color2' },
        { t: 'sec', l: 'Obrub' }, { t: 'range', l: 'Debljina obruba', k: 'sw', min: 0, max: 40 }, { t: 'color', l: 'Boja obruba', k: 'stroke' },
        { t: 'sec', l: 'Sjena i sjaj' }, { t: 'chk', l: 'Sjena / sjaj', k: 'shadow' }, { t: 'color', l: 'Boja sjene', k: 'shColor' }, { t: 'range', l: 'Mekoća sjene', k: 'shBlur', min: 0, max: 150 },
      ]],
      ['bg', 'Pozadina', [
        { t: 'chk', l: 'Pozadina iza teksta', k: 'bg' }, { t: 'color', l: 'Boja pozadine', k: 'bgColor' },
        { t: 'range', l: 'Prozirnost pozadine', k: 'bgA', min: 0, max: 100, f: pct },
        { t: 'range', l: 'Zaobljenost', k: 'bgR', min: 0, max: 100 }, { t: 'range', l: 'Razmak oko teksta', k: 'pad', min: 0, max: 150 },
      ]],
      ['pos', 'Položaj', posTab(it)],
      ['anim', 'Animacija', animTab()],
      ['move', 'Kretanje', moveTab(it)],
      ['time', 'Vrijeme', timeTab(it)],
    ];
  }
  if (list === 'audio') {
    return [
      ['vol', 'Zvuk', [
        { t: 'range', l: 'Jačina', k: 'vol', min: 0, max: 200, f: pct, tl: true },
        { t: 'chk', l: 'Bez zvuka', k: 'mute', tl: true },
        { t: 'range', l: 'Postepeno pojačavanje', k: 'fadeIn', min: 0, max: 10, step: 0.1, f: sec },
        { t: 'range', l: 'Postepeno utišavanje', k: 'fadeOut', min: 0, max: 10, step: 0.1, f: sec },
        { t: 'chips', l: 'Brzina', k: 'speed', o: [[0.5, '0,5×'], [0.75, '0,75×'], [1, '1×'], [1.25, '1,25×'], [1.5, '1,5×'], [2, '2×']], tl: true },
        { t: 'chips', l: 'Audio filter (efekt zvuka)', k: 'afx', o: AFX },
        { t: 'btns', b: [['Do kraja videa', o => { const e = S.mainEnd; if (e > o.start) { const m2 = S.media[o.mid]; o.out = Math.min(m2.dur, o.in + (e - o.start) * o.speed); } }], ['Utišaj video ispod', o => { S.proj.main.forEach(c => { if (c._start < o.start + o._len && c._start + c._len > o.start) c.vol = 30; }); toast('Zvuk videa smanjen na 30%'); }]] },
      ]],
      ['time', 'Vrijeme', timeTab(it)],
    ];
  }
  // slojevi
  if (it.kind === 'shape') {
    return [
      ['shape', 'Oblik', [
        { t: 'chips', l: 'Oblik', k: 'shape', o: SHAPES },
        { t: 'color', l: 'Boja ispune', k: 'fill' }, { t: 'range', l: 'Ispuna', k: 'fillA', min: 0, max: 100, f: pct },
        { t: 'color', l: 'Boja obruba', k: 'stroke' }, { t: 'range', l: 'Debljina obruba', k: 'sw', min: 0, max: 40 },
        { t: 'chk', l: 'Sjena', k: 'shadow' },
        { t: 'sel', l: 'Miješanje', k: 'blend', o: BLENDS },
      ]],
      ['pos', 'Položaj', posTab(it, true)],
      ['anim', 'Animacija', animTab()],
      ['move', 'Kretanje', moveTab(it)],
      ['time', 'Vrijeme', timeTab(it)],
    ];
  }
  if (it.kind === 'fx') {
    return [
      ['fx', 'Efekt', [
        { t: 'chips', l: 'Vrsta', k: 'type', o: PFX },
        { t: 'range', l: 'Količina', k: 'amount', min: 5, max: 300 },
        { t: 'range', l: 'Veličina', k: 'size', min: 20, max: 400, f: pct },
        { t: 'range', l: 'Brzina', k: 'speed', min: 10, max: 400, f: pct },
        { t: 'color', l: 'Boja', k: 'color' },
        { t: 'range', l: 'Prozirnost', k: 'op', min: 0, max: 100, f: pct },
        { t: 'btns', b: [['Preko cijelog videa', o => { o.start = 0; o.dur = Math.max(1, S.total); }]] },
      ]],
      ['anim', 'Pojava', animTab()],
      ['time', 'Vrijeme', timeTab(it)],
    ];
  }
  if (it.kind === 'frame') {
    return [
      ['frame', 'Okvir', [
        { t: 'chips', l: 'Stil', k: 'style', o: FRAMES },
        { t: 'range', l: 'Debljina', k: 'th', min: 1, max: 40, step: 0.5 },
        { t: 'color', l: 'Boja', k: 'color' },
        { t: 'range', l: 'Prozirnost', k: 'op', min: 0, max: 100, f: pct },
        { t: 'btns', b: [['Preko cijelog videa', o => { o.start = 0; o.dur = Math.max(1, S.total); }]] },
      ]],
      ['anim', 'Pojava', animTab()],
      ['time', 'Vrijeme', timeTab(it)],
    ];
  }
  if (it.kind === 'draw') {
    return [
      ['draw', 'Crtež', [
        { t: 'btns', b: [['Uredi crtež', o => setTimeout(() => openDrawEditor(o), 0)]] },
        { t: 'chk', l: 'Postepeno iscrtavanje', k: 'reveal' },
        { t: 'range', l: 'Trajanje iscrtavanja', k: 'rv', min: 0.3, max: 15, step: 0.1, f: sec },
        { t: 'chk', l: 'Svijetleće linije', k: 'glow' },
        { t: 'range', l: 'Prozirnost', k: 'op', min: 0, max: 100, f: pct },
      ]],
      ['anim', 'Pojava', animTab()],
      ['time', 'Vrijeme', timeTab(it)],
    ];
  }
  if (it.kind === 'blur') {
    return [
      ['blur', 'Zamućenje', [
        { t: 'chips', l: 'Vrsta', k: 'mode', o: [['blur', 'Zamućenje'], ['pixel', 'Pikseli (mozaik)']] },
        { t: 'chips', l: 'Oblik', k: 'shape', o: [['rect', 'Pravougaonik'], ['circle', 'Krug']] },
        { t: 'range', l: 'Jačina', k: 'amount', min: 2, max: 60 },
        { t: 'note', l: 'Prekrij lice, broj tablice ili podatke. Pomjeri prstom na pregledu.' },
      ]],
      ['pos', 'Položaj', posTab(it, true).filter(s => s.k !== 'rot' && s.k !== 'op')],
      ['time', 'Vrijeme', timeTab(it)],
    ];
  }
  const T = [['pos', 'Položaj', posTab(it)],
  ['look', 'Izgled', [
    { t: 'chips', l: 'Maska', k: 'mask', o: [['rect', 'Pravougaonik'], ['circle', 'Krug']] },
    { t: 'range', l: 'Zaobljeni uglovi', k: 'radius', min: 0, max: 50 },
    { t: 'range', l: 'Okvir', k: 'bw', min: 0, max: 30 }, { t: 'color', l: 'Boja okvira', k: 'bc' },
    { t: 'chk', l: 'Sjena', k: 'shadow' },
    { t: 'sel', l: 'Miješanje', k: 'blend', o: BLENDS },
  ]],
  ['chroma', 'Hroma ključ', [
    { t: 'chk', l: 'Ukloni pozadinu boje (zeleni ekran)', k: 'chroma.on' },
    { t: 'color', l: 'Boja koja se uklanja', k: 'chroma.color' },
    { t: 'btns', b: [['Zelena', o => { o.chroma.color = '#00ff00'; o.chroma.on = true; }], ['Plava', o => { o.chroma.color = '#0047ff'; o.chroma.on = true; }], ['Bijela', o => { o.chroma.color = '#ffffff'; o.chroma.on = true; }], ['Crna', o => { o.chroma.color = '#000000'; o.chroma.on = true; }]] },
    { t: 'range', l: 'Tolerancija', k: 'chroma.tol', min: 0, max: 100 },
    { t: 'range', l: 'Mekoća ivica', k: 'chroma.soft', min: 0, max: 100 },
  ]],
  ['filt', 'Filteri', filterTab()],
  ['adj', 'Boje', colorTabs(false)],
  ['anim', 'Animacija', animTab()]];
  if (isVid) T.push(['vol', 'Zvuk', [{ t: 'range', l: 'Jačina', k: 'vol', min: 0, max: 200, f: pct }, { t: 'chk', l: 'Bez zvuka', k: 'mute', tl: true }, { t: 'chips', l: 'Brzina', k: 'speed', o: SPEEDS, tl: true }, { t: 'chips', l: 'Audio filter', k: 'afx', o: AFX }]]);
  T.splice(T.length - 1, 0, ['move', 'Kretanje', moveTab(it)]);
  T.push(['time', 'Vrijeme', timeTab(it)]);
  return T;
}
const BLENDS = [['normal', 'Normalno'], ['screen', 'Posvijetli (screen)'], ['multiply', 'Potamni (multiply)'], ['overlay', 'Preklapanje'], ['soft-light', 'Meko svjetlo'], ['hard-light', 'Jako svjetlo'], ['lighten', 'Svjetlije'], ['darken', 'Tamnije'], ['difference', 'Razlika'], ['color-dodge', 'Izbjeljivanje'], ['luminosity', 'Svjetlina']];
