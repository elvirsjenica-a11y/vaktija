'use strict';
var $=function(i){return document.getElementById(i)},M=$('m');
var P={k:1,n:1,od:0,tab:2};
try{Object.assign(P,JSON.parse(localStorage.sufara||'{}'))}catch(e){}
function pamti(){try{localStorage.sufara=JSON.stringify(P)}catch(e){}}
function E(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}

/* ---------- zvuk ---------- */
var AC=null,kes=new Map(),sad=null,red=0;
function ac(){if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();return AC}
function ucitaj(u){
  if(kes.has(u))return kes.get(u);
  var p=fetch(u).then(function(r){if(!r.ok)throw Error(u);return r.arrayBuffer()}).then(function(b){return new Promise(function(d,g){ac().decodeAudioData(b,d,g)})});
  kes.set(u,p);p.catch(function(){kes.delete(u)});
  if(kes.size>150)kes.delete(kes.keys().next().value);
  return p}
function stani(){red++;if(sad){try{sad.stop()}catch(e){}sad=null}}
function jedan(u,moj){return ucitaj(u).then(function(b){return new Promise(function(d){
  if(moj!==red)return d();
  var s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.onended=d;s.start();sad=s})})}
function pauza(ms){return new Promise(function(d){setTimeout(d,ms)})}
/* izgovori samo jednu rijec, n puta */
async function reci(u,n){stani();ac();var moj=red;
  try{for(var i=0;i<n&&moj===red;i++){if(i)await pauza(350);if(moj===red)await jedan(u,moj)}}
  catch(e){if(moj===red)poruka('Snimak ove riječi nije pronađen.')}}

/* ---------- odabrana rijec ---------- */
var L=[],K=-1; // L: {el,u,ve()}
function poruka(t){$('vel').innerHTML='';$('vel').appendChild(E('p','',t))}
function oznaci(i){
  if(K>=0&&L[K])L[K].el.classList.remove('on');
  K=i;var w=L[i];w.el.classList.add('on');w.el.scrollIntoView({block:'nearest',behavior:'smooth'});
  var v=$('vel');v.innerHTML='';v.appendChild(w.ve());stisni(v)}
function stisni(v){var a=v.querySelector('.ar');if(!a)return;var f=Math.min(58,v.clientHeight*.46);a.style.fontSize=f+'px';
  var s=a.scrollWidth,d=v.clientWidth-24;if(s>d)a.style.fontSize=f*d/s+'px'}
function klik(i){oznaci(i);reci(L[i].u,P.n);if(L[i+1])ucitaj(L[i+1].u).catch(function(){})}
function traka(t){L=[];K=-1;$('traka').hidden=!t;if(t)poruka(t)}
$('pon').onclick=$('vel').onclick=function(){if(K>=0)klik(K)};
$('slj').onclick=function(){if(L.length)klik(Math.min(K+1,L.length-1))};
$('pre').onclick=function(){if(L.length)klik(Math.max(K-1,0))};
function kol(){$('kol').textContent=P.n+'×'}kol();
$('kol').onclick=function(){P.n={1:2,2:3,3:5,5:1}[P.n]||1;kol();pamti()};

/* ---------- crtanje rijeci iz Sufare ---------- */
function crtez(w,b,h){
  b=b||w.b;var x=b[0]-40,y=b[1]-40,s=b[2]-b[0]+80,v=b[3]-b[1]+80;
  return '<svg viewBox="'+[x,y,s,v].join(' ')+'"'+(h?' width="'+(s*h).toFixed(1)+'" height="'+(v*h).toFixed(1)+'"':'')+' aria-hidden="true">'+(w.d||[]).map(function(d){return '<path d="'+d+'" fill="#101833" fill-rule="evenodd"/>'}).join('')+
    (w.s||[]).map(function(q){return '<path d="'+q[0]+'" fill="none" stroke="#101833" stroke-linecap="round" stroke-width="'+q[1]+'"/>'}).join('')+'</svg>'}

