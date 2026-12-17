/* Dodatak za klasičnu Vaktiju: funkcije iz 11.6, izgled ostaje isti. */
(()=>{
const $=id=>document.getElementById(id);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MJ=['januar','februar','mart','april','maj','juni','juli','august','septembar','oktobar','novembar','decembar'];
const ZK=['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ','لَا إِلَٰهَ إِلَّا ٱللَّهُ'];
let cfg={};try{cfg=JSON.parse(localStorage.getItem('vk_dodatak')||'{}')}catch(e){}
const keep=()=>{try{localStorage.setItem('vk_dodatak',JSON.stringify(cfg));return true}catch(e){alert('Nema dovoljno prostora za pohranu.');return false}};
const au=new Audio(), rdv=(x,y)=>[x,y];
const app=$('app');
function panel(id,title,cls){
  const d=el('div','dx '+(cls||''));d.id=id;d.setAttribute('role','dialog');
  d.innerHTML=`<header><b>${title}</b><button data-x aria-label="Zatvori">✕</button></header><div class="bd"><div class="in"></div></div>`;
  app.appendChild(d);d.querySelector('[data-x]').onclick=()=>shut(d);
  d.addEventListener('keydown',e=>e.stopPropagation());
  d.addEventListener('click',e=>e.stopPropagation());
  return d}
const stack=[];
function show(d){if(!d.classList.contains('on')){d.classList.add('on');stack.push(d)}}
function shut(d){d.classList.remove('on');const i=stack.indexOf(d);if(i>=0)stack.splice(i,1);if(d.onShut)d.onShut()}
const body=d=>d.querySelector('.in');
window.vkBack=()=>{if(stack.length){const d=stack[stack.length-1];if(d.back&&d.back())return 1;shut(d);return 1}
  const o=document.querySelector('.ov.show');if(o){o.classList.remove('show');return 1}return 0};
addEventListener('keydown',e=>{if([27,461,10009].includes(e.keyCode)&&stack.length){e.stopImmediatePropagation();e.preventDefault();window.vkBack()}},true);
const mnu=$('menu');
const item=(text,fn)=>{const b=el('button','',text);mnu.insertBefore(b,mnu.querySelector('[data-a="about"]'));b.onclick=e=>{e.stopPropagation();mnu.hidden=true;fn()};return b};

/* ---------- baza za slike i zvuk ---------- */
function db(mode,fn){return new Promise((ok,no)=>{const q=indexedDB.open('dodatak',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');
  q.onerror=()=>no(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction('f',mode),r=fn(t.objectStore('f'));
  t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onabort=()=>{d.close();no(t.error)}}})}
const pickImg=cb=>{const i=el('input');i.type='file';i.accept='image/*';i.style.display='none';document.body.appendChild(i);
  i.onchange=()=>{const f=i.files[0];i.remove();if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>cb(im);im.onerror=()=>alert('Ovu sliku nije moguće otvoriti.');im.src=fr.result};fr.readAsDataURL(f)};i.click()};

/* ================= ZVUK: ILAHIJE I UČENJE ================= */
const SN=("El-Fatiha,El-Bekare,Alu Imran,En-Nisa,El-Maida,El-En'am,El-A'raf,El-Enfal,Et-Tevba,Junus,Hud,Jusuf,Er-Ra'd,Ibrahim,El-Hidžr,En-Nahl,El-Isra,El-Kehf,Merjem,Taha,"+
"El-Enbija,El-Hadždž,El-Mu'minun,En-Nur,El-Furkan,Eš-Šu'ara,En-Neml,El-Kasas,El-Ankebut,Er-Rum,Lukman,Es-Sedžda,El-Ahzab,Sebe,Fatir,Jasin,Es-Saffat,Sad,Ez-Zumer,El-Mu'min,"+
"Fussilet,Eš-Šura,Ez-Zuhruf,Ed-Duhan,El-Džasija,El-Ahkaf,Muhammed,El-Feth,El-Hudžurat,Kaf,Ez-Zarijat,Et-Tur,En-Nedžm,El-Kamer,Er-Rahman,El-Vakia,El-Hadid,El-Mudžadela,El-Hašr,El-Mumtehina,"+
"Es-Saff,El-Džumu'a,El-Munafikun,Et-Tegabun,Et-Talak,Et-Tahrim,El-Mulk,El-Kalem,El-Hakka,El-Mearidž,Nuh,El-Džinn,El-Muzzemmil,El-Muddessir,El-Kijame,Ed-Dehr,El-Murselat,En-Nebe,En-Nazi'at,Abese,"+
"Et-Tekvir,El-Infitar,El-Mutaffifin,El-Inšikak,El-Burudž,Et-Tarik,El-A'la,El-Gašija,El-Fedžr,El-Beled,Eš-Šems,El-Lejl,Ed-Duha,El-Inširah,Et-Tin,El-Alek,El-Kadr,El-Bejjina,Ez-Zilzal,El-Adijat,"+
"El-Karia,Et-Tekasur,El-Asr,El-Humeze,El-Fil,Kurejš,El-Ma'un,El-Kevser,El-Kafirun,En-Nasr,El-Leheb,El-Ihlas,El-Felek,En-Nas").split(',');
const p3=n=>String(n).padStart(3,'0');
const pl=new Audio();let queue=[],qi=0,plUrl='',plName='',plDuck=0;
const playing=()=>queue.length&&!pl.paused;
function queueStart(list,start=0){queue=list;qi=start;au.pause();plPlay()}
async function plPlay(){
  const it=queue[qi];if(!it)return;au.pause();
  if(plUrl){URL.revokeObjectURL(plUrl);plUrl=''}
  let src=it.url;
  if(it.key){const f=await db('readonly',s=>s.get(it.key)).catch(()=>null);if(!f)return plStep(1);src=plUrl=URL.createObjectURL(f)}
  plName=it.name;pl.src=src;pl.play().catch(()=>{});if(it.on)it.on();marks()}
function plStep(d){if(!queue.length)return;if(queue[qi]&&queue[qi].once)return plStop();qi+=d;if(qi<0)qi=0;if(qi>=queue.length){const f=queue.done;plStop();if(f)f();return}plPlay()}
function plStop(){queue=[];pl.pause();pl.removeAttribute('src');plName='';marks();document.querySelectorAll('.ay.play').forEach(x=>x.classList.remove('play'))}
pl.onended=()=>plStep(1);
pl.onerror=()=>{if(queue.length&&pl.getAttribute('src')){const net=queue[qi]&&queue[qi].url;plStop();alert(net?'Učenje se ne može učitati. Provjerite internet.':'Ovaj fajl se ne može pustiti.')}};
pl.onplay=pl.onpause=()=>marks();
function marks(){
  const n=$('auNow');if(n)n.textContent=queue.length?(pl.paused?'⏸ ':'▶ ')+plName:'Ništa ne svira';
  document.querySelectorAll('#xAu .row[data-k]').forEach(r=>r.classList.toggle('now',!!queue[qi]&&queue[qi].key===r.dataset.k));
  document.querySelectorAll('#xAu .row[data-s]').forEach(r=>r.classList.toggle('now',!!queue[qi]&&queue[qi].sura===+r.dataset.s));
  const b=$('qPl');if(b)b.textContent=playing()?'⏸':'🔊'}
const ap=panel('xAu','Ilahije i Kur’an');
ap.insertAdjacentHTML('beforeend','<div class="ctl"><span id="auNow" style="width:100%;text-align:center"></span><button class="ib" id="auPrev">⏮</button><button class="ib" id="auPP">⏯</button><button class="ib" id="auNext">⏭</button><button class="ib" id="auStop">⏹</button></div>');
$('auPrev').onclick=()=>plStep(-1);$('auNext').onclick=()=>plStep(1);$('auStop').onclick=plStop;
$('auPP').onclick=()=>{if(!queue.length)return;pl.paused?pl.play():pl.pause()};
let tab='il';
const ils=()=>cfg.ils||(cfg.ils=[]);
const sel=()=>cfg.qsel||(cfg.qsel=[]);
const ilQueue=()=>ils().map(x=>({key:x.k,name:x.n}));
const suraItem=s=>({url:`https://server8.mp3quran.net/afs/${p3(s)}.mp3`,name:s+'. '+SN[s-1]+' – Mishary Alafasy',sura:s});
function auBuild(){
  const b=body(ap),y=ap.querySelector('.bd').scrollTop;
  let h=`<div class="ch"><button data-tab="il" class="${tab==='il'?'on':''}">📁 Ilahije</button><button data-tab="qr" class="${tab==='qr'?'on':''}">📖 Kur’an – Mishary Alafasy</button></div>`;
  if(tab==='il'){
    h+=`<h4>Ilahije sa mog uređaja</h4><div class="ch"><button id="ilAdd">＋ Dodaj ilahije</button><button id="ilAll">▶ Pusti sve redom</button></div><p id="ilMsg"></p>`;
    h+=ils().map((x,i)=>`<div class="row" data-k="${x.k}"><span>${i+1}. ${esc(x.n)}</span><button class="ib" data-play="${i}">▶</button><button class="ib" data-del="${i}">🗑</button></div>`).join('')||'<p>Još nema ilahija. Dodirnite „Dodaj ilahije“ i označite jednu ili više.</p>';
  }else{
    h+=`<p>Učenje se pušta sa interneta.</p><div class="ch"><button id="suSel">▶ Uči označene (${sel().length})</button><button id="suAll">Označi sve</button><button id="suNone">Poništi</button></div><br>`;
    h+=SN.map((n,i)=>`<div class="row" data-s="${i+1}"><input type="checkbox" data-c="${i+1}" ${sel().includes(i+1)?'checked':''} aria-label="${n}"><span>${i+1}. ${n}</span><span class="ar" style="flex:none">${window.QI?QI[i][0]:''}</span><button class="ib" data-su="${i+1}">▶</button></div>`).join('');
  }
  b.innerHTML=h;ap.querySelector('.bd').scrollTop=y;
  b.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>{tab=x.dataset.tab;ap.querySelector('.bd').scrollTop=0;auBuild()});
  if(tab==='il'){
    $('ilAll').onclick=()=>{if(ils().length)queueStart(ilQueue())};
    $('ilAdd').onclick=()=>{const i=el('input');i.type='file';i.accept='audio/*';i.multiple=true;i.style.display='none';document.body.appendChild(i);
      i.onchange=async()=>{const files=[...i.files];i.remove();let n=0;
        for(const f of files){const k='il'+Date.now()+'_'+(n++);$('ilMsg').textContent=`Spremam ${n} od ${files.length}…`;
          try{await db('readwrite',s=>s.put(f,k));ils().push({k,n:(f.name||'Ilahija').replace(/\.[a-z0-9]{2,4}$/i,'')});keep()}catch(x){alert('Nije moguće sačuvati: '+f.name);break}}
        auBuild()};i.click()};
    b.querySelectorAll('[data-play]').forEach(x=>x.onclick=()=>queueStart(ilQueue(),+x.dataset.play));
    b.querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{const i=+x.dataset.del,it=ils()[i];if(!confirm('Ukloniti: '+it.n+'?'))return;plStop();ils().splice(i,1);keep();db('readwrite',s=>s.delete(it.k));auBuild()});
  }else{
    b.querySelectorAll('[data-c]').forEach(x=>x.onchange=()=>{const s=+x.dataset.c;cfg.qsel=sel().filter(v=>v!==s);if(x.checked)cfg.qsel.push(s);cfg.qsel.sort((a,c)=>a-c);keep();$('suSel').textContent=`▶ Uči označene (${cfg.qsel.length})`});
    $('suSel').onclick=()=>{if(!sel().length)return alert('Označite barem jednu suru.');queueStart(sel().map(suraItem))};
    $('suAll').onclick=()=>{cfg.qsel=SN.map((_,i)=>i+1);keep();auBuild()};
    $('suNone').onclick=()=>{cfg.qsel=[];keep();auBuild()};
    b.querySelectorAll('[data-su]').forEach(x=>x.onclick=()=>queueStart([suraItem(+x.dataset.su)]));
  }
  marks()}

