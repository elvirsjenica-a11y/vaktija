/* Jezgro: stanje, mediji, projekat, historija, spremanje, dijalozi. */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const NT = window.Native || null;
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
function fmtT(t, dec = true) {
  t = Math.max(0, t || 0);
  const m = Math.floor(t / 60), s = t - m * 60;
  return String(m).padStart(2, '0') + ':' + (dec ? s.toFixed(1).padStart(4, '0') : String(Math.floor(s)).padStart(2, '0'));
}
function getP(o, p) { return p.split('.').reduce((a, k) => a == null ? a : a[k], o); }
function setP(o, p, v) { const k = p.split('.'); const last = k.pop(); let t = o; for (const x of k) { if (t[x] == null) t[x] = {}; t = t[x]; } t[last] = v; }

/* ---------- ikone ---------- */
const IC = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  gear: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h4M7 13h10"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
  pause: '<path d="M7 4h4v16H7zM14 4h4v16h-4z" fill="currentColor"/>',
  start: '<path d="M6 5v14M19 5 9 12l10 7z"/>',
  end: '<path d="M18 5v14M5 5l10 7-10 7z"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  media: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  layer: '<rect x="3" y="3" width="14" height="14" rx="2"/><rect x="8" y="8" width="13" height="13" rx="2"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  shape: '<rect x="3" y="11" width="9" height="9"/><circle cx="16" cy="8" r="5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  blur: '<circle cx="7" cy="7" r="2"/><circle cx="17" cy="7" r="2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><circle cx="12" cy="12" r="2"/>',
  color: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18" fill="currentColor"/>',
  split: '<path d="M12 3v18M5 8l-3 4 3 4M19 8l3 4-3 4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  freeze: '<path d="M12 2v20M4 6l16 12M20 6 4 18"/>',
  detach: '<path d="M4 15v-6M8 18V6M12 15V9M16 20V4M20 14v-4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  edit2: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trans: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  replace: '<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
  edit3: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  conv: '<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
  folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 4v5M16 4v5M8 15v5M16 15v5"/>',
  sticker: '<path d="M4 4h12l4 4v12H4z"/><path d="M16 4v4h4"/><path d="M9 14c1 1.5 5 1.5 6 0"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8 11 8-4M8 13l8 4"/>',
  open: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24">${IC[n] || ''}</svg>`;

/* ---------- toast i dijalozi ---------- */
let toastT = 0;
function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), ms);
}
let dlgClose = null;
function dialog(html, onClose) {
  $('#dlg').innerHTML = html;
  $('#dlgw').classList.remove('hide');
  dlgClose = onClose || null;
  return $('#dlg');
}
function closeDialog() {
  $('#dlgw').classList.add('hide');
  $('#dlg').innerHTML = '';
  const f = dlgClose; dlgClose = null;
  if (f) f();
}
function confirmBox(msg, yes = 'Da', no = 'Ne') {
  return new Promise(res => {
    const d = dialog(`<h2>${esc(msg)}</h2><div class="row" style="justify-content:flex-end;margin-top:14px"><button id="cbN">${esc(no)}</button><button class="pri" id="cbY">${esc(yes)}</button></div>`, () => res(false));
    d.querySelector('#cbN').onclick = () => closeDialog();
    d.querySelector('#cbY').onclick = () => { dlgClose = null; closeDialog(); res(true); };
  });
}
function promptBox(title, val) {
  return new Promise(res => {
    const d = dialog(`<h2>${esc(title)}</h2><input id="pbI" value="${esc(val || '')}"><div class="row" style="justify-content:flex-end;margin-top:14px"><button id="pbN">Odustani</button><button class="pri" id="pbY">U redu</button></div>`, () => res(null));
    const i = d.querySelector('#pbI');
    setTimeout(() => i.focus(), 50);
    d.querySelector('#pbN').onclick = () => closeDialog();
    d.querySelector('#pbY').onclick = () => { const v = i.value; dlgClose = null; closeDialog(); res(v); };
  });
}

