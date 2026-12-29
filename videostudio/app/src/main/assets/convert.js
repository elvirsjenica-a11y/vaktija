/* Konvertor: video/zvuk -> MP3, WAV, FLAC, M4A, AAC, OGG, WEBM, 3GP, AMR */
'use strict';
const CV = {
  files: [], fmt: 'mp3', busy: false, stop: false,
  o: { kbps: 192, sr: 0, ch: 0, bits: 16, vol: 100, norm: false, fin: 0, fout: 0, from: 0, to: 0, speed: 1 },
};
const FMTS = {
  mp3: { l: 'MP3', mime: 'audio/mpeg', info: 'Najrašireniji format, radi svugdje.', js: true },
  wav: { l: 'WAV', mime: 'audio/wav', info: 'Bez gubitka kvaliteta, velika datoteka.', js: true },
  flac: { l: 'FLAC', mime: 'audio/flac', info: 'Bez gubitka kvaliteta, oko pola manje od WAV.', js: true },
  m4a: { l: 'M4A', mime: 'audio/mp4', info: 'AAC u M4A, odličan kvalitet i mala datoteka (iPhone, WhatsApp).' },
  aac: { l: 'AAC', mime: 'audio/aac', info: 'Čisti AAC zapis.' },
  ogg: { l: 'OGG', mime: 'audio/ogg', info: 'Opus u OGG, vrlo dobar kvalitet pri malom bitrate-u (Android 10+).', sr: 48000 },
  webm: { l: 'WEBM', mime: 'audio/webm', info: 'Opus u WebM, za web.', sr: 48000 },
  '3gp': { l: '3GP', mime: 'audio/3gpp', info: 'AMR-WB govor, vrlo mala datoteka (stari telefoni).', sr: 16000, mono: true, fixed: 23850 },
  amr: { l: 'AMR', mime: 'audio/amr-wb', info: 'AMR-WB govor, za glasovne poruke.', sr: 16000, mono: true, fixed: 23850 },
};