/* ================= ČITANJE KUR'ANA ================= */
const RC=[['Alafasy_128kbps','Mishary Alafasy'],['Abdul_Basit_Murattal_192kbps','Abdulbasit Abdussamed'],['Husary_128kbps','El-Husari'],['Minshawy_Murattal_128kbps','El-Minšavi'],
 ['Abdurrahmaan_As-Sudais_192kbps','Es-Sudejs'],['Saood_ash-Shuraym_128kbps','Eš-Šurejm'],['MaherAlMuaiqly128kbps','Maher el-Muaikli'],['Ghamadi_40kbps','El-Gamidi']];
const QD={},wait={};
window.Q=(s,a)=>{QD[s]=a};
const load=s=>QD[s]?Promise.resolve():wait[s]||(wait[s]=new Promise((ok,no)=>{const e=el('script');e.src=`q/${s}.js`;e.onload=ok;e.onerror=()=>{delete wait[s];e.remove();no()};document.head.appendChild(e)}));
/* oznake tedžvida mogu biti i ugniježđene, pa se rješavaju iznutra prema van */
const tj=t=>{let h=esc(t),o;do{o=h;h=h.replace(/\[([a-z])(?::\d+)?\[([^\[\]]*)\]/g,'<span class="tj-$1">$2</span>')}while(h!==o);return h.replace(/[\[\]]/g,'')};
const arNum=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const ayHead=(s,a)=>a!==1?'':`<div class="qhead">سورة ${QI[s-1][0]}</div>`+(s!==1&&s!==9?`<div class="qbis">${ZK[0]}</div>`:'');
const ayHtml=(s,a)=>`<span class="ay" data-a="${s}:${a}">${tj(QD[s][a-1][0])}<span class="qn">${arNum(a)}</span></span> `;
const trHtml=(s,a)=>`${ayHead(s,a)}<div class="qtr"><div class="qtext">${ayHtml(s,a)}</div><p>${s}:${a} ${esc(QD[s][a-1][1])}</p></div>`;
const rcSel=()=>`<select id="qRc" aria-label="Učač">${RC.map((r,i)=>`<option value="${i}" ${(cfg.qrc||0)===i?'selected':''}>${r[1]}</option>`).join('')}</select>`;
function ayItem(s,a){const r=RC[cfg.qrc||0];return {url:`https://everyayah.com/data/${r[0]}/${p3(s)}${p3(a)}.mp3`,name:`${SN[s-1]} ${a} – ${r[1]}`,
  on:()=>{document.querySelectorAll('.ay.play').forEach(x=>x.classList.remove('play'));const e=document.querySelector(`.dx.on .ay[data-a="${s}:${a}"]`);if(e){e.classList.add('play');e.scrollIntoView({block:'center',behavior:'smooth'})}}}}
const qp=panel('xQ','Kur’an','qr');
qp.querySelector('header').innerHTML='<button id="qX" aria-label="Zatvori">✕</button><b id="qTi">القرآن الكريم</b><button id="qTr" aria-label="Prijevod na bosanski">BS</button><button id="qMk" aria-label="Zapamti stranu">🔖</button><button id="qLs" aria-label="Sadržaj">☰</button>';
qp.insertAdjacentHTML('beforeend','<div class="ctl" id="qCtl"></div>');
let page=0,sel0=null;
const marksQ=()=>cfg.qmarks||(cfg.qmarks=[]);
const startOf=s=>QI[s-1][2];
function index(){
  page=0;plStop();$('qTi').textContent='القرآن الكريم';$('qCtl').style.display='none';$('qTr').style.display=$('qMk').style.display=$('qLs').style.display='none';
  const b=body(qp);
  b.innerHTML=`<div class="ch">${cfg.qlast?`<button id="qGo">▶ Nastavi: strana ${cfg.qlast}</button>`:''}<button id="qGp">Idi na stranu…</button></div>`+
   (marksQ().length?'<h4>Bilješke – zapamćene strane</h4>'+marksQ().map((m,i)=>`<div class="row"><span data-p="${m.p}">🔖 Strana ${m.p} – ${esc(m.n)}${m.t?' · '+esc(m.t):''}</span><button class="ib" data-rm="${i}">🗑</button></div>`).join(''):'')+
   '<h4>Sadržaj</h4><input id="qF" placeholder="Pretraži suru">'+
   '<div id="qL">'+SN.map((n,i)=>`<div class="row" data-p="${QI[i][2]}" data-n="${i+1} ${n.toLowerCase()}" tabindex="0"><span>${i+1}. ${n}<br><small>${QI[i][1]} ajeta · str. ${QI[i][2]}</small></span><span class="ar" style="flex:none;font-size:22px">${QI[i][0]}</span></div>`).join('')+'</div>';
  b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{const s=x.dataset.n?parseInt(x.dataset.n):0;go(+x.dataset.p,s)});
  b.querySelectorAll('[data-rm]').forEach(x=>x.onclick=()=>{marksQ().splice(+x.dataset.rm,1);keep();index()});
  const g=$('qGo');if(g)g.onclick=()=>go(cfg.qlast);
  $('qGp').onclick=()=>{const p=parseInt(prompt('Broj strane (1–604)',cfg.qlast||1));if(p>=1&&p<=604)go(p)};
  $('qF').oninput=e=>{const v=e.target.value.toLowerCase().trim();b.querySelectorAll('#qL .row').forEach(r=>r.style.display=r.dataset.n.includes(v)?'':'none')}}