/* ---------- spremanje datoteka na telefon ---------- */
function blobToB64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const s = r.result; res(s.slice(s.indexOf(',') + 1)); };
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}
const IS_WIN = !!(NT && NT.platform && NT.platform() === 'win');
const cleanName = n => String(n || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
const LOC = {
  list() { try { return JSON.parse(localStorage.getItem('vs_folders') || '[]'); } catch (e) { return []; } },
  saveList(l) { try { localStorage.setItem('vs_folders', JSON.stringify(l)); } catch (e) { } },
  get(kind) { try { return JSON.parse(localStorage.getItem('vs_loc_' + kind) || 'null') || { type: 'default' }; } catch (e) { return { type: 'default' }; } },
  set(kind, v) { try { localStorage.setItem('vs_loc_' + kind, JSON.stringify(v)); } catch (e) { } },
};
function defLabel(kind) {
  if (IS_WIN && NT.defaultDir) return NT.defaultDir(kind);
  return 'Telefon/' + ({ video: 'Movies', audio: 'Music', image: 'Pictures' }[kind] || 'Download') + '/VideoStudio';
}
function locLabel(kind, l) {
  if (!l || l.type === 'default') return defLabel(kind);
  if (l.type === 'download') return IS_WIN ? NT.defaultDir('other') : 'Telefon/Download/VideoStudio';
  return l.label || l.uri;
}
let folderCb = null;
window.onFolderPicked = r => { const f = folderCb; folderCb = null; if (f) f(r); };
function pickFolder(which) {
  return new Promise(res => {
    if (!NT || !NT.pickFolder) { toast('Izbor foldera radi u aplikaciji'); res(null); return; }
    folderCb = r => res(r && r.ok ? r : null);
    NT.pickFolder(which || 'any');
  });
}
/* Komponenta: gdje spremiti (kind: audio | video | image) */
function locPicker(box, kind, onChange) {
  const render = () => {
    const cur = LOC.get(kind), list = LOC.list();
    const opts = [{ type: 'default' }];
    if (!IS_WIN) opts.push({ type: 'download' });
    list.forEach(f => opts.push(f));
    const same = (a, b) => a.type === b.type && (a.uri || '') === (b.uri || '');
    box.innerHTML = `<div class="flist" style="margin-top:4px">${opts.map((o, i) => `<div class="fi" style="padding:6px 8px"><label class="row grow" style="cursor:pointer"><input type="radio" name="loc_${kind}" data-i="${i}"${same(o, cur) ? ' checked' : ''}><span class="nm" style="white-space:normal;word-break:break-all">${esc(locLabel(kind, o))}</span></label>${o.type === 'tree' || o.type === 'dir' ? `<button class="gh" data-rm="${i}" title="Ukloni iz liste">${ic('x')}</button>` : ''}</div>`).join('')}</div>
      <div class="row wrap" style="margin-top:6px">${IS_WIN ? `<button data-p="any">${ic('folder')} Odaberi folder ili disk…</button>` : `<button data-p="any">${ic('folder')} Odaberi folder…</button>${NT && NT.hasSd && NT.hasSd() ? `<button data-p="sd">${ic('folder')} Memorijska kartica…</button>` : ''}`}</div>`;
    box.querySelectorAll('input[type=radio]').forEach(r => r.onchange = () => { LOC.set(kind, opts[+r.dataset.i]); if (onChange) onChange(); });
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => {
      const o = opts[+b.dataset.rm], l = LOC.list().filter(f => f.uri !== o.uri);
      LOC.saveList(l);
      if (same(LOC.get(kind), o)) LOC.set(kind, { type: 'default' });
      render();
    });
    box.querySelectorAll('[data-p]').forEach(b => b.onclick = async () => {
      const r = await pickFolder(b.dataset.p);
      if (!r) return;
      const f = { type: IS_WIN ? 'dir' : 'tree', uri: r.uri, label: r.label };
      const l = LOC.list().filter(x => x.uri !== f.uri); l.unshift(f); LOC.saveList(l.slice(0, 12));
      LOC.set(kind, f);
      render();
      if (onChange) onChange();
      toast('Sprema se u: ' + f.label);
    });
  };
  render();
}
async function saveBlob(blob, name, mime, kind, onProg, loc) {
  if (!NT) { // u običnom pregledniku
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    return { ok: true, path: name, uri: '', name };
  }
  loc = loc || LOC.get(kind);
  const id = NT.saveStart2 ? NT.saveStart2(name, mime, kind, JSON.stringify(loc)) : NT.saveStart(name, mime, kind);
  if (id < 0) return { ok: false, err: 'Ne mogu napraviti datoteku (provjeri da li folder još postoji i da li je kartica ubačena)' };
  const CH = 768 * 1024;
  for (let o = 0; o < blob.size; o += CH) {
    const b64 = await blobToB64(blob.slice(o, o + CH));
    if (!NT.saveChunk(id, b64)) { NT.saveCancel(id); return { ok: false, err: 'Greška pri upisu (nema mjesta?)' }; }
    if (onProg) onProg(Math.min(1, (o + CH) / blob.size));
  }
  try { const r = JSON.parse(NT.saveEnd(id)); if (r.ok && !r.name) r.name = name; return r; } catch (e) { return { ok: false, err: String(e) }; }
}
/* Preimenovanje spremljene datoteke; res se mijenja na mjestu */
async function renameSaved(res) {
  if (!NT || !NT.rename || !res || !res.ok) { toast('Preimenovanje nije moguće ovdje'); return false; }
  const old = res.name || String(res.path || '').split(/[\\/]/).pop();
  const dot = old.lastIndexOf('.'), ext = dot > 0 ? old.slice(dot) : '', base = dot > 0 ? old.slice(0, dot) : old;
  let n = await promptBox('Novo ime datoteke', base);
  if (n == null) return false;
  n = cleanName(n.replace(/\.[a-z0-9]{2,4}$/i, m => m.toLowerCase() === ext.toLowerCase() ? '' : m));
  if (!n) return false;
  const r = JSON.parse(NT.rename(res.uri || '', res.file || '', n + ext));
  if (!r.ok) { toast(r.err || 'Nije preimenovano'); return false; }
  const nn = r.name || n + ext;
  res.path = String(res.path || '').replace(/[^\\/]*$/, nn);
  res.name = nn; if (r.uri) res.uri = r.uri; if (r.file) res.file = r.file;
  toast('Preimenovano u ' + nn);
  return true;
}
function savedDialog(res, mime, title) {
  if (!res.ok) { dialog(`<h2>Nije sačuvano</h2><div class="mut">${esc(res.err || '')}</div><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="pri" id="sdOk">U redu</button></div>`).querySelector('#sdOk').onclick = closeDialog; return; }
  const d = dialog(`<h2>${esc(title || 'Sačuvano')}</h2><div>Datoteka je u:</div><div class="mut" id="sdPath" style="word-break:break-all;margin:4px 0 14px">${esc(res.path)}</div>
  <div class="row wrap" style="justify-content:flex-end"><button id="sdRn">${ic('edit')} Preimenuj</button><button id="sdSh">${ic(IS_WIN ? 'folder' : 'share')} ${IS_WIN ? 'Prikaži u folderu' : 'Podijeli'}</button><button id="sdOp">${ic('open')} Otvori</button><button class="pri" id="sdOk">U redu</button></div>`);
  d.querySelector('#sdOk').onclick = closeDialog;
  const can = NT && (res.uri || res.file);
  d.querySelector('#sdSh').disabled = !can;
  d.querySelector('#sdOp').disabled = !can;
  d.querySelector('#sdRn').disabled = !(NT && NT.rename);
  d.querySelector('#sdRn').onclick = async () => { const keep = { ...res }; dlgClose = null; const ok = await renameSaved(keep); Object.assign(res, keep); savedDialog(res, mime, title); void ok; };
  d.querySelector('#sdSh').onclick = () => NT.share(res.uri || res.file, mime);
  d.querySelector('#sdOp').onclick = () => NT.open(res.uri || res.file, mime);
}