function convInit() {
  $('#cFmt').innerHTML = Object.entries(FMTS).map(([k, f]) => `<button data-f="${k}" class="${k === CV.fmt ? 'on' : ''}">${f.l}</button>`).join('');
  $('#cFmt').onclick = e => { const b = e.target.closest('button'); if (!b) return; CV.fmt = b.dataset.f; convInit(); };
  const f = FMTS[CV.fmt];
  let info = f.info;
  if (!f.js && NT && !NT.canEncode(CV.fmt)) info += ' Ovaj telefon nema ugrađen enkoder za ovaj format.';
  if (!f.js && !NT) info += ' (Radi samo u Android aplikaciji.)';
  if (CV.fmt === 'mp3' && !window.lamejs) info += ' MP3 enkoder nije učitan.';
  $('#cFmtInfo').textContent = info;
  const o = CV.o;
  const sel = (k, l, opts) => `<div class="ctl"><label>${l}</label><select data-k="${k}">${opts.map(([v, t]) => `<option value="${v}"${String(o[k]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
  const num = (k, l, step) => `<div class="ctl"><label>${l}</label><input type="number" inputmode="decimal" step="${step}" min="0" data-k="${k}" value="${o[k]}"></div>`;
  let h = '';
  if (!['wav', 'flac'].includes(CV.fmt) && !f.fixed) {
    const rates = CV.fmt === 'ogg' || CV.fmt === 'webm' ? [32, 48, 64, 96, 128, 160, 192, 256] : [32, 48, 64, 96, 128, 160, 192, 224, 256, 320];
    h += sel('kbps', 'Kvalitet (kbps)', rates.map(r => [r, r + (r === 128 ? ' (standard)' : r === 320 ? ' (najbolje)' : '')]));
  }
  if (['wav', 'flac'].includes(CV.fmt)) h += sel('bits', 'Dubina', CV.fmt === 'wav' ? [[16, '16-bit (CD)'], [24, '24-bit'], [32, '32-bit float']] : [[16, '16-bit (CD)'], [24, '24-bit']]);
  if (!f.sr) h += sel('sr', 'Uzorkovanje', [[0, 'Isto kao izvor'], [8000, '8000 Hz'], [11025, '11025 Hz'], [16000, '16000 Hz'], [22050, '22050 Hz'], [24000, '24000 Hz'], [32000, '32000 Hz'], [44100, '44100 Hz (CD)'], [48000, '48000 Hz']]);
  if (!f.mono) h += sel('ch', 'Kanali', [[0, 'Kao izvor'], [2, 'Stereo'], [1, 'Mono']]);
  h += sel('vol', 'Jačina', [[50, '50%'], [75, '75%'], [100, '100% (isto)'], [125, '125%'], [150, '150%'], [200, '200%'], [300, '300%']]);
  h += sel('speed', 'Brzina (mijenja i ton)', [[0.5, '0,5×'], [0.75, '0,75×'], [1, '1× (isto)'], [1.25, '1,25×'], [1.5, '1,5×'], [2, '2×']]);
  h += num('from', 'Početak (sekunde)', 0.1) + num('to', 'Kraj (sekunde, 0 = do kraja)', 0.1);
  h += num('fin', 'Postepeno pojačavanje (s)', 0.5) + num('fout', 'Postepeno utišavanje (s)', 0.5);
  h += `<div class="ctl" style="grid-column:1/-1"><label class="row" style="justify-content:flex-start;color:var(--ink);font-size:15px"><input type="checkbox" data-k="norm"${o.norm ? ' checked' : ''}> Normalizuj glasnoću (podigni na najveću bez izobličenja)</label></div>`;
  $('#cOpts').innerHTML = h;
  locPicker($('#cLoc'), 'audio');
  $('#cOpts').querySelectorAll('[data-k]').forEach(el => el.onchange = () => {
    const k = el.dataset.k;
    o[k] = el.type === 'checkbox' ? el.checked : +el.value || 0;
  });
  renderConvList();
}
function baseOf(n) { return String(n || '').replace(/\.[^.]+$/, ''); }
function renderConvList() {
  const ext = '.' + CV.fmt;
  $('#cList').innerHTML = CV.files.length ? CV.files.map((f, i) => {
    if (f.out == null) f.out = baseOf(f.file.name);
    const done = f.res && f.res.ok;
    return `<div class="fi" style="flex-wrap:wrap"><div class="grow" style="min-width:200px">
      <div class="mut nm">${esc(f.file.name)} · ${(f.file.size / 1048576).toFixed(1)} MB</div>
      ${done ? `<div class="nm" style="white-space:normal;word-break:break-all">${esc(f.res.name || '')}</div>` : `<div class="row" style="margin-top:4px"><input data-n="${i}" value="${esc(f.out)}" placeholder="Ime nove datoteke"${CV.busy ? ' disabled' : ''}><span class="mut">${esc(ext)}</span></div>`}
      <div class="mut" id="cs${i}" style="word-break:break-all">${esc(f.status || 'Upiši novo ime ako želiš drugačije')}</div><div class="bar"><i id="cb${i}" style="width:${(f.p || 0) * 100}%"></i></div></div>
      <div class="row">${done ? `<button data-rn="${i}" title="Preimenuj">${ic('edit')}</button><button data-sh="${i}" title="${IS_WIN ? 'Prikaži u folderu' : 'Podijeli'}">${ic(IS_WIN ? 'folder' : 'share')}</button><button data-op="${i}" title="Otvori">${ic('open')}</button>` : ''}${CV.busy ? '' : `<button class="gh" data-rm="${i}" title="Ukloni">${ic('x')}</button>`}</div></div>`;
  }).join('') : '<div class="mut">Nema odabranih datoteka.</div>';
  $('#cList').querySelectorAll('[data-n]').forEach(inp => inp.oninput = () => { CV.files[+inp.dataset.n].out = inp.value; });
  $('#cList').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { CV.files.splice(+b.dataset.rm, 1); renderConvList(); });
  $('#cList').querySelectorAll('[data-rn]').forEach(b => b.onclick = async () => { const f = CV.files[+b.dataset.rn]; if (await renameSaved(f.res)) { f.status = 'Gotovo: ' + f.res.path; renderConvList(); } });
  $('#cList').querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { const r = CV.files[+b.dataset.sh].res; NT && NT.share(r.uri || r.file, r.mime); });
  $('#cList').querySelectorAll('[data-op]').forEach(b => b.onclick = () => { const r = CV.files[+b.dataset.op].res; NT && NT.open(r.uri || r.file, r.mime); });
}
function setFileState(i, status, p) {
  const f = CV.files[i]; if (!f) return;
  if (status != null) f.status = status;
  if (p != null) f.p = p;
  const s = $('#cs' + i), b = $('#cb' + i);
  if (s && status != null) s.textContent = status;
  if (b && p != null) b.style.width = (p * 100).toFixed(1) + '%';
}