let ayOnPage=[];
async function go(p,sura){
  p=Math.max(1,Math.min(604,p));
  const need=[];for(let s=1;s<=114;s++)if(QI[s-1][2]<=p&&QI[s-1][3]>=p)need.push(s);
  try{await Promise.all(need.map(load))}catch(e){return alert('Tekst sure nije pronađen u aplikaciji.')}
  page=p;cfg.qlast=p;keep();sel0=null;
  ayOnPage=[];need.forEach(s=>QD[s].forEach((v,i)=>{if(v[2]===p)ayOnPage.push([s,i+1])}));
  const tr=!!cfg.qtr,b=body(qp);
  b.innerHTML=(tr?ayOnPage.map(([s,a])=>trHtml(s,a)).join(''):`<div class="qtext">${ayOnPage.map(([s,a])=>(a===1?'</div>'+ayHead(s,a)+'<div class="qtext">':'')+ayHtml(s,a)).join('')}</div>`)+`<p style="text-align:center">${p}</p>`;
  $('qTi').textContent=`${SN[ayOnPage[0][0]-1]} · ${p}/604`;$('qTr').style.display=$('qMk').style.display=$('qLs').style.display='';
  $('qTr').textContent=tr?'ع':'BS';$('qMk').style.background=marksQ().some(m=>m.p===p)?'var(--acc)':'';
  const c=$('qCtl');c.style.display='flex';
  c.innerHTML=`<button class="ib" id="qNx" aria-label="Sljedeća strana">◀</button><button class="ib" id="qPl" aria-label="Uči">🔊</button>${rcSel()}<button class="ib" id="qSm">A−</button><button class="ib" id="qBg">A+</button><button class="ib" id="qPv" aria-label="Prethodna strana">▶</button>`;
  $('qNx').onclick=()=>{plStop();go(page+1)};$('qPv').onclick=()=>{plStop();go(page-1)};
  $('qSm').onclick=()=>fs(-2);$('qBg').onclick=()=>fs(2);
  $('qRc').onchange=e=>{cfg.qrc=+e.target.value;keep();if(queue.length)plStop()};
  $('qPl').onclick=()=>{if(queue.length)return pl.paused?pl.play():pl.pause();playPage(sel0)};
  b.querySelectorAll('.ay').forEach(x=>x.onclick=()=>{const [s,a]=x.dataset.a.split(':').map(Number);sel0=[s,a];playPage(sel0)});
  const d=qp.querySelector('.bd');d.scrollTop=0;
  if(sura){const h=[...b.querySelectorAll('.ay')].find(x=>x.dataset.a===sura+':1');if(h)h.scrollIntoView({block:'center'})}
  marks()}
function playPage(from){
  let i=from?ayOnPage.findIndex(([s,a])=>s===from[0]&&a===from[1]):0;if(i<0)i=0;
  const list=ayOnPage.map(([s,a])=>ayItem(s,a));
  list.done=async()=>{if(qp.classList.contains('on')&&page<604){await go(page+1);playPage()}};
  queueStart(list,i)}
const fs=d=>{cfg.qfs=Math.max(18,Math.min(72,fsNow()+d));keep();qApply()};
$('qX').onclick=()=>shut(qp);
$('qLs').onclick=index;
$('qTr').onclick=()=>{cfg.qtr=!cfg.qtr;keep();plStop();go(page)};
$('qMk').onclick=()=>{const i=marksQ().findIndex(m=>m.p===page);if(i>=0){if(confirm('Ukloniti oznaku sa ove strane?'))marksQ().splice(i,1)}else{const t=prompt('Bilješka uz ovu stranu (nije obavezno)','');if(t===null)return;marksQ().push({p:page,n:SN[ayOnPage[0][0]-1],t:t.trim()})}keep();$('qMk').style.background=marksQ().some(m=>m.p===page)?'var(--acc)':''};
qp.back=()=>{if(page){index();return true}return false};
qp.onShut=()=>{page=0;plStop()};
let sx=null;const qbd=qp.querySelector('.bd');
qbd.addEventListener('pointerdown',e=>sx=[e.clientX,e.clientY]);
qbd.addEventListener('pointerup',e=>{if(!sx||!page)return;const [dx,dy]=rdv(e.clientX-sx[0],e.clientY-sx[1]);sx=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6){plStop();go(page+(dx>0?1:-1))}});
qbd.style.touchAction='pan-y';

/* ================= SURA MULK ================= */
const mp=panel('xMu','','qr');
let ms=67;
async function mulk(s=ms){
  ms=s;mp.querySelector('header b').textContent=(s===36?'سورة يس':'سورة الملك')+' · '+SN[s-1];
  try{await load(s)}catch(e){return alert('Tekst sure nije pronađen u aplikaciji.')}
  const b=body(mp),tr=!!cfg.mtr;
  b.innerHTML=tr?QD[s].map((_,i)=>trHtml(s,i+1)).join(''):ayHead(s,1)+`<div class="qtext">${QD[s].map((_,i)=>ayHtml(s,i+1)).join('')}</div>`;
  mp.querySelector('.ctl').innerHTML=`<button class="ib" id="muPl">▶ Uči</button><button class="ib" id="muTr">${tr?'Samo arapski':'Prijevod'}</button><button class="ib" id="muSm">A−</button><button class="ib" id="muBg">A+</button><button class="ib" id="muX">✕ Izađi</button>`;
  const play=i=>queueStart(QD[s].map((_,k)=>ayItem(s,k+1)),i);
  $('muPl').onclick=()=>{if(queue.length)plStop();else play(0)};
  $('muTr').onclick=()=>{cfg.mtr=!cfg.mtr;keep();plStop();mulk()};
  $('muSm').onclick=()=>fs(-2);$('muBg').onclick=()=>fs(2);$('muX').onclick=()=>shut(mp);
  b.querySelectorAll('.ay').forEach(x=>x.onclick=()=>play(+x.dataset.a.split(':')[1]-1));
  au.pause();show(mp)}
mp.insertAdjacentHTML('beforeend','<div class="ctl"></div>');
mp.onShut=plStop;

/* ================= PODEŠAVANJE KUR'ANA ================= */
const QF=[['AmiriQ','Mushaf (Amiri Quran)'],['Amiri','Amiri'],['Sehereza','Šeherzada'],['Latif','Latif'],['Nash','Noto Nash']];
const QCOL=['','#000000','#1d1a14','#5d4037','#8a6a12','#0b5d3b','#0d47a1','#4a148c','#880e4f','#b71c1c','#e65100','#00695c','#ffffff','#f5e6b8','#d4af37','#a5d6a7'];
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const isDark=c=>.299*parseInt(c.substr(1,2),16)+.587*parseInt(c.substr(3,2),16)+.114*parseInt(c.substr(5,2),16)<130;
const pageBg=(n,c)=>{const d=isDark(c),tx=d?'#f3eee0':'#1d1a14';return [n,c,tx,mix(c,tx,.07),mix(c,tx,.2),d?'#e0bd62':'#76560b']};
/* prvih sedam zadržava redni broj zbog već sačuvanog izbora */
const QBG=[['Krem','#fbf5e6'],['Bijela','#ffffff'],['Pergament','#f1e2bf'],['Zelena','#e8f3e6'],['Plava','#eaf2fb'],['Tamna','#14181c'],['Crna','#000000'],
 ['Roza','#fbe9ee'],['Lavanda','#efe9fa'],['Menta','#e2f6f1'],['Breskva','#ffe9d9'],['Limun','#fbf7d0'],['Nebo','#d6ecfa'],['Pijesak','#e9dcc3'],['Siva','#e4e4e4'],['Maslina','#e9ecd2'],
 ['Smaragdna','#0c3b2e'],['Tirkizna','#0b3d42'],['Ponoćna plava','#0f1f3d'],['Kraljevska plava','#14306b'],['Ljubičasta','#2b1650'],['Bordo','#3d0f1c'],['Čokoladna','#2c1a10'],['Grafit','#2b2d31']].map(x=>pageBg(x[0],x[1]));
const qst=()=>cfg.qst||(cfg.qst={ws:0,lh:2.3,col:'',ff:0,bold:false,shadow:false,ly:'',num:'',bg:0,tj:true,ts:0});
const fsNow=()=>cfg.qfs||(Math.max(innerWidth,innerHeight)>1200?36:26);
function qApply(){
  const o=qst(),r=document.body.style,g=o.bgc?pageBg('',o.bgc):QBG[o.bg]||QBG[0];
  r.setProperty('--qfs',fsNow()+'px');r.setProperty('--qts',(o.ts||Math.round(fsNow()*.66))+'px');
  r.setProperty('--qws',o.ws+'px');r.setProperty('--qlh',o.lh);r.setProperty('--qff',(QF[o.ff]||QF[0])[0]);
  document.querySelectorAll('.qr').forEach(d=>{
    [['background',g[1]],['--paper',g[1]],['color',g[2]],['--tx',g[2]],['--card',g[3]],['--line',g[4]],['--acc',g[5]]].forEach(([k,v])=>d.style.setProperty(k,v,'important'));
    d.style.setProperty('--qcol',o.col||g[2]);
    d.classList.toggle('qb',!!o.bold);d.classList.toggle('qdark',isDark(g[1]));d.classList.toggle('qs',!!o.shadow);d.classList.toggle('notj',!o.tj);
    d.classList.toggle('ly-line',o.ly==='line');d.classList.toggle('ly-box',o.ly==='box');
    d.classList.toggle('num-br',o.num==='br');d.classList.toggle('num-full',o.num==='full')})}
