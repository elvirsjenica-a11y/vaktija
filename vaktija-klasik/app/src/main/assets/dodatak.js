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
function queueStart(list,start=0){queue=list;qi=start;au.pause();if(window.VK_SOUNDON)VK_SOUNDON();plPlay()}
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
window.vkOtvori=w=>{if(w==='kuran'&&window.QI){au.pause();show(qp);index()}};
item('⚙  Podešavanje Kur’ana',openQs);
item('🎵  Ilahije i učenje',()=>{auBuild();show(ap)});
item('🎙  Snimanje zadataka',()=>{rmNew();rmBuild();show(rmp)});
item('📒  Bilješke i podsjetnici',()=>{bpNew();bpBuild();show(bpp)});
item('🕋  Smjer kible',qOpen);
const nb=item('',()=>{cfg.notif=!cfg.notif;keep();pushNative();nbText()});
const nbText=()=>nb.textContent='🔔  Notifikacija s vremenima: '+(cfg.notif?'da':'ne');nbText();
item('🔔  Izgled notifikacije (boje, slova, Kur’an)',()=>{const A=window.AndroidIkona;if(A&&A.notifikacije){pushNative();A.notifikacije()}else alert('Ovo radi samo u instaliranoj aplikaciji na telefonu.')});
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
  <h4>Ram oko cijele aplikacije</h4><button class="b s" id="boOk" style="width:100%">🖼 200 ramova i 100 3D funkcija</button>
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
  $('boOk').onclick=()=>{shut(bp2);if(window.VKRAM)VKRAM.otvori()};
  $('boV').oninput=e=>{B.veo=90-e.target.value;keep();primijeni()};
  $('boR').onclick=()=>{cfg.b={};for(const k in B)delete B[k];cfg.b=B;keep();primijeni();boBuild()}}
const bm=item('🎨  Boje, pozadine i ramovi',()=>{boBuild();show(bp2)});mnu.insertBefore(bm,mnu.firstChild);
primijeni();
/* ================= OSTALO IZ 11.6 ================= */
const V=window.__v, S0=()=>V.S();
const pad2=n=>String(n).padStart(2,'0');
const fm=min=>{min=((Math.round(min)%1440)+1440)%1440;return pad2(Math.floor(min/60))+':'+pad2(min%60)};
const hm=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec((s||'').trim());return m?(+m[1])*60+(+m[2]):null};
const pick=(accept,done)=>{const i=el('input');i.type='file';i.accept=accept;i.style.display='none';document.body.appendChild(i);i.onchange=()=>{if(i.files[0])done(i.files[0]);i.remove()};i.click()};
const smanji=(file,max,done)=>{const u=URL.createObjectURL(file),m=new Image();m.onload=()=>{const k=Math.min(1,max/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=m.width*k;c.height=m.height*k;c.getContext('2d').drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(u);done(c.toDataURL('image/jpeg',.82))};m.onerror=()=>alert('Sliku nije moguće otvoriti.');m.src=u};
const chips=(k,L,cur)=>`<div class="ch">${L.map(([v,n])=>`<button data-k="${k}" data-v="${esc(v)}" class="${String(cur)===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
const chk=(id,l,on)=>`<label class="rmc"><input type="checkbox" id="${id}" ${on?'checked':''}> ${l}</label>`;
const rng=(id,l,min,max,step,v)=>`<label>${l}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}">`;
const wrap=app.querySelector('.wrap');

/* ---------- okretanje ekrana ---------- */
function swapTV(){if(swapTV.d)return;swapTV.d=1;let out='';
  for(const sh of document.styleSheets){let rl;try{rl=sh.cssRules}catch(e){continue}
    for(const r of rl){if(r.selectorText&&/\.app\.tv/.test(r.selectorText)&&/\dv[hw]/.test(r.cssText)){const sel=r.selectorText.split(',').map(x=>`html.r90 ${x.trim()},html.r270 ${x.trim()}`).join(',');
      out+=sel+'{'+r.style.cssText.replace(/(\d)vh/g,'$1§').replace(/(\d)vw/g,'$1vh').replace(/§/g,'vw')+'}\n'}}}
  const st=el('style');st.textContent=out;document.body.appendChild(st)}
function rotApply(){if(+cfg.rot)swapTV();const r=+cfg.rot||0,h=document.documentElement;h.classList.remove('r90','r180','r270');if(r)h.classList.add('r'+r);
  try{window.AndroidEkran.smjer(+(cfg.ori==null?-1:cfg.ori))}catch(e){}}
const rp=panel('xRo','Okretanje ekrana');
function roBuild(){const b=body(rp);
  b.innerHTML=`<h4>Okreni telefon</h4>${chips('ori',[[-1,'Automatski'],[1,'Uspravno'],[0,'Položeno'],[9,'Naopako'],[8,'Položeno naopako']],cfg.ori==null?-1:cfg.ori)}
  <h4>Zakreni sliku (za TV ili kutiju)</h4>${chips('rot',[[0,'0°'],[90,'90°'],[180,'180°'],[270,'270°']],cfg.rot||0)}`;
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{cfg[x.dataset.k]=+x.dataset.v;keep();rotApply();roBuild()})}

/* ---------- izvor vremena, lokacija, namazi ---------- */
const CITIES={"Sjenica":[43.2736,20.0006],"Novi Pazar":[43.1367,20.5122],"Tutin":[42.9908,20.3361],"Prijepolje":[43.3911,19.6483],"Priboj":[43.5833,19.5236],"Beograd":[44.8176,20.4633],"Niš":[43.3209,21.8958],"Sarajevo":[43.8563,18.4131],"Zagreb":[45.815,15.9819],"Skoplje":[41.9981,21.4254]};
const CGROUPS=[];(window.LOK||[]).forEach(g=>{const n=[];g[1].forEach(c=>{CITIES[c[0]]=[c[1],c[2]];n.push(c[0])});CGROUPS.push([g[0],n])});
{const used=new Set();CGROUPS.forEach(g=>g[1].forEach(n=>used.add(n)));const rest=Object.keys(CITIES).filter(n=>!used.has(n));if(rest.length)CGROUPS.unshift(['Ostalo',rest])}
const cityOpts=sel=>'<option value="">Ručno / GPS</option>'+CGROUPS.map(g=>'<optgroup label="'+g[0]+'">'+g[1].map(c=>'<option'+(c===sel?' selected':'')+'>'+c+'</option>').join('')+'</optgroup>').join('');
const RD=Math.PI/180,sin=d=>Math.sin(d*RD),cos=d=>Math.cos(d*RD),tan=d=>Math.tan(d*RD),asin=x=>Math.asin(x)/RD,acos=x=>Math.acos(x)/RD,atan2=(y,x)=>Math.atan2(y,x)/RD;
const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function jul(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){const D=jd-2451545,g=fix(357.529+0.98560028*D,360),q=fix(280.459+0.98564736*D,360),L=fix(q+1.915*sin(g)+0.02*sin(2*g),360),e=23.439-3.6e-7*D;const RA=fix(atan2(cos(e)*sin(L),cos(L))/15,24);return{decl:asin(sin(e)*sin(L)),eqt:q/15-RA}}
function calc(y,m,d,lat,lng,tz,fa,ia,asrF){
 const jd0=jul(y,m,d)-lng/360,mid=t=>fix(12-sunPos(jd0+t).eqt,24);
 const ang=(a,t,ccw)=>{const dc=sunPos(jd0+t).decl,v=acos((-sin(a)-sin(dc)*sin(lat))/(cos(dc)*cos(lat)))/15;return mid(t)+(ccw?-v:v)};
 const asr=(f,t)=>{const dc=sunPos(jd0+t).decl;return ang(-Math.atan(1/(f+tan(Math.abs(lat-dc))))/RD,t,false)};
 let T={fajr:5,sunrise:6,dhuhr:12,asr:13,maghrib:18,isha:18};
 for(let i=0;i<2;i++){const t=k=>T[k]/24;T={fajr:ang(fa,t('fajr'),true),sunrise:ang(.833,t('sunrise'),true),dhuhr:mid(t('dhuhr')),asr:asr(asrF,t('asr')),maghrib:ang(.833,t('maghrib'),false),isha:ang(ia,t('isha'),false)}}

 {const n=24-(T.maghrib-T.sunrise);if(isNaN(T.fajr)||T.fajr<T.sunrise-n/2)T.fajr=T.sunrise-n/7;if(isNaN(T.isha)||T.isha>T.maghrib+n/2)T.isha=T.maghrib+n/7}
 const o={};for(const k in T)o[k]=T[k]+tz-lng/15;return o}
const KEYS=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const tbl={};
function yearData(id,y){const k=id+'_'+y;if(tbl[k])return tbl[k];
  try{const c=JSON.parse(localStorage.getItem('vk_'+k)||'null');if(c&&c.d)return tbl[k]=c.d}catch(e){}
  return window.VK&&VK.data[id]&&VK.data[id][y]||null}
async function refreshYear(y,force){const id=cfg.vid==null?116:cfg.vid;
  try{const c=JSON.parse(localStorage.getItem('vk_'+id+'_'+y)||'null');if(!force&&c&&Date.now()-c.ts<6*864e5)return true}catch(e){}
  try{const j=await (await fetch(`https://api.vaktija.ba/vaktija/v1/${id}/${y}`)).json(),d=j.mjesec.map(m=>m.dan.map(x=>x.vakat));if(d.length!==12)return false;
    localStorage.setItem('vk_'+id+'_'+y,JSON.stringify({ts:Date.now(),d}));tbl[id+'_'+y]=d;V.refresh();return true}catch(e){return false}}
window.VK_TIMES=(y,m,d,dst)=>{
  if(cfg.src==='ba'){const t=yearData(cfg.vid==null?116:cfg.vid,y),v=t&&t[m]&&t[m][d-1];
    if(v&&v.length===6){const a=v.map(hm);if(a.every(x=>x!=null))return a.map(x=>x-dst)}return null}
  if(cfg.src==='calc'){const c=CITIES['Sjenica'],T=calc(y,m+1,d,+(cfg.lat||c[0]),+(cfg.lng||c[1]),1+dst/60,+(cfg.fa||18),+(cfg.ia||17),+(cfg.asr||1));
    return KEYS.map(k=>Math.round(T[k]*60)-dst)}
  return null};
const NAM=[['zora','Zora'],['sabah','Sabah'],['svitanje','Svitanje'],['podne','Podne'],['ikindija','Ikindija'],['aksam','Akšam'],['jacija','Jacija']];
const rowCfg=()=>{window.VK_KOR=cfg.kor||(cfg.kor={});window.VK_ROW={ik:cfg.ik||(cfg.ik={}),hide:cfg.hide||(cfg.hide={})}};
const tp=panel('xVr','Vrijeme i namazi');
function vrBuild(){const b=body(tp),y=tp.querySelector('.bd').scrollTop,src=cfg.src||'';
  const locs=window.VK&&VK.locations||[];
  b.innerHTML=`<h4>Izvor vremena</h4>${chips('src',[['','Kao do sada'],['ba','vaktija.ba (Rijaset)'],['calc','Po lokaciji']],src)}
  ${src==='ba'?`<label>Mjesto</label><select id="vrVid">${locs.map((n,i)=>`<option value="${i}" ${(cfg.vid==null?116:cfg.vid)===i?'selected':''}>${esc(n)}</option>`).join('')}</select><button class="b s" id="vrRef">Osvježi vremena</button>`:''}
  ${src==='calc'?`<label>Grad</label><select id="vrCity">${cityOpts(cfg.city)}</select>
   <button class="b s" id="vrGps">Moja lokacija (GPS)</button><label>Širina</label><input type="text" id="vrLat" value="${cfg.lat||43.2736}"><label>Dužina</label><input type="text" id="vrLng" value="${cfg.lng||20.0006}">
   <label>Ugao zore</label><input type="text" id="vrFa" value="${cfg.fa||18}"><label>Ugao jacije</label><input type="text" id="vrIa" value="${cfg.ia||17}">
   <h4>Ikindija</h4>${chips('asr',[[1,'Standardno'],[2,'Hanefijski']],cfg.asr||1)}`:''}
  ${NAM.map(([k,n])=>`<div class="rmi"><b>${n}</b>${chk('sh_'+k,'Prikaži u tabeli',!cfg.hide[k])}<label>Korekcija (minute, može i s minusom)</label><input type="text" inputmode="text" data-kor="${k}" value="${cfg.kor[k]||0}"><label>Ikamet poslije (minute, 0 = bez)</label><input type="text" inputmode="numeric" data-ik="${k}" value="${cfg.ik[k]||0}"></div>`).join('')}`;
  tp.querySelector('.bd').scrollTop=y;
  const done=()=>{keep();V.refresh();pushNative()};
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{cfg[x.dataset.k]=x.dataset.k==='asr'?+x.dataset.v:x.dataset.v;done();if(cfg.src==='ba')refreshYear(new Date().getFullYear());vrBuild()});
  b.querySelectorAll('[data-kor]').forEach(x=>x.onchange=()=>{cfg.kor[x.dataset.kor]=Math.max(-120,Math.min(120,parseInt(x.value)||0));done()});
  b.querySelectorAll('[data-ik]').forEach(x=>x.onchange=()=>{cfg.ik[x.dataset.ik]=Math.max(0,Math.min(120,parseInt(x.value)||0));done()});
  NAM.forEach(([k])=>$('sh_'+k).onchange=e=>{cfg.hide[k]=!e.target.checked;done()});
  if(src==='ba'){$('vrVid').onchange=e=>{cfg.vid=+e.target.value;done();refreshYear(new Date().getFullYear(),true)};
    $('vrRef').onclick=async()=>alert(await refreshYear(new Date().getFullYear(),true)?'Vremena su osvježena.':'Nije uspjelo. Provjerite internet.')}
  if(src==='calc'){const at=(la,ln,city)=>{cfg.lat=+la.toFixed(4);cfg.lng=+ln.toFixed(4);cfg.city=city;done();vrBuild()};
    $('vrCity').onchange=e=>{const c=CITIES[e.target.value];if(c)at(c[0],c[1],e.target.value)};
    $('vrGps').onclick=()=>{locWant=(a,o)=>at(a,o,'');qLocate()};
    [['vrLat','lat'],['vrLng','lng'],['vrFa','fa'],['vrIa','ia']].forEach(([id,k])=>$(id).onchange=e=>{const n=parseFloat(e.target.value.replace(',','.'));if(!isNaN(n)){cfg[k]=n;if(k==='lat'||k==='lng')cfg.city='';done()}})}}