/* ---------- stranice ---------- */
var stog=[];
function idi(f,naslov){stani();if(stog.length)stog[stog.length-1].y=M.scrollTop;stog.push({f:f,n:naslov,y:0});crtaj()}
function crtaj(){var s=stog[stog.length-1];stani();clearInterval(tajmer);M.innerHTML='';traka(null);$('nas').textContent=s.n;document.body.className=stog.length<2?'poc':'';s.f();M.scrollTop=s.y}
function nazad(){if(stog.length<2)return false;stog.pop();crtaj();return true}
$('naz').onclick=nazad;
function vel(){document.documentElement.style.setProperty('--k',P.k)}vel();
$('post').onclick=function(){var a=[.8,1,1.25,1.5];P.k=a[(a.indexOf(P.k)+1)%4];vel();pamti();
  if(M.querySelector('.vj')){var i=K;var s=stog[stog.length-1];s.y=M.scrollTop;crtaj();if(i>=0&&L[i])oznaci(i)}};
function dug(t,f,c){var b=E('button',c||'',t);b.onclick=f;return b}
var IMA=typeof HARF!=='undefined';

function pocetna(){
  M.appendChild(dug('<span><b>Amme džuz</b><small>Klikni riječ i čuj je</small></span><span class="ar">عَمَّ</span>',function(){idi(sure,'Amme džuz')},'amme'));
  if(!IMA)return;
  M.appendChild(E('h2','','Harfovi'));
  var g=E('div','slova');HARF.forEach(function(h,i){g.appendChild(dug('<span class="ar">'+h.a+'</span><small>'+h.n+'</small>',function(){idi(function(){harf(i)},h.n+'  '+h.a)}))});M.appendChild(g);
  M.appendChild(E('h2','','Pravila'));
  [['Hareketi','Kratki i dugi samoglasnici, tenvin, tešdid i sukun',hareketi],['Uvod u arapsko pismo','Meki, jaki, spojeni i rastavljeni harfovi',pismo],['Arapski alfabet','Redni broj, naziv i transkripcija',alfabet],['O Sufari','Uvod i autor',o]].forEach(function(r){
    M.appendChild(dug('<span>'+r[0]+'<small>'+r[1]+'</small></span>',function(){idi(r[2],r[0])},'red'))})}

/* harf: pisanje, hareketi, vjezbe */
var tajmer=0;
function harf(i){
  var h=HARF[i],z=E('div','izb'),t=E('div');
  ['Opis i pisanje','Hareketi','Vježbe'].forEach(function(n,k){z.appendChild(dug(n,function(){P.tab=k;pamti();stog[stog.length-1].y=0;crtaj()},P.tab===k?'on':''))});
  M.appendChild(z);M.appendChild(t);
  if(P.tab===0){
    t.appendChild(E('p','nap','Klikni polje da vidiš kako se piše.'));
    var g=E('div','pis');
    ['Sam harf','Na početku riječi','U sredini riječi','Na kraju riječi'].forEach(function(n,k){
      var s=h.p[k],b=[1e9,1e9,-1e9,-1e9];s.forEach(function(q){b=[Math.min(b[0],q.b[0]),Math.min(b[1],q.b[1]),Math.max(b[2],q.b[2]),Math.max(b[3],q.b[3])]});
      var d=E('button','',crtez(s[s.length-1],b)+'<small>'+n+'</small>');
      d.onclick=function(){clearInterval(tajmer);var j=0;tajmer=setInterval(function(){d.querySelector('svg').outerHTML=crtez(s[j],b);if(++j>=s.length)clearInterval(tajmer)},110)};
      g.appendChild(d)});
    t.appendChild(g);t.appendChild(E('p','opis',h.o))
  }else if(P.tab===1){
    traka('Klikni slog da ga čuješ');
    [['Kratko',['fetha','kesra','damma']],['Dugo',['dA','dI','dU']],['Tenvin',['tA','tI','tU']]].forEach(function(r){
      t.appendChild(E('h2','',r[0]));var g=E('div','slova');g.style.gridTemplateColumns='repeat(3,1fr)';
      r[1].forEach(function(q){slog(g,i,q)});t.appendChild(g)})
  }else{
    traka('Klikni riječ da je čuješ');
    LES[i].forEach(function(r){var g=E('div','vj'),y0=1e9,y1=-1e9;
      r.forEach(function(w){y0=Math.min(y0,w.b[1]);y1=Math.max(y1,w.b[3])});
      r.forEach(function(w){var n=L.length,b=dug(crtez(w,[w.b[0],y0,w.b[2],y1],.085*P.k),function(){klik(n)});
        b.setAttribute('aria-label','Riječ '+(n+1));
        L.push({el:b,u:'z/'+w.a+'.mp3',ve:function(){return E('div','',crtez(w)).firstChild}});g.appendChild(b)});
      t.appendChild(g)})}
}
var HZ={fetha:'\u064E',kesra:'\u0650',damma:'\u064F',dA:'\u064E',dI:'\u0650',dU:'\u064F',tA:'\u064B',tI:'\u064D',tU:'\u064C'};
var SG="|b|t|s|dž|h|h|d|z|r|z|s|š|s|d|t|z|ʿ|g|f|k|k|l|m|n|h|v|j".split('|'),TVR=[5,6,9,13,14,15,16,17,18,20];
function slogA(i,q){
  var a=HARF[i].a;if(i===0)a={fetha:'أ',damma:'أ',kesra:'إ',dA:'ا',dI:'إ',dU:'أ',tA:'أ',tI:'إ',tU:'أ'}[q];
  if(i===0&&q==='dA')return 'آ';
  return a+HZ[q]+({dA:'ا',dI:'ي',dU:'و'}[q]||'')}
