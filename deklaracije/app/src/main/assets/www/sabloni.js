'use strict';
/* Gotovi stilovi 3D slova, prelivi i sabloni deklaracija */
const DUGA = ['#b000b5', '#ff1e56', '#ff7a00', '#ffe600', '#2fb344', '#1030ff', '#7a00c8'];
const PRELIVI = [DUGA, ['#ffef9f', '#e0a100', '#8a5a00', '#ffe27a'], ['#ffffff', '#9aa5b1', '#eef2f6', '#6b7682'], ['#ff512f', '#dd2476'], ['#ffb347', '#d9480f'], ['#fff176', '#f57f17'], ['#a8e063', '#2e7d32'], ['#00c9a7', '#005c97'],
  ['#56ccf2', '#1a4fd0'], ['#8e9bff', '#5a4fb0'], ['#e0aaff', '#6a00a8'], ['#ff9a9e', '#c2185b'], ['#7b4b2a', '#d9a05b', '#5a3010'], ['#f8e1b0', '#c88a3d'], ['#434343', '#000000'], ['#c6ffdd', '#fbd786', '#f7797d'],
  ['#d31027', '#5a0010'], ['#0f9b0f', '#003300'], ['#b06ab3', '#4568dc'], ['#ff0000', '#ffffff', '#0033a0'], ['#fdfbfb', '#dfe6ec'], ['#fff8e1', '#ffe0a3'], ['#e3f6ec', '#a9dcc0'], ['#e4f0ff', '#a8cdf5']];
const F3 = [ // [font, bold, kurziv]
  ['LiberationSans', 1, 0], ['ArchivoBlack', 0, 0], ['Anton', 0, 0], ['Caladea', 1, 1], ['ComicRelief', 1, 0], ['LiberationSerif', 1, 1], ['Montserrat', 1, 0], ['Chorus', 0, 0], ['Carlito', 1, 1], ['Bonum', 0, 0]];