const sp=panel('xQs','Podešavanje Kur’ana');
function setBuild(){
  const o=qst(),b=body(sp),y=sp.querySelector('.bd').scrollTop,ts=o.ts||Math.round(fsNow()*.66);
  const opt=(a,v,cur,l,st)=>`<button data-${a}="${v}" class="${String(cur)===String(v)?'on':''}" style="${st||''}">${l}</button>`;
  const range=(id,l,min,max,step,v,unit)=>`<h4>${l}: <span id="${id}v">${v}${unit}</span></h4><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" data-u="${unit}">`;
  const bis=window.QD1;
  b.innerHTML=`<div class="qr qprev" id="qPrev"><div class="qtext"><span class="ay">${bis?tj(bis[1][0]):ZK[0]}<span class="qn">${arNum(2)}</span></span> <span class="ay">${bis?tj(bis[2][0]):ZK[1]}<span class="qn">${arNum(3)}</span></span></div>${bis?`<p>${esc(bis[1][1])}</p>`:''}</div>`+
  `<h4>Pozadina Kur’ana – boja stranice</h4><div class="ch">${QBG.map((g,i)=>opt('bg',i,o.bgc?-1:o.bg,g[0],`background:${g[1]};color:${g[2]}`)).join('')}</div>
  <label>Bilo koja boja pozadine</label><input type="color" id="sBg" value="${o.bgc||QBG[o.bg][1]}">`+
  range('sFs','Veličina arapskog teksta',18,72,1,fsNow(),'')+range('sTs','Veličina prijevoda',11,48,1,ts,'')+
  range('sWs','Razmak između riječi',0,30,1,o.ws,'')+range('sLh','Razmak između redova',1.6,4,0.1,o.lh,'')+
  `<h4>Stil harfova</h4><div class="ch">${QF.map((f,i)=>opt('ff',i,o.ff,f[1]+'<br><span style="font-size:22px">بِسْمِ ٱللَّهِ</span>',`font-family:${f[0]}`)).join('')}</div>
  <div class="ch" style="margin-top:8px">${opt('bold',1,o.bold?1:0,'Podebljano')}${opt('shadow',1,o.shadow?1:0,'Sjena')}${opt('tj',1,o.tj?1:0,'Boje tedžvida')}</div>
  <h4>Boja harfova</h4><div class="csw">${QCOL.map(c=>`<button data-col="${c}" class="${o.col===c?'on':''}" style="background:${c||'var(--card)'};color:var(--tx)" aria-label="${c||'prema pozadini'}">${c?'':'Auto'}</button>`).join('')}</div>
  <label>Bilo koja boja</label><input type="color" id="sCol" value="${o.col||'#1d1a14'}">
  <h4>Stil ajeta</h4><div class="ch">${opt('ly','',o.ly,'Kao u mushafu')}${opt('ly','line',o.ly,'Ajet po ajet')}${opt('ly','box',o.ly,'U okvirima')}</div>
  <h4>Oznaka broja ajeta</h4><div class="ch">${opt('num','',o.num,'Krug')}${opt('num','br',o.num,'﴿ ﴾')}${opt('num','full',o.num,'Puni krug')}</div>
  <button class="b s" id="sDef" style="width:100%;margin-top:14px">Vrati na početno</button>`;
  sp.querySelector('.bd').scrollTop=y;qApply();
  const set=(k,v)=>{o[k]=v;keep();setBuild()};
  b.querySelectorAll('[data-ff]').forEach(x=>x.onclick=()=>set('ff',+x.dataset.ff));
  b.querySelectorAll('[data-bg]').forEach(x=>x.onclick=()=>{o.bgc='';set('bg',+x.dataset.bg)});
  $('sBg').onchange=e=>set('bgc',e.target.value);
  b.querySelectorAll('[data-col]').forEach(x=>x.onclick=()=>set('col',x.dataset.col));
  b.querySelectorAll('[data-ly]').forEach(x=>x.onclick=()=>set('ly',x.dataset.ly));
  b.querySelectorAll('[data-num]').forEach(x=>x.onclick=()=>set('num',x.dataset.num));
  ['bold','shadow','tj'].forEach(k=>b.querySelector(`[data-${k}]`).onclick=()=>set(k,!o[k]));
  $('sCol').onchange=e=>set('col',e.target.value);
  [['sFs',v=>cfg.qfs=v],['sTs',v=>o.ts=v],['sWs',v=>o.ws=v],['sLh',v=>o.lh=v]].forEach(([id,f])=>$(id).oninput=e=>{f(+e.target.value);$(id+'v').textContent=e.target.value;keep();qApply()});
  $('sDef').onclick=()=>{delete cfg.qst;delete cfg.qfs;keep();setBuild()}}
async function openQs(){try{await load(1);window.QD1=QD[1]}catch(e){}setBuild();show(sp);qApply()}
[qp,mp].forEach(d=>{const g=el('button','','⚙');g.className='qgear';g.setAttribute('aria-label','Podešavanje Kur’ana');g.onclick=openQs;
  const h=d.querySelector('header');h.insertBefore(g,d===qp?$('qLs'):h.querySelector('[data-x]'))});
qApply();


/* ================= KIBLA ================= */
const kp=panel('xKb','Smjer kible');
kp.querySelector('.in').innerHTML=`<svg id="qsv" viewBox="-110 -110 220 220"><g id="qd"><circle r="100" fill="var(--card)" stroke="var(--acc)" stroke-width="3"/><g id="qt" stroke="var(--tx)" stroke-width="2"></g>
   <text y="-78" text-anchor="middle" font-size="16" font-weight="700" fill="var(--acc)">S</text><text x="80" y="6" text-anchor="middle" font-size="14" fill="var(--tx)">I</text><text y="92" text-anchor="middle" font-size="14" fill="var(--tx)">J</text><text x="-80" y="6" text-anchor="middle" font-size="14" fill="var(--tx)">Z</text>
   <g id="qk"><line y2="-62" stroke="var(--acc)" stroke-width="3" stroke-dasharray="5 4"/><g transform="translate(0 -76)"><rect x="-11" y="-11" width="22" height="22" rx="2" fill="#111"/><rect x="-11" y="-5" width="22" height="4" fill="#d4af37"/></g></g></g>
   <path d="M0 -108l8 14h-16z" fill="var(--tx)"/><circle r="5" fill="var(--acc)"/></svg><div id="qdl"></div><div id="qst"></div><button class="b s" id="qref">Osvježi lokaciju</button>`;
const KAABA=[21.4225,39.8262],DIRS=['S','SI','I','JI','J','JZ','Z','SZ'];
function qcalc(lat,lng){const R=Math.PI/180,p1=lat*R,p2=KAABA[0]*R,dl=(KAABA[1]-lng)*R,y=Math.sin(dl)*Math.cos(p2),x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
  const a=Math.sin((p2-p1)/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2;return{b:(Math.atan2(y,x)/R+360)%360,d:6371*2*Math.asin(Math.sqrt(a))}}
let qLoc=null,qHead=null,qSrc='',qOn=false,locWant=null;
document.getElementById('qt').innerHTML=Array.from({length:36},(_,i)=>{const a=i*10,l=i%9===0?12:6;return `<line y1="-100" y2="${-100+l}" transform="rotate(${a})"/>`}).join('');
function qRender(){const L=qLoc||{lat:+cfg.lat||43.2736,lng:+cfg.lng||20.0006},q=qcalc(L.lat,L.lng),rot=+cfg.rot||0;
  const dial=qHead==null?0:-(qHead+rot);$('qd').setAttribute('transform',`rotate(${dial})`);$('qk').setAttribute('transform',`rotate(${q.b})`);
  const dir=DIRS[Math.round(q.b/45)%8];let t=`Kibla: <b>${Math.round(q.b)}°</b> (${dir}) · Kaba je udaljena ${Math.round(q.d).toLocaleString('de-DE')} km`;
  if(qHead!=null){const df=((q.b-qHead+540)%360)-180;if(Math.abs(df)<4)t=`<span class="ok">✓ Okrenuti ste prema kibli</span> · ${Math.round(q.b)}° (${dir})`}
  $('qdl').innerHTML=t;
  $('qst').textContent=(qSrc==='gps'?'Lokacija: GPS/mreža ('+L.lat.toFixed(3)+', '+L.lng.toFixed(3)+')':'Koristi se sačuvana lokacija ('+(cfg.city||L.lat.toFixed(3)+', '+L.lng.toFixed(3))+'). ')+(qHead==null?' Kompas nije dostupan: okrenite se prema '+Math.round(q.b)+'° od sjevera.':'. Držite telefon vodoravno.')}
window.nLoc=(lat,lng,acc,fresh)=>{if(locWant){const f=locWant;locWant=null;if(lat==null)alert('Lokacija nije dostupna. Uključite GPS i dozvolite lokaciju.');else f(lat,lng);return}
  if(lat==null){qSrc='';if(qOn)qRender();return}qLoc={lat,lng};qSrc='gps';if(qOn)qRender()};
let hs=null;window.nHead=h=>{if(h==null)return;hs=hs==null?h:(hs+((h-hs+540)%360-180)*.35+360)%360;qHead=hs;if(qOn)qRender()};
function oriEv(e){let a=e.absolute?e.alpha:(e.webkitCompassHeading!=null?360-e.webkitCompassHeading:null);if(a==null)return;nHead((360-a+((screen.orientation&&screen.orientation.angle)||0)+360)%360)}
function qLocate(){if(window.AndroidQibla){try{AndroidQibla.requestLocation()}catch(x){}}else if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>nLoc(p.coords.latitude,p.coords.longitude),()=>nLoc(null),{timeout:12000})}
function qOpen(){qOn=true;hs=null;qHead=null;qLoc=null;qSrc='';show(kp);qRender();qLocate();
  if(window.AndroidQibla)try{AndroidQibla.startCompass()}catch(x){}else{addEventListener('deviceorientationabsolute',oriEv,true);addEventListener('deviceorientation',oriEv,true)}}