/* ---------- sat: analogni, stilovi brojeva i pozadine ---------- */
const AST=[['klasik','Klasični'],['brojevi','S brojevima'],['rimski','Rimski'],['minimal','Minimalni'],['kvadrat','Kvadrat'],['zvijezda','Zvijezda'],['luk','Luk']];
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abfgcd'};
const SP={a:'3,0 45,0 37,8 11,8',b:'48,3 48,43 44,46 40,41 40,11',c:'48,49 48,89 40,81 40,51 44,46',d:'11,84 37,84 45,92 3,92',e:'0,49 4,46 8,51 8,81 0,89',f:'0,3 8,11 8,41 4,46 0,43',g:'5,46 10,42 38,42 43,46 38,50 10,50'};
const digit=ch=>ch===':'?'<svg class="sep" viewBox="0 0 18 92"><circle cx="9" cy="30" r="7"/><circle cx="9" cy="64" r="7"/></svg>':`<svg viewBox="0 0 48 92">${[...SEG[ch]].map(k=>`<polygon points="${SP[k]}"/>`).join('')}</svg>`;
function analog(h,m,sc){const R=Math.PI/180,P=(a,r)=>[(Math.sin(a*R)*r).toFixed(2),(-Math.cos(a*R)*r).toFixed(2)],st=cfg.astyl;let f='',tk='';
  const shape={kvadrat:"<rect x='-46' y='-46' width='92' height='92' rx='16' fill='var(--card)' stroke='currentColor' stroke-width='2.5'/>",
   zvijezda:"<polygon points='"+Array.from({length:16},(_,i)=>P(i*22.5,i%2?36:49).join(',')).join(' ')+"' fill='var(--card)' stroke='currentColor' stroke-width='2.5'/>",
   luk:"<path d='M-40 48V0A40 40 0 0 1 40 0V48z' fill='var(--card)' stroke='currentColor' stroke-width='2.5'/>",
   minimal:''}[st];
  f=shape!==undefined?shape:"<circle r='47' fill='var(--card)' stroke='currentColor' stroke-width='2.5'/>";
  const RM=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<12;i++){const big=i%3===0;
    if(st==='minimal'){if(big){const[x,y]=P(i*30,40);tk+=`<circle cx='${x}' cy='${y}' r='3' fill='currentColor'/>`}continue}
    if(st==='brojevi'||st==='rimski'){const[x,y]=P(i*30,35);tk+=`<text x='${x}' y='${y}' font-size='${st==='rimski'?7.5:10}' text-anchor='middle' dominant-baseline='central' fill='currentColor' font-family='${st==='rimski'?'Georgia,serif':'Outfit,sans-serif'}' font-weight='600'>${st==='rimski'?RM[i]:(i||12)}</text>`;continue}
    const a=P(i*30,big?33:37),b=P(i*30,42);tk+=`<line x1='${a[0]}' y1='${a[1]}' x2='${b[0]}' y2='${b[1]}' stroke='currentColor' stroke-width='${big?3:1.6}' stroke-linecap='round'/>`}
  const hand=(a,l,w,c)=>{const e=P(a,l),t=P(a+180,l*.12);return `<line x1='${t[0]}' y1='${t[1]}' x2='${e[0]}' y2='${e[1]}' stroke='${c}' stroke-width='${w}' stroke-linecap='round'/>`};
  const ha=((h%12)+m/60)*30,ma=(m+sc/60)*6;
  return `<svg class='a' viewBox='-50 -50 100 100'>${f}${tk}${hand(ha,22,4,'currentColor')}${hand(ma,33,2.6,'currentColor')}${cfg.sec?hand(sc*6,37,1.2,'var(--acc)'):''}<circle r='3' fill='var(--acc)'/></svg>`}
const scene=b=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 200' preserveAspectRatio='xMidYMid slice'>${b}</svg>`).replace(/'/g,'%27');
const lg=(id,a,b,c)=>`<defs><linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/>${c?`<stop offset='.6' stop-color='${b}'/><stop offset='1' stop-color='${c}'/>`:`<stop offset='1' stop-color='${b}'/>`}</linearGradient></defs><rect width='600' height='200' fill='url(#${id})'/>`;
let st='';for(let i=0;i<60;i++){st+=`<circle cx='${(i*97)%600}' cy='${(i*53)%150}' r='${i%5?1:1.8}' fill='#fff' opacity='${.5+(i%4)/8}'/>`}
const mosque=c=>`<g fill='${c}'><rect x='200' y='150' width='200' height='50'/><path d='M225 150Q300 55 375 150z'/><rect x='172' y='70' width='12' height='130'/><path d='M168 70L178 48L188 70z'/><rect x='416' y='70' width='12' height='130'/><path d='M412 70L422 48L432 70z'/><rect x='0' y='185' width='600' height='15'/></g>`;
const PRE=[['Zalazak i džamija',lg('a','#1b2a5a','#e8764a','#ffd27a')+"<circle cx='300' cy='120' r='40' fill='#fff1b8' opacity='.9'/>"+mosque('#1a1020')],
['Zvjezdana noć',lg('b','#050b1f','#1d2f6b')+st+"<circle cx='480' cy='50' r='24' fill='#fff7d6'/><circle cx='491' cy='44' r='21' fill='#14224f'/>"],
['Pustinjske dine',lg('c','#f9d29a','#fdeccc')+"<path d='M0 150Q150 90 300 140T600 120V200H0z' fill='#d9a066'/><path d='M0 175Q200 120 400 170T600 160V200H0z' fill='#c98a4b'/><circle cx='480' cy='50' r='26' fill='#fff6d8'/>"],
['Zelena brda',lg('d','#bfe6ff','#eaf8ff')+"<path d='M0 140Q150 80 300 130T600 110V200H0z' fill='#7fc47a'/><path d='M0 170Q200 120 400 165T600 150V200H0z' fill='#4fa35a'/><circle cx='90' cy='45' r='22' fill='#fff3a8'/>"],
['More',lg('e','#6ec6ff','#e6f7ff')+"<rect y='110' width='600' height='90' fill='#2f8fd8'/><path d='M0 135Q40 120 80 135T160 135T240 135T320 135T400 135T480 135T560 135T640 135V200H0z' fill='#1f6fb8'/><path d='M0 165Q40 150 80 165T160 165T240 165T320 165T400 165T480 165T560 165T640 165V200H0z' fill='#16579a'/>"],
['Planine',lg('f','#2b3a55','#9fb6d1')+"<path d='M0 170L110 60L200 140L310 40L430 150L520 80L600 150V200H0z' fill='#51698c'/><path d='M310 40L285 72L310 66L330 80z M110 60L92 85L112 80L128 92z' fill='#fff'/><path d='M0 185L150 120L280 175L420 125L600 180V200H0z' fill='#2c3b57'/>"],
['Arabeska',lg('g','#0f5c4a','#178a63')+"<g fill='none' stroke='#fff' stroke-opacity='.28' stroke-width='1.5'>"+Array.from({length:12},(_,i)=>`<g transform='translate(${i*55-10} 40)'><path d='M25 0L35 15L50 25L35 35L25 50L15 35L0 25L15 15z'/><path d='M25 0V-40M25 50V90M0 25H-30M50 25H80'/></g><g transform='translate(${i*55+17} 125)'><path d='M25 0L35 15L50 25L35 35L25 50L15 35L0 25L15 15z'/></g>`).join('')+"</g>"],
['Zora',lg('h','#ffd6e0','#ffe9b8')+"<g fill='#7a4a5a' opacity='.85'><rect x='80' y='90' width='9' height='110'/><path d='M76 90L84.5 66L93 90z'/><rect x='500' y='70' width='9' height='130'/><path d='M496 70L504.5 44L513 70z'/><path d='M230 200V150Q300 90 370 150V200z'/></g>"]];
const ORI=(()=>{const T={
 star8:[60,60,"<rect x='12' y='12' width='36' height='36'/><rect x='12' y='12' width='36' height='36' transform='rotate(45 30 30)'/><circle cx='30' cy='30' r='4'/><path d='M0 30h8M52 30h8M30 0v8M30 52v8'/>"],
 hex:[56,97,"<path d='M28 66L0 50V16L28 0l28 16v34L28 66v31'/><circle cx='28' cy='33' r='6'/>"],
 circles:[40,40,"<circle cx='0' cy='0' r='20'/><circle cx='40' cy='0' r='20'/><circle cx='0' cy='40' r='20'/><circle cx='40' cy='40' r='20'/><circle cx='20' cy='20' r='20'/>"],
 arch:[40,50,"<path d='M4 50V24Q4 12 20 2Q36 12 36 24V50'/><path d='M12 50V28Q12 21 20 14Q28 21 28 28V50'/>"],
 lattice:[30,30,"<path d='M15 0L30 15L15 30L0 15z'/><circle cx='15' cy='15' r='2.5'/>"],
 ogee:[40,60,"<path d='M20 0C32 10 32 20 20 30C8 20 8 10 20 0z'/><path d='M0 30C12 40 12 50 0 60M40 30C28 40 28 50 40 60'/><circle cx='20' cy='15' r='2.5'/>"],
 zellige:[48,48,"<path d='M15 4H33L44 15V33L33 44H15L4 33V15z'/><path d='M0 0l6 6M48 0l-6 6M0 48l6-6M48 48l-6-6'/><circle cx='24' cy='24' r='5'/>"],
 moon:[60,60,"@<path d='M22 12a14 14 0 1 0 0 28 11 11 0 1 1 0-28z'/><circle cx='46' cy='46' r='3'/><circle cx='46' cy='12' r='2'/><circle cx='12' cy='50' r='2'/>"]};
 const L=[['Hatem zeleni','star8','#0f5c4a','#e8c872'],['Saće plavo','hex','#16335f','#dfe9ff'],['Krugovi bordo','circles','#5b1a2c','#e8c872'],['Lukovi crno-zlatni','arch','#111111','#d4af37'],['Mašrabija tirkizna','lattice','#0b5560','#bff0ec'],['Ogee ljubičasti','ogee','#3b2466','#e6d9ff'],['Zelidž bež','zellige','#f3ead7','#7a4a22'],['Mjesec i zvijezde','moon','#7a3b25','#ffe0b0']];
 return L.map(([n,k,bg,fg])=>{const t=T[k],fill=t[2][0]==='@';const body=fill?t[2].slice(1):t[2];
  return [n,`<rect width='600' height='200' fill='${bg}'/><defs><pattern id='p' width='${t[0]}' height='${t[1]}' patternUnits='userSpaceOnUse'><g fill='${fill?fg:'none'}' stroke='${fill?'none':fg}' stroke-width='1.6' stroke-opacity='.7'>${body}</g></pattern></defs><rect width='600' height='200' fill='url(#p)'/>`]})})();
const PRES=PRE.concat(ORI).map(x=>[x[0],scene(x[1])]);
const SATOVI=[['','Kao sada'],['pl','Pločice'],['ok','Okvir'],['dg','Digitalni'],...AST.map(a=>['an_'+a[0],'Analogni: '+a[1]])];
window.VK_CLOCK=(c,h,m,s)=>{const st=cfg.sat||'';c.classList.toggle('an',st.startsWith('an_'));
  if(st.startsWith('an_')){const keepA=cfg.astyl,keepS=cfg.sec;cfg.astyl=st.slice(3);cfg.sec=!cfg.nosec;c.innerHTML=analog(h,m,s);cfg.astyl=keepA;cfg.sec=keepS;return}
  const t=pad2(h)+':'+pad2(m);
  if(st==='dg')c.innerHTML=[...t].map(digit).join('');
  else if(st==='pl'||st==='ok')c.innerHTML=[...t].map(x=>x===':'?'<span class="tl sp">:</span>':`<span class="tl ${st}">${x}</span>`).join('')};