async function decodeFile(file) {
  const ab = await file.arrayBuffer();
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  try { return await ac.decodeAudioData(ab); }
  finally { ac.close && ac.close(); }
}

async function processAudio(buf, o, sr, ch) {
  const from = clamp(o.from || 0, 0, buf.duration);
  const to = o.to > from ? Math.min(o.to, buf.duration) : buf.duration;
  const span = to - from;
  if (span <= 0.01) throw new Error('Prazan raspon (provjeri početak i kraj)');
  const sp = o.speed || 1;
  const outDur = span / sp;
  const frames = Math.max(1, Math.ceil(outDur * sr));
  const off = new OfflineAudioContext(ch, frames, sr);
  const src = off.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = sp;
  const g = off.createGain();
  const v = (o.vol || 100) / 100;
  g.gain.setValueAtTime(o.fin > 0 ? 0 : v, 0);
  if (o.fin > 0) g.gain.linearRampToValueAtTime(v, Math.min(o.fin, outDur));
  if (o.fout > 0) { g.gain.setValueAtTime(v, Math.max(0, outDur - o.fout)); g.gain.linearRampToValueAtTime(0, outDur); }
  src.connect(g); g.connect(off.destination);
  src.start(0, from, span);
  const out = await off.startRendering();
  const chans = [];
  for (let c = 0; c < ch; c++) chans.push(out.getChannelData(c));
  let peak = 0;
  for (const c of chans) for (let i = 0; i < c.length; i++) { const a = Math.abs(c[i]); if (a > peak) peak = a; }
  if (o.norm && peak > 0.0001) {
    const k = 0.98 / peak;
    for (const c of chans) for (let i = 0; i < c.length; i++) c[i] *= k;
  } else if (peak > 1) { // zaštita od izobličenja
    for (const c of chans) for (let i = 0; i < c.length; i++) c[i] = clamp(c[i], -1, 1);
  }
  return chans;
}

function i16(chans, from, to) {
  const c = chans.length, n = to - from, out = new Int16Array(n * c);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) {
    const v = clamp(chans[k][from + i], -1, 1);
    out[i * c + k] = v < 0 ? v * 32768 : v * 32767;
  }
  return out;
}

async function encMp3(chans, sr, kbps, prog) {
  if (!window.lamejs) throw new Error('MP3 enkoder nije dostupan');
  const ch = chans.length;
  const enc = new lamejs.Mp3Encoder(ch, sr, kbps);
  const parts = [], BL = 1152 * 20, n = chans[0].length;
  const toI = a => { const o = new Int16Array(a.length); for (let i = 0; i < a.length; i++) { const v = clamp(a[i], -1, 1); o[i] = v < 0 ? v * 32768 : v * 32767; } return o; };
  let t0 = Date.now();
  for (let i = 0; i < n; i += BL) {
    if (CV.stop) throw new Error('Zaustavljeno');
    const l = toI(chans[0].subarray(i, i + BL));
    const r = ch > 1 ? toI(chans[1].subarray(i, i + BL)) : null;
    const b = ch > 1 ? enc.encodeBuffer(l, r) : enc.encodeBuffer(l);
    if (b.length) parts.push(new Uint8Array(b));
    if (Date.now() - t0 > 50) { t0 = Date.now(); prog(i / n); await sleep(0); }
  }
  const e = enc.flush();
  if (e.length) parts.push(new Uint8Array(e));
  return new Blob(parts, { type: 'audio/mpeg' });
}