kp.onShut=()=>{qOn=false;if(window.AndroidQibla)try{AndroidQibla.stopCompass()}catch(x){}removeEventListener('deviceorientationabsolute',oriEv,true);removeEventListener('deviceorientation',oriEv,true)};
$('qref').onclick=qLocate;

/* ================= IZGLED IKONE APLIKACIJE ================= */
const IKS=['#0f2a24','#123f2f','#12346b','#0b6a70','#1f7a4d','#3a1c63','#6b1630','#a4262c','#c2571a','#6b4a2b','#101010','#3a3f47','#f5efe0','#ffffff','#f7c6d9','#bfe3f5'];
const IKM=['#e2b857','#f0c96a','#ffffff','#eef4ff','#ffc2e2','#8ee6c8','#9fd0ff','#ff8a65','#c0c7d1','#101010','#12346b','#6b1630'];
const ikp=panel('xIk','Izgled ikone aplikacije');
const ikDraw=(cv,s,b,m)=>{const x=cv.getContext('2d');x.clearRect(0,0,192,192);IKONE[s][1](x,b,m)};
function ikBuild(){
  const b=body(ikp),y=ikp.querySelector('.bd').scrollTop,o=Object.assign({s:0,c:0,n:'Vaktija',b:IKBOJE[0][1],m:IKBOJE[0][2]},cfg.ik),
    A=window.AndroidIkona,cb=IKBOJE[o.c];
  const sw=(list,key)=>`<div class="sw">${list.map(c=>`<button data-${key}="${c}" class="${o[key]===c?'on':''}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>`;
  b.innerHTML=`<h4>1. Oblik ikonice</h4><div class="gr ikg">${IKONE.map((k,i)=>`<button data-s="${i}" class="${o.s===i?'on':''}"><canvas width="192" height="192"></canvas><span>${k[0]}</span></button>`).join('')}</div>
  <h4>2. Boja ikonice aplikacije</h4><div class="ch">${IKBOJE.map((c,i)=>`<button data-c="${i}" class="${o.c===i?'on':''}"><i style="display:inline-block;width:14px;height:14px;border-radius:7px;background:${c[1]};border:3px solid ${c[2]};vertical-align:-4px"></i> ${c[0]}</button>`).join('')}</div>
  <canvas id="ikA" width="192" height="192" class="ikpv"></canvas><button class="b" id="ikSet" style="width:100%">Postavi kao ikonu aplikacije</button>
  <p><small>Aplikacija se može zatvoriti, a ikona se na nekim telefonima promijeni tek za nekoliko sekundi. Ako nestane s početnog ekrana, dodajte je ponovo iz liste aplikacija.</small></p>
  <h4>3. Ikonica sa svojim imenom i bojama</h4><label>Ime ikonice</label><input type="text" id="ikN" maxlength="30" value="${esc(o.n)}">
  <label>Boja pozadine</label>${sw(IKS,'b')}<label>Boja šare</label>${sw(IKM,'m')}
  <canvas id="ikB" width="192" height="192" class="ikpv"></canvas><button class="b" id="ikPin" style="width:100%">Dodaj na početni ekran</button>
  <p><small>Ovo dodaje još jednu ikonicu na početni ekran, s vašim imenom. Telefon može tražiti potvrdu.</small></p>`;
  ikp.querySelector('.bd').scrollTop=y;
  b.querySelectorAll('[data-s] canvas').forEach((c,i)=>ikDraw(c,i,cb[1],cb[2]));
  ikDraw($('ikA'),o.s,cb[1],cb[2]);ikDraw($('ikB'),o.s,o.b,o.m);
  const set=v=>{cfg.ik=Object.assign(o,{n:$('ikN').value},v);keep();ikBuild()};
  b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>set({s:+x.dataset.s}));
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>set({c:+x.dataset.c}));
  b.querySelectorAll('.sw button').forEach(x=>x.onclick=()=>set(x.dataset.b?{b:x.dataset.b}:{m:x.dataset.m}));
  $('ikN').oninput=e=>{cfg.ik=Object.assign(o,{n:e.target.value});keep()};
  const no=()=>alert('Ovo radi samo u instaliranoj aplikaciji na telefonu.');
  $('ikSet').onclick=()=>{if(!A)return no();if(confirm('Promijeniti ikonu aplikacije?'))A.set(o.s,o.c)};
  $('ikPin').onclick=()=>{if(!A)return no();const n=$('ikN').value.trim()||'Vaktija';
    if(!A.pin(n,$('ikB').toDataURL('image/png').split(',')[1]))alert('Ovaj uređaj ne dozvoljava dodavanje ikonice iz aplikacije.')}}
/* ================= SNIMANJE ZADATAKA (podsjetnici i bilješke) ================= */
const rmp=panel('xRm','Snimanje zadataka');
let rmS={},rmRec=0,rmT=0;
const p2=n=>String(n).padStart(2,'0'),rmKad=t=>{const d=new Date(t);return `${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}. u ${p2(d.getHours())}:${p2(d.getMinutes())}`};
const rmList=()=>{try{return JSON.parse(window.AndroidRok.list())}catch(e){return []}};
function rmNew(){const d=new Date(Date.now()+36e5);rmS={t:'',n:'',f:'',ring:true,y:d.getFullYear(),m:d.getMonth(),d:d.getDate(),h:d.getHours(),min:0,vy:d.getFullYear(),vm:d.getMonth()}}
function rmStop(){if(!rmRec)return;rmRec=0;clearInterval(rmT);rmS.f=window.AndroidRok.recStop()||''}
window.rmPerm=ok=>alert(ok?'Mikrofon je dozvoljen. Tapnite ponovo „Snimi“.':'Bez dozvole za mikrofon nije moguće snimati.');
function rmBuild(){
  const b=body(rmp),y=rmp.querySelector('.bd').scrollTop,A=window.AndroidRok,S=rmS;
  const prvi=(new Date(S.vy,S.vm,1).getDay()+6)%7,dana=new Date(S.vy,S.vm+1,0).getDate(),danas=new Date();
  let cal='<div class="cal">'+['P','U','S','Č','P','S','N'].map(x=>`<i>${x}</i>`).join('')+'<i></i>'.repeat(prvi);
  for(let i=1;i<=dana;i++){const on=S.y===S.vy&&S.m===S.vm&&S.d===i,now=danas.toDateString()===new Date(S.vy,S.vm,i).toDateString();cal+=`<button data-d="${i}" class="${on?'on':''}${now?' td':''}">${i}</button>`}
  cal+='</div>';
  const opts=(n,v)=>Array.from({length:n},(_,i)=>`<option value="${i}" ${i===v?'selected':''}>${p2(i)}</option>`).join('');
  const L=rmList().sort((a,c)=>(a.at||9e15)-(c.at||9e15));
  b.innerHTML=`<h4>Novi zadatak</h4><label>Naslov</label><input type="text" id="rmT" maxlength="80" placeholder="npr. Posjeta doktoru" value="${esc(S.t)}">
  <label>Bilješka</label><textarea id="rmN" rows="3" placeholder="Upišite podsjetnik">${esc(S.n)}</textarea>
  <h4>Snimak glasa</h4><div class="ch"><button id="rmR" class="${rmRec?'on':''}">${rmRec?'⏹ Zaustavi':'🎙 Snimi'}</button>${S.f?'<button id="rmP">▶ Preslušaj</button><button id="rmX">🗑 Obriši snimak</button>':''}</div><p id="rmSt"><small>${rmRec?'Snima se…':S.f?'Snimak je spreman.':'Nema snimka.'}</small></p>
  <label class="rmc"><input type="checkbox" id="rmZ" ${S.ring?'checked':''}> Zvoni određenog datuma</label>
  <div ${S.ring?'':'hidden'}><div class="ch mn"><button id="rmL">◀</button><b>${MJ[S.vm]} ${S.vy}.</b><button id="rmD">▶</button></div>${cal}
  <div class="vr"><span>Vrijeme</span><select id="rmH">${opts(24,S.h)}</select><b>:</b><select id="rmM">${opts(60,S.min)}</select></div></div>
  <button class="b" id="rmOk" style="width:100%;margin-top:12px">Sačuvaj</button>
  <button class="bpo" id="rmBp">📒 Bilješke i podsjetnici (${L.length}) ›</button>`;
  rmp.querySelector('.bd').scrollTop=y;
  const read=()=>{S.t=$('rmT').value;S.n=$('rmN').value};
  const re=()=>{read();rmBuild()};
  const no=()=>alert('Snimanje i zvono rade u instaliranoj aplikaciji na telefonu.');
  $('rmT').oninput=$('rmN').oninput=read;
  $('rmR').onclick=()=>{if(!A)return no();read();if(rmRec){rmStop();return rmBuild()}
    const x=A.recStart();if(x==='perm')return;if(x)return alert('Mikrofon nije dostupan na ovom uređaju.');
    if(S.f)A.forget(S.f);S.f='';rmRec=Date.now();rmBuild();
    rmT=setInterval(()=>{const e=$('rmSt');if(e)e.innerHTML=`<small>Snima se… ${Math.round((Date.now()-rmRec)/1000)} s</small>`},500)};
  if(S.f){$('rmP').onclick=()=>A.play(S.f);$('rmX').onclick=()=>{A.stopPlay();A.forget(S.f);S.f='';re()}}
  $('rmZ').onchange=e=>{S.ring=e.target.checked;re()};
  $('rmL').onclick=()=>{if(--S.vm<0){S.vm=11;S.vy--}re()};$('rmD').onclick=()=>{if(++S.vm>11){S.vm=0;S.vy++}re()};
  b.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{S.d=+x.dataset.d;S.m=S.vm;S.y=S.vy;re()});
  $('rmH').onchange=e=>S.h=+e.target.value;$('rmM').onchange=e=>S.min=+e.target.value;
  $('rmOk').onclick=()=>{if(!A)return no();read();rmStop();
    const at=S.ring?new Date(S.y,S.m,S.d,S.h,S.min).getTime():0;
    if(!S.t.trim()&&!S.n.trim()&&!S.f)return alert('Upišite naslov ili bilješku, ili snimite glas.');
    if(at&&at<=Date.now())return alert('Izabrani datum i vrijeme su već prošli.');
    const id=Math.floor(Date.now()/1000)%100000000;
    if(!A.add(JSON.stringify({id,t:S.t.trim()||'Podsjetnik',n:S.n.trim(),f:S.f,at})))return alert('Nije sačuvano.');
    rmNew();rmBuild();alert(at?'Sačuvano. Zvonit će '+rmKad(at)+'.':'Bilješka je sačuvana.')};
  $('rmBp').onclick=()=>{read();bpNew();bpBuild();show(bpp)}}