function slogT(i,q){var a=TVR.indexOf(i)>=0?'a':'e';return SG[i]+{fetha:a,kesra:'i',damma:'u',dA:'ā',dI:'ī',dU:'ū',tA:a+'n',tI:'in',tU:'un'}[q]}
function slog(g,i,q){var n=L.length,s=slogA(i,q),b=dug('<span class="ar">'+s+'</span><small>'+slogT(i,q)+'</small>',function(){klik(n)});
  L.push({el:b,u:'z/'+HS[q][i]+'.mp3',ve:function(){return E('span','ar',s)}});g.appendChild(b)}

var hv='fetha';
function hareketi(){
  var V={fetha:['Fetha','ـَ'],kesra:['Kesra','ـِ'],damma:['Damma','ـُ'],dA:['Dugo A','ـَا'],dI:['Dugo I','ـِي'],dU:['Dugo U','ـُو'],tA:['Tenvin an/en','ـً'],tI:['Tenvin in','ـٍ'],tU:['Tenvin un','ـٌ']};
  var O={fetha:'Fetha se izgovara kratko A ili E i stavlja se iznad harfa.',kesra:'Kesra se izgovara kratko I i stavlja se ispod harfa.',damma:'Damma se izgovara kratko U i stavlja se iznad harfa.',
   dA:'Dugo A nastaje kada iza harfa sa fethom dođe elif (rijetko ja ili vav).',dI:'Dugo I nastaje kada iza harfa sa kesrom dođe harf ja bez tačaka.',dU:'Dugo U nastaje kada iza harfa sa dammom dođe harf vav.',
   tA:'Udvostručena fetha izgovara se kratko EN iza mekih harfova, a AN iza jakih.',tI:'Udvostručena kesra izgovara se kratko IN.',tU:'Udvostručena damma izgovara se kratko UN.'};
  var z=E('div','izb');Object.keys(V).forEach(function(q){z.appendChild(dug(V[q][0],function(){hv=q;stog[stog.length-1].y=M.scrollTop;crtaj()},hv===q?'on':''))});
  M.appendChild(z);M.appendChild(E('p','',O[hv]));
  var g=E('div','slova');M.appendChild(g);traka('Klikni slog da ga čuješ');HARF.forEach(function(h,i){slog(g,i,hv)});
  M.appendChild(E('div','t','<h2>Hareketi</h2><p>U arapskom jeziku postoje tri kratka samoglasnika. Za njihovo označavanje koriste se hareketi, koji se stavljaju iznad ili ispod harfa.</p><h2>Medd</h2><p>Medd (dužina) je znak iznad harfa koji već ima, ili nema, dugi samoglasnik. Označava da samoglasnik treba izgovoriti dvostruko dugo, tj. četiri dužine kratkog samoglasnika.</p><h2>Tenvin</h2><p>Znak koji označava da se kratkom vokalu U, E ili I dodaje N u izgovoru (ne u pisanju). Dolazi samo na kraju riječi. Riječ koja ima tenvin je imenica, i to neodređena.</p><h2>Tešdid</h2><p>Znak za pojačanje. Harf nad kojim stoji izgovara se udvostručeno, kao u našoj riječi „najjači“.</p><p><span class="ar">زَبِّ</span> čita se kao da je napisano <span class="ar">زَبْبِ</span> (zebbi)</p><p><span class="ar">زَبَّ</span> čita se kao da je napisano <span class="ar">زَبْبَ</span> (zebbe)</p><h2>Sukun</h2><p>Stoji uvijek iznad harfa, i taj harf se izgovara kao da na njemu nema nikakvog znaka. Nikad ne dolaze dva sukuna neposredno jedan iza drugog.</p><p><span class="ar">زَبْ</span> (zeb)</p>'))}

