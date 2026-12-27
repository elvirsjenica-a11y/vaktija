// Otvara stranicu za televizor kao pretraživač i provjerava prijavu, listu i sliku.
const pp = require('/tmp/nm/node_modules/puppeteer-core');
const [,, url, kod] = process.argv, S = '/tmp/out/slike/tv_';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await pp.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--window-size=1280,720'], defaultViewport: { width: 1280, height: 720 } });
  const p = await b.newPage(); let bad = 0;
  p.on('pageerror', e => { console.log('JS GRESKA', e.message); bad++; });
  const ok = (n, v) => { console.log(v ? 'OK' : 'LOSE', 'tv:', n); if (!v) bad++; };
  const text = () => p.evaluate(() => document.body.innerText);
  const wait = async (f, ms = 20000) => { for (let t = 0; t < ms; t += 500) { if (await p.evaluate(f).catch(() => 0)) return true; await sleep(500); } return false; };
  const igra = 'document.getElementById("v").currentTime > 1.5 && document.getElementById("v").videoWidth > 0';
  await p.goto(url);
  await p.type('#fCode', kod === '1111' ? '2222' : '1111'); await p.click('#bCode');
  ok('pogresan kod odbijen', await wait('document.getElementById("st").textContent.includes("Pogrešan kod")'));
  await p.screenshot({ path: S + '1_kod.png' });
  await p.$eval('#fCode', e => e.value = ''); await p.type('#fCode', kod); await p.keyboard.press('Enter');
  ok('kanali iz telefona', await wait('document.querySelectorAll(".ch").length > 5')); await sleep(2500);
  ok('program', /Kviz|Vijesti|prognoza|program|Fudbal|Film:|serija/i.test(await p.$eval('#pad', e => e.innerText)));
  await p.evaluate(() => document.querySelectorAll('.ch')[2].click());
  ok('slika', await wait(igra)); await sleep(1000); await p.screenshot({ path: S + '2_kanali.png' });
  await p.keyboard.press('ArrowDown'); await p.evaluate(() => document.getElementById('bFull').click()); await sleep(800);
  await p.keyboard.press('ArrowDown'); ok('sljedeci kanal strelicom', await wait('document.getElementById("nm").textContent === "Test Sport 2"') && await wait(igra));
  await p.screenshot({ path: S + '3_cijeli.png' });
  await p.keyboard.press('Escape'); await sleep(800); ok('izlaz', await p.evaluate(() => !document.querySelector('#scr.full')));
  // prijava na televizoru
  await p.click('#bAcc'); await sleep(500);
  await p.type('#fSrv', '10.0.2.2:8099'); await p.type('#fUser', 'proba'); await p.type('#fPass', 'kriva'); await p.screenshot({ path: S + '4_prijava.png' }); await p.click('#bGo');
  ok('pogresna lozinka', await wait('document.getElementById("st").textContent.includes("Pogrešno")'));
  await p.$eval('#fPass', e => e.value = 'tajna 1'); await p.click('#bGo');
  ok('prijava imenom i lozinkom', await wait('document.querySelectorAll(".ch").length > 5'));
  await p.evaluate(() => document.querySelectorAll('.ch')[4].click()); ok('slika sa naloga', await wait(igra));
  await p.click('#bAcc'); await sleep(400); ok('server zapamcen', (await text()).includes('Server: 10.0.2.2:8099') && await p.$eval('#fSrv', e => e.style.display === 'none'));
  await p.evaluate(() => document.querySelectorAll('.tabs button')[2].click()); await p.type('#fM3u', 'http://10.0.2.2:8099/lista.m3u'); await p.click('#bGo');
  ok('M3U na televizoru', await wait('document.querySelectorAll(".ch").length > 5'));
  await p.reload(); ok('pamti prijavu', await wait('document.querySelectorAll(".ch").length > 5'));
  console.log(bad ? 'TV LOSE' : 'TV OK'); await b.close();
})().catch(e => { console.log('TV PAD', e.message); process.exit(1); });