async function encNative(fmt, chans, sr, bitrate, name, mime, prog) {
  if (!NT) throw new Error('Ovaj format radi samo u Android aplikaciji');
  const err = NT.encStart(fmt, sr, chans.length, bitrate);
  const loc = LOC.get('audio');
  if (err) throw new Error(err);
  const n = chans[0].length, BL = sr * 2;
  try {
    for (let i = 0; i < n; i += BL) {
      if (CV.stop) throw new Error('Zaustavljeno');
      const pcm = i16(chans, i, Math.min(n, i + BL));
      const b64 = await blobToB64(new Blob([pcm.buffer]));
      const e = NT.encFeed(b64);
      if (e) throw new Error(e);
      prog(i / n);
      await sleep(0);
    }
  } catch (e) { NT.encAbort(); throw e; }
  const r = JSON.parse(NT.encFinish2 ? NT.encFinish2(name, mime, JSON.stringify(loc)) : NT.encFinish(name, mime));
  if (r.ok && !r.name) r.name = name;
  if (!r.ok) throw new Error(r.err || 'Greška enkodera');
  return r;
}

async function convertOne(i) {
  const item = CV.files[i], file = item.file, o = CV.o, F = FMTS[CV.fmt];
  setFileState(i, 'Čitam i dekodiram…', 0.02);
  let buf;
  try { buf = await decodeFile(file); }
  catch (e) { throw new Error('Ne mogu pročitati zvuk iz ove datoteke'); }
  let sr = F.sr || o.sr || buf.sampleRate;
  if (CV.fmt === 'mp3') { const ok = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000]; if (!ok.includes(sr)) sr = ok.reduce((a, b) => Math.abs(b - sr) < Math.abs(a - sr) ? b : a); }
  if (['m4a', 'aac'].includes(CV.fmt) && sr > 48000) sr = 48000;
  if (CV.fmt === 'flac' && sr > 655350) sr = 48000;
  let ch = F.mono ? 1 : (o.ch || Math.min(2, buf.numberOfChannels));
  let kbps = o.kbps;
  if (CV.fmt === 'mp3' && sr < 32000 && kbps > 160) kbps = 160;
  if (CV.fmt === 'mp3' && sr < 16000 && kbps > 64) kbps = 64;
  setFileState(i, 'Obrađujem…', 0.1);
  const chans = await processAudio(buf, o, sr, ch);
  buf = null;
  const base = cleanName(item.out) || cleanName(baseOf(file.name)) || 'zvuk';
  const name = base + '.' + CV.fmt;
  const prog = p => setFileState(i, 'Kodiram… ' + Math.round(p * 100) + '%', 0.15 + p * 0.75);
  let res;
  if (F.js) {
    let blob;
    if (CV.fmt === 'mp3') blob = await encMp3(chans, sr, kbps, prog);
    else if (CV.fmt === 'wav') blob = AudioEnc.wav(chans, sr, o.bits);
    else blob = await AudioEnc.flac(chans, sr, o.bits === 24 ? 24 : 16, prog);
    setFileState(i, 'Spremam…', 0.92);
    res = await saveBlob(blob, name, F.mime, 'audio', p => setFileState(i, null, 0.92 + p * 0.08));
    if (res.ok) res.size = blob.size;
  } else {
    const br = F.fixed || kbps * 1000;
    res = await encNative(CV.fmt, chans, sr, br, name, F.mime, prog);
  }
  if (!res.ok) throw new Error(res.err || 'Nije sačuvano');
  res.mime = F.mime;
  item.res = res;
  setFileState(i, 'Gotovo: ' + res.path + (res.size ? ' (' + (res.size / 1048576).toFixed(2) + ' MB)' : ''), 1);
  renderConvList();
}