function pismo(){M.appendChild(E('div','t','<p>Arapski alfabet je pismo od 28 harfova (znakova za suglasnike). Piše se s desne strane na lijevu.</p><p>Za samoglasnike se koriste posebni znakovi (hereketi), koji se stavljaju iznad ili ispod harfa. Nema posebno malih i velikih harfova, ali većina njih ima različite oblike, ovisno o mjestu gdje stoje u riječi.</p><p>U arapskom jeziku ne postoje neki glasovi iz bosanskog jezika: C, Č, Ć, LJ, NJ, O, P, Ž.</p><h2>Meki glasovi</h2><p class="ar">ب ت ث ج د ذ ر ز س ش ف ك ل م ن ه ي</p><h2>Jaki glasovi</h2><p class="ar">ح خ ص ض ط ظ ع غ ق</p><h2>Spojeni harfovi</h2><p>Pri pisanju se vežu za druge harfove sa obje strane:</p><p class="ar">ب ت ث ج ح خ س ش ص ض ط ظ ع غ ف ق ك ل م ن ه ي</p><h2>Rastavljeni harfovi</h2><p>Vežu se samo sa svoje desne strane:</p><p class="ar">ا د ذ ر ز و</p><h2>Srodni harfovi</h2><p>Različito se pišu, a slično izgovaraju. Mora se strogo paziti kod izgovora, jer se nepravilnim izgovorom jednog harfa mijenja značenje čitave riječi ili rečenice.</p>'+['ه ح خ','ز ظ ذ','ث ص س','ت ط','ق ك','د ض'].map(function(x,i){return '<p>'+(i+1)+'. <span class="ar">'+x.replace(/ /g,' &nbsp; ')+'</span></p>'}).join('')))}
function alfabet(){M.appendChild(E('table','','<tr><th>Br.</th><th>Harf</th><th>Naziv</th><th>Transkripcija</th></tr>'+HARF.map(function(h,i){return '<tr><td>'+(i+1)+'.</td><td class="ar">'+h.a+'</td><td>'+h.n+'</td><td>'+h.t+'</td></tr>'}).join('')))}
function o(){M.appendChild(E('div','','<p>Hvala Allahu Gospodaru svjetova. Neka je salavat i selam na našeg Poslanika Muhammeda, sallallahu alejhi ve sellem, na njegovu porodicu i ashabe, i na sve one koji slijede njegovu uputu.</p><p>Allahov poslanik, sallallahu alejhi ve sellem, je rekao:</p><blockquote>„Među vama je najodabraniji onaj koji nauči Kur’an i Kur’anu podučava.“</blockquote><blockquote>„Onaj ko vješto uči Kur’an bit će skupa sa pisarima, časnim i čestitim melekima. A onaj ko zamuckujući uči Kur’an i kome je Kur’an težak, imat će dvostruku nagradu.“</blockquote><h2>Izvor</h2><p>Lekcije, opisi harfova i snimci su iz programa „Sufara – Uvod u Kur’ansko pismo“, autor Ummu Ahmed, Sanski Most, 2003. Primjeri su uzeti iz knjige „Sufara uvod u Kur’ansko pismo“ Idriza Demirovića.</p><p>Tekst Amme džuza i izgovor pojedinačnih riječi: Quran.com. Font: Amiri Quran.</p>'))}