/* ---------- donje trake: temperatura i ajeti ---------- */
let geo={};try{geo=JSON.parse(localStorage.getItem('v_geo')||'{}')}catch(e){}
async function wxFor(name){
  if(!geo[name]){
    const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=hr&name='+encodeURIComponent(name));const j=await r.json();
    if(!j.results||!j.results[0])throw new Error('nema');geo[name]=[j.results[0].latitude,j.results[0].longitude];localStorage.setItem('v_geo',JSON.stringify(geo))}
  const [la,lo]=geo[name];const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m&timezone=auto&_=${Math.floor(Date.now()/60000)}`,{cache:'no-store'});const j=await r.json();
  return Math.round(j.current.temperature_2m)}
const traka=el('div','vkTraka');traka.id='vkWx';const traka2=el('div','vkTraka');traka2.id='vkAj';wrap.appendChild(traka);wrap.appendChild(traka2);
const lines=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
let wxLast={},wxT=null;try{wxLast=JSON.parse(localStorage.getItem('v_wx')||'{}')}catch(e){}
function marq(t,html){if(!html){t.style.display='none';return}t.style.display='block';t.innerHTML=`<span>${html}</span>`;
  const s=t.firstChild;s.style.animationDuration=Math.max(12,(s.offsetWidth+t.offsetWidth)/(+cfg.wspd||70))+'s'}
const cities=()=>lines(cfg.wcities==null?'Sjenica\nNovi Pazar\nSarajevo':cfg.wcities);
function renderWx(){marq(traka,!cfg.wx?'':cities().map(n=>wxLast[n]===undefined?'':`<b>${esc(n)}</b> ${wxLast[n]>0?'+':''}${wxLast[n]}°C`).filter(Boolean).join(' ✦ ')||'Učitavam temperaturu…')}
async function fetchWx(){await Promise.all(cities().map(async n=>{try{wxLast[n]=await wxFor(n)}catch(e){}}));try{localStorage.setItem('v_wx',JSON.stringify(wxLast))}catch(e){}renderWx()}
function startWx(){clearInterval(wxT);renderWx();if(cfg.wx){fetchWx();wxT=setInterval(fetchWx,600000)}}
const ajeti=()=>marq(traka2,cfg.aj?lines(cfg.aje).map(esc).join(' ✦ '):'');

/* ---------- zvuk u pozadini ---------- */
const zv=new Audio();zv.loop=true;let zvUrl='',zvT;
const zvVol=()=>(cfg.svol==null?60:cfg.svol)/100;
let zi=0;
async function zvSet(){if(zvUrl){URL.revokeObjectURL(zvUrl);zvUrl=''}let src='hadisi.m4a';const L=cfg.zl||[];
  if(L.length){const f=await db('readonly',x=>x.get(L[zi%L.length].k)).catch(()=>null);if(f)src=zvUrl=URL.createObjectURL(f)}
  else if(cfg.mel){const f=await db('readonly',x=>x.get('mel')).catch(()=>null);if(f)src=zvUrl=URL.createObjectURL(f)}
  zv.loop=L.length<2;zv.src=src;zvApply()}
zv.onended=()=>{const L=cfg.zl||[];if(L.length>1){zi=(zi+1)%L.length;zvSet()}};
function zvApply(){zv.volume=zvVol();if(cfg.snd&&!document.hidden&&!queue.length){const p=zv.play();if(p)p.catch(()=>{})}else zv.pause()}
window.VK_DUCK=ms=>{zv.volume=zvVol()*.1;pl.volume=.15;clearTimeout(zvT);zvT=setTimeout(()=>{zv.volume=zvVol();pl.volume=1},ms||9000)};
document.addEventListener('visibilitychange',zvApply);
['play','pause','ended'].forEach(n=>pl.addEventListener(n,()=>setTimeout(zvApply,0)));
function mute(){const on=!!V.S().sound;pl.muted=zv.muted=au.muted=!on;if(!on){try{speechSynthesis.cancel()}catch(e){}}}
$('bSnd').addEventListener('click',mute);
window.VK_SOUNDON=()=>{const t=V.S();if(!t.sound){t.sound=true;V.refresh();const b=$('bSnd');b.textContent='🔊';b.classList.add('on')}mute();zvApply()};
async function zvAdd(files){let n=0;cfg.zl=cfg.zl||[];
  for(const f of files){const k='zl'+Date.now()+'_'+(n++);try{await db('readwrite',x=>x.put(f,k));cfg.zl.push({k,n:(f.name||'Snimak').replace(/\.[a-z0-9]{2,4}$/i,'')});keep()}catch(e){alert('Nije moguće sačuvati: '+f.name);break}}
  if(n){cfg.snd=true;keep();zi=cfg.zl.length-n;VK_SOUNDON();await zvSet();if(zp.classList.contains('on'))zvBuild()}}
const pickMany=(accept,done)=>{const i=el('input');i.type='file';i.accept=accept;i.multiple=true;i.style.display='none';document.body.appendChild(i);i.onchange=()=>{const f=[...i.files];i.remove();if(f.length)done(f)};i.click()};
/* ---------- čitanje hadisa naglas ---------- */
const rdList=()=>{const m=lines(cfg.rdt);return m.length?m:String(V.S().hadisi||'').split('\n').map(x=>x.trim()).filter(Boolean)};
function rdSpeak(t){const s=V.S(),f=s.voiceGender==='f',want=f?s.voiceF:s.voiceM,pitch=f?1.15:.75;VK_DUCK(Math.min(120000,4000+t.length*80));
  try{if(window.AndroidTTS){AndroidTTS.speak(t,want||'',pitch,+s.vol||1);return}
    const u=new SpeechSynthesisUtterance(t);u.lang='hr-HR';u.pitch=pitch;u.rate=.95;u.volume=+s.vol||1;speechSynthesis.speak(u)}catch(e){}}
function rdNext(force){const L=rdList();if(!L.length)return false;if(!force&&!V.S().sound)return true;const i=(cfg.rdi||0)%L.length;cfg.rdi=i+1;keep();rdSpeak(L[i]);return true}
let rdTm;function rdStart(){clearInterval(rdTm);if(cfg.rdon)rdTm=setInterval(()=>rdNext(false),(cfg.rdMin||10)*60000)}
const zp=panel('xZv','Zvuk u pozadini i trake');
function zvBuild(){const b=body(zp),y=zp.querySelector('.bd').scrollTop;
  b.innerHTML=`<h4>Zvuk u pozadini</h4>${chk('zvOn','Puštaj dok je aplikacija otvorena',cfg.snd)}<p>Sada svira: ${(cfg.zl||[]).length?(cfg.zl.length+' vaših fajlova redom, u krug'):esc(cfg.mel||'zvučni hadisi')}</p><div class="ch"><button id="zvF">📁 Dodaj fajlove s telefona (mp3 i drugi)</button><button id="zvD">Vrati zvučne hadise</button></div>
  ${(cfg.zl||[]).map((x,i)=>`<div class="row"><span>${i+1}. ${esc(x.n)}</span><button class="ib" data-zd="${i}">🗑</button></div>`).join('')}${rng('zvV','Jačina',10,100,10,cfg.svol==null?60:cfg.svol)}
  <h4>Čitanje hadisa naglas</h4>${chk('rdOn','Čitaj hadise u pozadini',cfg.rdon)}<p>Čita po jedan hadis, redom, u izabranom razmaku.</p>${chips('rdMin',[[5,'5 min'],[10,'10 min'],[20,'20 min'],[30,'30 min'],[60,'60 min']],cfg.rdMin||10)}
  <label>Vaš tekst za čitanje (svaki u novom redu; prazno = hadisi iz Postavki)</label><textarea id="rdT" rows="4">${esc(cfg.rdt||'')}</textarea><div class="ch"><button id="rdF">📁 Tekst iz fajla (.txt)</button><button id="rdNow">▶ Pročitaj sada</button></div>
  <h4>Temperatura po gradovima</h4>${chk('wxOn','Prikaži traku s temperaturom',cfg.wx)}<label>Gradovi (svaki u novom redu)</label><textarea id="wxC" rows="4">${esc(cities().join('\n'))}</textarea>
  <h4>Traka s ajetima (dolje)</h4>${chk('ajOn','Prikaži traku',cfg.aj)}<label>Tekst (svaki u novom redu)</label><textarea id="ajT" rows="4" placeholder="Upišite ajete ili poruke">${esc(cfg.aje||'')}</textarea>
  <h4>Brzina traka</h4>${chips('wspd',[[45,'Sporo'],[70,'Srednje'],[110,'Brzo']],cfg.wspd||70)}`;
  zp.querySelector('.bd').scrollTop=y;
  $('zvOn').onchange=e=>{cfg.snd=e.target.checked;keep();zv.src?zvApply():zvSet()};
  $('zvF').onclick=()=>pickMany('audio/*',zvAdd);
  $('zvD').onclick=()=>{if((cfg.zl||[]).length&&!confirm('Ukloniti sve vaše fajlove iz pozadine?'))return;(cfg.zl||[]).forEach(x=>db('readwrite',t=>t.delete(x.k)));cfg.zl=[];cfg.mel='';zi=0;keep();zvSet();zvBuild()};
  b.querySelectorAll('[data-zd]').forEach(x=>x.onclick=()=>{const i=+x.dataset.zd,it=cfg.zl[i];if(!confirm('Ukloniti: '+it.n+'?'))return;db('readwrite',t=>t.delete(it.k));cfg.zl.splice(i,1);zi=0;keep();zvSet();zvBuild()});
  $('rdOn').onchange=e=>{cfg.rdon=e.target.checked;keep();rdStart();if(cfg.rdon&&!rdList().length)alert('Nema teksta za čitanje. Upišite ga ovdje ili u Postavkama (hadisi).')};
  $('rdT').onchange=e=>{cfg.rdt=e.target.value;cfg.rdi=0;keep()};
  $('rdNow').onclick=()=>{cfg.rdt=$('rdT').value;if(!rdNext(true))alert('Nema teksta za čitanje.')};
  $('rdF').onclick=()=>pick('.txt,text/plain',f=>{const r=new FileReader();r.onload=()=>{cfg.rdt=lines(r.result).join('\n');cfg.rdi=0;keep();zvBuild()};r.readAsText(f)});
  $('zvV').oninput=e=>{cfg.svol=+e.target.value;keep();zv.volume=zvVol()};
  $('wxOn').onchange=e=>{cfg.wx=e.target.checked;keep();startWx()};
  $('wxC').onchange=e=>{cfg.wcities=e.target.value;keep();startWx()};
  $('ajOn').onchange=e=>{cfg.aj=e.target.checked;keep();ajeti()};
  $('ajT').onchange=e=>{cfg.aje=e.target.value;keep();ajeti()};
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{cfg[x.dataset.k]=+x.dataset.v;keep();startWx();ajeti();rdStart();zvBuild()})}

/* ---------- 100 dizajna, slova, pozadine sata, kružić ---------- */
const PALS=[];
const hex=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
const LN=['Alhambra','Isfahan','Fes','Kordoba','Buhara','Samarkand','Mostar','Sandžak','Medina','Damask','Kairo','Granada','Širaz','Sjenica','Edirne','Bursa','Tabriz','Marakeš','Lahor','Konja','Travnik','Prizren','Jerevan','Palmira','Sevilja'];
const DN=['Lejl','Kamer','Nedžm','Safir','Akik','Zumrud','Jakut','Ametist','Biserna noć','Kadifa','Mošus','Amber','Indigo','Ponoćni vrt','Zlatni mihrab','Kupola','Munara','Pustinja','Zvjezdano','Sedef','Tirkiz','Grimiz','Abonos','Šafran','Lapis'];
const DZ=[];
for(let i=0;i<50;i++){
  const dark=i>=25,k=i%25,h=(k*360/25+(dark?7:0))%360,h2=(h+[35,150,180,210,325][k%5])%360,s=38+(k*7)%34;
  const paper=dark?hex(h,s,7+k%4*2):hex(h,s+15,93+k%3);
  DZ.push([(dark?DN:LN)[k],dark?1:0,dark?
   {bg:paper,paper,tx:hex(h2,35,92),mut:hex(h,18,60),acc:hex(h2,70,66),row:'#ffffff0f',act:hex(h,s,24),card:hex(h,s,15),band:hex(h,s,6),band2:hex(h,s,3),line:hex(h,s,27)}:
   {bg:paper,paper,tx:hex(h,55,17),mut:hex(h,14,55),acc:hex(h2,62,40),row:'#ffffffa8',act:hex(h,s+18,84),card:hex(h,s,89),band:hex(h,55,30),band2:hex(h,55,16),line:hex(h,s,80)}]);
}
const pts=(n,cx,cy,r1,r2,rot=0)=>Array.from({length:n*2},(_,i)=>{const a=(i*180/n+rot)*Math.PI/180,r=i%2?r2:r1;return (cx+r*Math.sin(a)).toFixed(1)+' '+(cy-r*Math.cos(a)).toFixed(1)}).join(' ');
function arab(i){
  const n=[8,6,10,12,16][i%5],v=Math.floor(i/5),inner=[.72,.55,.42,.62,.85,.5,.68,.35,.78,.46][v],C=40;
  let b=`<polygon points='${pts(n,C,C,30,30*inner)}'/>`;
  b+=v%2?`<circle cx='40' cy='40' r='${8+v}'/>`:`<polygon points='${pts(n,C,C,14,14*inner,180/n)}'/>`;
  if(v%3===0)b+=`<circle cx='40' cy='40' r='33'/>`;
  if(v%3===1)b+=`<polygon points='${pts(4,C,C,39,27,45)}'/>`;
  for(const [x,y] of [[0,0],[80,0],[0,80],[80,80]])b+=v<5?`<polygon points='${pts(n,x,y,17,17*inner)}'/>`:`<circle cx='${x}' cy='${y}' r='${14+i%5*2}'/><circle cx='${x}' cy='${y}' r='6'/>`;
  b+=v%4<2?`<path d='M40 0v10M40 70v10M0 40h10M70 40h10'/>`:`<path d='M26 0q14 12 28 0M26 80q14-12 28 0M0 26q12 14 0 28M80 26q-12 14 0 28'/>`;
  return svg(80,80,b)}
function flower(i){
  const n=[5,6,8,4,10][i%5],t=Math.floor(i/5)%5,extra=Math.floor(i/25);
  const petal=['<ellipse cx="0" cy="-13" rx="6" ry="10"/>','<path d="M0-3C-9-10-8-19 0-25C8-19 9-10 0-3z"/>','<ellipse cx="0" cy="-13" rx="4" ry="9" fill="#000"/>',
   '<path d="M0-3C-4-8-12-14-8-21C-5-25-1-23 0-20C1-23 5-25 8-21C12-14 4-8 0-3z"/>','<path d="M0-4Q-12-14 0-24Q12-14 0-4zM0-8v-11"/>'][t].replace(/"/g,"'");
  const bloom=(x,y,s,rot)=>`<g transform='translate(${x} ${y}) scale(${s}) rotate(${rot})'>`+Array.from({length:n},(_,k)=>`<g transform='rotate(${k*360/n})'>${petal}</g>`).join('')+`<circle r='3.5' fill='#000'/></g>`;
  let b=bloom(36,36,1,t*9);
  if(extra){b+=bloom(0,0,.5,0)+bloom(72,0,.5,0)+bloom(0,72,.5,0)+bloom(72,72,.5,0)+`<path d='M12 12q10 2 12 10M60 60q-10-2-12-10'/>`}
  else b+=`<path fill='#000' stroke='none' d='M0 72q4-16 18-16q-2 16-18 16zM72 0q-4 16-18 16q2-16 18-16z'/><path d='M0 72Q20 62 24 50M72 0Q52 10 48 22'/>`;
  return svg(72,72,b)}
for(let i=0;i<50;i++){PAT['ar'+i]=arab(i);PAT['cv'+i]=flower(i)}
const FF=[['','Osnovni'],['Amiri,serif','Klasični'],['serif','Serif'],["'sans-serif-condensed',sans-serif",'Uski'],["'sans-serif-light',sans-serif",'Laki'],
 ["'sans-serif-black',sans-serif",'Debeli'],['monospace','Mašinski'],["'serif-monospace',monospace",'Mašinski serif'],['casual,cursive','Razigrani'],['cursive','Rukopis'],["'sans-serif-smallcaps',sans-serif",'Mala velika']];
const dzSty=el('style'),kr=el('button');kr.id='vkKrug';kr.setAttribute('aria-label','Kružić sa slikom');
const dates=app.querySelector('.dates');dates.parentNode.insertBefore(kr,dates);
const mj=el('span');mj.id='vkMj';dates.appendChild(mj);
const moon=()=>{const a=(((Date.now()/864e5+2440587.5-2451550.1)/29.530588853)%1+1)%1;mj.textContent=cfg.moon?'🌑🌒🌓🌔🌕🌖🌗🌘'.match(/./gu)[Math.round(a*8)%8]:''};
kr.onclick=e=>{e.stopPropagation();if(cfg.krug&&!confirm('Zamijeniti sliku u kružiću?'))return;pick('image/*',f=>smanji(f,400,u=>{cfg.krug=u;keep();dzApply()}))};
function dzApply(){
  let css='';const d=cfg.dz==null?null:DZ[cfg.dz];
  if(d){const p=d[2];css+=`#app{--bg:${p.paper}!important;--card:${p.card}!important;--card2:${p.card}!important;--tx:${p.tx}!important;--mut:${p.mut}!important;--line:${p.line}!important;--acc:${p.acc}!important;--accTx:${d[1]?'#111':'#fff'}!important}#app .sky{display:none}`}
  const sara=cfg.cv!=null?PAT['cv'+cfg.cv]:(d?PAT['ar'+cfg.dz]:null);
  if(sara)css+=`#app::before{content:"";position:fixed;inset:0;pointer-events:none;background:var(--acc);opacity:${(cfg.sop||18)/100};-webkit-mask:${sara} repeat;mask:${sara} repeat}`;
  if(cfg.ff)css+=`#app,#app button,#app .clock,#app .cd .big{font-family:${FF[cfg.ff][0]}}`;
  [['cbg','.clock'],['kbg','.cd']].forEach(([k,s])=>{const v=cfg[k];if(!v)return;const img=v==='img'?cfg[k+'Img']:PRES[+v]&&PRES[+v][1];if(!img)return;
    css+=`#app ${s}{background:url("${img}") center/cover!important;color:#fff!important;text-shadow:0 2px 6px #000,0 0 3px #000;border-radius:20px;padding:12px}#app ${s} *{color:#fff!important}`});
  css+=`#vkKrug{display:${cfg.bezKruga||!cfg.krug?'none':'block'};background-image:${cfg.krug?`url(${cfg.krug})`:'none'};color:${cfg.krug?'transparent':'var(--acc)'}}`;
  if(cfg.nosec)css+='#app .clock .s{display:none}';
  Object.entries(cfg.pos||{}).forEach(([k,p])=>{css+=`#app ${EL[k][0]}{position:relative;transform:translate(${p.x}px,${p.y}px) scale(${p.s});z-index:2}`});
  dzSty.textContent=css;kr.textContent=cfg.krug?'':'＋';moon();setTimeout(pushNative,100)}