async function convertAll() {
  if (CV.busy) return;
  if (!CV.files.length) { $('#fConv').click(); return; }
  const F = FMTS[CV.fmt];
  if (!F.js && NT && !NT.canEncode(CV.fmt)) { toast('Telefon nema enkoder za ' + F.l + '. Izaberi MP3, WAV ili FLAC.'); return; }
  CV.busy = true; CV.stop = false;
  $('#cGo').disabled = true; $('#cStop').classList.remove('hide');
  NT && NT.keepAwake(true);
  let ok = 0;
  CV.files.forEach(f => { if (f.res && f.res.ok) f.out = baseOf(f.res.name); f.res = null; f.p = 0; f.status = 'Čeka'; });
  renderConvList();
  for (let i = 0; i < CV.files.length; i++) {
    if (CV.stop) { setFileState(i, 'Zaustavljeno', 0); continue; }
    try { await convertOne(i); ok++; }
    catch (e) { setFileState(i, 'Greška: ' + (e.message || e), 0); }
    await sleep(30);
  }
  CV.busy = false;
  NT && NT.keepAwake(false);
  $('#cGo').disabled = false; $('#cStop').classList.add('hide');
  renderConvList();
  toast(ok ? `Konvertovano ${ok} od ${CV.files.length}. Spremljeno u: ${locLabel('audio', LOC.get('audio'))}` : 'Ništa nije konvertovano');
}

function convBind() {
  $('#cPick').onclick = () => $('#fConv').click();
  $('#fConv').onchange = e => { for (const f of e.target.files) CV.files.push({ file: f }); e.target.value = ''; renderConvList(); };
  $('#cClear').onclick = () => { if (!CV.busy) { CV.files = []; renderConvList(); } };
  $('#cGo').onclick = convertAll;
  $('#cStop').onclick = () => { CV.stop = true; };
  $('#cVid').onclick = () => $('#fVid').click();
  $('#cA2V').onclick = () => $('#fA2V').click();
  $('#fA2V').onchange = async e => {
    const fs = [...e.target.files]; e.target.value = '';
    const au = fs.find(f => mediaType(f) === 'audio') || fs.find(f => mediaType(f) === 'video');
    const pic = fs.find(f => mediaType(f) === 'image');
    if (!au) { toast('Odaberi MP3 ili drugi zvučni zapis (i po želji jednu sliku)'); return; }
    await openNewProject('Video od ' + baseOf(au.name));
    showPage('edit');
    const m = await addFile(au); if (!m) return;
    const P = S.proj;
    if (pic) { const pm = await addFile(pic); if (pm) { const c = mainClip(pm.id); c.dur = m.dur; c.kb = 'in'; P.main.push(c); } }
    if (!P.main.length) { const c = colorClip('#0f3d2e'); c.color2 = '#d4af37'; c.pat = 'arab'; c.dur = m.dur; P.main.push(c); P.text.push(newText({ text: baseOf(au.name), start: 0, dur: Math.min(m.dur, 8), size: 7, ain: 'letters' })); }
    P.audio.push({ id: uid(), mid: m.id, start: 0, in: 0, out: m.dur, speed: 1, vol: 100, mute: false, fadeIn: 0, fadeOut: 0 });
    changed();
    setTimeout(exportDialog, 400);
  };
  $('#fVid').onchange = async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    await openNewProject('Konverzija ' + f.name.replace(/\.[^.]+$/, ''));
    showPage('edit');
    await importMain([f]);
    setTimeout(exportDialog, 400);
  };
}