/* ---------- Amme dzuz ---------- */
var SU={1:'El-Fatiha',78:'En-Nebe’',79:'En-Naziat',80:'Abese',81:'Et-Tekvir',82:'El-Infitar',83:'El-Mutaffifin',84:'El-Inšikak',85:'El-Burudž',86:'Et-Tarik',87:'El-A’la',88:'El-Gašije',89:'El-Fedžr',90:'El-Beled',91:'Eš-Šems',92:'El-Lejl',93:'Ed-Duha',94:'El-Inširah',95:'Et-Tin',96:'El-Alek',97:'El-Kadr',98:'El-Bejjine',99:'Ez-Zilzal',100:'El-Adijat',101:'El-Karia',102:'Et-Tekasur',103:'El-Asr',104:'El-Humeze',105:'El-Fil',106:'Kurejš',107:'El-Maun',108:'El-Kevser',109:'El-Kafirun',110:'En-Nasr',111:'El-Leheb',112:'El-Ihlas',113:'El-Felek',114:'En-Nas'};
var SA={1:'الفاتحة',78:'النبإ',79:'النازعات',80:'عبس',81:'التكوير',82:'الانفطار',83:'المطففين',84:'الانشقاق',85:'البروج',86:'الطارق',87:'الأعلى',88:'الغاشية',89:'الفجر',90:'البلد',91:'الشمس',92:'الليل',93:'الضحى',94:'الشرح',95:'التين',96:'العلق',97:'القدر',98:'البينة',99:'الزلزلة',100:'العاديات',101:'القارعة',102:'التكاثر',103:'العصر',104:'الهمزة',105:'الفيل',106:'قريش',107:'الماعون',108:'الكوثر',109:'الكافرون',110:'النصر',111:'المسد',112:'الإخلاص',113:'الفلق',114:'الناس'};
function ajeta(n){var d=n%10,s=n%100;return n+(d===1&&s!==11?' ajet':' ajeta')}
function sure(){
  var z=E('div','izb');[['Od 78. sure',0],['Od kraja (En-Nas)',1]].forEach(function(r){z.appendChild(dug(r[0],function(){P.od=r[1];pamti();stog[stog.length-1].y=0;crtaj()},P.od===r[1]?'on':''))});M.appendChild(z);
  var a=Object.keys(SU).map(Number).filter(function(s){return s>1});if(P.od)a.reverse();[1].concat(a).forEach(function(s){
    M.appendChild(dug('<i>'+s+'.</i><span>'+SU[s]+'<small>'+ajeta(AMME[s].length)+'</small></span><span class="ar">'+SA[s]+'</span>',function(){idi(function(){sura(s)},SU[s])},'red'))})}
function pad(n){return('00'+n).slice(-3)}
function rijec(t,s,a,w){var n=L.length,b=dug(t,function(){klik(n)});L.push({el:b,u:'q/'+pad(s)+'_'+pad(a)+'_'+pad(w)+'.mp3',ve:function(){return E('span','ar',t)}});return b}
async function ajet(od,kraj){stani();ac();var moj=red;
  try{for(var i=od;i<kraj&&moj===red;i++){oznaci(i);if(L[i+1])ucitaj(L[i+1].u).catch(function(){});await jedan(L[i].u,moj)}}catch(e){if(moj===red)poruka('Snimak ove riječi nije pronađen.')}}
function sura(s){
  traka('Klikni riječ da je čuješ. Klik na broj izgovara cijeli ajet.');
  if(s!==1){var b=E('div','kur bis ar');AMME[1][0].forEach(function(t,i){b.appendChild(rijec(t,1,1,i+1));b.append(' ')});M.appendChild(b)}
  var k=E('div','kur ar');
  AMME[s].forEach(function(r,a){var od=L.length;r.forEach(function(t,i){k.appendChild(rijec(t,s,a+1,i+1));k.append(' ')});
    var d=L.length,x=dug('\u06DD'+String(a+1).replace(/\d/g,function(c){return '٠١٢٣٤٥٦٧٨٩'[c]}),function(){ajet(od,d)},'aj');x.setAttribute('aria-label','Izgovori cijeli '+(a+1)+'. ajet');k.appendChild(x);k.append(' ')});
  M.appendChild(k)}
document.fonts&&document.fonts.load('30px Kuran','بِسْمِ');
idi(pocetna,'Sufara');