const EL={zub:['#vkZub','Zupčanik'],ttl:['.ttl','Natpis'],clock:['.clock','Sat'],dates:['.dates','Datum'],cd:['.cd','Odbrojavanje'],hadis:['.hadis','Hadis'],tab:['.tab','Tabela']};
const dp=panel('xDz','Dizajni, sat i pozadine');
function dzBuild(){const b=body(dp),y=dp.querySelector('.bd').scrollTop;
  const bg=(k,l)=>`<h4>${l}</h4><div class="gr ph"><button data-k="${k}" data-v="" class="${cfg[k]?'':'on'}"><span>Bez</span></button>${PRES.map((p,i)=>`<button data-k="${k}" data-v="${i}" class="${cfg[k]===String(i)?'on':''}" style="background:url(&quot;${p[1].replace(/"/g,'%22')}&quot;) center/cover" aria-label="${esc(p[0])}"></button>`).join('')}<button data-img="${k}"><span>📁 Moja slika</span></button></div>`;
  b.innerHTML=`<h4>Oblik sata</h4>${chips('sat',SATOVI,cfg.sat||'')}${chk('dzSec','Prikaži sekunde',!cfg.nosec)}${chk('dzMoon','Mjesečeva mijena uz datum',cfg.moon)}${chk('dzKr','Kružić sa slikom',!cfg.bezKruga)}<div class="ch"><button id="dzKrP">📷 Izaberi sliku za kružić</button></div>
  ${bg('cbg','Pozadina sata')}${bg('kbg','Pozadina odbrojavanja')}
  <h4>Slova aplikacije</h4>${chips('ff',FF.map((f,i)=>[i,f[1]]),cfg.ff||0)}
  <h4>50 dizajna boja i arabeski</h4><div class="gr">${DZ.map((d,i)=>`<button data-dz="${i}" class="${cfg.dz===i?'on':''}" style="background:${d[2].paper};color:${d[2].tx}"><i data-m="ar${i}" style="background:${d[2].acc}"></i><span>${d[0]}</span></button>`).join('')}</div>
  <h4>50 cvjetića i šara</h4><div class="gr">${DZ.map((d,i)=>`<button data-cv="${i}" class="${cfg.cv===i?'on':''}"><i data-m="cv${i}" style="background:var(--acc)"></i><span>${i+1}</span></button>`).join('')}</div>
  ${rng('dzSop','Jačina šare',6,60,3,cfg.sop||18)}<button class="b s" id="dzOff" style="width:100%;margin-top:12px">Ukloni dizajn i šare</button>`;
  b.querySelectorAll('[data-m]').forEach(x=>x.style.webkitMask=x.style.mask=PAT[x.dataset.m]+' repeat');
  dp.querySelector('.bd').scrollTop=y;
  const done=()=>{keep();dzApply();V.refresh();dzBuild()};
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{cfg[x.dataset.k]=x.dataset.k==='ff'?+x.dataset.v:x.dataset.v;done()});
  b.querySelectorAll('[data-img]').forEach(x=>x.onclick=()=>pick('image/*',f=>smanji(f,1000,u=>{const k=x.dataset.img;cfg[k+'Img']=u;cfg[k]='img';done()})));
  b.querySelectorAll('[data-dz]').forEach(x=>x.onclick=()=>{cfg.dz=+x.dataset.dz;delete cfg.cv;B.tema=0;B.akc='';primijeni();done()});
  b.querySelectorAll('[data-cv]').forEach(x=>x.onclick=()=>{cfg.cv=+x.dataset.cv;done()});
  $('dzSec').onchange=e=>{cfg.nosec=!e.target.checked;done()};$('dzMoon').onchange=e=>{cfg.moon=e.target.checked;done()};$('dzKr').onchange=e=>{cfg.bezKruga=!e.target.checked;done()};
  $('dzKrP').onclick=()=>pick('image/*',f=>smanji(f,400,u=>{cfg.krug=u;cfg.bezKruga=false;keep();dzApply();dzBuild()}));
  $('dzSop').oninput=e=>{cfg.sop=+e.target.value;keep();dzApply()};
  $('dzOff').onclick=()=>{delete cfg.dz;delete cfg.cv;done()}}

/* ---------- pomjeranje i veličina ---------- */
const bar=el('div');bar.id='vkEd';bar.innerHTML='<div id="edT">Prstom povucite sat, datum ili polje</div><div><button id="edM">−</button><button id="edP">+</button><button id="edR">Poništi sve</button><button id="edD">Gotovo</button></div>';app.appendChild(bar);
let edit=false,cur='clock',drag=null;
const posOf=k=>(cfg.pos||(cfg.pos={}))[k]||(cfg.pos[k]={x:0,y:0,s:1});
const hit=e=>Object.keys(EL).find(k=>e.target.closest&&e.target.closest('#app '+EL[k][0]));
function edSet(on){edit=on;bar.classList.toggle('on',on);app.classList.toggle('vkedit',on)}
app.addEventListener('pointerdown',e=>{if(!edit)return;const k=hit(e);if(!k)return;cur=k;const p=posOf(k);drag={x:e.clientX-p.x,y:e.clientY-p.y};$('edT').textContent='Odabrano: '+EL[k][1];e.preventDefault()},true);
app.addEventListener('pointermove',e=>{if(!drag)return;const p=posOf(cur);p.x=Math.round(e.clientX-drag.x);p.y=Math.round(e.clientY-drag.y);dzApply();e.preventDefault()},true);
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>{if(drag){drag=null;keep()}}));
app.addEventListener('click',e=>{if(edit&&!e.target.closest('#vkEd')){e.stopPropagation();e.preventDefault()}},true);
const zoom=d=>{const p=posOf(cur);p.s=Math.max(.5,Math.min(2,+(p.s+d).toFixed(2)));keep();dzApply()};
$('edM').onclick=()=>zoom(-.05);$('edP').onclick=()=>zoom(.05);$('edR').onclick=()=>{cfg.pos={};keep();dzApply()};$('edD').onclick=()=>edSet(false);