/* ---------- baza (IndexedDB) ---------- */
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      let r;
      try { r = indexedDB.open('videostudio', 1); } catch (e) { rej(e); return; }
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('projects')) d.createObjectStore('projects', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('media')) d.createObjectStore('media', { keyPath: 'id' });
      };
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async op(store, mode, fn) {
    const d = await this.open();
    return new Promise((res, rej) => {
      const tx = d.transaction(store, mode);
      const st = tx.objectStore(store);
      const rq = fn(st);
      tx.oncomplete = () => res(rq && rq.result);
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error);
    });
  },
  put(store, v) { return this.op(store, 'readwrite', s => s.put(v)); },
  get(store, k) { return this.op(store, 'readonly', s => s.get(k)); },
  del(store, k) { return this.op(store, 'readwrite', s => s.delete(k)); },
  all(store) { return this.op(store, 'readonly', s => s.getAll()); },
};

/* ---------- stanje ---------- */
const S = {
  media: {},      // id -> medij
  proj: null,
  sel: null,      // {list:'main'|'over'|'text'|'audio', id}
  T: 0,
  playing: false,
  pps: 50,        // piksela po sekundi
  hist: [], fut: [],
  exporting: null,
  recording: null,
  total: 0,
};

function dims(P, res) {
  res = res || P.res;
  const [a, b] = P.aspect.split(':').map(Number);
  let w, h;
  if (a >= b) { h = res; w = res * a / b; } else { w = res; h = res * b / a; }
  return [Math.round(w / 2) * 2, Math.round(h / 2) * 2];
}

