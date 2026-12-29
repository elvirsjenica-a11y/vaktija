/* Pokretanje, navigacija, projekti. */
'use strict';
const PAGES = [['edit', 'Uređivač', 'film'], ['conv', 'Konvertor', 'conv'], ['proj', 'Projekti', 'folder'], ['about', 'O aplikaciji', 'info']];
let page = 'edit';
function showPage(p) {
  page = p;
  if (p !== 'edit') pause();
  $('#pgEdit').classList.toggle('hide', p !== 'edit');
  $('#pgConv').classList.toggle('hide', p !== 'conv');
  $('#pgProj').classList.toggle('hide', p !== 'proj');
  $('#pgAbout').classList.toggle('hide', p !== 'about');
  ['#bUndo', '#bRedo', '#bSettings', '#bExport'].forEach(s => $(s).classList.toggle('hide', p !== 'edit'));
  $('#nav').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  if (p === 'proj') renderProjects();
  if (p === 'conv') convInit();
  if (p === 'edit') requestAnimationFrame(() => { fitCanvas(); renderTimeline(); reqDraw(); });
  if (p !== 'edit') closeSheet();
}

async function openNewProject(name) {
  pause();
  if (S.proj) await saveProject();
  for (const k in EL) dropEl(k);
  S.proj = newProject(name);
  S.sel = null; S.T = 0; S.hist = []; S.fut = [];
  setCanvasSize(Math.min(S.proj.res, 720));
  changed(true, false);
  pushHist(true);
  try { localStorage.setItem('vs_last', S.proj.id); } catch (e) { }
}
async function openProject(id) {
  pause();
  const r = await DB.get('projects', id).catch(() => null);
  if (!r) { toast('Projekat nije pronađen'); return false; }
  if (S.proj && S.proj.id !== id) await saveProject();
  for (const k in EL) dropEl(k);
  await loadMediaFromDB(r.mids || []);
  S.proj = JSON.parse(r.json);
  S.sel = null; S.T = 0; S.hist = []; S.fut = [];
  setCanvasSize(Math.min(S.proj.res, 720));
  changed(true, false);
  pushHist(true);
  try { localStorage.setItem('vs_last', id); } catch (e) { }
  const missing = usedMedia(S.proj).filter(m => !S.media[m]).length;
  if (missing) toast(`Nedostaje ${missing} medij(a) - zamijeni ih dugmetom Zamijeni`);
  return true;
}
async function renderProjects() {
  let list = [];
  try { list = await DB.all('projects'); } catch (e) { }
  list.sort((a, b) => b.updated - a.updated);
  const el = $('#pList');
  if (!list.length) { el.innerHTML = '<div class="mut">Još nema projekata.</div>'; return; }
  el.innerHTML = list.map(p => `<div class="fi" data-id="${esc(p.id)}">
    <img src="${p.thumb && p.thumb.startsWith('data:image/') ? p.thumb : ''}" style="width:96px;height:54px;object-fit:cover;border-radius:6px;background:#000" alt="">
    <div class="grow"><div class="nm">${esc(p.name)}${S.proj && S.proj.id === p.id ? ' · otvoren' : ''}</div><div class="mut">${fmtT(p.dur || 0, false)} · ${new Date(p.updated).toLocaleString('bs')}</div></div>
    <button data-a="ren" title="Preimenuj">${ic('edit')}</button><button data-a="del" class="gh" title="Obriši">${ic('trash')}</button></div>`).join('');
  el.querySelectorAll('.fi').forEach(row => {
    const id = row.dataset.id;
    row.onclick = async e => {
      const a = e.target.closest('[data-a]');
      if (a && a.dataset.a === 'del') {
        if (!(await confirmBox('Obrisati projekat?', 'Obriši', 'Odustani'))) return;
        await DB.del('projects', id).catch(() => { });
        await cleanMedia();
        if (S.proj && S.proj.id === id) await openNewProject();
        renderProjects();
        return;
      }
      if (a && a.dataset.a === 'ren') {
        const p = list.find(x => x.id === id);
        const n = await promptBox('Novi naziv', p.name);
        if (!n) return;
        if (S.proj && S.proj.id === id) { S.proj.name = n; updEmpty(); await saveProject(); }
        else { const pj = JSON.parse(p.json); pj.name = n; p.name = n; p.json = JSON.stringify(pj); await DB.put('projects', p).catch(() => { }); }
        renderProjects();
        return;
      }
      if (await openProject(id)) showPage('edit');
    };
  });
}
async function cleanMedia() {
  try {
    const ps = await DB.all('projects');
    const used = new Set();
    ps.forEach(p => (p.mids || []).forEach(m => used.add(m)));
    if (S.proj) usedMedia(S.proj).forEach(m => used.add(m));
    const ms = await DB.op('media', 'readonly', s => s.getAllKeys());
    for (const k of ms || []) if (!used.has(k)) await DB.del('media', k);
  } catch (e) { }
}