/* ---------- noć i važni datumi ---------- */
const HM=['muharem','safer','rebiu-l-evvel','rebiu-l-ahir','džumade-l-ula','džumade-l-ahira','redžeb','ša\'ban','ramazan','ševval','zu-l-ka\'de','zu-l-hidždže'];
const hfmt=(()=>{try{return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'})}catch(e){return null}})();
function hp(d){if(!hfmt)return{d:0,m:0};const dd=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(+window.__v.S().hijriAdj||0),12),p=hfmt.formatToParts(dd),g=t=>+p.find(x=>x.type===t).value;return{d:g('day'),m:g('month')}}
const dtxt=n=>n===0?'danas':n===1?'sutra':`za ${n} ${n%10===1&&n%100!==11?'dan':'dana'}`;
const gdat=d=>`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}.`;
let evKey='',evHtml='';
function events(){const n=new Date(),b=new Date(n.getFullYear(),n.getMonth(),n.getDate(),12),key=b.getTime()+'|'+window.__v.S().hijriAdj;if(key===evKey)return evHtml;
  const at=i=>new Date(b.getFullYear(),b.getMonth(),b.getDate()+i,12);
  const find=(f,from)=>{for(let i=from;i<430;i++){const d=at(i);if(f(d,hp(d)))return i}return -1};
  const H=(name,m,dd,lejla,hl)=>{const i=find((d,p)=>p.m===m&&p.d===dd,lejla?1:0);return i<0?null:{name,i:lejla?i-1:i,sub:lejla?`noć uoči ${dd}. ${HM[m-1]}`:`${dd}. ${HM[m-1]}`,lejla,hl}};
  const G=(name,gm,gd)=>{let y=b.getFullYear(),d=new Date(y,gm-1,gd,12);if(d<b)d=new Date(y+1,gm-1,gd,12);return{name,i:Math.round((d-b)/864e5),sub:`${gd}. ${MJ[gm-1]}`,date:d}};
  const reg=(()=>{const i=find((d,p)=>p.m===7&&d.getDay()===5&&p.d<=7,1);return i<0?null:{name:"Lejletul Regaib",i:i-1,sub:'noć uoči prvog petka u redžebu',lejla:true}})();
  const L=[H('Ramazan',9,1,false,true),H("Lejletul Mi'radž",7,27,true),H('Lejletul Berat',8,15,true),H('Početak ramazana',9,1),H('Lejletul Kadr',9,27,true),H('Ramazanski bajram',10,1),H('Dan Arefata',12,9),H('Mevlud — rođenje Poslanika, a.s.',3,12),H('Hidžretska nova godina',1,1),H('Ašura — deseti muharrem',1,10),reg,G('Dan Sandžaka',11,20),G('Dan bošnjačke nacionalne zastave',5,11)].filter(Boolean);
  evHtml=L.map(e=>{const d=e.date||at(e.i);return `<div class="nr sm${e.hl?' hl':''}"><span>${esc(e.name)}<small>${esc(e.sub)}</small></span><div><b>${dtxt(e.i)}</b><small>${gdat(d)}${e.lejla?' uvečer':''}</small></div></div>`}).join('');evKey=key;return evHtml}
const np=panel('xNo','Noć i važni datumi');
function noBuild(){const p=V.todayP(),day=k=>{const d=new Date(Date.UTC(p[0],p[1],p[2]+k));return V.schedule(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()).rows};
  const t=(k,id)=>{const r=day(k).find(x=>x.k===id);return r?r.local:0};
  const n=new Date(),now=n.getHours()*60+n.getMinutes();
  const a=now<t(0,'zora')?t(-1,'aksam')-1440:t(0,'aksam'),z=now<t(0,'zora')?t(0,'zora'):t(1,'zora')+1440,L=z-a,len=t(0,'aksam')-t(0,'svitanje');
  const red=(n,v)=>`<div class="nr"><span>${n}</span><b>${v}</b></div>`;
  body(np).innerHTML=`<h4>Noć: akšam ${fm(a)} → zora ${fm(z)}</h4>${red('Pola noći',fm(a+L/2))}${red('Zadnja trećina noći počinje',fm(z-L/3))}${red('Dan od izlaska sunca do akšama',Math.floor(len/60)+' h '+pad2(len%60)+' min')}<h4>Islamski i bošnjački datumi</h4>${events()}<h4>Moji podsjetnici</h4>${(()=>{const L=(window.AndroidRok?rmList():[]).filter(r=>r.at&&r.at>Date.now()).sort((a,c)=>a.at-c.at);return L.length?L.map(r=>`<div class="nr"><span>${esc(r.t)}</span><b>${rmKad(r.at)}</b></div>`).join(''):'<p>Nema zakazanih podsjetnika.</p>'})()}`}

item('📁  Dodaj fajl s telefona (ilahije, hadisi, snimci)',()=>pickMany('audio/*',zvAdd));
const cw=el('div');cw.id='vkSat';const ck=$('clock');ck.parentNode.insertBefore(cw,ck);
const zub=el('button');zub.id='vkZub';zub.textContent='⚙';zub.setAttribute('aria-label','Zadaci, bilješke, ilahije i učenje');cw.appendChild(zub);cw.appendChild(ck);
const zm=el('div');zm.id='vkZubM';zm.hidden=true;cw.appendChild(zm);
zm.innerHTML='<button data-z="rm">🎙 Snimanje zadataka</button><button data-z="bp">📒 Bilješke i podsjetnici</button><button data-z="il">🎵 Ilahije</button><button data-z="uc">📖 Učenje (Kur’an)</button>';
zub.onclick=e=>{e.stopPropagation();const p=(cfg.pos||{}).zub||{x:0,y:0};zm.style.left=Math.max(0,zub.offsetLeft+p.x)+'px';zm.style.top=(zub.offsetTop+zub.offsetHeight+p.y+4)+'px';zm.hidden=!zm.hidden};
document.addEventListener('click',()=>{zm.hidden=true});
zm.onclick=e=>{const z=e.target.dataset.z;if(!z)return;zm.hidden=true;
  if(z==='rm'){rmNew();rmBuild();show(rmp)}else if(z==='bp'){bpNew();bpBuild();show(bpp)}else{tab=z==='il'?'il':'qr';auBuild();show(ap)}};
const hb=el('div');hb.id='vkPovuci';hb.innerHTML='<i></i><span>Povucite prema gore: datumi u godini</span>';app.querySelector('.tab').insertAdjacentElement('afterend',hb);
const openNo=()=>{if(edit||document.querySelector('.dx.on'))return;noBuild();show(np)};
hb.onclick=openNo;
let sw=null;
document.addEventListener('touchstart',e=>{const t=e.touches[0];sw={x:t.clientX,y:t.clientY,ok:!!e.target.closest('#vkPovuci')||document.documentElement.scrollHeight<=innerHeight+4}},{passive:true});
document.addEventListener('touchend',e=>{if(!sw||!sw.ok){sw=null;return}const t=e.changedTouches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;sw=null;if(dy<-60&&Math.abs(dx)<Math.abs(dy))openNo()},{passive:true});
item('⟳  Okreni ekran',()=>{roBuild();show(rp)});
item('🕰  Vrijeme i namazi',()=>{vrBuild();show(tp)});
item('🌸  Dizajni, sat i pozadine',()=>{dzBuild();show(dp)});
item('↔  Pomjeri i podesi veličinu',()=>edSet(true));
item('🎵  Zvuk, temperatura i trake',()=>{zvBuild();show(zp)});
item('🌙  Noć i važni datumi',()=>{noBuild();show(np)});

/* ================= NAJAVA PRIJE NAMAZA + TREPERENJE ================= */
const NJ=()=>cfg.nj||(cfg.nj={mins:[5],off:{},src:'tel',flash:true,fm:5,mv:{}});
const njSay=(src,text,m)=>{const t=V.S();if(!t.sound)return;VK_DUCK(9000);
  const tel=()=>{try{V.speak(text)}catch(e){}};
  if(src==='net'){const a=new Audio('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=bs&q='+encodeURIComponent(text));a.volume=Math.min(1,+t.vol||1);a.onerror=tel;const p=a.play();if(p)p.catch(tel)}
  else if(src==='moj'&&window.AndroidRok&&NJ().mv[m])window.AndroidRok.play(NJ().mv[m]);
  else tel()};
const njRows=()=>{const hide=cfg.hide||{};return V.sched(0).rows.concat(V.sched(1).rows).filter(r=>!hide[r.k]&&!NJ().off[r.k])};
window.VK_PLAN=now=>{const n=NJ();if(n.src!=='tel')return[];const t=V.S(),f=t.voiceGender==='f',out=[];
  for(let d=0;d<30;d++)V.sched(d).rows.forEach(r=>{if(n.off[r.k]||(cfg.hide||{})[r.k])return;n.mins.forEach(m=>{const at=r.inst-m*60000;if(at>now+2000)out.push({at,clip:0,text:V.voiceText(r.k,r.name,m),voice:(f?t.voiceF:t.voiceM)||'',pitch:f?1.15:.75})})});
  return out};
const njFired={};const cdEl=app.querySelector('.cd');
setInterval(()=>{const n=NJ(),now=Date.now(),rows=njRows().filter(r=>r.inst>now).sort((a,b)=>a.inst-b.inst);
  const nx=rows[0];cdEl.classList.toggle('vkAlarm',!!(n.flash!==false&&nx&&nx.inst-now<=(n.fm||5)*60000));
  if(!nx)return;
  rows.forEach(r=>n.mins.forEach(m=>{const at=r.inst-m*60000,id=r.k+'@'+r.inst+'@'+m;
    if(now>=at&&now<at+45000&&!njFired[id]){njFired[id]=1;if(n.src==='tel'&&window.AndroidAlarms)return;njSay(n.src,V.voiceText(r.k,r.name,m),m)}}))},1000);
let njRec=0;
const njp=panel('xNj','Najava i treperenje');
function njBuild(){const n=NJ(),b=body(njp),y=njp.querySelector('.bd').scrollTop,A=window.AndroidRok,t=V.S();
  let vs=[];try{if(window.AndroidTTS)vs=JSON.parse(AndroidTTS.voices()).filter(v=>/^(bs|hr|sr)/i.test(v.lang))}catch(e){}
  const key=t.voiceGender==='f'?'voiceF':'voiceM';
  b.innerHTML=`<h4>Koliko minuta prije namaza najaviti</h4><div class="ch">${[5,10,15,20,25,30].map(m=>`<button data-m="${m}" class="${n.mins.includes(m)?'on':''}">${m} min</button>`).join('')}</div>
  <h4>Za koje namaze</h4>${V.sched(0).rows.map(r=>chk('np_'+r.k,esc(r.name),!n.off[r.k])).join('')}
  <h4>Glas</h4>${chips('src',[['tel','Glas telefona'],['net','Ženski glas s interneta'],['moj','Moj glas']],n.src)}
  ${n.src==='tel'?`${chips('vg',[['f','Ženski'],['m','Muški']],t.voiceGender)}${vs.length?`<label>Glas na telefonu</label><select id="njV"><option value="">Automatski</option>${vs.map(v=>`<option value="${esc(v.name)}" ${t[key]===v.name?'selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>`:''}<small>Ovaj glas najavljuje i kad je aplikacija zatvorena ili je telefon zaključan.</small>`:''}
  ${n.src==='net'?'<small>Treba internet. Ako nema mreže, najavu izgovara glas telefona. Radi dok je aplikacija otvorena.</small>':''}
  ${n.src==='moj'?(A?`<small>Snimite svoj glas za svaku najavu (npr. „Još pet minuta do namaza“). Radi dok je aplikacija otvorena.</small>${n.mins.slice().sort((a,c)=>a-c).map(m=>`<div class="rmi"><b>${m} min</b><div class="ch"><button data-rec="${m}">${njRec===m?'■ Zaustavi':'● Snimi'}</button>${n.mv[m]?`<button data-pl="${m}">▶</button><button data-del="${m}">🗑</button>`:'<span> nije snimljeno</span>'}</div></div>`).join('')}`:'<small>Snimanje glasa radi samo u Android aplikaciji.</small>'):''}
  <div class="ch"><button id="njT">▶ Probaj najavu</button></div>
  <h4>Treperenje polja s odbrojavanjem</h4>${chk('njF','Polje treperi crveno i mijenja boje pred namaz',n.flash!==false)}<label>Počni treperiti</label>${chips('fm',[[1,'1 min'],[2,'2 min'],[3,'3 min'],[5,'5 min'],[10,'10 min'],[15,'15 min']],n.fm||5)}`;
  njp.querySelector('.bd').scrollTop=y;
  const save=()=>{keep();if(V.refresh)V.refresh();njBuild()};
  b.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{const m=+x.dataset.m,i=n.mins.indexOf(m);if(i<0)n.mins.push(m);else if(n.mins.length>1)n.mins.splice(i,1);n.mins.sort((a,c)=>a-c);save()});
  V.sched(0).rows.forEach(r=>{$('np_'+r.k).onchange=e=>{n.off[r.k]=!e.target.checked;save()}});
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{const k=x.dataset.k,v=x.dataset.v;if(k==='src')n.src=v;else if(k==='vg')t.voiceGender=v;else if(k==='fm')n.fm=+v;save()});
  if($('njV'))$('njV').onchange=e=>{t[key]=e.target.value;save()};
  $('njF').onchange=e=>{n.flash=e.target.checked;save()};
  $('njT').onclick=()=>{const m=n.mins[0]||5;const wasOn=t.sound;if(!wasOn){t.sound=true}njSay(n.src,V.voiceText('podne','Podne',m),m);t.sound=wasOn};
  b.querySelectorAll('[data-rec]').forEach(x=>x.onclick=()=>{const m=+x.dataset.rec;
    if(njRec===m){njRec=0;const f=A.recStop();if(f)n.mv[m]=f;save();return}
    const r=A.recStart();if(r==='perm')return;if(r)return alert('Mikrofon nije dostupan.');njRec=m;njBuild()});
  b.querySelectorAll('[data-pl]').forEach(x=>x.onclick=()=>A.play(n.mv[x.dataset.pl]));
  b.querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{const m=x.dataset.del;try{A.forget(n.mv[m])}catch(e){}delete n.mv[m];save()})}
item('🔔  Najava prije namaza i treperenje',()=>{njBuild();show(njp)});

/* ================= TEMA POČETNOG EKRANA: 100 boja, 500 šara, slike ================= */
const TH=()=>cfg.th||(cfg.th={});
const hsl=(h,a,b)=>`hsl(${Math.round(h)},${a}%,${b}%)`;
const THC=Array.from({length:100},(_,i)=>{const h=Math.floor(i/2)*7.2,d=i%2;
  return d?{dark:1,paper:hsl(h,35,10),card:hsl(h,30,16),tx:hsl(h,20,92),mut:hsl(h,12,68),line:hsl(h,25,26),acc:hsl(h,70,62)}
         :{dark:0,paper:hsl(h,45,94),card:hsl(h,40,99),tx:hsl(h,30,15),mut:hsl(h,15,40),line:hsl(h,25,82),acc:hsl(h,60,38)}});
let sd=1;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const f1=x=>Math.round(x*10)/10;
const starp=(cx,cy,r1,r2,n,rot)=>{let p=[];for(let i=0;i<n*2;i++){const a=rot+Math.PI*i/n,r=i%2?r2:r1;p.push(f1(cx+r*Math.cos(a))+' '+f1(cy+r*Math.sin(a)))}return 'M'+p.join('L')+'Z'};
const FILL="fill='#000' stroke='none'";
const MOT={
 ar:[
  (S,v)=>`<path d='${starp(S/2,S/2,S*.45,S*.2,6+2*(v%4),0)}'/><circle cx='${S/2}' cy='${S/2}' r='${S*.12}'/><path d='M0 0l${S*.14} ${S*.14}M${S} 0l-${S*.14} ${S*.14}M0 ${S}l${S*.14} -${S*.14}M${S} ${S}l-${S*.14} -${S*.14}'/>`,
  (S,v)=>[[S/2,S/2],[0,0],[S,0],[0,S],[S,S]].map(c=>`<circle cx='${c[0]}' cy='${c[1]}' r='${S*(.34+(v%4)*.04)}'/>`).join(''),
  (S,v)=>`<path d='M${S/2} 2L${S-2} ${S/2}L${S/2} ${S-2}L2 ${S/2}Z'/><path d='M${S/2} ${S*(.2+(v%4)*.04)}L${S*.8} ${S/2}L${S/2} ${S*.8}L${S*.2} ${S/2}Z'/>`,
  (S,v)=>`<path d='M3 ${S}V${S*.5}Q3 ${S*.15} ${S/2} 3Q${S-3} ${S*.15} ${S-3} ${S*.5}V${S}'/><path d='M${S*.25} ${S}V${S*.55}Q${S/2} ${S*(.3+(v%4)*.05)} ${S*.75} ${S*.55}V${S}'/>`,
  (S,v)=>{const n=6+2*(v%4);let o='';for(let i=0;i<n;i++){const a=2*Math.PI*i/n;o+=`<circle cx='${f1(S/2+S*.22*Math.cos(a))}' cy='${f1(S/2+S*.22*Math.sin(a))}' r='${S*.2}'/>`}return o+`<circle cx='${S/2}' cy='${S/2}' r='${S*.06}'/>`}],
 pr:[
  (S,v)=>{let o='';for(let i=0;i<3+(v%3);i++){const x=S*(.2+rnd()*.6),y=S*(.2+rnd()*.6),r=f1(rnd()*180);o+=`<ellipse cx='${f1(x)}' cy='${f1(y)}' rx='${S*.07}' ry='${S*.18}' transform='rotate(${r} ${f1(x)} ${f1(y)})' ${FILL}/>`}return o},
  (S,v)=>{let o='',n=5+(v%4);for(let i=0;i<n;i++){const a=360*i/n;o+=`<ellipse cx='${S/2}' cy='${S*.3}' rx='${S*.09}' ry='${S*.17}' transform='rotate(${a} ${S/2} ${S/2})' ${FILL}/>`}return o+`<circle cx='${S/2}' cy='${S/2}' r='${S*.07}' fill='none'/>`},
  (S,v)=>`<path d='M${S/2} 4L${S*.2} ${S*.4}H${S*.8}Z M${S/2} ${S*.25}L${S*.12} ${S*.7}H${S*.88}Z' ${FILL}/><rect x='${S*.45}' y='${S*.7}' width='${S*.1}' height='${S*.25}' ${FILL}/>`,
  (S,v)=>`<path d='M0 ${S*.8}L${S*.25} ${S*.35}L${S*.45} ${S*.65}L${S*.65} ${S*.25}L${S} ${S*.8}'/><circle cx='${S*.82}' cy='${S*.2}' r='${S*(.06+(v%3)*.02)}'/>`,
  (S,v)=>{let o=`<path d='M${S*.1} ${S*.9}Q${S*.5} ${S*.5} ${S*.9} ${S*.1}'/>`;for(let i=1;i<4+(v%2);i++){const t=i/5,x=S*(.1+.8*t),y=S*(.9-.8*t);o+=`<ellipse cx='${f1(x+S*.07)}' cy='${f1(y+S*.07)}' rx='${S*.05}' ry='${S*.11}' transform='rotate(45 ${f1(x+S*.07)} ${f1(y+S*.07)})' ${FILL}/><ellipse cx='${f1(x-S*.07)}' cy='${f1(y-S*.07)}' rx='${S*.05}' ry='${S*.11}' transform='rotate(45 ${f1(x-S*.07)} ${f1(y-S*.07)})' ${FILL}/>`}return o}],
 vo:[
  (S,v)=>{let o='';for(let r=0;r<2+(v%2);r++){const y=S*(.25+r*.3);o+=`<path d='M0 ${y}Q${S*.25} ${y-S*.15} ${S*.5} ${y}T${S} ${y}'/>`}return o},
  (S,v)=>`<path d='M${S*.15} ${S/2}Q${S*.45} ${S*.2} ${S*.75} ${S/2}Q${S*.45} ${S*.8} ${S*.15} ${S/2}ZM${S*.75} ${S/2}L${S*.92} ${S*.3}V${S*.7}Z' ${FILL}/><circle cx='${S*.32}' cy='${S*.44}' r='${S*.03}' fill='#fff' stroke='none' style='display:none'/>`,
  (S,v)=>{let o='',n=4+(v%4);for(let i=0;i<n;i++){const a=Math.PI*(1+i/(n-1));o+=`<path d='M${S/2} ${S*.8}L${f1(S/2+S*.4*Math.cos(a))} ${f1(S*.8+S*.5*Math.sin(a))}'/>`}return o+`<path d='M${S*.1} ${S*.8}Q${S/2} ${S*.95} ${S*.9} ${S*.8}'/>`},
  (S,v)=>{let o='';for(let i=0;i<4+(v%3);i++)o+=`<circle cx='${f1(S*(.15+rnd()*.7))}' cy='${f1(S*(.15+rnd()*.7))}' r='${f1(S*(.04+rnd()*.1))}'/>`;return o},
  (S,v)=>{let o=`<path d='M${S/2} ${S}V${S*.4}M${S/2} ${S*.7}L${S*.25} ${S*.5}M${S/2} ${S*.55}L${S*.75} ${S*.35}M${S/2} ${S*.4}L${S/2} ${S*.1}'/>`;return o+`<circle cx='${S/2}' cy='${S*.1}' r='${S*.05}'/><circle cx='${S*.25}' cy='${S*.5}' r='${S*.05}'/><circle cx='${S*.75}' cy='${S*.35}' r='${S*.05}'/>`}],
 ko:[
  (S,v)=>{let o='';for(let i=0;i<3;i++)o+=`<path d='${starp(f1(S*(.2+rnd()*.6)),f1(S*(.2+rnd()*.6)),S*(.07+rnd()*.07),S*.03,4+(v%3)*2/ (v%3?1:2),0)}' ${FILL}/>`;return o},
  (S,v)=>`<circle cx='${S/2}' cy='${S/2}' r='${S*.18}'/><ellipse cx='${S/2}' cy='${S/2}' rx='${S*.4}' ry='${S*(.08+(v%3)*.03)}' transform='rotate(-20 ${S/2} ${S/2})'/>`,
  (S,v)=>`<path d='M${S*.55} ${S*.15}A${S*.3} ${S*.3} 0 1 0 ${S*.55} ${S*.85}A${S*.23} ${S*.23} 0 1 1 ${S*.55} ${S*.15}Z' ${FILL}/><path d='${starp(S*.8,S*.25,S*.07,S*.025,4,0)}' ${FILL}/>`,
  (S,v)=>{let p=[];for(let i=0;i<60;i++){const a=i*.35,r=S*.02+i*S*.0065;p.push(f1(S/2+r*Math.cos(a+(v%5)))+' '+f1(S/2+r*Math.sin(a+(v%5))))}return `<path d='M${p.join('L')}'/><circle cx='${S/2}' cy='${S/2}' r='${S*.04}' ${FILL}/>`},
  (S,v)=>{const a=[0,1,2,3].map(()=>[f1(S*(.15+rnd()*.7)),f1(S*(.15+rnd()*.7))]);return `<path d='M${a.map(x=>x.join(' ')).join('L')}'/>`+a.map(x=>`<circle cx='${x[0]}' cy='${x[1]}' r='${S*.04}' ${FILL}/>`).join('')}]};
const CATS=[['ar','Arabeske'],['pr','Priroda'],['vo','Vodeni svijet'],['ko','Kosmos']];
const patC={};
function patOf(c,i){const k=c+i;if(patC[k])return patC[k];sd=i*977+13;const m=i%5,v=(i/5|0),S=44+(v%5)*14,sw=1.4+(v%3)*.5;
  return patC[k]=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${S}' height='${S}' viewBox='0 0 ${S} ${S}' fill='none' stroke='#000' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'>${MOT[c][m](S,v)}</svg>`)}")`}
const IMGC=[['priroda','Priroda','nature,forest,flowers'],['voda','Vodeni svijet','ocean,underwater,coral'],['kosmos','Kosmos','galaxy,nebula,stars'],['arh','Džamije i arhitektura','mosque,islamic,architecture']];
const imgU=(kw,i,w,h)=>`https://loremflickr.com/${w}/${h}/${kw}?lock=${i+1}`;
const thSty=el('style'),thP=el('div');thP.id='vkThP';app.appendChild(thP);
function thApply(){const t=TH();let css='';
  if(t.c!=null){const p=THC[t.c];css+=`#app{--bg:${p.paper}!important;--card:${p.card}!important;--card2:${p.card}!important;--tx:${p.tx}!important;--mut:${p.mut}!important;--line:${p.line}!important;--acc:${p.acc}!important;--accTx:${p.dark?'#111':'#fff'}!important}#app .sky{display:none}`}
  if(t.img){const d=(t.dim==null?35:t.dim)/100;css+=`#app{background:linear-gradient(rgba(0,0,0,${d}),rgba(0,0,0,${d})),url("${t.img}") center/cover fixed!important}#app .sky{display:none}`}
  if(t.p){const [c,i]=t.p.split(':');thP.style.cssText=`display:block;-webkit-mask:${patOf(c,+i)} repeat;mask:${patOf(c,+i)} repeat;opacity:${(t.po||14)/100}`}else thP.style.display='none';
  thSty.textContent=css}
const thp=panel('xTh','Tema početnog ekrana');let thTab='c';
function thBuild(){const t=TH(),b=body(thp),y=thp.querySelector('.bd').scrollTop;
  const tabs=[['c','100 boja'],['ar','Arabeske'],['pr','Priroda'],['vo','Vodeni svijet'],['ko','Kosmos'],['im','Slike s interneta']];
  let g='';
  if(thTab==='c')g=`<div class="gr">${THC.map((p,i)=>`<button data-c="${i}" class="${t.c===i?'on':''}" style="background:${p.paper};color:${p.tx}"><i style="background:${p.acc};opacity:1;border-radius:50%;width:22px;height:22px;position:static;display:block;margin:0 auto 4px"></i><span>${i+1}</span></button>`).join('')}</div>`;
  else if(thTab==='im')g=IMGC.map(([k,n,kw])=>`<h4>${n}</h4><div class="gr ph">${Array.from({length:12},(_,i)=>`<button data-im="${imgU(kw,i,720,1280)}" class="${t.img===imgU(kw,i,720,1280)?'on':''}" style="background:url(${imgU(kw,i,120,180)}) center/cover"></button>`).join('')}</div>`).join('')+`<h4>Vaša adresa slike</h4><input type="text" id="thU" placeholder="https://…jpg" value="${esc(t.img&&!/loremflickr/.test(t.img)?t.img:'')}"><small>Slike se učitavaju s interneta.</small>${rng('thD','Zatamnjenje slike',0,80,5,t.dim==null?35:t.dim)}<button class="b s" id="thI0" style="width:100%;margin-top:8px">Ukloni sliku</button>`;
  else g=`<div class="gr">${Array.from({length:125},(_,i)=>`<button data-p="${thTab}:${i}" class="${t.p===thTab+':'+i?'on':''}"><i data-pm="${thTab}:${i}" style="background:var(--acc);opacity:.8"></i><span>${i+1}</span></button>`).join('')}</div>${rng('thO','Jačina šare',6,70,3,t.po||14)}<button class="b s" id="thP0" style="width:100%;margin-top:8px">Ukloni šaru</button>`;
  b.innerHTML=`<div class="ch">${tabs.map(([k,n])=>`<button data-tab="${k}" class="${thTab===k?'on':''}">${n}</button>`).join('')}</div>${g}<button class="b s" id="thR" style="width:100%;margin-top:14px">Vrati sve na osnovno</button>`;
  b.querySelectorAll('[data-pm]').forEach(x=>{const [c,i]=x.dataset.pm.split(':'),m=patOf(c,+i);x.style.webkitMask=x.style.mask=m+' repeat'});
  thp.querySelector('.bd').scrollTop=y;
  const done=()=>{keep();thApply();thBuild()};
  b.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>{thTab=x.dataset.tab;thp.querySelector('.bd').scrollTop=0;thBuild()});
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{t.c=+x.dataset.c;done()});
  b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{t.p=x.dataset.p;done()});
  b.querySelectorAll('[data-im]').forEach(x=>x.onclick=()=>{t.img=x.dataset.im;done()});
  if($('thU'))$('thU').onchange=e=>{const u=e.target.value.trim();if(/^https?:\/\//.test(u)){t.img=u;done()}};
  if($('thD'))$('thD').oninput=e=>{t.dim=+e.target.value;keep();thApply()};
  if($('thO'))$('thO').oninput=e=>{t.po=+e.target.value;keep();thApply()};
  if($('thI0'))$('thI0').onclick=()=>{delete t.img;done()};
  if($('thP0'))$('thP0').onclick=()=>{delete t.p;done()};
  $('thR').onclick=()=>{cfg.th={};done()}}
const thB=item('🎨  Tema početnog ekrana (100 boja, 500 šara)',()=>{thBuild();show(thp)});mnu.insertBefore(thB,mnu.firstChild);
thApply();

/* ---------- meni ⋮: redoslijed stavki se mijenja dugim dodirom i povlačenjem ---------- */
const mkey=b=>b.dataset.a||b.textContent.trim();
function mApply(){const o=cfg.mo;if(!o)return;[...mnu.children].map((b,i)=>[b,i]).sort((a,c)=>{const x=o.indexOf(mkey(a[0])),y=o.indexOf(mkey(c[0]));return(x<0?999:x)-(y<0?999:y)||a[1]-c[1]}).forEach(a=>mnu.appendChild(a[0]))}
let md=null,mt=0,mflag=0;
mnu.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.parentNode!==mnu)return;md={b,x:e.clientX,y:e.clientY,on:false};clearTimeout(mt);
  mt=setTimeout(()=>{if(!md)return;md.on=true;b.classList.add('mdrag');try{navigator.vibrate(30)}catch(x){}},450)});