const FILT0 = () => ({ bri: 0, con: 0, sat: 0, hue: 0, blur: 0, gray: 0, sep: 0, inv: 0, temp: 0, vig: 0, fade: 0, op: 100 });

function newProject(name) {
  const d = new Date();
  return {
    id: uid(), name: name || ('Projekat ' + d.toLocaleDateString('bs') + ' ' + d.toLocaleTimeString('bs', { hour: '2-digit', minute: '2-digit' })),
    created: Date.now(), updated: Date.now(), autoAspect: true,
    aspect: '16:9', res: 720, fps: 30, bg: 'blur', bgColor: '#000000',
    main: [], over: [], text: [], audio: [],
  };
}

function mainClip(mid) {
  const m = S.media[mid];
  const c = {
    id: uid(), kind: 'media', mid, in: 0, out: m.type === 'video' ? m.dur : 0, dur: m.type === 'image' ? 4 : 0,
    speed: 1, vol: 100, mute: false, fadeIn: 0, fadeOut: 0,
    fit: 'fit', zoom: 1, px: 0, py: 0, rot: 0, flipH: false, flipV: false,
    filt: FILT0(), preset: 'none', kb: m.type === 'image' ? 'in' : 'none',
    zp: { on: false, s1: 1, x1: 0, y1: 0, s2: 1.6, x2: 0, y2: 0 },
    tr: { type: 'none', dur: 0.8 },
  };
  return c;
}
function colorClip(color) {
  return { id: uid(), kind: 'color', color: color || '#1d3557', color2: '#e63946', grad: false, dur: 3, speed: 1, filt: FILT0(), kb: 'none', fit: 'fit', zoom: 1, px: 0, py: 0, rot: 0, zp: { on: false, s1: 1, x1: 0, y1: 0, s2: 1.6, x2: 0, y2: 0 }, tr: { type: 'none', dur: 0.8 } };
}

function clipLen(c) {
  if (c.kind === 'media') {
    const m = S.media[c.mid];
    if (m && m.type === 'video') return Math.max(0.05, (c.out - c.in) / c.speed);
  }
  return Math.max(0.1, c.dur);
}
function itemLen(it) {
  if ((it.kind === 'media' || it.mid) && S.media[it.mid] && S.media[it.mid].type !== 'image') return Math.max(0.05, (it.out - it.in) / (it.speed || 1));
  return Math.max(0.1, it.dur);
}