/* ---------- bilješke i podsjetnici: ručni upis ---------- */
const bpp=panel('xBp','Bilješke i podsjetnici');
let bpS={};
function bpNew(){const d=new Date(Date.now()+36e5);bpS={t:'',p:'',n:'',ring:false,d:d.getDate(),m:d.getMonth(),y:d.getFullYear(),h:d.getHours(),min:0}}
function bpBuild(){
  const b=body(bpp),y=bpp.querySelector('.bd').scrollTop,A=window.AndroidRok,S=bpS,god=new Date().getFullYear();
  const sel=(id,od,br,v,ime)=>`<select id="${id}">${Array.from({length:br},(_,i)=>`<option value="${od+i}" ${od+i===v?'selected':''}>${ime?ime(od+i):p2(od+i)}</option>`).join('')}</select>`;
  const L=rmList().sort((a,c)=>(a.at||9e15)-(c.at||9e15));
  b.innerHTML=`<h4>Novi upis</h4>
  <label>Naslov ili ime</label><input type="text" id="bpT" maxlength="80" placeholder="npr. Doktor" value="${esc(S.t)}">
  <label>Broj telefona</label><input type="tel" id="bpP" maxlength="30" placeholder="npr. 061 123 456" value="${esc(S.p)}">
  <label>Zadatak ili podsjetnik</label><textarea id="bpN" rows="3" placeholder="Upišite ovdje">${esc(S.n)}</textarea>
  <label class="rmc"><input type="checkbox" id="bpZ" ${S.ring?'checked':''}> Zvoni određenog datuma</label>
  <div ${S.ring?'':'hidden'}><div class="vr"><span>Datum</span>${sel('bpd',1,31,S.d)}${sel('bpm',0,12,S.m,i=>MJ[i])}${sel('bpy',god,6,S.y)}</div>
  <div class="vr"><span>Vrijeme</span>${sel('bph',0,24,S.h)}<b>:</b>${sel('bpmin',0,60,S.min)}</div></div>
  <button class="bpo" id="bpOk">Sačuvaj</button>
  <h4>Sačuvano (${L.length})</h4>${L.length?L.map(r=>`<div class="rmi"><b>${esc(r.t)}</b><small>${r.at?(r.fired||r.at<Date.now()?'✓ prošlo — ':'🔔 ')+rmKad(r.at):'bilješka'}</small>${r.p?`<p>📞 ${esc(r.p)}</p>`:''}${r.n?`<p>${esc(r.n)}</p>`:''}<div class="ch">${r.p?`<button data-call="${esc(r.p)}">📞 Pozovi</button>`:''}${r.f?`<button data-play="${r.f}">▶ Snimak</button>`:''}<button data-del="${r.id}">🗑 Obriši</button></div></div>`).join(''):'<p><small>Još nema ničega.</small></p>'}`;
  bpp.querySelector('.bd').scrollTop=y;
  const read=()=>{S.t=$('bpT').value;S.p=$('bpP').value;S.n=$('bpN').value};
  const no=()=>alert('Ovo radi u instaliranoj aplikaciji na telefonu.');
  $('bpT').oninput=$('bpP').oninput=$('bpN').oninput=read;
  $('bpZ').onchange=e=>{read();S.ring=e.target.checked;bpBuild()};
  [['bpd','d'],['bpm','m'],['bpy','y'],['bph','h'],['bpmin','min']].forEach(([id,k])=>$(id).onchange=e=>S[k]=+e.target.value);
  $('bpOk').onclick=()=>{if(!A)return no();read();
    const t=S.t.trim(),p=S.p.trim(),n=S.n.trim();
    if(!t&&!p&&!n)return alert('Upišite zadatak, podsjetnik ili broj telefona.');
    const kad=new Date(S.y,S.m,S.d,S.h,S.min),at=S.ring?kad.getTime():0;
    if(S.ring&&kad.getDate()!==S.d)return alert('Taj datum ne postoji.');
    if(at&&at<=Date.now())return alert('Izabrani datum i vrijeme su već prošli.');
    const id=Math.floor(Date.now()/1000)%100000000;
    if(!A.add(JSON.stringify({id,t:t||(p?'Broj telefona':'Podsjetnik'),p,n,f:'',at})))return alert('Nije sačuvano.');
    bpNew();bpBuild();alert(at?'Sačuvano. Zvonit će '+rmKad(at)+'.':'Sačuvano.')};
  b.querySelectorAll('[data-call]').forEach(x=>x.onclick=()=>A.call(x.dataset.call));
  b.querySelectorAll('[data-play]').forEach(x=>x.onclick=()=>A.play(x.dataset.play));
  b.querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{if(confirm('Obrisati?')){A.del(+x.dataset.del);read();bpBuild()}})}
bpp.onShut=()=>{if(window.AndroidRok)window.AndroidRok.stopPlay();rmBuild()};
new MutationObserver(()=>{if(!rmp.classList.contains('on')&&window.AndroidRok){if(rmRec)rmStop();window.AndroidRok.stopPlay()}}).observe(rmp,{attributes:true});

