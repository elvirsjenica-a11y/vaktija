const { app, BrowserWindow, Menu, ipcMain, dialog, shell, clipboard } = require('electron');
const path = require('path'), fs = require('fs'), { execFile } = require('child_process');
const PROBA = process.env.DEKL_PROBA; // samo za proveru pri gradnji
let w;
function create() {
  Menu.setApplicationMenu(null);
  w = new BrowserWindow({ width: 1280, height: 820, minWidth: 420, minHeight: 560, title: 'Deklaracije', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true, backgroundColor: '#e8edee', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', e => e.preventDefault());
  if (!PROBA) w.maximize();
  w.loadFile(path.join(__dirname, 'www', 'index.html'));
  if (PROBA) w.webContents.once('did-finish-load', proba);
}
/* fajl na ostavu (clipboard), da se u razgovoru samo nalepi sa Ctrl+V */
const naOstavu = f => new Promise(ok => execFile('powershell.exe', ['-NoProfile', '-STA', '-Command', "Add-Type -AssemblyName System.Windows.Forms; $l = New-Object System.Collections.Specialized.StringCollection; [void]$l.Add($env:DEKL_F); [System.Windows.Forms.Clipboard]::SetFileDropList($l)"], { env: { ...process.env, DEKL_F: f }, windowsHide: true, timeout: 20000 }, e => ok(!e)));
const ime = s => path.basename(String(s)).replace(/[<>:"/\\|?*]/g, '');
ipcMain.handle('radi', async (e, x) => {
  const b = Buffer.from(x.b), n = ime(x.ime);
  if (x.akcija === 'sacuvaj') { const r = await dialog.showSaveDialog(w, { defaultPath: path.join(app.getPath('documents'), n) }); if (r.canceled) return ''; fs.writeFileSync(r.filePath, b); return 'Sačuvano: ' + r.filePath; }
  const d = path.join(app.getPath('documents'), 'Deklaracije'); fs.mkdirSync(d, { recursive: true }); let f = path.join(d, n);
  try { fs.writeFileSync(f, b); } catch (_) { f = path.join(d, n.replace(/(\.[^.]+)$/, ' ' + Date.now() + '$1')); fs.writeFileSync(f, b); } // fajl je otvoren u Wordu
  if (x.akcija === 'otvori') { const g = await shell.openPath(f); return g ? 'Nema programa za ovaj fajl. Sačuvan je u Dokumenti \\ Deklaracije' : ''; }
  const ok = await naOstavu(f); if (!ok || x.cilj === 'ostalo') shell.showItemInFolder(f);
  const adr = { whatsapp: 'whatsapp://send', viber: 'viber://chats', mejl: 'mailto:?subject=' + encodeURIComponent(n.replace(/\.[^.]+$/, '')) }[x.cilj];
  if (adr) { try { await shell.openExternal(adr); } catch (_) { if (x.cilj === 'whatsapp') await shell.openExternal('https://web.whatsapp.com'); else shell.showItemInFolder(f); } }
  return ok ? 'Fajl je kopiran. Otvori razgovor ili mejl i pritisni Ctrl+V. (Sačuvan je i u Dokumenti \\ Deklaracije)' : 'Fajl je u Dokumenti \\ Deklaracije. Prevuci ga u razgovor ili mejl.';
});
ipcMain.handle('fajl', (e, n) => { if (!/^(ocr|pdfjs)\/[\w.-]+$/.test(n)) throw new Error('fajl'); return fs.readFileSync(path.join(__dirname, 'www', n)); });
ipcMain.handle('claude', () => shell.openExternal('https://claude.ai/new')); ipcMain.handle('ostava', () => clipboard.readText());
async function proba() {
  const cek = ms => new Promise(r => setTimeout(r, ms)), js = s => w.webContents.executeJavaScript(s), log = [];
  const slika = async n => fs.writeFileSync(path.join(PROBA, n), (await w.webContents.capturePage()).toPNG());
  try {
    for (let i = 0; i < 60 && !await js('!!window.SPREMNO'); i++) await cek(500);
    await cek(4000); log.push('fontova ' + await js('FL.length')); await slika('pc1.png');
    await js('otvori(deklSve[0].id)'); await cek(1500); await slika('pc2.png');
    await js("tab='sabloni';panel('Šabloni',pSabloni,{pred:false});osvezi()"); await cek(3500); await slika('pc4.png'); await js('zatvoriPanel()'); await js('listOd(D.id)'); await cek(2000); await slika('pc3.png');
    const u = await js("docx(D,'tekst').then(b=>b.arrayBuffer()).then(a=>Array.from(new Uint8Array(a)))"); fs.writeFileSync(path.join(PROBA, 'pc.docx'), Buffer.from(u));
    const f = path.join(PROBA, 'pc.docx'); log.push('ostava ' + await naOstavu(f));
    log.push(await new Promise(ok => execFile('powershell.exe', ['-NoProfile', '-STA', '-Command', 'Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Clipboard]::GetFileDropList()'], (e, o) => ok('u ostavi: ' + o))));
    await js("(async()=>{await zatvori();const d=noviWord('Proba','<h1>Naslov</h1>'+'<p>Porodična radionica iz Sjenice pravi domaće pite.</p>'.repeat(40));await upisiWord(d);await otvoriWord(d.id);novaTabela(3,3);return 1})()"); await cek(2000); await slika('pc5.png');
    log.push('word strana ' + await js('wBr')); await js("zatvoriWord().then(()=>modul('prez')).then(()=>novaPrezDij()).then(()=>1)"); await cek(1500); await slika('pc6.png');
    await js("[...document.querySelectorAll('#dij button')].find(b=>b.textContent.includes('Moji proizvodi')).click();1"); await cek(2000); await slika('pc7.png'); await js('pusti(0);1'); await cek(2500); await slika('pc8.png');
    await js('krajEmisije();1'); await cek(800); await js("(async()=>{await zatvori();await modul('dekl');const d=SABLONI[2][1]();await upisi(d);await otvori(d.id);tab='sabloni';panel('1000 etiketa',pE1000,{pred:false});osvezi();return 1})()"); await cek(5000); await slika('pc9.png');
    log.push('citac ' + await js("(async()=>{const a=Date.now(),c=slikaStrane(SABLONI[0][1](),0,10),r=await razdvoji(c,100);return JSON.stringify([Date.now()-a,r.broj,r.imaCit,r.p.map(o=>o.p?o.p[0].r[0].t:o.t||'').filter(Boolean)])})()"));
    const pd = path.join(process.env.PDFPROBA || '', 'proba.pdf'); if (process.env.PDFPROBA) { const b64 = fs.readFileSync(pd).toString('base64');
      log.push('pdf ' + await js("(async()=>{await zatvori();await modul('prez');AU=auNov();const t=performance.now(),A=await procitajSve([new File([Uint8Array.from(atob('" + b64 + "'),c=>c.charCodeAt(0))],'proba.pdf')],''),d=await sastavi(A,AU.o);await upisi(d);await otvori(d.id);const o=P().find(o=>o.k==='art');if(o){izb=[o.id];tab='stilovi';osvezi();panel('3D format',p3Format,{pred:false})}return JSON.stringify([Math.round(performance.now()-t),d.strane.length,d.strane.map(s=>(s.p.find(o=>o.ul==='naslov')||{}).ul),sviStilovi().length])})()")); await cek(3000); await slika('pc10.png'); }
  } catch (e) { log.push('GRESKA ' + e.stack); }
  fs.writeFileSync(path.join(PROBA, 'pc.txt'), log.join('\n')); app.exit(0);
}
if (!PROBA && !app.requestSingleInstanceLock()) app.quit(); else { app.on('second-instance', () => { if (w) { if (w.isMinimized()) w.restore(); w.focus(); } }); app.whenReady().then(create); }
app.on('window-all-closed', () => app.quit());