function aboutInit() {
  $('#aboutFeat').innerHTML = `<h2>Šta sve može</h2>
  <div class="mut" style="line-height:1.7">
  <b style="color:var(--ink)">Uređivanje:</b> rezanje, dijeljenje, brisanje, dupliranje i premještanje klipova; brzina 0,1× do 8×; zamrznuti kadar; zamjena medija; više traka (video, slojevi, tekst, zvuk).<br>
  <b style="color:var(--ink)">Izgled:</b> 20 filtera, svjetlina, kontrast, zasićenost, nijansa, temperatura, vinjeta, zamućenje; uklopi/popuni, zum, pomak, rotacija, zrcaljenje; Ken Burns; zum i pomak kao u Camtasiji.<br>
  <b style="color:var(--ink)">Prelazi:</b> 19 vrsta (pretapanje, klizanje, brisanje, krug, zum, okret, pikseli…).<br>
  <b style="color:var(--ink)">Slojevi:</b> slika u slici, hroma ključ (zeleni ekran), maske, okviri, načini miješanja, oblici, strelice, oblačići, marker, zamućenje i pikselizacija dijela slike, naljepnice.<br>
  <b style="color:var(--ink)">Tekst:</b> fontovi, boje, gradijent, obrub, sjena i neon, pozadina, 12 animacija ulaza i izlaza, brzi stilovi (titl, naslov, ime i prezime…).<br>
  <b style="color:var(--ink)">Zvuk:</b> muzika, snimanje glasa preko videa, jačina do 200%, postepeno pojačavanje/utišavanje, izdvajanje zvuka iz videa.<br>
  <b style="color:var(--ink)">Izvoz:</b> MP4 ili WebM, 360p do 2K, 24 do 60 sličica, slika kadra u PNG.<br>
  <b style="color:var(--ink)">Konvertor:</b> MP3, WAV, FLAC, M4A, AAC, OGG, WEBM, 3GP, AMR, uz rezanje, jačinu, normalizaciju i više datoteka odjednom.<br>
  <b style="color:var(--ink)">Corel alati:</b> 30 video efekata (stari film, VHS, glitch, skica, kaleidoskop, sjaj, tilt-shift…), 20 efekata čestica (snijeg, kiša, konfete, vatromet, srca, iskrice, svitci…), 14 okvira (filmska traka, polaroid, arabeska, zlatni…), crtanje po videu sa animacijom iscrtavanja, putanje kretanja i ključni kadrovi, stalne animacije (puls, lebdenje, njihanje, talas slova…), tekst slovo po slovo, 18 dodatnih prelaza, uzorci pozadine, audio filteri (eho, dvorana, telefon, robot, 8D…), brzi projekat s temama i podijeljeni ekran.<br>
  <b style="color:var(--ink)">Word 3D slova:</b> 30 WordArt stilova (zlato, srebro, krom, vatra, led, drvo, mermer, duga…), 3D izvlačenje, duga sjena, kosina, utisnuto, odraz, nagib, dvostruki obrub i 24 dodatna fonta (i arapski).<br>
  <b style="color:var(--ink)">Pozadine:</b> 50 pozadina: gradijenti, polarna svjetlost, džamija noću, islamska geometrija, sunčeve zrake, bokeh, oblaci, snijeg, srca…<br>
  <b style="color:var(--ink)">Spremanje:</b> svaku datoteku možeš preimenovati prije i poslije, i spremiti na telefon, memorijsku karticu, USB disk ili u bilo koji folder (na računaru bilo koji disk).<br>
  <b style="color:var(--ink)">Formati projekta:</b> 16:9, 9:16 (TikTok, Reels), 1:1, 4:5, 4:3, 21:9.
  </div>
  <h3>Gdje su datoteke</h3><div class="mut">${IS_WIN ? 'Na računaru: Videos, Music i Pictures, svaki u podfolderu VideoStudio, ili folder koji sam odabereš.' : 'Videi: Movies/VideoStudio · Zvuk: Music/VideoStudio · Slike: Pictures/VideoStudio, ili folder koji sam odabereš.'}</div>
  <h3>Verzije</h3><div class="mut">Android telefon i tablet · Windows 7, 8, 10 i 11 (prenosna i instalaciona verzija)</div>`;
}