function layout() {
  const P = S.proj;
  let t = 0;
  P.main.forEach((c, i) => {
    c._start = t;
    c._len = clipLen(c);
    const nx = P.main[i + 1];
    let tr = 0;
    if (nx && c.tr && c.tr.type !== 'none') tr = Math.min(c.tr.dur, c._len / 2, clipLen(nx) / 2);
    c._tr = tr;
    t += c._len - tr;
  });
  let end = t;
  for (const k of ['over', 'text', 'audio']) for (const it of P[k]) { it._len = itemLen(it); end = Math.max(end, it.start + it._len); }
  S.mainEnd = t;
  S.total = end;
}

function findSel() {
  if (!S.sel || !S.proj) return null;
  return S.proj[S.sel.list].find(x => x.id === S.sel.id) || null;
}

/* ---------- historija ---------- */
let histT = 0, saveT = 0, histPending = false;
function snapshot() { return JSON.stringify(S.proj, (k, v) => k[0] === '_' ? undefined : v); }
function pushHist(now) {
  clearTimeout(histT);
  histPending = true;
  const f = () => {
    histPending = false;
    const s = snapshot();
    if (S.hist[S.hist.length - 1] === s) return;
    S.hist.push(s);
    if (S.hist.length > 60) S.hist.shift();
    S.fut = [];
    updUndo();
    scheduleSave();
  };
  if (now) f(); else histT = setTimeout(f, 350);
}
function undo() {
  if (histPending) { clearTimeout(histT); pushHist(true); }
  if (S.hist.length < 2) return;
  S.fut.push(S.hist.pop());
  S.proj = JSON.parse(S.hist[S.hist.length - 1]);
  afterLoad();
}
function redo() {
  if (!S.fut.length) return;
  const s = S.fut.pop();
  S.hist.push(s);
  S.proj = JSON.parse(s);
  afterLoad();
}
function updUndo() {
  $('#bUndo').disabled = S.hist.length < 2;
  $('#bRedo').disabled = !S.fut.length;
}
function afterLoad() {
  if (S.sel && !findSel()) S.sel = null;
  changed(true, false);
  updUndo();
  scheduleSave();
}

/* ---------- automatsko spremanje projekta ---------- */
function scheduleSave() {
  clearTimeout(saveT);
  saveT = setTimeout(saveProject, 1500);
}
async function saveProject() {
  if (!S.proj) return;
  const P = S.proj;
  const json = snapshot();
  let thumb = '';
  try {
    const c = document.createElement('canvas');
    c.width = 160; c.height = 90;
    c.getContext('2d').drawImage($('#cv'), 0, 0, 160, 90);
    thumb = c.toDataURL('image/jpeg', 0.6);
  } catch (e) { }
  try {
    await DB.put('projects', { id: P.id, name: P.name, updated: Date.now(), dur: S.total, thumb, json, mids: usedMedia(P) });
  } catch (e) { }
}
function usedMedia(P) {
  const s = new Set();
  for (const k of ['main', 'over', 'audio']) for (const it of P[k]) if (it.mid) s.add(it.mid);
  return [...s];
}
async function storeMedia(m) {
  try {
    await DB.put('media', { id: m.id, type: m.type, name: m.name, blob: m.blob, dur: m.dur, w: m.w, h: m.h, thumb: m.thumb, peaks: m.peaks || null });
    m.stored = true;
  } catch (e) {
    toast('Medij nije spremljen u projekat (malo prostora)');
  }
}

/* ---------- mediji ---------- */
function mediaType(f) {
  const t = f.type || '';
  if (t.startsWith('video')) return 'video';
  if (t.startsWith('image')) return 'image';
  if (t.startsWith('audio')) return 'audio';
  const n = (f.name || '').toLowerCase();
  if (/\.(mp4|webm|mkv|mov|3gp|avi|m4v)$/.test(n)) return 'video';
  if (/\.(jpe?g|png|gif|webp|bmp|heic)$/.test(n)) return 'image';
  return 'audio';
}