document.addEventListener('pointermove',e=>{if(!md)return;if(!md.on){if(Math.hypot(e.clientX-md.x,e.clientY-md.y)>10){clearTimeout(mt);md=null}return}
  const b=md.b,t=[...mnu.children].find(c=>{if(c===b)return false;const r=c.getBoundingClientRect();return e.clientY>=r.top&&e.clientY<r.bottom});
  if(t){const r=t.getBoundingClientRect();mnu.insertBefore(b,e.clientY<r.top+r.height/2?t:t.nextSibling)}
  const m=mnu.getBoundingClientRect();if(e.clientY<m.top+40)mnu.scrollTop-=14;else if(e.clientY>m.bottom-40)mnu.scrollTop+=14;
  e.preventDefault()},true);
const mEnd=()=>{clearTimeout(mt);if(md&&md.on){md.b.classList.remove('mdrag');cfg.mo=[...mnu.children].map(mkey);keep();mflag=Date.now()}md=null};
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,mEnd,true));
document.addEventListener('touchmove',e=>{if(md&&md.on)e.preventDefault()},{passive:false});
mnu.addEventListener('click',e=>{if(Date.now()-mflag<500){e.stopPropagation();e.preventDefault()}},true);
mnu.addEventListener('contextmenu',e=>e.preventDefault());
mApply();