var sviStilovi = function () {
  const S = []; let n = 0; const g = (i, u = 90) => ({ g: PRELIVI[i], u });
  const d = (o, f) => { const [ff, b, i] = F3[(f ?? n) % F3.length]; S.push({ f: ff, b, i, lw: 0, du: 0, sen: '', iv: 0, sj: 0, ob: '', dp: 0, ...o }); n++; };
  // kao na etiketama
  d({ fi: g(0, 0), sen: 'kosaL', sb: '#9a9a9a' }, 0); d({ fi: g(9), du: 3.2, dk: 120, d1: '#8f97ff', d2: '#0fa3a3', ob: 'kosoD', sav: 45 }, 5); d({ fi: '#1177c0', sen: 'meka', sb: '#7a7a7a', sd: 1 }, 6);
  // dubina
  [[1, '#a87400', '#4a2f00'], [2, '#8d99a6', '#2c343c'], [3, '#b0124f', '#4d0022'], [6, '#2e7d32', '#0b3010'], [8, '#1a4fd0', '#071a55'], [12, '#7b4b2a', '#2f1808'], [16, '#8e0018', '#300008'], [5, '#e08a00', '#6b3300'], [0, '#777777', '#222222'], [10, '#7a1fa2', '#2a0040']].forEach(([i, a, b], k) => d({ fi: g(i, i ? 90 : 0), du: 2.4, dk: [45, 90, 135, 60, 120][k % 5], d1: a, d2: b, iv: k % 2 ? .25 : 0, lw: k % 3 ? 0 : .25, lc: '#ffffff' }));
  // kontura i sjaj
  [['#e53935', '#ffffff', 'meka'], ['#ffd600', '#d50000', 'meka'], ['#ffffff', '#1a4fd0', 'meka'], ['#43a047', '#ffffff', 'meka'], ['#ff8f00', '#3e2723', ''], ['#00acc1', '#ffffff', 'odsjaj'], ['#8e24aa', '#ffd54f', 'meka'], ['#212121', '#ffd54f', 'odsjaj']].forEach(([a, b, c], k) => d({ fi: a, lw: .55, lc: b, sen: c, sb: '#444444', sj: k % 2 }));
  // iskosena ivica
  ['#d32f2f', '#f9a825', '#2e7d32', '#1565c0', '#6a1b9a', '#5d4037', '#37474f', '#e91e63'].forEach((a, k) => d({ fi: a, iv: .5, sen: k % 2 ? 'meka' : 'kosaD', sb: '#777777', sj: k % 3 === 0 }));
  // savijeno + 3D
  [['lukG', 3], ['lukD', 8], ['talas', 0], ['naduv', 4], ['usko', 6], ['kosoG', 1], ['desno', 18], ['stomak', 11], ['kapa', 7], ['zastava', 19], ['trG', 16], ['talas2', 15]].forEach(([o, i], k) => { const c = PRELIVI[i][PRELIVI[i].length - 1]; d({ fi: g(i, i ? 90 : 0), ob: o, sav: 45, du: k % 3 === 2 ? 0 : 2, dk: k % 2 ? 90 : 45, d1: mesaj(c, '#000000', .25), d2: mesaj(c, '#000000', .7), lw: k % 2 ? .3 : 0, lc: '#ffffff', sen: k % 3 === 2 ? 'meka' : '' }); });
  // u dubinu (perspektiva)
  [1, 3, 8, 6, 2, 0].forEach(i => { const c = PRELIVI[i][1]; d({ fi: g(i, i ? 90 : 0), du: 6, dp: 22, dk: 90, d1: mesaj(c, '#000000', .2), d2: '#111111' }); });
  // jednostavna
  ['#000000', '#c62828', '#0d47a1', '#1b5e20'].forEach(a => d({ fi: a })); ['#c62828', '#0d47a1', '#1b5e20'].forEach(a => d({ fi: '#ffffff', lw: .4, lc: a }));
  return S;
};
const rn = (t, x = {}) => ({ f: 'Carlito', s: 9, c: '#000000', b: 1, t, ...x }), ps = (r, x = {}) => ({ al: 'l', r: Array.isArray(r) ? r : [r], ...x });
const T = (x, y, w, h, p, z = {}) => ({ id: nid(), k: 'tekst', x, y, w, h, ru: .5, p, ...z });
const A = (x, y, w, h, t, st, z = {}) => ({ id: nid(), k: 'art', x, y, w, h, t, f: 'LiberationSans', ...st, ...z });
const novi = (tip, ime, w, h, p = []) => ({ id: nid(), tip, ime, w, h, strane: [{ poz: {}, okv: tip === 'dekl' ? { lw: .3, lc: '#1f3b73', uv: 0 } : null, p }], slike: {}, dekl: {}, izm: Date.now() });
/* z: {proizvod, sastojci, neto, naslov, marka, firma, delat, adresa, tel, kod, slika} */
function sablonSirok(z) { // naslov preko cele sirine, kao prva etiketa
  const S = sviStilovi(), f = s => rn(s, { f: 'Caladea' });
  return novi('dekl', z.ime, 100, 76, [
    A(7, 5, 57, 10, z.naslov, S[0], { f: 'LiberationSansNarrow', b: 1, i: 1 }),
    A(66, 7.5, 31, 23, z.marka, S[1], { sav: 55, du: 2.6 }),
    T(3, 20, 76, 6.5, [ps({ ...f(z.proizvod), s: 13 }, { al: 'c' })]),
    T(3, 26.5, 80, 11, [ps([{ ...f('Sastojci: '), s: 11.5 }, { ...f(z.sastojci), s: 11.5 }])]),
    T(3, 38.5, 48, 6, [ps(rn('Neto količina: ' + z.neto, { s: 11.5 }))]),
    T(3, 46, 46, 5, [ps(rn('Upotrebljivo do:', { s: 8.5 }))]),
    T(3, 51, 48, 8, [ps(rn('na temperaturi -18°C', { s: 7.5 })), ps(rn('smrznuti i vakumirani proizvodi.', { s: 7.5 }))]),
    T(52, 39, 46, 21, [ps(rn('Proizvodi:', { s: 11 })), ps(rn(z.firma, { s: 10 }), { uv: 1.5 }), ps(rn(z.adresa, { s: 10 }), { uv: 1.5 }), ps(rn('Tel: ' + z.tel, { s: 10 }), { uv: 1.5 })]),
    T(3, 60, 54, 14.5, [ps(rn('Način pripreme:', { s: 7.5 })), ps(rn('Proizvod otpakovati i staviti u podmazan pleh,', { s: 7.5 })), ps(rn('ostaviti 15-20 min. da se odmrzne.', { s: 7.5 })), ps(rn('Peći na 220°C (30-35 min).', { s: 7.5 }))]),
    { id: nid(), k: 'bar', vr: '13', t: z.kod, x: 58, y: 60.5, w: 39, h: 14 },
  ]);
}
function sablonSlika(z) { // sa slikom proizvoda, kao druga etiketa
  const S = sviStilovi(), m = (t, s = 6.8) => rn(t, { s });
  return novi('dekl', z.ime, 105, 67, [
    { id: nid(), k: 'oblik', v: 'tepsija', x: 3, y: 5, w: 31, h: 21.5 },
    A(23, 2.5, 68, 4.6, z.naslov1, S[0], { f: 'ArchivoBlack', b: 0 }), A(30, 9, 54, 4.6, z.naslov2, S[0], { f: 'ArchivoBlack', b: 0 }),
    A(66, 14.5, 32, 15.5, z.marka, S[1], { sav: 50, du: 1.6 }), ...(z.marka2 ? [A(74, 27.5, 11, 4.5, z.marka2, S[1], { sav: 25, du: .9 })] : []),
    A(23, 25.2, 47, 3.6, z.proizvod, S[2], { f: 'Carlito', b: 1, i: 1 }),
    T(7.5, 30, 52, 8.6, [ps([{ ...m('Sastojci: '), f: 'Caladea' }, m(z.sastojci)]), ps(m('Neto količina: ' + z.neto))]),
    T(7.5, 39.5, 48, 4, [ps(m('Upotrebljivo do:'))]),
    T(7.5, 43.5, 48, 7, [ps(m('na temperaturi -18°C')), ps(m('smrznuti i vakumirani proizvodi.'))]),
    T(7.5, 51, 50, 13, [ps(m('Način pripreme:')), ps(m('Proizvod otpakovati i staviti u podmazan pleh, ostaviti 15-20 min. da se odmrzne.')), ps(m('Peći na 220°C (30-35 min).'))]),
    T(61, 31, 42, 20.5, [ps(m('Proizvodi:', 7.5)), ps(m(z.firma, 7.5)), ...(z.delat ? z.delat.map((q, i) => ps(m(q, 5.4), { pre: i ? 0 : 2 })) : []), ps(m(z.adresa, 5.6), { pre: 2 }), ps(m('Tel: ' + z.tel, 7.5), { pre: 1.5 })]),
    { id: nid(), k: 'bar', vr: '13', t: z.kod, x: 61.5, y: 52, w: 34, h: 12.5 },
  ]);
}
const OPSTI = { naslov: 'Domaće pite i mantije', naslov1: 'DOMAĆE', naslov2: 'PITE I MANTIJE', marka: 'MARKA', firma: 'IME PROIZVOĐAČA PR', adresa: 'ULICA I BROJ, MESTO', tel: '06x-xxxxxx', kod: '860000000000' };
const SABLONI = [
  ['Naslov i 3D ime', () => sablonSirok({ ...OPSTI, ime: 'Pita sa spanaćem', proizvod: 'PITA SA SPANAĆEM', sastojci: 'pšenično brašno T-400, voda, spanać, pavlaka, crni luk, maslac, so.', neto: '640 g' })],
  ['Sa slikom proizvoda', () => sablonSlika({ ...OPSTI, ime: 'Mantije sa mesom', proizvod: 'MANTIJE SA MESOM', sastojci: 'pšenično brašno T-400, voda, juneće meso, crni luk, ulje, maslac, so.', neto: '700 g' })],
  ['Plavo-zlatna', () => sablonZlatni({ ...OPSTI, ime: 'Dudovi', naslov1: 'DOMAĆE', naslov2: 'PITE I KOLAČI', marka2: 'Ime', proizvod: 'DUDOVI', sastojci: ['jaja, maslac, brašno.', 'fil: šećer i voda.'], neto: '750 g', rok: 'Čuvati na hladnom mestu' })],
];
const napraviMoj = z => ({ slika: sablonSlika, zlatni: sablonZlatni, klasik: sablonKlasik }[z.vrsta] || sablonSirok)(z);
const POCETNE = () => (window.MOJE.length ? window.MOJE.map(napraviMoj) : SABLONI.map(s => s[1]()));