window.onBack = () => {
  if (!$('#dlgw').classList.contains('hide')) { closeDialog(); return true; }
  if (sheetOpen) { closeSheet(); return true; }
  if (S.sel) { select(null); return true; }
  if (page !== 'edit') { showPage('edit'); return true; }
  return false;
};
window.onAppPause = () => { if (!S.exporting) pause(); saveProject(); };

window.addEventListener('error', e => { toast('Greška: ' + (e.message || 'nepoznata') + ' (' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || '') + ')', 6000); });
window.addEventListener('unhandledrejection', e => { const r = e.reason; toast('Greška: ' + (r && r.message ? r.message : String(r)), 6000); });
async function boot() {
  $('#nav').innerHTML = PAGES.map(([k, l, i]) => `<button data-p="${k}">${ic(i)}${l}</button>`).join('');
  $('#nav').onclick = e => { const b = e.target.closest('button'); if (b) showPage(b.dataset.p); };
  $('#bUndo').innerHTML = ic('undo'); $('#bRedo').innerHTML = ic('redo'); $('#bSettings').innerHTML = ic('gear');
  $('#bPlay').innerHTML = ic('play'); $('#bStart').innerHTML = ic('start'); $('#bEnd').innerHTML = ic('end'); $('#bSnap').innerHTML = ic('cam');
  $('#sClose').innerHTML = ic('x');
  $('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
  $('#bSettings').onclick = projectSettings;
  $('#bExport').onclick = exportDialog;
  $('#bPlay').onclick = () => S.playing ? pause() : play();
  $('#bStart').onclick = () => { seek(0); setScrollFromT(); };
  $('#bEnd').onclick = () => { seek(S.total); setScrollFromT(); };
  $('#bSnap').onclick = snapshotPNG;
  $('#bZoomIn').onclick = () => zoomTl(1.5);
  $('#bZoomOut').onclick = () => zoomTl(1 / 1.5);
  $('#sClose').onclick = closeSheet;
  $('#bEmptyAdd').onclick = () => $('#fMedia').click();
  $('#dlgw').onclick = e => { if (e.target.id === 'dlgw') closeDialog(); };
  $('#fMedia').onchange = async e => { const fs = [...e.target.files]; e.target.value = ''; await importMain(fs); };
  $('#fOver').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const m = await addFile(f); if (!m) return;
    if (m.type === 'audio') { S.proj.audio.push({ id: uid(), mid: m.id, start: S.T, in: 0, out: m.dur, speed: 1, vol: 100, mute: false, fadeIn: 0, fadeOut: 0 }); changed(); return; }
    addItem('over', newOverMedia(m));
  };
  $('#fAudio').onchange = async e => {
    const fs = [...e.target.files]; e.target.value = '';
    let t = S.proj.audio.length || S.T > 0 ? S.T : 0;
    for (const f of fs) {
      const m = await addFile(f); if (!m) continue;
      const it = { id: uid(), mid: m.id, start: t, in: 0, out: m.dur, speed: 1, vol: 100, mute: false, fadeIn: 0, fadeOut: 1 };
      if (S.mainEnd > 0 && m.dur > S.mainEnd - t && t < S.mainEnd) it.out = S.mainEnd - t;
      S.proj.audio.push(it);
      S.sel = { list: 'audio', id: it.id };
      t += it.out - it.in;
    }
    changed();
  };
  $('#fSplit').onchange = async e => { const fs = [...e.target.files]; e.target.value = ''; await splitFiles(fs); };
  $('#fRepl').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const it = findSel(); if (!it) return;
    const m = await addFile(f); if (!m || m.type === 'audio') return;
    it.mid = m.id;
    if (m.type === 'video') { it.in = 0; it.out = m.dur; } else { it.dur = it.dur || 4; }
    dropEl(it.id);
    changed();
    toast('Zamijenjeno');
  };
  window.addEventListener('resize', () => { fitCanvas(); renderTimeline(); });
  toolsInit();
  convBind();
  loadFonts();
  aboutInit();
  // otvori zadnji projekat
  let last = null;
  try { last = localStorage.getItem('vs_last'); } catch (e) { }
  let ok = false;
  if (last) ok = await openProject(last).catch(() => false);
  if (!ok) await openNewProject();
  showPage('edit');
}
boot();