function loadMeta(m) {
  return new Promise(res => {
    if (m.type === 'image') {
      const img = new Image();
      img.onload = () => {
        m.w = img.naturalWidth; m.h = img.naturalHeight; m.img = img; m.dur = 4;
        if (!m.thumb) m.thumb = thumbOf(img, m.w, m.h);
        res(m);
      };
      img.onerror = () => { m.bad = true; res(m); };
      img.src = m.url;
      return;
    }
    const el = document.createElement(m.type === 'video' ? 'video' : 'audio');
    el.preload = 'auto'; el.muted = true; el.playsInline = true;
    let done = false;
    const fin = () => { if (done) return; done = true; el.removeAttribute('src'); el.load(); res(m); };
    el.onloadedmetadata = () => {
      m.dur = isFinite(el.duration) ? el.duration : 0;
      if (m.type === 'video') {
        m.w = el.videoWidth; m.h = el.videoHeight;
        if (!m.w) { m.type = 'audio'; }
      }
      if (!m.dur) {
        // neki WebM nemaju trajanje - pretraži do kraja
        el.currentTime = 1e7;
        el.ontimeupdate = () => { el.ontimeupdate = null; m.dur = el.duration || el.currentTime; if (m.type === 'video' && !m.thumb) { el.currentTime = Math.min(1, m.dur / 2); el.onseeked = grab; } else fin(); };
        return;
      }
      if (m.type === 'video' && !m.thumb) { el.currentTime = Math.min(1, m.dur / 3); el.onseeked = grab; }
      else fin();
    };
    const grab = () => { el.onseeked = null; try { m.thumb = thumbOf(el, m.w, m.h); } catch (e) { } fin(); };
    el.onerror = () => { m.bad = true; fin(); };
    setTimeout(fin, 15000);
    el.src = m.url;
  });
}
function thumbOf(src, w, h) {
  const c = document.createElement('canvas');
  c.height = 72; c.width = Math.max(40, Math.round(72 * (w || 16) / (h || 9)));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.7);
}
async function wavePeaks(m) {
  if (m.peaks || m.blob.size > 80e6) return;
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ac.decodeAudioData(await m.blob.arrayBuffer());
    ac.close && ac.close();
    const d = buf.getChannelData(0), per = 20, n = Math.ceil(buf.duration * per), step = Math.floor(buf.sampleRate / per);
    const pk = new Array(n);
    for (let i = 0; i < n; i++) {
      let mx = 0;
      for (let j = i * step, e = Math.min(d.length, j + step); j < e; j += 4) { const v = Math.abs(d[j]); if (v > mx) mx = v; }
      pk[i] = Math.round(mx * 100) / 100;
    }
    m.peaks = pk;
  } catch (e) { }
}

async function addFile(f) {
  const m = { id: uid(), type: mediaType(f), name: f.name || 'medij', blob: f, url: URL.createObjectURL(f) };
  await loadMeta(m);
  if (m.bad) { toast('Ne mogu otvoriti: ' + m.name); return null; }
  S.media[m.id] = m;
  if (m.type === 'audio') wavePeaks(m).then(() => { if (m.stored) storeMedia(m); renderTimeline(); });
  storeMedia(m);
  return m;
}

async function loadMediaFromDB(ids) {
  for (const id of ids) {
    if (S.media[id]) continue;
    const r = await DB.get('media', id).catch(() => null);
    if (!r || !r.blob) continue;
    const m = { id: r.id, type: r.type, name: r.name, blob: r.blob, url: URL.createObjectURL(r.blob), dur: r.dur, w: r.w, h: r.h, thumb: r.thumb, peaks: r.peaks, stored: true };
    if (m.type === 'image') await loadMeta(m);
    S.media[id] = m;
  }
}