/* ---------- veb verzija: instalacija, bookmark, samoažuriranje ---------- */
const WEB=/^https?:$/.test(location.protocol);
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
if(WEB){try{navigator.serviceWorker&&navigator.serviceWorker.register('sw.js')}catch(e){}
  const chk=async()=>{try{const v=(await (await fetch('version.txt?'+Date.now(),{cache:'no-store'})).text()).trim();if(!v||v.length>80||/</.test(v))return;
    const o=localStorage.getItem('vk_ver');if(o&&o!==v){localStorage.setItem('vk_ver',v);location.reload()}else localStorage.setItem('vk_ver',v)}catch(e){}};
  chk();setInterval(chk,600000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})}
const wp=panel('xWb','Dodaj na TV ili početni ekran');
function wbBuild(){const u=location.href.replace(/[?#].*$/,'');body(wp).innerHTML=`<p>Adresa ove stranice:</p><input type="text" id="wbU" readonly value="${esc(u)}"><div class="ch"><button id="wbC">📋 Kopiraj adresu</button>${instEv?'<button id="wbI">⬇ Instaliraj kao aplikaciju</button>':''}</div>
  <h4>Pametni TV (LG webOS)</h4><p>1. Otvorite preglednik (plavi globus) i ukucajte adresu iznad.<br>2. Kad se Vaktija otvori, dodirnite zvjezdicu ☆ (Dodaj u zabilješke) na traci preglednika.<br>3. Sljedeći put je birate u zabilješkama, bez tipkanja.</p>
  <h4>Telefon (Chrome)</h4><p>⋮ meni preglednika, pa „Dodaj na početni ekran“.</p>
  <h4>Ažuriranje</h4><p>Stranica se sama osvježi kad izađe nova verzija.</p>`;
  $('wbC').onclick=()=>{const i=$('wbU');i.select();try{navigator.clipboard.writeText(u)}catch(e){document.execCommand('copy')}};
  if($('wbI'))$('wbI').onclick=()=>{instEv.prompt();instEv=null}}
item('📺  Dodaj na TV / početni ekran',()=>{wbBuild();show(wp)});
document.body.appendChild(dzSty);
/* ================= SAT, ODBROJAVANJE, NATPIS: boje, slova, pozadine, pomjeranje ================= */
const mixc=(h,t,a)=>{const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,T=t?255:0,f=c=>Math.round(c+(T-c)*a);return '#'+[f(r),f(g),f(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
const WT=['#FFFFFF','#000000','#E7E6E6','#44546A','#4472C4','#ED7D31','#A5A5A5','#FFC000','#5B9BD5','#70AD47'];
const WS=['#C00000','#FF0000','#FFC000','#FFFF00','#92D050','#00B050','#00B0F0','#0070C0','#002060','#7030A0'];
const WR=[[1,.8],[1,.6],[1,.4],[0,.25],[0,.5]];
const wordCols=()=>WT.map((c,i)=>[c].concat(WR.map(([l,a],j)=>i===0?mixc(c,0,[.05,.15,.25,.35,.5][j]):i===1?mixc(c,1,[.5,.35,.25,.15,.05][j]):mixc(c,l,a))));
const GRAD=[['#ff9a9e','#fad0c4'],['#a18cd1','#fbc2eb'],['#84fab0','#8fd3f4'],['#f6d365','#fda085'],['#43e97b','#38f9d7'],['#4facfe','#00f2fe'],['#fa709a','#fee140'],['#30cfd0','#330867'],['#0f2027','#2c5364'],['#232526','#414345'],['#134e5e','#71b280'],['#614385','#516395'],['#c31432','#240b36'],['#1d976c','#93f9b9'],['#f12711','#f5af19'],['#000000','#434343']];
const GF=['Arimo','Tinos','Cousine','Carlito','Caladea','Gelasio','Comic Neue','Roboto','Open Sans','Lato','Montserrat','Oswald','Raleway','Poppins','Nunito','Ubuntu','Rubik','Quicksand','Josefin Sans','PT Sans','PT Serif','Merriweather','Playfair Display','Cormorant Garamond','Cinzel','Abril Fatface','Alfa Slab One','Archivo Black','Anton','Bebas Neue','Teko','Staatliches','Righteous','Fredoka','Baloo 2','Bangers','Lobster','Pacifico','Dancing Script','Satisfy','Great Vibes','Caveat','Amatic SC','Orbitron','Audiowide','Press Start 2P','Share Tech Mono','Roboto Mono','Source Code Pro','Amiri','Scheherazade New','Lateef','Aref Ruqaa','Reem Kufi','Noto Naskh Arabic','Cairo','Tajawal'];
const GS=['sans-serif','serif','monospace','cursive','system-ui'];
const gfDone={};
const gfLoad=n=>{if(gfDone[n]||GS.includes(n))return;gfDone[n]=1;const l=el('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+n.replace(/ /g,'+')+'&display=swap';document.head.appendChild(l)};
const ST=()=>cfg.st||(cfg.st={});
const STK={pot:['Moj potpis',['.vkPot'],'.vkPot'],clock:['Sat',['.clock'],'.clock'],cd:['Odbrojavanje do namaza',['.cd .big','.cd .lab','.cd .lab b'],'.cd'],ttl:['Natpis na vrhu',['.ttl','.ttl small'],'.ttl']};
const RS={n:[' .nm','ime'],t:[' .tm','vrijeme'],r:['','cijeli red']};
const rowNm=k=>{const x=NAM.find(n=>n[0]===k);return x?x[1]:k};
function stDef(k){const m=/^r([ntr])_(.+)$/.exec(k);if(!m)return STK[k];const sel=`#tab .tr[data-k="${m[2]}"]`+RS[m[1]][0];return[rowNm(m[2])+': '+RS[m[1]][1],[sel],sel]}
const FRN=['Bez','Tanki','Debeli','Dvostruki','Crtkani','Točkasti','Ugravirani','Izbočeni','Sjaj','Zlatni','Duga','Obli debeli'];
const FR=(i,c)=>{i=+i;const w=['','2px solid C','5px solid C','6px double C','3px dashed C','4px dotted C','6px groove C','6px ridge C','1px solid C;box-shadow:0 0 14px 2px C','4px solid transparent;border-image:linear-gradient(135deg,#7a5200,#ffd966,#b8860b,#fff2b0,#7a5200) 1','4px solid transparent;border-image:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00) 1','8px solid C;border-radius:28px!important'][i]||'';return w.replace(/C/g,c)};
const TDK=['Izbočeno','Duboko izbočeno','Crtano','Duga sjena','Retro','Neon','Utisnuto','Sjajno','Zlatno','Dvostruko'];
function tdCss(i,k){k=k||1;const kind=Math.floor(i/20),w=i%20,ang=(w%8)*Math.PI/4,vr=Math.floor(w/8),dx=Math.cos(ang),dy=Math.sin(ang);
  const px=x=>f1(x*k)+'px',P=(j,c,m)=>`${px(dx*j*(m||1))} ${px(dy*j*(m||1))} 0 ${c}`,L=(n,fn)=>{const a=[];for(let j=1;j<=n;j++)a.push(fn(j,n));return a.join(',')};
  const A=['#00e5ff','#ff00e5','#76ff03'][vr],RC=[['#ff4081','#3f51b5'],['#ffeb3b','#e91e63'],['#00e5ff','#2962ff']][vr],ex=vr===0?(j,n)=>`rgba(0,0,0,${f1(.3+.5*j/n)})`:vr===1?()=>'var(--acc)':()=>'#ff7043';
  const GO=['#ffe082','#ffc107','#ff8f00','#b26a00'];let t='',x='';
  if(kind===0)t=L(5,(j,n)=>P(j,ex(j,n)));
  else if(kind===1)t=L(11,(j,n)=>P(j,ex(j,n)));
  else if(kind===2){t=L(4,j=>P(j,'#111'));x=`-webkit-text-stroke:${px(1)} #fff;`}
  else if(kind===3)t=L(28,(j,n)=>P(j,`rgba(0,0,0,${f1(.6*(1-j/n))})`));
  else if(kind===4)t=[P(3,RC[0]),P(6,RC[1]),P(9,'#000')].join(',');
  else if(kind===5)t=`0 0 ${px(6)} #fff,0 0 ${px(14)} ${A},0 0 ${px(28)} ${A},${L(3,j=>P(j,A))}`;
  else if(kind===6)t=`${px(-dx)} ${px(-dy)} ${px(1)} rgba(0,0,0,.75),${px(dx)} ${px(dy)} ${px(1)} rgba(255,255,255,.65)`;
  else if(kind===7)t=`${px(-dx*1.5)} ${px(-dy*1.5)} 0 rgba(255,255,255,.9),${L(4,(j,n)=>P(j,ex(j,n)))},${px(dx*8)} ${px(dy*8)} ${px(8)} rgba(0,0,0,.5)`;
  else if(kind===8)t=`${L(6,j=>P(j,GO[(j-1)%4]))},${px(dx*10)} ${px(dy*10)} ${px(8)} rgba(0,0,0,.5)`;
  else t=`${L(4,j=>P(j,RC[0]))},${L(4,j=>P(-j,RC[1]))}`;
  return `text-shadow:${t}!important;${x}`}
const CYS=[[60,'Brzo (1 min)'],[300,'Srednje (5 min)'],[900,'Sporo (15 min)'],[2400,'Vrlo sporo (40 min)']];
const cycSty=el('style'),cyc=el('div');cyc.id='vkCyc';app.insertBefore(cyc,app.firstChild);
cycSty.textContent='@keyframes vkCyc{'+Array.from({length:101},(_,i)=>`${i}%{background:hsl(${(i%100)*3.6},72%,${i%2?50:56}%)}`).join('')+'}';
function cycApply(){const c=cfg.cyc||{};app.classList.toggle('vkcyc',!!c.on);cyc.style.cssText=c.on?`display:block;opacity:${(c.a==null?45:c.a)/100};animation:vkCyc ${c.sp||300}s linear infinite`:'display:none'}
const stSty=el('style');
function stApply(){let css='';
  Object.entries(ST()).forEach(([k,v])=>{const K=stDef(k);if(!K)return;const T=K[1],B='#app '+K[2];
    if(v.ff){gfLoad(v.ff);css+=T.map(x=>'#app '+x).join(',')+`{font-family:"${v.ff}",sans-serif!important}`}
    if(v.col)css+=T.map(x=>'#app '+x).join(',')+`{color:${v.col}!important}`;
    if(v.td!=null)css+=T.map(x=>'#app '+x).join(',')+`{${tdCss(v.td)}}`;
    if(k==='clock'&&v.col)css+='#app .clock svg{fill:currentColor}';
    if(v.sz&&v.sz!==100){const z=v.sz/100;css+=(k==='cd'?['#app .cd .big','#app .cd .lab']:[B]).map(x=>x+`{zoom:${z}}`).join('')}
    if(v.bg){let b='';if(/^#/.test(v.bg)){const a=(v.bgA==null?100:v.bgA)/100,n=parseInt(v.bg.slice(1),16);b=`rgba(${n>>16},${n>>8&255},${n&255},${a})`}
      else if(v.bg[0]==='g')b=`linear-gradient(135deg,${GRAD[+v.bg.slice(2)][0]},${GRAD[+v.bg.slice(2)][1]})`;
      else if(v.bg[0]==='s'&&PRES[+v.bg.slice(2)])b=`url("${PRES[+v.bg.slice(2)][1]}") center/cover`;
      else if(v.bg==='img'&&v.img)b=`url("${v.img}") center/cover`;
      if(b)css+=`${B}{background:${b}!important;border-radius:20px;padding:12px 16px}`}
    if(v.fr)css+=`${B}{${FR(v.fr,v.frc||'var(--acc)')}}`});
  css+='#app .clock,#app .cd,#app .ttl,#app .dates,#vkZub{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}';
  stSty.textContent=css}
const stp=panel('xSz','Postavke');
let stK='clock';
function stBuild(){const K=stDef(stK),v=ST()[stK]||(ST()[stK]={}),b=body(stp),y=stp.querySelector('.bd').scrollTop;
  const pal=attr=>`<div class="wp">${wordCols().map(c=>`<div class="wc">${c.map(x=>`<button data-${attr}="${x}" style="background:${x}" aria-label="${x}"></button>`).join('')}</div>`).join('')}</div><div class="wp std">${WS.map(x=>`<button data-${attr}="${x}" style="background:${x}" aria-label="${x}"></button>`).join('')}</div><label>Ostale boje <input type="color" id="${attr}Cu" value="${/^#[0-9a-f]{6}$/i.test(v[attr==='c'?'col':'bgc']||'')?v[attr==='c'?'col':'bgc']:'#ffffff'}"></label>`;
  const fl=GS.concat(GF);
  const rm=/^r[ntr]_(.+)$/.exec(stK);
  const pt=stK==='pot'&&cfg.pot||{};
  b.innerHTML=`${stK==='pot'?`<h4>Tekst potpisa</h4><input type="text" id="ptT" maxlength="80" value="${esc(pt.t||'')}"><h4>Okvir</h4><div class="ch">${FRN.map((n,i)=>`<button data-fr="${i}" class="${(v.fr||0)===i?'on':''}">${n}</button>`).join('')}</div><label>Boja okvira</label><div class="wp std">${WS.concat(['#FFFFFF','#000000']).map(x=>`<button data-fc="${x}" style="background:${x}"></button>`).join('')}</div>`:''}${rm?`<div class="ch">${Object.entries(RS).map(([c,d])=>`<button data-rs="${c}_${rm[1]}" class="${stK[1]===c?'on':''}">${d[1]}</button>`).join('')}</div>`:''}${stK==='ttl'?`<h4>Natpis</h4><input type="text" id="stT" maxlength="40" value="${esc(V.S().title||'Vaktija')}">`:''}
  <h4>Boja</h4><div class="ch"><button id="stC0" class="${v.col?'':'on'}">Osnovna</button></div>${pal('c')}
  <h4>Font</h4><div class="ch"><button id="stF0" class="${v.ff?'':'on'}">Osnovni</button></div><div class="fl">${fl.map(n=>`<button data-f="${esc(n)}" class="${v.ff===n?'on':''}" style="font-family:'${n}',sans-serif">${esc(n)}</button>`).join('')}</div><small>Slova s interneta se učitavaju kad ima mreže.</small>
  <h4>Veličina</h4><input type="range" id="stS" min="40" max="260" step="5" value="${v.sz||100}"><small id="stSv">${v.sz||100}%</small>
  <h4>3D slova (200 stilova)</h4><div class="ch"><button id="tdN" class="${v.td==null?'on':''}">Bez 3D</button></div><div class="fl td">${Array.from({length:200},(_,i)=>`<button data-td="${i}" class="${v.td===i?'on':''}" style="color:var(--tx);font-size:22px;${tdCss(i,.45)}">Aa</button>`).join('')}</div><small>${v.td!=null?TDK[Math.floor(v.td/20)]+', ugao '+((v.td%20)%8*45)+'°':'Deset vrsta, osam uglova, tri boje.'}</small>
  <h4>Pozadina polja</h4><div class="ch"><button id="stB0" class="${v.bg?'':'on'}">Bez</button></div>${pal('bc')}
  <label>Providnost boje</label><input type="range" id="stA" min="10" max="100" step="5" value="${v.bgA==null?100:v.bgA}">
  <h4>Prelivi</h4><div class="gr ph">${GRAD.map((g,i)=>`<button data-g="${i}" class="${v.bg==='g:'+i?'on':''}" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></button>`).join('')}</div>
  <h4>Slike</h4><div class="gr ph">${PRES.map((p,i)=>`<button data-sc="${i}" class="${v.bg==='s:'+i?'on':''}" style="background:url(&quot;${p[1].replace(/"/g,'%22')}&quot;) center/cover"></button>`).join('')}<button id="stImg"><span>📁 Moja slika</span></button></div>
  <h4>Pozadina aplikacije: prelaz boja</h4>${chk('cyOn','Pozadina polako prelazi iz boje u boju (100 boja)',(cfg.cyc||{}).on)}<label>Brzina</label><div class="ch">${CYS.map(([n,l])=>`<button data-cys="${n}" class="${((cfg.cyc||{}).sp||300)===n?'on':''}">${l}</button>`).join('')}</div>${rng('cyA','Jačina boje',10,90,5,(cfg.cyc||{}).a==null?45:cfg.cyc.a)}
  <button class="b s" id="stR" style="width:100%;margin-top:14px">Vrati sve na osnovno</button>`;
  stp.querySelector('.bd').scrollTop=y;
  stp.querySelector('header b').textContent=K[0];
  const done=()=>{keep();stApply();V.refresh();stBuild()};
  if(stK==='pot'){$('ptT').oninput=e=>{(cfg.pot=cfg.pot||{}).t=e.target.value;keep();potDraw()};
    b.querySelectorAll('[data-fr]').forEach(x=>x.onclick=()=>{v.fr=+x.dataset.fr;done()});b.querySelectorAll('[data-fc]').forEach(x=>x.onclick=()=>{v.frc=x.dataset.fc;done()});
    b.insertAdjacentHTML('beforeend','<h4>E-mail i lozinka</h4><input type="email" id="ptE" placeholder="novi e-mail"><input type="password" id="ptN" placeholder="nova lozinka (najmanje 6 znakova)"><button class="b s" id="ptS" style="width:100%;margin-top:8px">Sačuvaj e-mail i lozinku</button><button class="b s" id="ptO" style="width:100%;margin-top:8px">Odjava</button>');
    $('ptS').onclick=async()=>{const e=$('ptE').value.trim(),p=$('ptN').value;if(!/^\S+@\S+\.\S+$/.test(e)||p.length<6)return alert('Upišite ispravan e-mail i lozinku od najmanje 6 znakova.');await potSave(e,p);alert('Sačuvano.')};
    $('ptO').onclick=()=>shut(stp)}
  b.querySelectorAll('[data-rs]').forEach(x=>x.onclick=()=>{stK='r'+x.dataset.rs;stBuild()});
  if(stK==='ttl')$('stT').oninput=e=>{V.S().title=e.target.value.trim();V.refresh()};
  $('stC0').onclick=()=>{delete v.col;done()};$('stF0').onclick=()=>{delete v.ff;done()};$('stB0').onclick=()=>{delete v.bg;done()};
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{v.col=x.dataset.c;done()});
  b.querySelectorAll('[data-bc]').forEach(x=>x.onclick=()=>{v.bg=x.dataset.bc;done()});
  $('cCu').onchange=e=>{v.col=e.target.value;done()};$('bcCu').onchange=e=>{v.bg=e.target.value;done()};
  b.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{v.ff=x.dataset.f;done()});
  b.querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>{v.bg='g:'+x.dataset.g;done()});
  b.querySelectorAll('[data-sc]').forEach(x=>x.onclick=()=>{v.bg='s:'+x.dataset.sc;done()});
  $('stS').oninput=e=>{v.sz=+e.target.value;$('stSv').textContent=v.sz+'%';keep();stApply()};
  $('stA').oninput=e=>{v.bgA=+e.target.value;keep();stApply()};
  $('stImg').onclick=()=>pick('image/*',f=>smanji(f,1000,u=>{v.img=u;v.bg='img';done()}));
  $('tdN').onclick=()=>{delete v.td;done()};b.querySelectorAll('[data-td]').forEach(x=>x.onclick=()=>{v.td=+x.dataset.td;done()});
  const cy=()=>cfg.cyc||(cfg.cyc={});$('cyOn').onchange=e=>{cy().on=e.target.checked;keep();cycApply()};
  b.querySelectorAll('[data-cys]').forEach(x=>x.onclick=()=>{cy().sp=+x.dataset.cys;keep();cycApply();stBuild()});$('cyA').oninput=e=>{cy().a=+e.target.value;keep();cycApply()};
  $('stR').onclick=()=>{if(stK==='pot')cfg.pot={};delete ST()[stK];if(stK==='ttl'){V.S().title='';V.refresh()}done()}}
stp.onShut=()=>{potOK=false};
const stOpen=k=>{if(k==='pot'&&!potOK)return;stK=k;GF.forEach(gfLoad);stBuild();show(stp)};

/* ---------- moj potpis: zaštićen e-mailom i lozinkom ---------- */
function sha256(str){const P=[];for(let c=2;P.length<64;c++)if(P.every(p=>c%p))P.push(c);
  const K=P.map(p=>Math.floor((Math.pow(p,1/3)%1)*4294967296)),H=P.slice(0,8).map(p=>Math.floor((Math.pow(p,.5)%1)*4294967296));
  const b=[...unescape(encodeURIComponent(str))].map(c=>c.charCodeAt(0)),l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);
  for(let i=7;i>=0;i--)b.push(i>3?0:(l>>>(i*8))&255);
  const rr=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<16;i++)w[i]=(b[o+i*4]<<24)|(b[o+i*4+1]<<16)|(b[o+i*4+2]<<8)|b[o+i*4+3];
    for(let i=16;i<64;i++){const a=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3),c=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+a+w[i-7]+c)|0}
    let [a,c,d,e,f,g,hh,j]=H;
    for(let i=0;i<64;i++){const t1=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&hh))+K[i]+w[i])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;j=hh;hh=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}
    [a,c,d,e,f,g,hh,j].forEach((x,i)=>H[i]=(H[i]+x)|0)}
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
window.__sha=sha256;
const potHash=(e,p,salt)=>{let x=salt+'|'+e.trim().toLowerCase()+'|'+p;for(let i=0;i<3000;i++)x=sha256(x+salt);return x};
async function potSave(e,p){const salt=Math.random().toString(36).slice(2)+Date.now().toString(36);cfg.pa={e:e.trim().toLowerCase(),s:salt,h:potHash(e,p,salt)};keep()}
let potOK=false;
const pot=el('div','vkPot');pot.id='vkPot';wrap.insertBefore(pot,wrap.firstChild);
function potDraw(){const t=cfg.pot&&cfg.pot.t;pot.textContent=t||'＋ Moj potpis';pot.classList.toggle('empty',!t)}
const ptp=panel('xPt','Moj potpis');
function ptBuild(){const b=body(ptp),has=!!cfg.pa;
  b.innerHTML=`<p>${has?'Prijavite se svojim e-mailom i lozinkom da mijenjate potpis.':'Prvi put: upišite svoj e-mail i izaberite lozinku. Samo s njima ćete moći mijenjati potpis.'}</p><input type="email" id="ptE" placeholder="e-mail" autocomplete="username"><input type="password" id="ptP" placeholder="lozinka" autocomplete="current-password">${has?'':'<input type="password" id="ptP2" placeholder="ponovite lozinku">'}<button class="b" id="ptG" style="width:100%;margin-top:10px">${has?'Prijavi se':'Napravi'}</button><small>Lozinka se čuva samo na ovom uređaju. Ne može se vratiti ako je zaboravite.</small>`;
  $('ptG').onclick=async()=>{const e=$('ptE').value.trim(),p=$('ptP').value;
    if(has){if(e.toLowerCase()!==cfg.pa.e||potHash(e,p,cfg.pa.s)!==cfg.pa.h)return alert('Pogrešan e-mail ili lozinka.')}
    else{if(!/^\S+@\S+\.\S+$/.test(e))return alert('Upišite ispravan e-mail.');if(p.length<6)return alert('Lozinka mora imati najmanje 6 znakova.');if(p!==$('ptP2').value)return alert('Lozinke se ne poklapaju.');await potSave(e,p)}
    potOK=true;shut(ptp);stOpen('pot')}}
pot.onclick=()=>{ptBuild();show(ptp)};
potDraw();
const tzFit=()=>document.documentElement.style.setProperty('--tz',Math.max(1,Math.min(innerHeight/1080,innerWidth/1920)).toFixed(2));tzFit();addEventListener('resize',tzFit);
let noClick=0;
$('tab').addEventListener('click',e=>{const t=e.target.closest('.nm,.tm'),r=e.target.closest('.tr');if(!t||!r||Date.now()-noClick<500)return;e.stopPropagation();e.preventDefault();stOpen('r'+(t.classList.contains('nm')?'n':'t')+'_'+r.dataset.k)},true);
app.addEventListener('click',e=>{if(edit||Date.now()-noClick<500)return;
  if(e.target.closest('#vkZub,#vkZubM'))return;
  if(e.target.closest('#app .clock'))stOpen('clock');
  else if(e.target.closest('#app .cd'))stOpen('cd');
  else if(e.target.closest('#app .ttl'))stOpen('ttl')});
const cg=el('button');cg.id='vkCdZub';cg.textContent='⚙';cg.setAttribute('aria-label','Postavke odbrojavanja');app.querySelector('.cd').appendChild(cg);
/* dugi dodir = pomjeranje prstom */
let lp=null,lpT=0,dragK=null;const LK=['zub','clock','cd','ttl','dates'];
app.addEventListener('pointerdown',e=>{if(edit||document.querySelector('.dx.on'))return;const k=LK.find(k=>e.target.closest('#app '+EL[k][0]));if(!k)return;
  lp={k,x:e.clientX,y:e.clientY};clearTimeout(lpT);
  lpT=setTimeout(()=>{if(!lp)return;dragK=k;const p=posOf(k);lp.ox=lp.x-p.x;lp.oy=lp.y-p.y;try{navigator.vibrate(40)}catch(x){}app.classList.add('vkdrag')},k==='zub'?300:500)},true);
document.addEventListener('pointermove',e=>{if(!lp)return;if(!dragK){if(Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10){clearTimeout(lpT);lp=null}return}
  const p=posOf(dragK);p.x=Math.round(e.clientX-lp.ox);p.y=Math.round(e.clientY-lp.oy);dzApply();e.preventDefault()},true);
const lpEnd=()=>{clearTimeout(lpT);if(dragK){keep();noClick=Date.now()}dragK=null;lp=null;app.classList.remove('vkdrag')};
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,lpEnd,true));
document.addEventListener('touchmove',e=>{if(dragK)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#app .clock,#app .cd,#app .ttl,#app .dates,#vkZub'))e.preventDefault()});
document.addEventListener('click',e=>{if(noClick&&Date.now()-noClick<500){e.stopPropagation();e.preventDefault()}},true);
cg.onclick=e=>{e.stopPropagation();stOpen('cd')};
stApply();
document.body.appendChild(stSty);document.body.appendChild(cycSty);cycApply();document.body.appendChild(thSty);
rowCfg();rotApply();startWx();ajeti();dzApply();V.refresh();
rdStart();mute();
if(cfg.snd){zvSet();document.addEventListener('click',()=>{if(zv.paused)zvApply()},{once:true})}
if(cfg.src==='ba')refreshYear(new Date().getFullYear());
window.VKD={panel,show,shut,body,item,cfg,keep,B,primijeni,mnu,app};
setInterval(moon,3600000);
})();