/* ================= PODACI ZA VIDŽETE I NOTIFIKACIJU ================= */
const hx=v=>{v=v.trim();return /^#[0-9a-f]{3}$/i.test(v)?'#'+[...v.slice(1)].map(c=>c+c).join(''):v};
let sent='';
function pushNative(){const V=window.__v;if(!window.AndroidVakat||!V)return;
  const p=V.todayP(),days={};
  for(let i=0;i<370;i++){const d=new Date(Date.UTC(p[0],p[1],p[2]+i)),y=d.getUTCFullYear(),m=d.getUTCMonth(),x=d.getUTCDate();
    days[y+'-'+(m+1)+'-'+x]=V.schedule(y,m,x).rows.map(r=>[r.name,((r.local%1440)+1440)%1440,r.k==='svitanje'?1:0])}
  const st=getComputedStyle(app),c=n=>hx(st.getPropertyValue(n));
  const data=JSON.stringify({tz:'device',notify:!!cfg.notif,bg:c('--card'),tx:c('--tx'),acc:c('--acc'),act:mix(c('--card'),c('--acc'),.25),days});
  if(data===sent)return;sent=data;try{window.AndroidVakat.update(data)}catch(e){}}
setTimeout(pushNative,1500);setInterval(pushNative,60000);

/* ---------- izbornik ⋮ ---------- */
item('📜  Sura Mulk',()=>mulk(67));
item('📜  Sura Jasin',()=>mulk(36));
item('📖  Kur’an',()=>{if(!window.QI)return alert('Tekst Kur’ana nije pronađen u aplikaciji.');au.pause();show(qp);index()});
item('⚙  Podešavanje Kur’ana',openQs);
item('🎵  Ilahije i učenje',()=>{auBuild();show(ap)});
item('🎙  Snimanje zadataka',()=>{rmNew();rmBuild();show(rmp)});
item('📒  Bilješke i podsjetnici',()=>{bpNew();bpBuild();show(bpp)});
item('🕋  Smjer kible',qOpen);
const nb=item('',()=>{cfg.notif=!cfg.notif;keep();pushNative();nbText()});
const nbText=()=>nb.textContent='🔔  Notifikacija s vremenima: '+(cfg.notif?'da':'ne');nbText();
item('🧩  Izgled vidžeta',()=>{const A=window.AndroidIkona;if(A&&A.vidzeti){pushNative();A.vidzeti()}else alert('Ovo radi samo u instaliranoj aplikaciji na telefonu.')});
item('🎨  Izgled ikone aplikacije',()=>{ikBuild();show(ikp)});
/* ================= BOJE, POZADINE I RAMOVI ================= */
const svg=(w,h,b)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' fill='none' stroke='#000' stroke-width='1.5'>${b}</svg>`)}")`;
const PAT={zvijezde:svg(60,60,"<path d='M18 18h24v24H18zM30 13l17 17-17 17-17-17z'/><path d='M0 30h13M47 30h13M30 0v13M30 47v13'/>"),
rombovi:svg(40,56,"<path d='M20 2l18 26-18 26L2 28z M20 14l10 14-10 14-10-14z'/>"),
krugovi:svg(50,50,"<circle cx='25' cy='25' r='24'/><circle cx='0' cy='0' r='24'/><circle cx='50' cy='0' r='24'/><circle cx='0' cy='50' r='24'/><circle cx='50' cy='50' r='24'/>"),
sace:svg(56,97,"<path d='M28 66L0 50V16L28 0l28 16v34L28 66v31'/>"),
lukovi:svg(40,50,"<path d='M4 50V24Q4 12 20 4Q36 12 36 24v26'/>"),
tacke:svg(24,24,"<circle cx='12' cy='12' r='2.5' fill='#000'/>"),
valovi:svg(60,24,"<path d='M0 12q15-12 30 0t30 0'/>"),
mreza:svg(32,32,"<path d='M0 0l32 32M32 0L0 32'/>"),
mjesec:svg(64,64,"<path fill='#000' stroke='none' d='M24 10a13 13 0 1 0 0 24 10.5 10.5 0 1 1 0-24z'/><circle cx='48' cy='48' r='2.5' fill='#000'/>")};
const B=cfg.b||(cfg.b={});
/* ime, pozadina, kartica, slova, blijeda slova, linije, akcent */
const TEME=[['Kao sada'],
 ['Bijela','#ffffff','#f7f7f5','#16212a','#5d6b74','#d9dedf','#1f7a5c'],['Krem','#fbf5e6','#fffaf0','#2c2418','#7a6b52','#e4d6b4','#8a6a12'],
 ['Pijesak','#efe3c8','#f8efda','#33271a','#7d6a4d','#d8c499','#9a5b23'],['Menta','#e2f6f1','#f3fdfa','#0f2e29','#4f746c','#bfe4da','#0e8f78'],
 ['Nebo','#dcecfa','#f2f8ff','#10263d','#52708c','#bdd7ef','#1565c0'],['Lavanda','#eee8fa','#f9f6ff','#261c40','#6b5f8a','#d6c9f0','#6a3fbf'],
 ['Roza','#fbe9ee','#fff6f8','#3b1622','#8a5866','#f0c9d4','#b8325c'],['Breskva','#ffe9d9','#fff5ec','#3d2214','#8c6248','#f3cbae','#c4561c'],
 ['Maslina','#e9ecd2','#f7f9e6','#262a12','#66694a','#d2d7a9','#5f7a12'],['Siva','#e6e8ea','#f7f8f9','#1b2126','#5f6a72','#cdd2d6','#37576e'],
 ['Smaragd','#06281f','#0c3b2e','#f1f7ee','#9fc2b1','#1f5a47','#d4af37'],['Tirkiz','#062a30','#0b3d42','#eafafa','#93bfc2','#1d5960','#35d0c0'],
 ['Ponoć','#0b1426','#14223f','#eef2ff','#98a6c8','#2a3c66','#f0c35a'],['Kraljevska','#0d1f52','#14306b','#f2f5ff','#a5b4e0','#2d4a94','#ffcf4d'],
 ['Ljubičasta','#1b0f36','#2b1650','#f6f0ff','#b6a4da','#48297c','#e0a8ff'],['Bordo','#28080f','#3d0f1c','#fff0f2','#d29aa6','#6a2033','#f2b457'],
 ['Čokolada','#1d1009','#2c1a10','#fbf0e6','#bfa18b','#4f3220','#e8a45c'],['Grafit','#191a1d','#26282c','#f1f2f4','#9ba0a8','#3d4046','#4fc3f7'],
 ['Crna i zlatna','#000000','#0e0e0e','#f7ecc9','#a8996a','#3a3217','#d4af37']];
const AKC=['','#1f9d7a','#0b7d3e','#0d8bd9','#1f4fbf','#6a3fbf','#b0309a','#c2185b','#c62828','#e65100','#c79100','#d4af37','#6d4c41','#00838f','#546e7a'];
const PRELIVI=[['','Bez preliva'],['linear-gradient(160deg,#0f2027,#203a43,#2c5364)','Noćno more'],['linear-gradient(160deg,#134e5e,#71b280)','Šuma'],
 ['linear-gradient(160deg,#1a2a6c,#b21f1f,#fdbb2d)','Zalazak'],['linear-gradient(160deg,#41295a,#2f0743)','Sumrak'],['linear-gradient(160deg,#ff9966,#ff5e62)','Zora'],
 ['linear-gradient(160deg,#a1c4fd,#c2e9fb)','Vedro nebo'],['linear-gradient(160deg,#fdfbfb,#e2d1c3)','Biser'],['linear-gradient(160deg,#f6d365,#fda085)','Zlatno jutro'],
 ['linear-gradient(160deg,#d4fc79,#96e6a1)','Proljeće'],['linear-gradient(160deg,#fbc2eb,#a6c1ee)','Cvijet'],['linear-gradient(160deg,#000428,#004e92)','Duboko plava'],
 ['linear-gradient(160deg,#3c1053,#ad5389)','Ametist'],['linear-gradient(160deg,#000000,#434343)','Noć']];
const SAREIME=[['','Bez šare'],['zvijezde','Zvijezde'],['rombovi','Rombovi'],['krugovi','Krugovi'],['sace','Saće'],['lukovi','Lukovi'],['tacke','Tačke'],['valovi','Valovi'],['mreza','Mreža'],['mjesec','Polumjesec']];
const RAMOVI=[['','Kao sada'],['tanki','Tanki'],['debeli','Debeli'],['dupli','Dupli'],['zlatni','Zlatni preliv'],['tackasti','Tačkasti'],['crtkani','Crtkani'],['kosi','Kose pruge'],
 ['sjena','Sjena'],['sjaj','Sjaj'],['oblo','Jako zaobljen'],['ostro','Oštri uglovi'],['mihrab','Mihrab'],['list','List'],['uglovi','Ukrasni uglovi'],['bez','Bez rama']];
const OKVIRI=[['','Bez okvira'],['tanki','Tanki'],['debeli','Debeli'],['dupli','Dupli'],['zlatni','Zlatni'],['sare','Šareni'],['uglovi','Uglovi'],['luk','Lučni']];
const RASPORED=[['','Lista'],['k2','Dvije kolone'],['k3','Tri kolone'],['veliko','Velika vremena'],['kapsule','Kapsule'],['kartice','Odvojene kartice']];
const SLOVA=[['','Kao sada'],['Amiri,serif','Klasična'],['Outfit,sans-serif','Okrugla'],['monospace','Digitalna'],['serif','Serif'],['cursive','Rukopis']];
const ZIKR=['','بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ','لَا إِلَٰهَ إِلَّا ٱللَّهُ','سُبْحَانَ ٱللَّهِ','ٱلْحَمْدُ لِلَّهِ','ٱللَّهُ أَكْبَرُ','أَسْتَغْفِرُ ٱللَّهَ','ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ'];
const sty=el('style');document.body.appendChild(sty);
const bgl=el('div');bgl.id='vkBg';app.insertBefore(bgl,app.firstChild);
const okv=el('div');okv.id='vkOkvir';app.appendChild(okv);
const zk=el('div');zk.id='vkZikr';const clockEl=app.querySelector('.clock');if(clockEl)clockEl.parentNode.insertBefore(zk,clockEl);
const C='#app .cd,#app .hadis,#app .tab';
function ramCss(k,c){
  const all=v=>`${C}{${v}}`;
  switch(k){
    case 'tanki':return all(`border:2px solid ${c}!important`);
    case 'debeli':return all(`border:6px solid ${c}!important`);
    case 'dupli':return all(`border:7px double ${c}!important`);
    case 'zlatni':return all(`border:5px solid!important;border-image:linear-gradient(135deg,#f9e79f,#a8771c,#fbe9a0,#8a5f10) 1!important;border-radius:0!important`);
    case 'tackasti':return all(`border:4px dotted ${c}!important`);
    case 'crtkani':return all(`border:3px dashed ${c}!important`);
    case 'kosi':return all(`border:8px solid!important;border-image:repeating-linear-gradient(45deg,${c} 0 6px,transparent 6px 11px) 8!important`);
    case 'sjena':return all(`border:0!important;box-shadow:0 8px 22px #0006!important`);
    case 'sjaj':return all(`border:2px solid ${c}!important;box-shadow:0 0 16px ${c}!important`);
    case 'oblo':return all(`border:2px solid ${c}!important;border-radius:38px!important`);
    case 'ostro':return all(`border:2px solid ${c}!important;border-radius:0!important`);
    case 'mihrab':return `#app .cd,#app .tab{border:3px solid ${c}!important;border-radius:50% 50% 18px 18px/70px 70px 18px 18px!important}#app .cd{text-align:center;padding-top:28px}#app .tab{padding-top:36px}#app .hadis{border:3px solid ${c}!important;border-radius:14px!important}`;
    case 'list':return all(`border:3px solid ${c}!important;border-radius:36px 4px 36px 4px!important`);
    case 'uglovi':{const g=(p,w,h)=>`linear-gradient(${c},${c}) ${p}/${w} ${h} no-repeat`;
      return all(`border:0!important;border-radius:6px!important;background:${[g('left top','28px','4px'),g('left top','4px','28px'),g('right top','28px','4px'),g('right top','4px','28px'),g('left bottom','28px','4px'),g('left bottom','4px','28px'),g('right bottom','28px','4px'),g('right bottom','4px','28px')].join(',')},var(--card)!important`)}
    case 'bez':return all(`border:0!important;background:transparent!important;box-shadow:none!important`);
  }return ''}
function okvirCss(k,c){
  const base='#vkOkvir{display:block;';
  switch(k){
    case 'tanki':return base+`border:2px solid ${c};margin:4px;border-radius:14px}`;
    case 'debeli':return base+`border:7px solid ${c};border-radius:18px}`;
    case 'dupli':return base+`border:8px double ${c};margin:3px;border-radius:14px}`;
    case 'zlatni':return base+`border:7px solid;border-image:linear-gradient(135deg,#f9e79f,#a8771c,#fbe9a0,#8a5f10) 1}`;
    case 'sare':return base+`border:8px solid;border-image:repeating-linear-gradient(45deg,#1f9d7a 0 8px,#d4af37 8px 16px,#b8325c 16px 24px,#1565c0 24px 32px) 8}`;
    case 'uglovi':{const g=(p,w,h)=>`linear-gradient(${c},${c}) ${p}/${w} ${h} no-repeat`;
      return base+`margin:5px;background:${[g('left top','46px','6px'),g('left top','6px','46px'),g('right top','46px','6px'),g('right top','6px','46px'),g('left bottom','46px','6px'),g('left bottom','6px','46px'),g('right bottom','46px','6px'),g('right bottom','6px','46px')].join(',')}}`}
    case 'luk':return base+`border:5px solid ${c};margin:4px;border-radius:50% 50% 20px 20px/90px 90px 20px 20px}`;
  }return ''}
function primijeni(){
  let css='';
  const t=TEME[B.tema||0];
  if(t&&t[1])css+=`#app{--bg:${t[1]}!important;--card:${t[2]}!important;--card2:${t[2]}!important;--tx:${t[3]}!important;--mut:${t[4]}!important;--line:${t[5]}!important;--acc:${t[6]}!important;--accTx:${svijetla(t[6])?'#111':'#fff'}!important}#app .sky{display:none}`;
  if(B.akc)css+=`#app{--acc:${B.akc}!important;--accTx:${svijetla(B.akc)?'#111':'#fff'}!important}`;
  const c=B.ramBoja||'var(--acc)';
  const slika=B.slika||B.preliv;
  css+=slika?'#app .sky{display:none}':'';
  if(B.preliv&&!B.slika)css+=`#vkBg{display:block;background:${B.preliv}}`;
  if(B.slika)css+=`#vkBg{display:block;background:url("${B.slika}") center/cover}#vkBg::after{content:"";position:absolute;inset:0;background:var(--bg);opacity:${(B.veo==null?45:B.veo)/100}}`;
  /* preko slike i preliva tekst dobija podlogu da ostane čitljiv */
  if(slika)css+='#app .hd,#app .dates,#app .clock{background:color-mix(in srgb,var(--card) 82%,transparent);border-radius:14px;padding-left:8px;padding-right:8px}';
  if(B.sara)css+=`#app::before{content:"";position:fixed;inset:0;pointer-events:none;background:var(--acc);opacity:.16;-webkit-mask:${PAT[B.sara]} repeat;mask:${PAT[B.sara]} repeat}`;
  css+=ramCss(B.ram||'',c)+okvirCss(B.okvir||'',c);
  if(B.okvir)css+='#app .wrap{padding-left:18px;padding-right:18px;padding-top:'+(B.okvir==='luk'?44:18)+'px}';
  const L=B.ras||'';
  if(L==='k2'||L==='k3')css+=`#app .tab{display:grid;grid-template-columns:repeat(${L==='k2'?2:3},minmax(0,1fr));gap:6px}#app .tab .tr{display:flex;flex-direction:column;justify-content:center;gap:2px;text-align:center;border:1px solid var(--line);font-size:${L==='k2'?22:17}px;padding:10px 4px}`;
  if(L==='veliko')css+='#app .tab .tr .tm{font-size:1.5em}';
  if(L==='kapsule')css+='#app .tab .tr{border-radius:99px;border:2px solid var(--line);margin:6px 0;padding-left:22px}#app .tab .tr.next{border-color:var(--acc)}';
  if(L==='kartice')css+='#app .tab{background:transparent!important;border:0!important;padding:0;box-shadow:none!important}#app .tab .tr{background:var(--card);border:1px solid var(--line);margin:8px 0;box-shadow:0 3px 10px #0002}#app .tab .tr.next{background:var(--acc)}';
  if(B.font)css+=`#app .clock,#app .cd .big{font-family:${B.font}}`;
  if(B.satBoja)css+=`#app .clock,#app .clock .s{color:${B.satBoja}}`;
  sty.textContent=css;zk.textContent=B.zikr||'';zk.style.display=B.zikr?'block':'none';
  setTimeout(pushNative,100)}
const svijetla=h=>.299*parseInt(h.substr(1,2),16)+.587*parseInt(h.substr(3,2),16)+.114*parseInt(h.substr(5,2),16)>150;
const bp2=panel('xBo','Boje, pozadine i ramovi','half');
function boBuild(){
  const b=body(bp2),y=bp2.querySelector('.bd').scrollTop,ph=window.BGI||[];
  const ch=(k,L,st)=>`<div class="ch">${L.map(([v,n])=>`<button data-k="${k}" data-v="${esc(v)}" class="${String(B[k]||'')===String(v)?'on':''}" style="${st?st(v):''}">${n}</button>`).join('')}</div>`;
  const sw=(k,prazno)=>`<div class="sw">${AKC.map(c=>`<button data-k="${k}" data-v="${c}" class="${(B[k]||'')===c?'on':''}" style="background:${c||'var(--card)'}" aria-label="${c||prazno}">${c?'':'↺'}</button>`).join('')}</div><label>Bilo koja boja</label><input type="color" data-c="${k}" value="${B[k]||'#1f9d7a'}">`;
  b.innerHTML=`<h4>Boje aplikacije</h4><div class="ch">${TEME.map((t,i)=>`<button data-k="tema" data-v="${i}" class="${(B.tema||0)===i?'on':''}" style="${t[1]?`background:${t[1]};color:${t[3]};border-color:${t[6]}`:''}">${t[0]}</button>`).join('')}</div>
  <h4>Boja dugmadi i oznaka</h4>${sw('akc','prema temi')}
  <h4>Pozadina – preliv boja</h4>${ch('preliv',PRELIVI,v=>v?`background:${v};color:#fff;text-shadow:0 1px 3px #000`:'')}
  <h4>Pozadina – slike</h4><div class="gr ph"><button data-k="slika" data-v="" class="${B.slika?'':'on'}"><span>Bez slike</span></button>${ph.map(p=>`<button data-k="slika" data-v="bg/${p.f}" class="${B.slika==='bg/'+p.f?'on':''}" style="background:url('bg/${p.f}') center/cover" aria-label="Slika"></button>`).join('')}</div>
  <label>Koliko da se slika vidi</label><input type="range" id="boV" min="0" max="90" step="5" value="${90-(B.veo==null?45:B.veo)}">
  <h4>Šare preko pozadine</h4>${ch('sara',SAREIME)}
  <h4>Ramovi polja</h4>${ch('ram',RAMOVI)}
  <h4>Ram oko cijele aplikacije</h4>${ch('okvir',OKVIRI)}
  <h4>Boja ramova</h4>${sw('ramBoja','kao aplikacija')}
  <h4>Raspored namaza</h4>${ch('ras',RASPORED)}
  <h4>Slova sata</h4>${ch('font',SLOVA,v=>v?`font-family:${v}`:'')}
  <h4>Boja sata</h4>${sw('satBoja','prema temi')}
  <h4>Zikr iznad sata</h4>${ch('zikr',ZIKR.map(z=>[z,z||'Bez teksta']))}
  <button class="b s" id="boR" style="width:100%;margin-top:14px">Vrati na izgled kao prije</button>
  <details style="margin-top:14px"><summary>Autori slika (Wikimedia Commons)</summary>${ph.map((p,i)=>`<p><small>${i+1}. ${esc(p.t.replace(/^File:/,''))} — ${esc(p.a||'nepoznat autor')} — ${esc(p.l)}</small></p>`).join('')}</details>`;
  bp2.querySelector('.bd').scrollTop=y;
  const set=(k,v)=>{B[k]=v;
    if(k==='tema'){delete B.akc}
    if(k==='preliv'&&v)B.slika='';
    keep();primijeni();boBuild()};
  b.querySelectorAll('button[data-k]').forEach(x=>x.onclick=()=>set(x.dataset.k,x.dataset.k==='tema'?+x.dataset.v:x.dataset.v));
  b.querySelectorAll('[data-c]').forEach(x=>x.onchange=()=>set(x.dataset.c,x.value));
  $('boV').oninput=e=>{B.veo=90-e.target.value;keep();primijeni()};
  $('boR').onclick=()=>{cfg.b={};for(const k in B)delete B[k];cfg.b=B;keep();primijeni();boBuild()}}
const bm=item('🎨  Boje, pozadine i ramovi',()=>{boBuild();show(bp2)});mnu.insertBefore(bm,mnu.firstChild);
primijeni();
})();
