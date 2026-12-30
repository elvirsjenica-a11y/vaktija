/* Dodatak 11.0: dizajni, zikr, kružić, rotacija, ilahije, učenje i čitanje Kur'ana */
(()=>{
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const btn=(id,label,html,parent)=>{const b=el('button','xbtn',html);b.id=id;b.setAttribute('aria-label',label);parent.appendChild(b);return b};
const keep=()=>{try{save();return true}catch(e){alert('Nema dovoljno prostora za pohranu.');return false}};
function panel(id,title,cls){
  const d=el('div','dx '+(cls||''));d.id=id;d.setAttribute('role','dialog');
  d.innerHTML=`<header><b>${title}</b><button data-x aria-label="Zatvori">✕</button></header><div class="bd"><div class="in"></div></div>`;
  document.body.appendChild(d);d.querySelector('[data-x]').onclick=()=>shut(d);
  d.addEventListener('keydown',e=>e.stopPropagation());
  return d}
const stack=[];
function show(d){if(!d.classList.contains('on')){d.classList.add('on');stack.push(d)}}
function shut(d){d.classList.remove('on');const i=stack.indexOf(d);if(i>=0)stack.splice(i,1);if(d.onShut)d.onShut()}
const body=d=>d.querySelector('.in');
const oldBack=window.vkBack;
window.vkBack=()=>{if(stack.length){const d=stack[stack.length-1];if(d.back&&d.back())return 1;shut(d);return 1}return oldBack()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&stack.length){e.stopImmediatePropagation();window.vkBack()}},true);
const oldNight=nightOpen;nightOpen=()=>{if(!stack.length)oldNight()};

/* ---------- baza za slike i zvuk ---------- */
function db(mode,fn){return new Promise((ok,no)=>{const q=indexedDB.open('dodatak',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');
  q.onerror=()=>no(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction('f',mode),r=fn(t.objectStore('f'));
  t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onabort=()=>{d.close();no(t.error)}}})}
const pickImg=cb=>{const i=el('input');i.type='file';i.accept='image/*';i.style.display='none';document.body.appendChild(i);
  i.onchange=()=>{const f=i.files[0];i.remove();if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>cb(im);im.onerror=()=>alert('Ovu sliku nije moguće otvoriti.');im.src=fr.result};fr.readAsDataURL(f)};i.click()};

/* ================= DIZAJN POČETNE STRANE ================= */
const hex=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
const LN=['Alhambra','Isfahan','Fes','Kordoba','Buhara','Samarkand','Mostar','Sandžak','Medina','Damask','Kairo','Granada','Širaz','Sjenica','Edirne','Bursa','Tabriz','Marakeš','Lahor','Konja','Travnik','Prizren','Jerevan','Palmira','Sevilja'];
const DN=['Lejl','Kamer','Nedžm','Safir','Akik','Zumrud','Jakut','Ametist','Biserna noć','Kadifa','Mošus','Amber','Indigo','Ponoćni vrt','Zlatni mihrab','Kupola','Munara','Pustinja','Zvjezdano','Sedef','Tirkiz','Grimiz','Abonos','Šafran','Lapis'];
const BASE=PALS.length;
for(let i=0;i<50;i++){
  const dark=i>=25,k=i%25,h=(k*360/25+(dark?7:0))%360,h2=(h+[35,150,180,210,325][k%5])%360,s=38+(k*7)%34;
  const paper=dark?hex(h,s,7+k%4*2):hex(h,s+15,93+k%3);
  PALS.push([(dark?DN:LN)[k],dark?1:0,dark?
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
[['kapsula','Kapsule'],['staklo','Staklo'],['neon','Neon'],['list','List'],['traka','Trake'],['dijamant','Dijamant']].forEach(x=>STILOVI.push(x));
const FF=[['','Osnovni'],['Amiri,serif','Klasični'],['serif','Serif'],["'sans-serif-condensed',sans-serif",'Uski'],["'sans-serif-light',sans-serif",'Laki'],
 ["'sans-serif-black',sans-serif",'Debeli'],['monospace','Mašinski'],["'serif-monospace',monospace",'Mašinski serif'],['casual,cursive','Razigrani'],['cursive','Rukopis'],["'sans-serif-smallcaps',sans-serif",'Mala velika']];
const dz=panel('xDz','Dizajn početne strane');
function dzBuild(){
  const b=body(dz),y=dz.querySelector('.bd').scrollTop;
  const sw=(i,a)=>{const p=PALS[BASE+i][2];return `<button data-t="${i}" class="${cfg.pal===BASE+i&&cfg.sara==='ar'+i?'on':''}" style="background:${p.paper};color:${p.tx}"><i data-m="ar${i}" style="background:${p.acc}"></i><span>${i+1}. ${PALS[BASE+i][0]}</span></button>`};
  const c=PALS[cfg.pal][2];
  b.innerHTML=`<h4>Slika sa mog uređaja (cijela pozadina)</h4>
   <div class="ch"><button id="dzImg">📁 Izaberi sliku</button><button id="dzNo">Ukloni sliku</button><button id="dzBack">Početni izgled</button></div>
   <label>Koliko da se slika vidi</label><input type="range" id="dzOp" min="0" max="95" step="5" value="${95-cfg.bgo}">
   <h4>50 dizajna boja i arabeski</h4><div class="gr">${Array.from({length:50},(_,i)=>sw(i)).join('')}</div>
   <h4>50 cvjetića i šara</h4><div class="gr">${Array.from({length:50},(_,i)=>`<button data-f="${i}" class="${cfg.sara==='cv'+i?'on':''}" style="background:${c.paper};color:${c.tx}"><i data-m="cv${i}" style="background:${cfg.acc}"></i><span>${i+1}</span></button>`).join('')}</div>
   <label>Jačina šare</label><input type="range" id="dzSop" min="6" max="60" step="3" value="${cfg.sop}">
   <h4>Dizajn slova</h4><div class="ch">${FF.map((f,i)=>`<button data-ff="${i}" class="${(cfg.xff||0)===i?'on':''}" style="font-family:${f[0].replace(/"/g,"'")||'Outfit'}">${f[1]}</button>`).join('')}</div>
   <h4>Oblik aplikacije</h4><div class="ch">${STILOVI.map(s=>`<button data-st="${s[0]}" class="${cfg.stil===s[0]?'on':''}">${s[1]}</button>`).join('')}</div>`;
  b.querySelectorAll('[data-m]').forEach(x=>{x.style.webkitMaskImage=x.style.maskImage=PAT[x.dataset.m]});
  dz.querySelector('.bd').scrollTop=y;
  const set=o=>{Object.assign(cfg,o);keep();applyLook();dzBuild()};
  b.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{const i=+x.dataset.t;set({pal:BASE+i,acc:PALS[BASE+i][2].acc,sara:'ar'+i})});
  b.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>set({sara:'cv'+x.dataset.f}));
  b.querySelectorAll('[data-ff]').forEach(x=>x.onclick=()=>set({xff:+x.dataset.ff}));
  b.querySelectorAll('[data-st]').forEach(x=>x.onclick=()=>set({stil:x.dataset.st}));
  $('dzImg').onclick=()=>{const i=el('input');i.type='file';i.accept='image/*';i.style.display='none';document.body.appendChild(i);i.onchange=()=>{if(i.files[0])loadImg(i.files[0]);i.remove()};i.click()};
  $('dzNo').onclick=()=>set({bgimg:''});
  $('dzBack').onclick=()=>set({pal:0,acc:PALS[0][2].acc,sara:'none',stil:'meki',xff:0,bgimg:''});
  $('dzOp').oninput=e=>{cfg.bgo=95-e.target.value;keep();setBg()};
  $('dzSop').oninput=e=>{cfg.sop=+e.target.value;keep();izgled()}}
btn('xTheme','Dizajn početne strane','⚙',$('cw')).onclick=e=>{e.stopPropagation();dzBuild();show(dz)};

/* ================= ZIKR / TEKST UMJESTO BISMILE ================= */
const ZK=['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ','لَا إِلَٰهَ إِلَّا ٱللَّهُ','سُبْحَانَ ٱللَّهِ','ٱلْحَمْدُ لِلَّهِ','ٱللَّهُ أَكْبَرُ','أَسْتَغْفِرُ ٱللَّهَ','سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ','سُبْحَانَ ٱللَّهِ ٱلْعَظِيمِ','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ','ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ','حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ','لَا إِلَٰهَ إِلَّا ٱللَّهُ مُحَمَّدٌ رَسُولُ ٱللَّهِ'];
const EF=[['','Obično'],['b','Podebljano'],['s','Sjena'],['g','Sjaj'],['o','Obris'],['z','Zlatno']];
const TF=[['Amiri,serif','Amiri'],['AmiriQ,serif','Kur’anski'],['Outfit,sans-serif','Moderni'],['serif','Serif'],["'sans-serif-condensed',sans-serif",'Uski'],['monospace','Mašinski'],['casual,cursive','Razigrani'],['cursive','Rukopis']];
const bism=document.querySelector('.bism');
const zk=()=>cfg.zk||(cfg.zk={m:'z',i:0,text:'',img:'',size:100,color:'',font:0,ef:'',x:0,y:0});
function zkApply(){
  const z=zk();bism.innerHTML='';
  if(z.m==='p'&&z.img){const im=el('img');im.src=z.img;im.style.width=`calc(var(--u)*${.4*z.size})`;bism.appendChild(im)}
  else bism.textContent=z.m==='t'&&z.text?z.text:ZK[z.i]||ZK[0];
  const s=bism.style;s.fontSize=`calc(var(--u)*${7.5*z.size/100})`;s.fontFamily=TF[z.font][0];s.color=z.color||'';
  s.fontWeight=z.ef==='b'?'700':'';s.textShadow=z.ef==='s'?'2px 3px 4px #0008':z.ef==='g'?'0 0 8px var(--acc),0 0 18px var(--acc)':'';
  s.webkitTextStroke=z.ef==='o'?'1px var(--acc)':'';if(z.ef==='o')s.color='transparent';
  s.background=z.ef==='z'?'linear-gradient(#8a6410,#e9c75a 45%,#a47a18)':'';s.webkitBackgroundClip=z.ef==='z'?'text':'';if(z.ef==='z')s.color='transparent';
  const pq=pget('zikr');s.transform=`translate(calc(var(--u)*${z.x}),calc(var(--u)*${z.y})) scale(${pq.s*(pq.sx||1)},${pq.s*(pq.sy||1)})`}
window.zkApplyX=zkApply;
const zp=panel('xZk','Tekst iznad sata');
function zkBuild(){
  const z=zk(),b=body(zp),y=zp.querySelector('.bd').scrollTop;
  b.innerHTML=`<h4>Bismila i zikrovi</h4><div class="ch zk">${ZK.map((t,i)=>`<button data-z="${i}" class="${z.m==='z'&&z.i===i?'on':''}">${t}</button>`).join('')}</div>
  <h4>Svoj tekst</h4><textarea id="zkT" rows="3" placeholder="Upišite tekst koji želite"></textarea><button class="b" id="zkTb" style="width:100%;margin-top:6px">Prikaži moj tekst</button>
  <h4>Slika umjesto teksta</h4><div class="ch"><button id="zkImg" class="${z.m==='p'?'on':''}">📁 Slika sa telefona</button></div>
  <h4>Veličina: <span id="zkSv">${z.size}%</span></h4><input type="range" id="zkS" min="40" max="220" step="5" value="${z.size}">
  <h4>Boja</h4><div class="csw">${['','#000000','#ffffff','#c62828','#e65100','#d4af37','#2e7d32','#00897b','#1565c0','#6a1b9a','#ad1457','#5d4037'].map(c=>`<button data-c="${c}" class="${z.color===c?'on':''}" style="background:${c||'var(--card)'};color:var(--tx)">${c?'':'Tema'}</button>`).join('')}</div>
  <label>Bilo koja boja</label><input type="color" id="zkC" value="${z.color||'#c0714b'}">
  <h4>Vrsta slova</h4><div class="ch">${TF.map((f,i)=>`<button data-fo="${i}" class="${z.font===i?'on':''}" style="font-family:${f[0].replace(/"/g,"'")}">${f[1]}</button>`).join('')}</div>
  <h4>Izgled teksta</h4><div class="ch">${EF.map(f=>`<button data-e="${f[0]}" class="${z.ef===f[0]?'on':''}">${f[1]}</button>`).join('')}</div>
  <h4>Položaj</h4><p>Držite prst na tekstu na početnoj strani i povucite ga gdje želite.</p><button class="b s" id="zkP" style="width:100%">Vrati na staro mjesto</button>`;
  $('zkT').value=z.text;zp.querySelector('.bd').scrollTop=y;
  const set=o=>{Object.assign(z,o);keep();cfg.bism=true;applyLook();zkBuild()};
  b.querySelectorAll('[data-z]').forEach(x=>x.onclick=()=>set({m:'z',i:+x.dataset.z}));
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>set({color:x.dataset.c}));
  b.querySelectorAll('[data-fo]').forEach(x=>x.onclick=()=>set({font:+x.dataset.fo}));
  b.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>set({ef:x.dataset.e}));
  $('zkT').oninput=e=>{z.text=e.target.value;keep()};
  $('zkTb').onclick=()=>{if(!z.text.trim())return alert('Prvo upišite tekst.');set({m:'t'})};
  $('zkImg').onclick=()=>pickImg(im=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=el('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);set({m:'p',img:c.toDataURL('image/png')})});
  $('zkS').oninput=e=>{z.size=+e.target.value;$('zkSv').textContent=z.size+'%';keep();zkApply()};
  $('zkC').onchange=e=>set({color:e.target.value});
  $('zkP').onclick=()=>set({x:0,y:0})}
btn('xBism','Tekst iznad sata','⚙',document.querySelector('.top')).onclick=()=>{zkBuild();show(zp)};
const probe=el('div');probe.style.cssText='position:absolute;visibility:hidden;height:0;width:calc(var(--u)*100)';document.body.appendChild(probe);
let zd=null;
bism.addEventListener('pointerdown',e=>{const z=zk(),ed=document.body.classList.contains('edit');zd={x:e.clientX,y:e.clientY,ox:z.x,oy:z.y,on:ed,t:setTimeout(()=>{if(zd){zd.on=true;bism.classList.add('drag');try{navigator.vibrate(30)}catch(x){}editOn();esel('zikr')}},ed?99999:550)};if(ed){bism.classList.add('drag');esel('zikr')}try{bism.setPointerCapture(e.pointerId)}catch(x){}});
bism.addEventListener('pointermove',e=>{if(!zd||!zd.on)return;const [dx,dy]=rdv(e.clientX-zd.x,e.clientY-zd.y),u=probe.offsetWidth/100,z=zk();z.x=+(zd.ox+dx/u).toFixed(2);z.y=+(zd.oy+dy/u).toFixed(2);zkApply()});
const zend=e=>{if(!zd)return;clearTimeout(zd.t);if(zd.on){keep();e.stopPropagation()}bism.classList.remove('drag');zd=null};
bism.addEventListener('pointerup',e=>{zend(e);save()});bism.addEventListener('pointercancel',zend);


/* ================= STIL POLJA: boje, fontovi, pozadina, 3D slova i oblici ================= */
const SSEL={clock:'#cw',date:'#dw',cd:'.cd',zikr:'.bism',h1:'.hd span:nth-child(1)',h2:'.hd span:nth-child(2)',h3:'.hd span:nth-child(3)'};
function sfv(i){let b,it=0,sp=0,caps='none',vr='normal';
  if(i<24){const k=i%12;b=k&1;it=(k>>1)&1;sp=[0,.08,.2][k>>2];if(i>=12)vr='small-caps'}else{b=i&1;sp=[0,.1,.2][(i-24)>>1];caps='uppercase'}
  return `font-weight:${b?700:400}!important;font-style:${it?'italic':'normal'}!important;letter-spacing:${sp}em!important;font-variant:${vr}!important;text-transform:${caps}!important`}
const hsl=(h,sa,l)=>`hsl(${h},${sa}%,${l}%)`;
const sKolor=i=>{const h=(i%20)*18,t=Math.floor(i/20);return t===0?hsl(0,0,[0,100][h%2?1:0]):hsl(h,t<2?30:88,Math.max(8,Math.min(92,t*9+6)))};
const sBoja=i=>i<10?hsl(0,0,i*11):sKolor(i);
const SFONTS=[['Arial','Arial,Helvetica,sans-serif'],['Times New Roman','"Times New Roman",Times,serif'],['Calibri','Calibri,Carlito,Roboto,sans-serif'],['Cambria','Cambria,Caladea,Georgia,serif'],['Georgia','Georgia,serif'],['Verdana','Verdana,DejaVu Sans,sans-serif'],['Tahoma','Tahoma,sans-serif'],['Trebuchet MS','"Trebuchet MS",sans-serif'],['Segoe UI','"Segoe UI",Roboto,sans-serif'],['Courier New','"Courier New",monospace'],['Consolas','Consolas,monospace'],['Impact','Impact,Haettenschweiler,sans-serif'],['Comic Sans MS','"Comic Sans MS",cursive'],['Palatino','"Palatino Linotype",Palatino,serif'],['Garamond','Garamond,serif'],['Century Gothic','"Century Gothic",sans-serif'],['Book Antiqua','"Book Antiqua",serif'],['Lucida Console','"Lucida Console",monospace'],['Franklin Gothic','"Franklin Gothic Medium",sans-serif'],['Rockwell','Rockwell,serif'],['Bookman','"Bookman Old Style",serif'],['Candara','Candara,sans-serif'],['Corbel','Corbel,sans-serif'],['Constantia','Constantia,serif'],['Sans-serif','sans-serif'],['Serif','serif'],['Monospace','monospace'],['Cursive','cursive'],['Fantasy','fantasy'],['Casual','casual'],['Roboto Condensed','"Roboto Condensed","Arial Narrow",sans-serif'],['Arial Black','"Arial Black",sans-serif'],['Noto Naskh (arapski)','"Noto Naskh Arabic","Traditional Arabic",serif'],['Traditional Arabic','"Traditional Arabic","Noto Naskh Arabic",serif']];
const SDIR=[[1,1],[-1,1],[1,-1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0]];
function s3t(i){/* 300 3D slova: 30 vrsta x 10 boja dubine */
  const k=i%30,t=Math.floor(i/30),c=hsl(t*36,70,38),c2=hsl(t*36,80,62),d=hsl(t*36,60,22);
  const ex=(dx,dy,n,col)=>Array.from({length:n},(_,j)=>`${dx*(j+1)}px ${dy*(j+1)}px 0 ${col}`).join(',');
  if(k<8)return ex(SDIR[k][0],SDIR[k][1],6,c)+',0 0 8px #0007';
  if(k<16)return ex(SDIR[k-8][0],SDIR[k-8][1],14,d)+',0 0 12px #000a';
  switch(k){
   case 16:return `-1px -1px 0 #fff9,1px 1px 1px ${d}`;
   case 17:return `1px 1px 0 #fff7,-1px -1px 1px ${d}`;
   case 18:return `0 0 4px #fff,0 0 10px ${c2},0 0 22px ${c2},0 0 40px ${c}`;
   case 19:return `1px 0 0 ${c},-1px 0 0 ${c},0 1px 0 ${c},0 -1px 0 ${c},1px 1px 0 ${c},-1px -1px 0 ${c}`;
   case 20:return ex(1,1,26,c).replace(/ 0 hsl/g,' 0 hsl');
   case 21:return `3px 3px 0 ${c},6px 6px 0 ${c2}`;
   case 22:return ex(1,1,5,c)+`,8px 8px 10px #0009`;
   case 23:return `0 0 12px ${c2},0 0 24px ${c2}`;
   case 24:return `0 -2px 4px #ff0,0 -6px 8px #fa0,0 -12px 14px #f60,0 -18px 22px #c00`;
   case 25:return `0 0 6px #fff,0 2px 10px #8cf,0 4px 20px #4af`;
   case 26:return `2px 0 0 ${c},-2px 0 0 ${c},0 2px 0 ${c},0 -2px 0 ${c},2px 2px 0 ${c},-2px -2px 0 ${c},2px -2px 0 ${c},-2px 2px 0 ${c}`;
   case 27:return ex(0,1,10,c);
   case 28:return `0 1px 2px #fff6,0 -1px 3px #000c`;
   default:return `4px 4px 0 ${d}`;
  }}
const SSH=['0%','14px','999px','50%','40% / 60%','0','0','0','0','0','0','0 30% 0 30%','4px','24px','50% 50% 50% 50% / 60% 60% 40% 40%','50% 50% 40% 40%','2px','0','0','0','0','0','0','0','0','0','25%','0 50%','8px','16px'];
const SCLIP={5:'polygon(8% 0,100% 0,92% 100%,0 100%)',6:'polygon(12% 0,88% 0,100% 50%,88% 100%,12% 100%,0 50%)',7:'polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%)',8:'polygon(0 0,85% 0,100% 50%,85% 100%,0 100%)',9:'polygon(50% 0,100% 50%,50% 100%,0 50%)',10:'polygon(10% 0,90% 0,100% 30%,100% 70%,90% 100%,10% 100%,0 70%,0 30%)',25:'polygon(10% 0,90% 0,100% 100%,0 100%)'};
function s3b(i){/* 300 3D oblika pozadine: 30 oblika x 10 jačina 3D */
  const k=i%30,n=Math.floor(i/30),a=n/9;
  let o={radius:SSH[k],clip:SCLIP[k]||'',border:'',shadow:'',img:'',filter:''};
  const brd={17:'double 6px',18:'dashed 3px',19:'dotted 4px',20:'solid 4px',21:'ridge 6px',22:'groove 6px',23:'inset 6px',24:'outset 6px'};
  if(brd[k])o.border=brd[k]+' var(--sc,#fff9)';
  o.shadow=`inset 0 ${2+n*1.5}px ${2+n*2}px #ffffff${Math.round(30+a*100).toString(16)},inset 0 -${2+n*1.5}px ${2+n*2}px #000000${Math.round(30+a*110).toString(16)}`;
  if(!SCLIP[k])o.shadow+=`,0 ${n*1.6}px ${n*3}px #000${Math.round(40+a*90).toString(16)}`;
  o.img=`linear-gradient(180deg,#ffffff${Math.round(10+a*70).toString(16).padStart(2,'0')},#00000000 55%,#000000${Math.round(10+a*60).toString(16).padStart(2,'0')})`;
  if(k===29)o.filter='blur';
  return o}
const WG=[['#5ec8ff','#1e56d8','#0a2a8a','#0a2060'],['#ff4d4d','#ffd000','#33d17a','#2b7cff','#b04dff','#222'],['#ffb347','#ff6a00','#c23b00','#6b1f00'],['#7be26b','#2a9d3f','#0e5a22','#063a14'],['#ffe27a','#d49a1a','#8a5a00','#4a2f00'],['#8e7dff','#4b36d6','#2a1a8f','#160c5a'],['#ff8fb1','#e0406f','#8f1c3e','#561026'],['#7de3d6','#1f9ea8','#126a73','#073c42'],['#ffffff','#c8d3e6','#7a8aa8','#3a4560'],['#fff3a0','#ffc400','#b87300','#5c3a00'],['#ff5a5a','#c40000','#6b0000','#3a0000'],['#ffd1f0','#ff7ad9','#a02b9a','#5a1556'],['#d6ff7a','#8fd400','#4c8a00','#294a00'],['#a6e1ff','#ffffff','#a6e1ff','#2a5a85'],['#ff9a3c','#ff3d3d','#7a0b3b','#3d0520'],['#00e5a8','#0084ff','#4b00d6','#18006b'],['#f5f5f5','#bdbdbd','#6e6e6e','#222222'],['#c3a27a','#8b5a2b','#4a2c0f','#2a1607'],['#00c6ff','#0072ff','#001a66','#000d3a'],['#ffffff','#ffffff','#ffffff','#555555']];
const WV=[[6,4,0],[2,9,0],[11,3,0],[8,0,0],[0,14,0],[4,10,1],[14,2,1]];/* varijanta: dubina, senka */
const SAVIJ=['','skewX(-14deg)','skewX(14deg)','perspective(260px) rotateX(35deg)','perspective(260px) rotateX(-35deg)','perspective(260px) rotateY(30deg)','perspective(260px) rotateY(-30deg)','perspective(300px) rotateX(25deg) skewX(-12deg)','perspective(300px) rotateX(-25deg) skewX(12deg)','skewY(-10deg)','skewY(10deg)','scale(1,.7)','scale(1,1.4)','','','','','',''];
const LUK=[null,null,null,null,null,null,null,null,null,null,null,null,null,'luk','luk-','talas','talas2','uspon','zig'];
const SVN=['Bez','Nagib L','Nagib D','Gore','Dolje','Bok L','Bok D','Persp. 1','Persp. 2','Kosi 1','Kosi 2','Spljošteno','Izduženo','Luk gore','Luk dolje','Talas','Jak talas','Uspon','Cik-cak'];
function lukSpans(e,txt,m){e.textContent='';const ch=[...txt],n=ch.length;ch.forEach((c,i)=>{const sp=el('span','',c);const t=n>1?i/(n-1):.5,u=t*2-1;let y=0,r=0;
  if(m==='luk'){y=-(1-u*u)*.5;r=u*18}else if(m==='luk-'){y=(1-u*u)*.5;r=-u*18}else if(m==='talas'){y=Math.sin(t*Math.PI*2)*.25;r=Math.cos(t*Math.PI*2)*10}else if(m==='talas2'){y=Math.sin(t*Math.PI*4)*.35;r=Math.cos(t*Math.PI*4)*18}else if(m==='uspon'){y=-u*.5;r=-8}else{y=i%2?.2:-.2;r=i%2?8:-8}
  sp.style.cssText=`display:inline-block;white-space:pre;transform:translateY(${y}em) rotate(${r}deg)`;e.appendChild(sp)})}
function waCSS(q,solid){const g=WG[q.wa%20],v=Math.floor(q.wa/20),dk=g[g.length-1],st=g.slice(0,-1);
  const dp=q.dp!=null?q.dp:WV[v][0],sn=q.sn!=null?q.sn:WV[v][1],ol=WV[v][2]?`-webkit-text-stroke:1.2px ${dk}!important;`:'';
  const grad=st.length>1?`linear-gradient(180deg,${st.map((c,i)=>c+' '+Math.round(i/(st.length-1)*100)+'%').join(',')})`:st[0];
  const mid=st[Math.floor(st.length/2)];
  if(solid){let ts=[];for(let k=1;k<=dp;k++)ts.push(`${(k*.6).toFixed(1)}px ${(k*.8).toFixed(1)}px 0 ${dk}`);if(sn>0)ts.push(`0 ${dp*.8+2}px ${sn}px #0009`);
    return `${ol}color:${mid}!important;text-shadow:${ts.join(',')||'none'}!important`}
  let f=[];const nn=Math.min(dp,5),sc=nn?dp/nn:0;for(let k=1;k<=nn;k++)f.push(`drop-shadow(${(k*.6*sc).toFixed(1)}px ${(k*.8*sc).toFixed(1)}px 0 ${dk})`);if(sn>0)f.push(`drop-shadow(0 ${(dp*.4).toFixed(1)}px ${sn}px #0008)`);
  return `${ol}background-image:${grad}!important;background-color:transparent!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important;text-shadow:none!important;${f.length?'filter:'+f.join(' ')+'!important':''}`}
function styCSS(){let css='';const S=cfg.sty||{};
  const keys=Object.keys(SSEL).concat(Object.keys(S).filter(x=>x.startsWith('row:')||x.startsWith('stk:')));
  for(const k of keys){const q=S[k];if(!q)continue;const isr=k.startsWith('row:'),sel=isr?`.rw[data-rid="${k.slice(4)}"]`:k.startsWith('stk:')?`.stk[data-stk="${k.slice(4)}"]`:SSEL[k],r=[];
    if(q.fc!=null)r.push(`color:${sBoja(q.fc)}!important`);
    if(q.ff!=null)r.push(`font-family:${SFONTS[q.ff][1]}!important`);
    if(q.fv!=null)r.push(sfv(q.fv));
    if(q.op!=null)r.push(`opacity:${q.op/100}!important`);
    if(q.e3!=null)r.push(`text-shadow:${s3t(q.e3)}!important`);
    let bg='';
    if(q.bc!=null||q.sh!=null){const b=q.sh!=null?s3b(q.sh):{radius:'12px',clip:'',border:'',shadow:'',img:''};
      if(!isr)r.push(`padding:.15em .7em!important`);r.push(`border-radius:${b.radius}!important`);
      if(b.clip)r.push(`clip-path:${b.clip}!important`);
      if(b.border)r.push(`border:${b.border}!important`);
      if(b.shadow)r.push(`box-shadow:${b.shadow}!important`);
      const col=q.bc!=null?sBoja(q.bc):'#0000';
      r.push(`background:${b.img?b.img+',':''}${col}!important`);
      if(q.sh%30===29)r.push('backdrop-filter:blur(6px)!important');}
    css+=`${sel}{${r.join(';')}}\n`;
    const ch=[];if(q.fc!=null)ch.push(`color:inherit!important`);if(q.ff!=null)ch.push('font-family:inherit!important');if(q.e3!=null)ch.push('text-shadow:inherit!important');
    if(ch.length)css+=`${sel} *{${ch.join(';')}}\n`;
    if(q.wa!=null||q.dp!=null||q.sn!=null){const qq=Object.assign({wa:0},q),solid=q.bc!=null||q.sh!=null;
      css+=`${sel}:not(:has(*)),${sel} :not(:has(*)){${waCSS(qq,solid)}}\n`}}
  return css}
const styEl=el('style');document.head.appendChild(styEl);
window.styApply=()=>{styEl.textContent=styCSS()};styApply();
/* panel */
const stp=el('div');stp.id='stpan';stp.style.display='none';document.body.appendChild(stp);
let stTab='fc';
const STABS=[['fc','Boja slova'],['bc','Pozadina'],['ff','Font'],['fv','Stil fonta (1020 fontova)'],['wa','🅆 3D stil (WordArt)'],['dp','Dubina'],['sn','Senka'],['sv','Savijanje'],['e3','3D slova'],['sh','3D oblik'],['op','Prozirnost']];
const skey=()=>{if(cur==='stk')return window.selStk!=null?'stk:'+window.selStk:null;if(cur==='row')return window.selRid!=null?'row:'+window.selRid:null;return cur};
function fstBuild(){const S=(cfg.sty=cfg.sty||{}),kk=skey();if(!kk)return;const q=S[kk]=S[kk]||{};
  stp.innerHTML='';const hd=el('div','sth');
  hd.appendChild(el('b','',(cur==='row'?(window.selRname||'Namaz'):cur==='stk'?'Dodatak':EN[cur]||'')+' — stil'));
  const x=el('button','stx','✕');x.onclick=()=>{stp.style.display='none'};hd.appendChild(x);stp.appendChild(hd);
  const tb=el('div','stt');STABS.forEach(t=>{if(t[0]==='sv'&&cur!=='stk')return;const b=el('button',t[0]===stTab?'on':'',t[1]);b.onclick=()=>{stTab=t[0];fstBuild()};tb.appendChild(b)});
  const rs=el('button','','↺ Poništi');rs.onclick=()=>{delete S[kk];save();styApply();fstBuild()};tb.appendChild(rs);
  if(cur==='row'){const all=el('button','','Svi namazi');all.onclick=()=>{document.querySelectorAll('.rw').forEach(r=>{S['row:'+r.dataset.rid]=Object.assign({},q)});save();styApply()};tb.appendChild(all)}stp.appendChild(tb);
  const SL={op:['Prozirnost',5,100,100,'%'],dp:['Dubina 3D slova',0,16,6,''],sn:['Senka',0,24,4,'']};
  if(SL[stTab]){const c=SL[stTab],cv=()=>q[stTab]==null?c[3]:q[stTab];const l=el('div','rlh',c[0]+': '+cv()+c[4]);l.style.fontSize='15px';stp.appendChild(l);
    const rg=el('input');rg.type='range';rg.min=c[1];rg.max=c[2];rg.value=cv();rg.style.width='100%';
    rg.oninput=()=>{q[stTab]=+rg.value;l.textContent=c[0]+': '+q[stTab]+c[4];styApply()};rg.onchange=()=>save();stp.appendChild(rg);
    if(stTab!=='op'){const nt=el('div','rlh','Radi uz "3D stil (WordArt)"; ako ga još nisi izabrao, izaberi ga.');stp.appendChild(nt)}
    const rb=el('button','stn','Zadano');rb.onclick=()=>{delete q[stTab];save();styApply();fstBuild()};stp.appendChild(rb);stp.style.display='block';return}
  const g=el('div','stg'+(stTab==='ff'||stTab==='wa'?' ff':''));
  const none=el('button','stn'+(q[stTab]==null?' on':''),'Bez');none.onclick=()=>{delete q[stTab];save();styApply();fstBuild()};g.appendChild(none);
  const N={fc:200,bc:200,ff:SFONTS.length,fv:30,wa:140,sv:SVN.length,e3:300,sh:300}[stTab];
  for(let i=0;i<N;i++){const b=el('button','sti'+(q[stTab]===i?' on':''));
    if(stTab==='fc'){b.style.background=sBoja(i)}
    else if(stTab==='bc'){b.style.background=sBoja(i)}
    else if(stTab==='ff'){b.textContent=SFONTS[i][0]+' 12:34';b.style.fontFamily=SFONTS[i][1]}
    else if(stTab==='wa'){b.textContent='Abc';b.style.cssText+=';font-weight:800;font-size:22px;border:none;'+waCSS({wa:i,dp:Math.min(WV[Math.floor(i/20)][0],5)},true).replace(/!important/g,'')}
    else if(stTab==='sv'){b.textContent=SVN[i];b.style.display='inline-block';if(SAVIJ[i])b.style.transform=SAVIJ[i];b.style.color='#fff';b.style.fontSize='11px'}
    else if(stTab==='fv'){b.textContent='Aa 12:34';b.style.cssText+=';'+sfv(i).replace(/!important/g,'')}
    else if(stTab==='e3'){b.textContent='Aa 5';b.style.textShadow=s3t(i);b.style.color='#fff'}
    else{const o=s3b(i);b.textContent='12:34';b.style.borderRadius=o.radius;if(o.clip)b.style.clipPath=o.clip;if(o.border)b.style.border=o.border;b.style.boxShadow=o.shadow;b.style.background=(o.img?o.img+',':'')+(q.bc!=null?sBoja(q.bc):'#3a6')}
    b.onclick=()=>{q[stTab]=i;save();styApply();if(stTab==='sv'&&cur==='stk'){const s=stkOf(window.selStk);if(s){stkRender();stkSel(s.id)}}g.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));b.classList.add('on')};
    g.appendChild(b)}
  stp.appendChild(g);stp.style.display='block'}
window.fstBuild=fstBuild;





/* ================= DODACI NA EKRANU (slika / riječ / rečenica): pomjeranje, veličina, rotacija, stil ================= */
EN.stk='Dodatak';
cfg.stk=cfg.stk||[];const stkImgs={};
const stkRoot=el('div');stkRoot.id='stkroot';document.body.appendChild(stkRoot);
const stkOf=id=>cfg.stk.find(s=>s.id===id);
const stkEl=id=>stkRoot.querySelector(`[data-stk="${id}"]`);
function stkPos(s){const e=stkEl(s.id);if(e)e.style.transform=`translate(-50%,-50%) translate(${s.x*innerWidth}px,${s.y*innerHeight}px) rotate(${s.r||0}deg) scale(${s.sx||1},${s.sy||1}) ${SAVIJ[((cfg.sty||{})['stk:'+s.id]||{}).sv||0]||''}`}
function stkRender(){stkRoot.innerHTML='';
  cfg.stk.forEach(s=>{const e=el('div','stk');e.dataset.stk=s.id;
    if(s.t==='img'){const im=el('img');im.src=stkImgs[s.id]||'';im.draggable=false;e.appendChild(im)}else{const sv=((cfg.sty||{})['stk:'+s.id]||{}).sv;if(sv&&LUK[sv])lukSpans(e,s.text||'Tekst',LUK[sv]);else e.textContent=s.text||'Tekst'}
    stkRoot.appendChild(e);stkPos(s);
    let dr=null;
    e.addEventListener('pointerdown',ev=>{ev.stopPropagation();stkSel(s.id);dr={x:ev.clientX,y:ev.clientY,ox:s.x,oy:s.y};try{e.setPointerCapture(ev.pointerId)}catch(x){}});
    e.addEventListener('pointermove',ev=>{if(!dr)return;const m=rdv(ev.clientX-dr.x,ev.clientY-dr.y);s.x=dr.ox+m[0]/innerWidth;s.y=dr.oy+m[1]/innerHeight;stkPos(s)});
    const up=()=>{if(dr){dr=null;save()}};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)});
  styApply()}
function stkAdd(t,img,text){const s={id:'s'+Date.now().toString(36),t,x:0,y:0,sx:1,sy:1,r:0,text:text||'Tekst'};cfg.stk.push(s);
  if(img){stkImgs[s.id]=img;db('readwrite',st=>st.put(img,'stk_'+s.id)).catch(()=>alert('Sliku nije moguće sačuvati.'))}
  save();stkRender();stkSel(s.id)}
function stkLoad(){cfg.stk.forEach(s=>{if(s.t==='img')db('readonly',st=>st.get('stk_'+s.id)).then(v=>{if(v){stkImgs[s.id]=v;const e=stkEl(s.id);if(e&&e.firstChild)e.firstChild.src=v}}).catch(()=>{})});stkRender()}
function stkMigrate(){if(cfg.stkMig||!circImg)return;cfg.stkMig=1;save();stkAdd('img',circImg);stkDesel()}
const stkH=el('div');stkH.id='stkh';stkH.style.display='none';document.body.appendChild(stkH);
const STH=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1],[0,-2]];let stkD=null;
STH.forEach(h=>{const d=el('div','rh'+(h[1]===-2?' rot':''));if(h[1]===-2)d.textContent='⟳';stkH.appendChild(d);
  d.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();const s=stkOf(window.selStk),e=s&&stkEl(s.id);if(!e)return;
    stkD={s,h,x:ev.clientX,y:ev.clientY,sx:s.sx||1,sy:s.sy||1,px:s.x,py:s.y,r:s.r||0,W:e.offsetWidth,H:e.offsetHeight,cx:innerWidth/2+s.x*innerWidth,cy:innerHeight/2+s.y*innerHeight};try{d.setPointerCapture(ev.pointerId)}catch(x){}});
  d.addEventListener('pointermove',ev=>{const t=stkD;if(!t)return;const s=t.s;
    if(t.h[1]===-2){s.r=Math.round(Math.atan2(ev.clientY-t.cy,ev.clientX-t.cx)*180/Math.PI+90);stkPos(s);stkRot.value=s.r;return}
    const m=rdv(ev.clientX-t.x,ev.clientY-t.y),a=t.r*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),lx=m[0]*c+m[1]*sn,ly=-m[0]*sn+m[1]*c;let sx=t.sx,sy=t.sy,ox=0,oy=0;
    if(t.h[0]){const w0=t.W*t.sx,w1=Math.max(t.W*.1,w0+t.h[0]*lx);sx=w1/t.W;ox=t.h[0]*(w1-w0)/2}
    if(t.h[1]){const h0=t.H*t.sy,h1=Math.max(t.H*.1,h0+t.h[1]*ly);sy=h1/t.H;oy=t.h[1]*(h1-h0)/2}
    s.sx=sx;s.sy=sy;s.x=t.px+(ox*c-oy*sn)/innerWidth;s.y=t.py+(ox*sn+oy*c)/innerHeight;stkPos(s)});
  const end=()=>{if(stkD){stkD=null;save()}};d.addEventListener('pointerup',end);d.addEventListener('pointercancel',end)});
const stkBar=el('div');stkBar.id='stkbar';stkBar.style.display='none';document.body.appendChild(stkBar);
const stkTa=el('textarea');stkTa.rows=2;stkTa.placeholder='Upiši riječ ili rečenicu';
const stkRot=el('input');stkRot.type='range';stkRot.min=-180;stkRot.max=180;stkRot.value=0;
const stkRotL=el('label','','Rotacija ');stkRotL.appendChild(stkRot);
const stkBtns=el('div','stt');
[['🎨 Stil',()=>{cur='stk';fstBuild()}],['⧉ Kopiraj',()=>{const s=stkOf(window.selStk);if(!s)return;const n=Object.assign({},s,{id:'s'+Date.now().toString(36),x:s.x+.05,y:s.y+.05});cfg.stk.push(n);if(stkImgs[s.id]){stkImgs[n.id]=stkImgs[s.id];db('readwrite',st=>st.put(stkImgs[n.id],'stk_'+n.id)).catch(()=>{})}
   if(cfg.sty&&cfg.sty['stk:'+s.id])cfg.sty['stk:'+n.id]=Object.assign({},cfg.sty['stk:'+s.id]);save();stkRender();stkSel(n.id)}],
 ['🗑 Obriši',()=>{const id=window.selStk;if(!id||!confirm('Obrisati ovaj dodatak?'))return;cfg.stk=cfg.stk.filter(x=>x.id!==id);if(cfg.sty)delete cfg.sty['stk:'+id];db('readwrite',st=>st.delete('stk_'+id)).catch(()=>{});save();stkDesel();stkRender()}],
 ['Gotovo',()=>stkDesel()]].forEach(o=>{const b=el('button','',o[0]);b.onclick=o[1];stkBtns.appendChild(b)});
stkBar.appendChild(stkTa);stkBar.appendChild(stkRotL);stkBar.appendChild(stkBtns);
stkTa.oninput=()=>{const s=stkOf(window.selStk);if(!s)return;s.text=stkTa.value;{const sv=((cfg.sty||{})['stk:'+s.id]||{}).sv;if(sv&&LUK[sv]){stkRender();const v=stkTa.value;stkSel(s.id);stkTa.value=v}else{const e=stkEl(s.id);if(e)e.textContent=s.text||' '}}save()};
stkRot.oninput=()=>{const s=stkOf(window.selStk);if(!s)return;s.r=+stkRot.value;stkPos(s);save()};
function stkSel(id){const s=stkOf(id);if(!s)return;window.selStk=id;cur='stk';stkTa.style.display=s.t==='txt'?'block':'none';stkTa.value=s.text||'';stkRot.value=s.r||0;stkBar.style.display='block';stkH.style.display='block';stkRoot.classList.add('sel');
  stkRoot.querySelectorAll('.stk').forEach(e=>e.classList.toggle('on',e.dataset.stk===id))}
function stkDesel(){window.selStk=null;stkBar.style.display='none';stkH.style.display='none';stp.style.display='none';stkRoot.classList.remove('sel');stkRoot.querySelectorAll('.stk.on').forEach(e=>e.classList.remove('on'));if(cur==='stk')cur='clock'}
function stkPlace(){const s=window.selStk!=null?stkOf(window.selStk):null,e=s&&stkEl(s.id);
  if(e){const r=e.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,a=(s.r||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),hw=e.offsetWidth*(s.sx||1)/2,hh=e.offsetHeight*(s.sy||1)/2;
    STH.forEach((h,i)=>{const lx=h[1]===-2?0:h[0]*hw,ly=h[1]===-2?-hh-34:h[1]*hh,d=stkH.children[i];
      d.style.left=Math.max(14,Math.min(innerWidth-14,cx+lx*c-ly*sn))+'px';d.style.top=Math.max(14,Math.min(innerHeight-14,cy+lx*sn+ly*c))+'px'})}
  requestAnimationFrame(stkPlace)}
stkPlace();
document.addEventListener('pointerdown',ev=>{if(window.selStk!=null&&!ev.target.closest('.stk,#stkh,#stkbar,#stpan,#addpan'))stkDesel()},true);
const adp=el('div');adp.id='addpan';adp.style.display='none';document.body.appendChild(adp);
function addBuild(){adp.innerHTML='';const hd=el('div','sth');hd.appendChild(el('b','','Dodaj na ekran'));const x=el('button','stx','✕');x.onclick=()=>{adp.style.display='none'};hd.appendChild(x);adp.appendChild(hd);
  const row=el('div','stt');
  const bi=el('button','','🖼 Slika');bi.onclick=()=>{adp.style.display='none';editOff();pickImg(im=>{const M=900,k=Math.min(1,M/Math.max(im.width,im.height)),c=el('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);stkAdd('img',c.toDataURL('image/png'))})};row.appendChild(bi);
  const bt=el('button','','🔤 Riječ ili rečenica');bt.onclick=()=>{adp.style.display='none';editOff();stkAdd('txt',null,'Tekst')};row.appendChild(bt);adp.appendChild(row);
  if(cfg.stk.length){adp.appendChild(el('div','rlh','Postavljeni dodaci (dodirni za uređivanje):'));const l=el('div','stt');
    cfg.stk.forEach((s,i)=>{const b=el('button','',(s.t==='img'?'🖼 ':'🔤 ')+(s.t==='txt'?(s.text||'').slice(0,14):'Slika '+(i+1)));b.onclick=()=>{adp.style.display='none';editOff();stkSel(s.id)};l.appendChild(b)});adp.appendChild(l)}
  if(cfg.stk.length){const ra=el('button','','🗑 Ukloni sve dodatke sa ekrana');ra.style.cssText='border:1px solid #e55;background:transparent;color:#fff;border-radius:14px;padding:8px 12px;margin:6px 0';ra.onclick=()=>{if(!confirm('Ukloniti sve dodatke (plus) sa ekrana?'))return;cfg.stk.forEach(s=>{db('readwrite',st=>st.delete('stk_'+s.id)).catch(()=>{});if(cfg.sty)delete cfg.sty['stk:'+s.id]});cfg.stk=[];save();stkDesel();stkRender();addBuild()};adp.appendChild(ra)}
  adp.appendChild(el('div','rlh','Dodatak možeš povući prstom kamo hoćeš, povećati ili smanjiti sa svih strana, zarotirati i podesiti mu font, boju, 3D i prozirnost.'));
  adp.style.display='block'}
$('eadd').onclick=()=>addBuild();
{/* RADIO */
const au=new Audio();au.preload='none';let cur_=null;
const bar=el('div');bar.id='radbar';bar.style.display='none';const bl=el('span','','');const bs=el('button','','⏹ Stop');bar.appendChild(bl);bar.appendChild(bs);document.body.appendChild(bar);
const rp=el('div');rp.id='radpan';rp.style.display='none';document.body.appendChild(rp);
const ST0=()=>[{id:'bir',n:'BIR radio (Sarajevo)',u:'https://stream.bir.ba/radio-stream'},{id:'ref',n:'Ref Ref radio (Novi Pazar)',u:(cfg.radRef||''),page:'https://www.radioexpert.net/refref-radio-uzivo-novi-pazar/'}].concat((cfg.radX||[]).map((x,i)=>({id:'x'+i,n:x.n,u:x.u,x:i})));
const ST=()=>{const a=ST0(),o=cfg.radOrd||[];return a.sort((p,q)=>{const i=o.indexOf(p.id),j=o.indexOf(q.id);return (i<0?99:i)-(j<0?99:j)})};
function radMove(id,dir){const a=ST().map(s=>s.id),i=a.indexOf(id),j=i+dir;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];cfg.radOrd=a;save();radMenu(id)}
function radMenu(mv){let box=$('mradl');if(!box){box=el('div');box.id='mradl';$('mnu').insertBefore(box,$('mnu').firstChild)}box.innerHTML='';
  ST().forEach(s=>{const r=el('div','mrr');const on=cur_&&cur_.id===s.id;
    const b=el('button','mrb'+(on?' on':''),(on?'⏹ ':'🔊 ')+s.n.replace(/ \(.*\)/,''));
    let t=null,held=false;
    const start=()=>{held=false;t=setTimeout(()=>{held=true;radMenu(s.id)},600)},end=()=>{clearTimeout(t)};
    b.addEventListener('pointerdown',start);b.addEventListener('pointerup',end);b.addEventListener('pointerleave',end);b.addEventListener('pointercancel',end);b.addEventListener('contextmenu',e=>e.preventDefault());
    b.onclick=ev=>{ev.stopPropagation();if(held){held=false;return}
      if(!s.u){$('mnu').classList.remove('on');const u=s.page||'https://www.radioexpert.net/refref-radio-uzivo-novi-pazar/';try{window.AndroidIkona.otvori(u)}catch(x){window.open(u,'_blank')}return}
      $('mnu').classList.remove('on');on?radStop():radPlay(s)};
    r.appendChild(b);
    if(mv===s.id){const u=el('button','mrm','▲'),dn=el('button','mrm','▼'),ok=el('button','mrm','✓');u.onclick=e=>{e.stopPropagation();radMove(s.id,-1)};dn.onclick=e=>{e.stopPropagation();radMove(s.id,1)};ok.onclick=e=>{e.stopPropagation();radMenu()};r.appendChild(u);r.appendChild(dn);r.appendChild(ok)}
    box.appendChild(r)});
  const lk=el('button','','🌐 Ref Ref radio — otvori u Chromeu');lk.onclick=ev=>{ev.stopPropagation();$('mnu').classList.remove('on');const u='https://www.radioexpert.net/refref-radio-uzivo-novi-pazar/';try{window.AndroidIkona.otvori(u)}catch(x){window.open(u,'_blank')}};box.appendChild(lk)}
function radStop(){au.pause();au.removeAttribute('src');au.load();cur_=null;bar.style.display='none';if(rp.style.display!=='none')radBuild()}
bs.onclick=ev=>{ev.stopPropagation();radStop()};
au.onerror=()=>{if(au.getAttribute('src')){bl.textContent='📻 Radio se ne može učitati (provjeri internet)';setTimeout(radStop,3500)}};
au.onplaying=()=>{radMenuQuiet();bl.textContent='📻 '+(cur_?cur_.n:'')+' — svira'};
function radMenuQuiet(){}
function radPlay(s){cur_=s;bl.textContent='📻 '+s.n+' — učitavam…';bar.style.display='flex';au.src=s.u;au.play().catch(()=>{});radBuild()}
function radBuild(){rp.innerHTML='';const hd=el('div','sth');hd.appendChild(el('b','','📻 Radio'));const x=el('button','stx','✕');x.onclick=()=>{rp.style.display='none'};hd.appendChild(x);rp.appendChild(hd);
  ST().forEach(s=>{const r=el('div','radrow');r.appendChild(el('span','',s.n));
    if(s.u){const on=cur_&&cur_.id===s.id;const b=el('button',on?'on':'',on?'⏹':'🔊');b.onclick=()=>{on?radStop():radPlay(s)};r.appendChild(b)}
    else{const b=el('button','','🔊');b.onclick=()=>{const f=rp.querySelector('#radfr');if(f){f.remove();return}const fr=el('iframe');fr.id='radfr';fr.src=s.page;fr.allow='autoplay';rp.appendChild(fr)};r.appendChild(b)}
    if(s.x!=null){const dl=el('button','','🗑');dl.onclick=()=>{cfg.radX.splice(s.x,1);save();radBuild()};r.appendChild(dl)}
    rp.appendChild(r)});
  rp.appendChild(el('div','rlh','Ref Ref trenutno javlja da radio stanica nije dostupna. Kad nađeš radni stream, nalijepi ga dolje. Dugo držanje prsta na radiju u izborniku otvara pomjeranje ▲ ▼.'));
  const u=el('input');u.placeholder='Adresa streama (https://...mp3)';u.id='radurl';const nm=el('input');nm.placeholder='Naziv radija';nm.id='radnm';rp.appendChild(nm);rp.appendChild(u);
  const a1=el('button','','➕ Dodaj kao novi radio');a1.onclick=()=>{if(!/^https:\/\//.test(u.value))return alert('Adresa mora počinjati sa https://');(cfg.radX=cfg.radX||[]).push({n:nm.value||'Radio',u:u.value});save();radBuild()};
  const a2=el('button','','✔ Ovo je stream za Ref Ref');a2.onclick=()=>{if(!/^https:\/\//.test(u.value))return alert('Adresa mora počinjati sa https://');cfg.radRef=u.value;save();radBuild()};
  const rw=el('div','stt');rw.appendChild(a1);rw.appendChild(a2);rp.appendChild(rw);rp.style.display='block'}
const rb=el('button','','➕ Dodaj / uredi radio');rb.id='mrad';rb.onclick=ev=>{ev.stopPropagation();$('mnu').classList.remove('on');radBuild()};$('mnu').insertBefore(rb,$('mnu').firstChild);radMenu();$('mn').addEventListener('click',()=>radMenu())}
{const mb=el('button','','➕ Plus na satu (slika / riječ)');mb.id='mplus';mb.onclick=ev=>{ev.stopPropagation();$('mnu').classList.remove('on');addBuild()};$('mnu').insertBefore(mb,$('mnu').firstChild)}
stkLoad();

/* ================= TRAKA HADISA: postavke (tap na traku) ================= */
const HAD_NOVI='\"Djela se cijene prema namjerama, a svako će dobiti ono što je naumio.\" (Buharija i Muslim)\n\"Musliman je onaj od čijeg jezika i ruke su sigurni drugi muslimani.\" (Buharija i Muslim)\n\"Niko od vas neće vjerovati dok ne poželi svome bratu ono što želi sebi.\" (Buharija i Muslim)\n\"Ko vjeruje u Allaha i Sudnji dan neka govori dobro ili neka šuti.\" (Buharija i Muslim)\n\"Ko vjeruje u Allaha i Sudnji dan neka čini dobro svome komšiji.\" (Buharija i Muslim)\n\"Ko vjeruje u Allaha i Sudnji dan neka počasti svoga gosta.\" (Buharija i Muslim)\n\"Najbolji među vama je onaj ko nauči Kur\'an i druge ga pouči.\" (Buharija)\n\"Ko krene putem tražeći znanje, Allah mu olakšava put u džennet.\" (Muslim)\n\"Traženje znanja je dužnost svakog muslimana.\" (Ibn Madže)\n\"Osmijeh u lice brata tvoga je sadaka.\" (Tirmizi)\n\"Lijepa riječ je sadaka.\" (Buharija i Muslim)\n\"Čistoća je polovina vjere.\" (Muslim)\n\"Neće ući u džennet onaj ko u srcu ima trun oholosti.\" (Muslim)\n\"Allah ne gleda u vaše likove ni u vaše imetke, nego gleda u vaša srca i vaša djela.\" (Muslim)\n\"Najbolji među vama su oni koji su najljepšeg ahlaka.\" (Buharija i Muslim)\n\"Ko nema milosti prema ljudima, nema je ni Allah prema njemu.\" (Buharija i Muslim)\n\"Ko ne zahvaljuje ljudima, ne zahvaljuje ni Allahu.\" (Ebu Davud i Tirmizi)\n\"Dova je suština ibadeta.\" (Tirmizi)\n\"Pet dnevnih namaza je kao rijeka pred vratima koja se pet puta dnevno okupa: zar bi na njemu ostalo prljavštine?\" (Buharija i Muslim)\n\"Dvije su blagodati u kojima su mnogi ljudi na gubitku: zdravlje i slobodno vrijeme.\" (Buharija)\n\"Najdraža djela Allahu su ona koja su stalna, makar bila mala.\" (Buharija i Muslim)\n\"Snažan nije onaj ko obara druge, nego onaj ko se savlada u srdžbi.\" (Buharija i Muslim)\n\"Primjer onoga ko spominje svoga Gospodara i onoga ko ga ne spominje je kao primjer živog i mrtvog.\" (Buharija)\n\"Ko pokrije grijeh muslimanu, Allah će mu pokriti grijehe na dunjaluku i ahiretu.\" (Muslim)\n\"Allah pomaže robu dokle god rob pomaže svome bratu.\" (Muslim)\n\"Čuvaj Allaha, i On će čuvati tebe.\" (Tirmizi)\n\"Najbolji dan na koji sunce izlazi je petak.\" (Muslim)\n\"Dvije riječi lahke na jeziku, teške na vagi, drage Milostivom: Subhanallahi ve bihamdihi, Subhanallahil-azim.\" (Buharija i Muslim)\n\"Vjera je lahka.\" (Buharija)';
const BSP=[[1,'1 – vrlo sporo',45],[2,'2 – sporo',75],[3,'3 – srednje',100],[4,'4 – brzo',140],[5,'5 – vrlo brzo',190]];
const bandCol=i=>{const h=(i%20)*18,t=Math.floor(i/20);return hsl(h,t===0?25:70,[16,24,32,42,56][t])};
let bandCyc=0,bandIdx=0;
function bandApply(){const b=$('band');if(!b)return;clearInterval(bandCyc);
  const sp=+cfg.bandcyc||0;
  if(sp){const dur=[0,10,5,2][sp];b.style.transition=`background-color ${dur}s linear`;
    const step=()=>{bandIdx=(bandIdx+1+Math.floor(Math.random()*30))%100;b.style.setProperty('background-color',bandCol(bandIdx),'important')};step();bandCyc=setInterval(step,dur*1000)}
  else{b.style.transition='';if(cfg.bandc!=null)b.style.setProperty('background-color',bandCol(cfg.bandc),'important');else b.style.removeProperty('background-color')}}
bandApply();
const bpn=el('div');bpn.id='bpan';bpn.style.display='none';document.body.appendChild(bpn);
function bandBuild(){bpn.innerHTML='';
  const hd=el('div','sth');hd.appendChild(el('b','','Traka hadisa'));const x=el('button','stx','✕');x.onclick=()=>{bpn.style.display='none'};hd.appendChild(x);bpn.appendChild(hd);
  const sec=t=>{const h=el('div','rlh',t);h.style.fontWeight='700';h.style.opacity='1';h.style.marginTop='10px';bpn.appendChild(h)};
  sec('Brzina kretanja (1 – 5)');const sg=el('div','stt');
  BSP.forEach(o=>{const b=el('button',(+cfg.spd===o[2]?'on':''),o[1]);b.onclick=()=>{cfg.spd=o[2];save();startTicker();bandBuild()};sg.appendChild(b)});bpn.appendChild(sg);
  sec('Boja pozadine trake (100 boja)');const g=el('div','stg b100');
  const no=el('button','stn'+(cfg.bandc==null&&!cfg.bandcyc?' on':''),'Početna');no.onclick=()=>{delete cfg.bandc;cfg.bandcyc=0;save();bandApply();bandBuild()};g.appendChild(no);
  for(let i=0;i<100;i++){const b=el('button','sti'+(cfg.bandc===i&&!cfg.bandcyc?' on':''));b.style.background=bandCol(i);b.onclick=()=>{cfg.bandc=i;cfg.bandcyc=0;save();bandApply();bandBuild()};g.appendChild(b)}
  bpn.appendChild(g);
  sec('Boja se sama mijenja (prelazi iz boje u boju)');const cg=el('div','stt');
  [[0,'Isključeno'],[1,'Sporo'],[2,'Srednje'],[3,'Brzo']].forEach(o=>{const b=el('button',(+cfg.bandcyc||0)===o[0]?'on':'',o[1]);b.onclick=()=>{cfg.bandcyc=o[0];save();bandApply();bandBuild()};cg.appendChild(b)});bpn.appendChild(cg);
  tkSection(bpn,'band',false);
  sec('Hadisi na traci');
  const ta=el('textarea');ta.rows=5;ta.value=cfg.had||'';ta.style.cssText='width:100%;background:#fff1;color:#fff;border:1px solid #fff4;border-radius:8px;padding:6px';ta.onchange=()=>{cfg.had=ta.value;save();startTicker()};bpn.appendChild(ta);
  const bt=el('div','stt');
  const n1=el('button','','📖 Novi fajl s hadisima (zamijeni)');n1.onclick=()=>{if(confirm('Zamijeniti postojeće hadise novim fajlom ('+HAD_NOVI.split('\n').length+' hadisa)?')){cfg.had=HAD_NOVI;save();startTicker();bandBuild()}};bt.appendChild(n1);
  const n2=el('button','','➕ Dodaj novi fajl postojećim');n2.onclick=()=>{cfg.had=(cfg.had||'').trim()+'\n'+HAD_NOVI;save();startTicker();bandBuild()};bt.appendChild(n2);
  const n3=el('button','','📂 Učitaj svoj .txt fajl');const fi=el('input');fi.type='file';fi.accept='.txt,text/plain';fi.style.display='none';
  fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{cfg.had=String(r.result||'').replace(/\r/g,'');save();startTicker();bandBuild()};r.readAsText(f)};
  n3.onclick=()=>fi.click();bt.appendChild(n3);bt.appendChild(fi);bpn.appendChild(bt);
  bpn.appendChild(el('div','rlh','U fajlu svaki hadis ide u svoj red.'));
  bpn.style.display='block'}
$('band').addEventListener('click',()=>{if(!document.body.classList.contains('edit'))bandBuild()});


/* ================= FONT I BOJA SLOVA TRAKA (hadisi, temperatura) ================= */
const tkEl=el('style');document.head.appendChild(tkEl);
function tkApply(){const T=cfg.tk||{};let c='';
  const f=(sel,q)=>{if(!q)return;const r=[];if(q.fc!=null)r.push(`color:${sBoja(q.fc)}!important`);if(q.ff!=null)r.push(`font-family:${SFONTS[q.ff][1]}!important`);if(r.length)c+=`${sel}{${r.join(';')}}\n`};
  f('#bt,#bt i',T.band);f('#wt,#wt b,#wt u',T.wband);
  if(T.wband&&T.wband.bg!=null)c+=`#wband{background:${bandCol(T.wband.bg)}!important}\n`;
  tkEl.textContent=c}
tkApply();
function tkSection(box,key,withBg){cfg.tk=cfg.tk||{};const q=cfg.tk[key]=cfg.tk[key]||{};
  const sec=t=>{const h=el('div','rlh',t);h.style.fontWeight='700';h.style.opacity='1';h.style.marginTop='10px';box.appendChild(h)};
  const chg=()=>{save();tkApply()};
  if(withBg){sec('Boja pozadine trake (100 boja)');const g=el('div','stg b100');
    const no=el('button','stn'+(q.bg==null?' on':''),'Početna');no.onclick=()=>{delete q.bg;chg();tkRedo(box,key,withBg)};g.appendChild(no);
    for(let i=0;i<100;i++){const b=el('button','sti'+(q.bg===i?' on':''));b.style.background=bandCol(i);b.onclick=()=>{q.bg=i;chg();tkRedo(box,key,withBg)};g.appendChild(b)}box.appendChild(g)}
  sec('Boja slova (200 boja)');const g2=el('div','stg b100');
  const n2=el('button','stn'+(q.fc==null?' on':''),'Početna');n2.onclick=()=>{delete q.fc;chg();tkRedo(box,key,withBg)};g2.appendChild(n2);
  for(let i=0;i<200;i++){const b=el('button','sti'+(q.fc===i?' on':''));b.style.background=sBoja(i);b.onclick=()=>{q.fc=i;chg();tkRedo(box,key,withBg)};g2.appendChild(b)}box.appendChild(g2);
  sec('Font');const g3=el('div','stg ff');
  const n3=el('button','stn'+(q.ff==null?' on':''),'Početni');n3.onclick=()=>{delete q.ff;chg();tkRedo(box,key,withBg)};g3.appendChild(n3);
  SFONTS.forEach((o,i)=>{const b=el('button','sti'+(q.ff===i?' on':''),o[0]);b.style.fontFamily=o[1];b.onclick=()=>{q.ff=i;chg();tkRedo(box,key,withBg)};g3.appendChild(b)});box.appendChild(g3)}
function tkRedo(box,key,withBg){const y=box.scrollTop;if(box.id==='bpan'){bandBuild()}else{wbBuild()}box.scrollTop=y}
const wbp=el('div');wbp.id='wbpan';wbp.className='';wbp.style.display='none';document.body.appendChild(wbp);
function wbBuild(){wbp.innerHTML='';const hd=el('div','sth');hd.appendChild(el('b','','Traka temperature'));const x=el('button','stx','✕');x.onclick=()=>{wbp.style.display='none'};hd.appendChild(x);wbp.appendChild(hd);
  tkSection(wbp,'wband',true);wbp.style.display='block'}
$('wband').addEventListener('click',()=>{if(!document.body.classList.contains('edit'))wbBuild()});

/* ================= EZAN PO NAMAZU (red namaza → zadrži → 🔔 Ezan) ================= */
const ezp=el('div');ezp.id='ezpan';ezp.style.display='none';document.body.appendChild(ezp);
const ezs=el('button','ezstop','🔇 Ušutkaj ezan');ezs.style.display='none';ezs.onclick=()=>{try{AndroidIkona.ezanStop()}catch(e){}ezs.style.display='none'};document.body.appendChild(ezs);
setInterval(()=>{try{ezs.style.display=(window.AndroidIkona&&AndroidIkona.ezanSvira&&AndroidIkona.ezanSvira())?'block':'none'}catch(e){}},1000);
function ezBuild(){const r=cfg.rows.find(x=>x.id===window.selRid);if(!r)return;ezp.innerHTML='';
  const hd=el('div','sth');hd.appendChild(el('b','',r.label+' — ezan i najava'));const x=el('button','stx','✕');x.onclick=()=>{ezp.style.display='none'};hd.appendChild(x);ezp.appendChild(hd);
  [['ezan','🔊 Pusti ezan (Mišari Rašid)'],['obavijest','🔔 Samo obavijesti da je namaz'],['off','🔇 Ništa (bez ezana i obavijesti)']].forEach(o=>{const b=el('button','ezo'+((r.ezan||'off')===o[0]?' on':''),o[1]);b.onclick=()=>{r.ezan=o[0];save();ezBuild()};ezp.appendChild(b)});
  const l=el('label','ezc');const c=el('input');c.type='checkbox';c.checked=!!r.dova;c.onchange=()=>{r.dova=c.checked;save()};l.appendChild(c);l.appendChild(document.createTextNode(' Uči dovu poslije ezana'));ezp.appendChild(l);
  ezp.appendChild(el('div','rlh','Ezan i dova se uče i kad je aplikacija zatvorena. Dugme Stop u obavijesti ušutkava ezan.'));
  const sl=el('button','ezo','🔇 Ušutkaj ezan');sl.onclick=()=>{try{AndroidIkona.ezanStop()}catch(e){}};ezp.appendChild(sl);
  const t=el('button','ezo','▶ Isprobaj ezan sada');t.onclick=()=>{try{AndroidIkona.ezanTest(!!r.dova,r.id==='zora')}catch(e){alert('Nije dostupno u ovoj verziji')}};ezp.appendChild(t);
  const inf=el('div','rlh');try{inf.style.whiteSpace='pre-line';inf.textContent='Zakazano:\n'+AndroidIkona.ezanInfo()}catch(e){}ezp.appendChild(inf);
  /* NAJAVA: koliko je još do namaza */
  ezp.appendChild(el('hr'));
  ezp.appendChild(el('div','rlh','📢 Najava prije namaza ("15 minuta do '+r.label+'")'));
  const vl=el('label','ezc');const vc=el('input');vc.type='checkbox';vc.checked=!!cfg.voice;vc.onchange=()=>{cfg.voice=vc.checked;save()};vl.appendChild(vc);vl.appendChild(document.createTextNode(' Glasovne najave uključene (za sve namaze)'));ezp.appendChild(vl);
  const wi=el('input');wi.id='ezwarn';wi.placeholder='Minuta prije, npr. 15,5';wi.inputMode='numeric';wi.value=r.warn||'';wi.style.cssText='display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:10px;font-size:16px;border-radius:8px;border:1px solid #fff4;background:#fff1;color:#fff';
  wi.oninput=()=>{r.warn=wi.value;save()};ezp.appendChild(wi);
  ezp.appendChild(el('div','rlh','Upiši koliko minuta prije namaza da javi. Više vrijednosti odvoji zarezom (15,5 = javi 15 i 5 minuta prije). Prazno = bez najave.'));
  const al=el('label','ezc');const ac=el('input');ac.type='checkbox';ac.checked=!!r.atTime;ac.onchange=()=>{r.atTime=ac.checked;save()};al.appendChild(ac);al.appendChild(document.createTextNode(' Javi i kad nastupi vrijeme namaza'));ezp.appendChild(al);
  const ts=el('button','ezo','▶ Isprobaj najavu');ts.onclick=()=>{const w=parseInt(String(r.warn||'15').split(/[ ,;]+/)[0])||15;try{if(!warnVoice(r,w,null))speak(`${r.label} počinje za ${w} ${plural(w)}.`)}catch(e){}};ezp.appendChild(ts);
  ezp.style.display='block'}

/* ================= PRAVILA: boje/treperenje po vremenu namaza (po polju) ================= */
const RLDEF=k=>{if(k.startsWith('row:'))return{on:1,it:[{a:-15,b:0,col:'#1e9e4a',bl:0,tg:'bg'},{a:0,b:10,col:'#d32020',bl:0,tg:'bg'}]};
  if(k==='cd')return{on:1,it:[{a:-5,b:0,col:'#ff8c00',bl:0,tg:'bg'},{a:0,b:1,col:'#e01010',bl:2,tg:'bg'}]};
  return{on:0,it:[{a:-5,b:0,col:'#ff8c00',bl:0,tg:'bg'}]}};
const rlGet=k=>{cfg.rl=cfg.rl||{};return cfg.rl[k]||RLDEF(k)};
const rlSet=(k,v)=>{cfg.rl=cfg.rl||{};cfg.rl[k]=v;save()};
const rlEl=k=>k.startsWith('row:')?document.querySelector(`.rw[data-rid="${k.slice(4)}"]`):document.querySelector(SSEL[k]);
function rlTimes(k){const ts=[];if(typeof rows==='undefined'||!rows)return ts;
  if(k.startsWith('row:')){const x=rows.find(r=>String(r.r.id)===k.slice(4));if(x)ts.push(x.t-1440,x.t,x.t+1440)}
  else{rows.forEach(x=>ts.push(x.t-1440,x.t));(rows.tom||[]).forEach(x=>ts.push(x.t+1440))}
  return ts}
function rlKeys(){const ks=Object.keys(SSEL);if(typeof rows!=='undefined'&&rows)rows.forEach(x=>ks.push('row:'+x.r.id));return ks}
function rlRun(){let n;try{const t=nowD();n=t.getHours()*60+t.getMinutes()+t.getSeconds()/60}catch(e){return}
  const S=cfg.rl||{},ks=rlKeys();
  const seen=new Set(Object.keys(S).concat(ks.filter(k=>k.startsWith('row:')||k==='cd')));
  seen.forEach(k=>{const e=rlEl(k);if(!e)return;const r=rlGet(k);let hit=null;
    if(r.on){const ts=rlTimes(k);for(const it of r.it)if(ts.some(t=>n>=t+it.a&&n<t+it.b))hit=it}
    if(hit){const vis=!hit.bl||Math.floor(Date.now()/(500/hit.bl))%2===0;
      if(vis){if(hit.tg==='txt'){e.style.setProperty('color',hit.col,'important');e.style.removeProperty('background-color')}
        else{e.style.setProperty('background-color',hit.col,'important');e.style.removeProperty('color')}
        e.dataset.rlc=1}
      else{e.style.removeProperty('background-color');e.style.removeProperty('color')}}
    else if(e.dataset.rlc){e.style.removeProperty('background-color');e.style.removeProperty('color');delete e.dataset.rlc}})}
setInterval(rlRun,250);
const rlp=el('div');rlp.id='rlpan';rlp.style.display='none';document.body.appendChild(rlp);
function rlBuild(){const k=skey();if(!k)return;const r=JSON.parse(JSON.stringify(rlGet(k)));const sv=()=>{rlSet(k,r);rlRun()};
  rlp.innerHTML='';const hd=el('div','sth');hd.appendChild(el('b','',(cur==='row'?(window.selRname||'Namaz'):EN[cur]||'')+' — pravila boje'));
  const x=el('button','stx','✕');x.onclick=()=>{rlp.style.display='none'};hd.appendChild(x);rlp.appendChild(hd);
  const on=el('label','rlon');const cb=el('input');cb.type='checkbox';cb.checked=!!r.on;cb.onchange=()=>{r.on=cb.checked?1:0;sv()};on.appendChild(cb);on.appendChild(document.createTextNode(' Pravila uključena'));rlp.appendChild(on);
  rlp.appendChild(el('div','rlh','Vrijeme se računa od početka namaza: minus = prije namaza, plus = poslije. Npr. od −15 do 0 = 15 minuta prije; od 0 do 10 = 10 minuta nakon početka.'));
  r.it.forEach((it,i)=>{const row=el('div','rlr');
    const num=(lab,key)=>{const w=el('label','',lab);const n=el('input');n.type='number';n.step=1;n.value=it[key];n.onchange=()=>{it[key]=parseFloat(n.value)||0;sv()};w.appendChild(n);return w};
    row.appendChild(num('od (min)','a'));row.appendChild(num('do (min)','b'));
    const sw=el('button','rlc');sw.style.background=it.col;sw.onclick=()=>rlPick(c=>{it.col=c;sw.style.background=c;sv()});row.appendChild(sw);
    const tg=el('select');[['bg','pozadina'],['txt','slova']].forEach(o=>{const op=el('option','',o[1]);op.value=o[0];tg.appendChild(op)});tg.value=it.tg||'bg';tg.onchange=()=>{it.tg=tg.value;sv()};row.appendChild(tg);
    const bl=el('select');[[0,'bez treperenja'],[1,'treperi sporo'],[2,'treperi'],[4,'treperi brzo']].forEach(o=>{const op=el('option','',o[1]);op.value=o[0];bl.appendChild(op)});bl.value=it.bl||0;bl.onchange=()=>{it.bl=+bl.value;sv()};row.appendChild(bl);
    const del=el('button','rld','🗑');del.onclick=()=>{r.it.splice(i,1);sv();rlBuild()};row.appendChild(del);rlp.appendChild(row)});
  const add=el('button','rla','+ Dodaj pravilo');add.onclick=()=>{r.it.push({a:-5,b:0,col:'#ff8c00',bl:0,tg:'bg'});sv();rlBuild()};rlp.appendChild(add);
  const rs=el('button','rla','↺ Početna pravila');rs.onclick=()=>{cfg.rl=cfg.rl||{};delete cfg.rl[k];save();rlRun();rlBuild()};rlp.appendChild(rs);
  if(k.startsWith('row:')){const all=el('button','rla','Primijeni na sve namaze');all.onclick=()=>{rows.forEach(q=>{cfg.rl['row:'+q.r.id]=JSON.parse(JSON.stringify(r))});save();rlRun()};rlp.appendChild(all)}
  rlp.style.display='block'}
function rlPick(cb){const pk=el('div');pk.id='rlpick';const g=el('div','rlpg');
  for(let i=0;i<200;i++){const b=el('button');b.style.background=sBoja(i);b.onclick=()=>{cb(sBoja(i));pk.remove()};g.appendChild(b)}
  const c=el('button','rla','Zatvori');c.onclick=()=>pk.remove();pk.appendChild(g);pk.appendChild(c);document.body.appendChild(pk)}
window.rlBuild=rlBuild;

/* ================= RUČKE ZA VELIČINU SA SVIH STRANA (tap i drži na polje) ================= */
const RH=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];let rsD=null;
const rsBox=el('div');rsBox.id='rsBox';document.body.appendChild(rsBox);
RH.forEach(h=>{const d=el('div','rh');rsBox.appendChild(d);
  d.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();const k=cur,lh=rdv(h[0],h[1]);if(k==='row'){const e=rowEl();if(!e)return;cfg.rowsz=cfg.rowsz||{};cfg.rowy=cfg.rowy||{};const id=window.selRid,q=cfg.rowsz[id]=cfg.rowsz[id]||{sx:1,sy:1};rsD={row:id,sx:ev.clientX,sy:ev.clientY,lhx:lh[0],lhy:lh[1],q0:{sx:q.sx||1,sy:q.sy||1,y:cfg.rowy[id]||0},W:e.offsetWidth*(q.sx||1),H:e.offsetHeight*(q.sy||1)};try{d.setPointerCapture(ev.pointerId)}catch(x){}return}
    if(!EL[k])return;const e=EL[k](),q=pget(k);
    rsD={sx:ev.clientX,sy:ev.clientY,k,lhx:lh[0],lhy:lh[1],q0:{x:q.x,y:q.y,sx:q.sx||1,sy:q.sy||1},W:e.offsetWidth*q.s*(q.sx||1),H:e.offsetHeight*q.s*(q.sy||1),z0:k==='zikr'?{x:zk().x,y:zk().y}:null};
    try{d.setPointerCapture(ev.pointerId)}catch(x){}});
  d.addEventListener('pointermove',ev=>{if(!rsD)return;const t=rsD,q=t.row?cfg.rowsz[t.row]:pget(t.k),m=rdv(ev.clientX-t.sx,ev.clientY-t.sy);let cx=0,cy=0;
    if(t.lhx){const nw=Math.max(t.W*.2,t.W+t.lhx*m[0]);q.sx=Math.max(.15,Math.min(6,t.q0.sx*nw/t.W));cx=t.lhx*(nw-t.W)/2}
    if(t.lhy){const nh=Math.max(t.H*.2,t.H+t.lhy*m[1]);q.sy=Math.max(.15,Math.min(6,t.q0.sy*nh/t.H));cy=t.lhy*(nh-t.H)/2}
    if(t.row){cfg.rowy[t.row]=Math.round(t.q0.y+cy);const e=rowEl();if(e)e.style.transform=rowT(t.row)}
    else if(t.k==='zikr'){const u=probe.offsetWidth/100,z=zk();z.x=+(t.z0.x+cx/u).toFixed(2);z.y=+(t.z0.y+cy/u).toFixed(2);zkApply()}
    else{q.x=Math.round(t.q0.x+cx);q.y=Math.round(t.q0.y+cy);applyPos()}});
  const end=()=>{if(rsD){rsD=null;save()}};d.addEventListener('pointerup',end);d.addEventListener('pointercancel',end)});
const rowEl=()=>window.selRid!=null?document.querySelector(`.rw[data-rid="${window.selRid}"]`):null;
function rsPlace(){const ok=document.body.classList.contains('edit')&&(EL[cur]||(cur==='row'&&rowEl()));rsBox.style.display=ok?'block':'none';$('eset').style.display=((EL[cur]&&cur[0]!=='h')||cur==='row')?'':'none';$('est').style.display=(EL[cur]||cur==='row')?'':'none';$('eadd').style.display=cur==='clock'?'':'none';$('eru').style.display=(EL[cur]||cur==='row')?'':'none';$('eza').style.display=cur==='row'?'':'none';if(!document.body.classList.contains('edit')&&window.selStk==null){stp.style.display='none';rlp.style.display='none';ezp.style.display='none'}
  if(ok){const r=(cur==='row'?rowEl():EL[cur]()).getBoundingClientRect();RH.forEach((h,i)=>{const d=rsBox.children[i];d.style.left=Math.max(18,Math.min(innerWidth-18,r.left+r.width*(h[0]+1)/2))+'px';d.style.top=Math.max(18,Math.min(innerHeight-18,r.top+r.height*(h[1]+1)/2))+'px'})}
  requestAnimationFrame(rsPlace)}
rsPlace();
$('eza').onclick=()=>{if(cur==='row')ezBuild()};
$('eru').onclick=()=>{if(EL[cur]||cur==='row')rlBuild()};
$('est').onclick=()=>{if(EL[cur]||cur==='row')fstBuild()};
$('eset').onclick=()=>{let b;if(cur==='row')b=document.querySelector(`.rw[data-rid="${window.selRid}"] .kg`);else{const id={clock:'cg',date:'dg',cd:'kg',zikr:'xBism'}[cur];if(!id)return;b=$(id)}editOff();setTimeout(()=>b&&b.click(),60)};

/* ================= KRUŽIĆ SA SLIKOM ================= */
const circ=el('button','','＋');circ.id='xCirc';circ.setAttribute('aria-label','Slika u krugu');$('dw').appendChild(circ);
let circImg='';
function circShow(){circ.style.backgroundImage=circImg?`url("${circImg}")`:'';circ.classList.toggle('full',!!circImg)}
db('readonly',s=>s.get('krug')).then(v=>{circImg=v||'';circShow();stkMigrate()}).catch(()=>{});
/* cijela slika stane u krug: dijagonala slike = promjer kruga */
const circPick=()=>pickImg(im=>{const D=600,k=D/Math.hypot(im.width,im.height),c=el('canvas');c.width=c.height=D;const w=im.width*k,h=im.height*k;
  c.getContext('2d').drawImage(im,(D-w)/2,(D-h)/2,w,h);circImg=c.toDataURL('image/png');circShow();db('readwrite',s=>s.put(circImg,'krug')).catch(()=>alert('Sliku nije moguće sačuvati.'))});
const cp=panel('xKr','Slika u krugu');
body(cp).innerHTML='<div class="ch"><button id="krNew">📁 Izaberi drugu sliku</button><button id="krDel">Ukloni sliku</button></div>';
circ.onclick=e=>{e.stopPropagation();if(!circImg)circPick();else show(cp)};
$('krNew').onclick=()=>{shut(cp);circPick()};
$('krDel').onclick=()=>{circImg='';circShow();db('readwrite',s=>s.delete('krug'));shut(cp)};

/* ================= ROTACIJA I ŠIROKI RASPORED ================= */
let wasWide=null;
/* stariji Android (TV box) ne poznaje dvh, pa se mjere računaju ovdje u pikselima */
function units(w,h,wide){
  if(!w||!h)return;
  const root=document.documentElement.style,u=(wide?Math.min(w*.005,h*.009):Math.min(w*.01,h*.0056)).toFixed(3)+'px';
  root.setProperty('--W',w/100+'px');root.setProperty('--H',h/100+'px');
  document.body.style.setProperty('--u',u);$('night').style.setProperty('--u',u)}
function wideCheck(){
  const r=+cfg.rot||0,side=r===90||r===270,w=side?innerHeight:innerWidth,h=side?innerWidth:innerHeight,wide=w>h*1.15;
  document.body.classList.toggle('wide',wide);
  units(w,h,wide);
  if(wide!==wasWide){wasWide=wide;try{AndroidTTS.full(wide)}catch(x){}}
  try{fitClock()}catch(x){}}
const oldRot=applyRot;applyRot=()=>{oldRot();wideCheck()};
document.querySelectorAll('#mrb button').forEach(b=>b.addEventListener('click',()=>setTimeout(wideCheck,30)));
addEventListener('resize',wideCheck);
btn('xRot','Rotiraj ekran','⟳',$('cw')).onclick=e=>{e.stopPropagation();const r=+cfg.rot||0;
  if(innerWidth>innerHeight)cfg.rot=0;else cfg.rot=r===0?90:r===90?270:0;keep();applyRot()};
/* sat ne smije preći preko dugmadi */
fitClock=()=>{const c=$('clock'),k=(+cfg.csize||100)/100;c.style.fontSize=`calc(var(--u)*${19*k})`;
  const r=document.createRange();r.selectNodeContents(c);const q=r.getBoundingClientRect(),side=document.documentElement.classList.contains('r90')||document.documentElement.classList.contains('r270'),w=side?q.height:q.width,max=c.clientWidth*.74;
  if(w>max&&max>0)c.style.fontSize=`calc(var(--u)*${19*k*max/w})`};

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
const oldPlay=sndPlay;sndPlay=()=>{if(!playing()&&!$('xQ').classList.contains('on'))oldPlay()};
const oldDuck=duck;duck=()=>{oldDuck();pl.volume=.15;clearTimeout(plDuck);plDuck=setTimeout(()=>pl.volume=1,7000)};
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
btn('xAud','Ilahije i Kur’an','⚙',$('app')).onclick=e=>{e.stopPropagation();au.pause();auBuild();show(ap)};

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

/* ---------- izbornik ⋮ ---------- */
const mnu=$('mnu'),first=mnu.firstChild;
const item=(id,text,fn)=>{const b=el('button','',text);b.id=id;mnu.insertBefore(b,first);b.onclick=()=>{mnu.classList.remove('on');fn()}};
item('mMulk','📜  Sura Mulk',()=>mulk(67));
item('mJasin','📜  Sura Jasin',()=>mulk(36));
item('mKur','📖  <span style="font-family:Amiri,serif;font-size:1.3em">القرآن</span>',()=>{if(!window.QI)return alert('Tekst Kur’ana nije pronađen u aplikaciji.');au.pause();show(qp);index()});
window.vkOtvori=w=>{if(w==='kuran'&&window.QI){au.pause();show(qp);index()}};

/* ================= STIL POČETNE STRANE (raspored namaza i pozadine) ================= */
const LY=[['','Lista'],['k2','Dvije kolone'],['k3','Tri kolone'],['big','Velika vremena'],['mid','Vrijeme u sredini'],['zig','Cik-cak'],['pill','Odvojene kapsule']];
function stApply(){
  LY.forEach(x=>x[0]&&document.body.classList.toggle('ly-'+x[0],cfg.lay===x[0]));
  if(cfg.rgap==null)document.body.style.removeProperty('--rgap');else document.body.style.setProperty('--rgap',cfg.rgap)
  document.body.classList.toggle('rgap',cfg.rgap!=null)}
const st=panel('xSt','Stil početne strane','half');
function stBuild(){
  const b=body(st),y=st.querySelector('.bd').scrollTop,ph=window.BGI||[];
  b.innerHTML=`<h4>Raspored namaza</h4><div class="ch">${LY.map(x=>`<button data-l="${x[0]}" class="${(cfg.lay||'')===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
  <h4>Razmak između namaza: <span id="stGv">${cfg.rgap==null?1.2:cfg.rgap}</span></h4><input type="range" id="stG" min="0" max="5" step="0.2" value="${cfg.rgap==null?1.2:cfg.rgap}">
  <h4>Pozadine sa interneta</h4><div class="gr ph"><button data-p="" class="${cfg.bgimg?'':'on'}"><span>Bez slike</span></button>${ph.map((p,i)=>`<button data-p="${i}" class="${cfg.bgimg==='bg/'+p.f?'on':''}" style="background:url('bg/${p.f}') center/cover" aria-label="Pozadina ${i+1}"></button>`).join('')}</div>
  <label>Koliko da se slika vidi</label><input type="range" id="stOp" min="0" max="95" step="5" value="${95-cfg.bgo}">
  <h4>Ostali dizajni</h4><button class="b s" id="stDz" style="width:100%">Boje, arabeske, cvjetići, slova i oblici</button>
  <details style="margin-top:14px"><summary>Autori slika (Wikimedia Commons)</summary>${ph.map((p,i)=>`<p><small>${i+1}. ${esc(p.t.replace(/^File:/,''))} — ${esc(p.a||'nepoznat autor')} — ${esc(p.l)}</small></p>`).join('')}</details>`;
  st.querySelector('.bd').scrollTop=y;
  const set=o=>{Object.assign(cfg,o);keep();applyLook();stBuild()};
  b.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>set({lay:x.dataset.l}));
  b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{
    if(x.dataset.p==='')return set({bgimg:''});
    const p=ph[+x.dataset.p],pal=p.d?10:0;
    set({bgimg:'bg/'+p.f,pal,acc:PALS[pal][2].acc,sara:'none',bgo:p.d?35:55})});
  $('stG').oninput=e=>{cfg.rgap=+e.target.value;$('stGv').textContent=e.target.value;keep();stApply()};
  $('stOp').oninput=e=>{cfg.bgo=95-e.target.value;keep();setBg()};
  $('stDz').onclick=()=>{shut(st);dzBuild();show(dz)}}
const stb=el('button','b s','⚙ Stil početne strane');stb.id='xStBtn';stb.style.cssText='width:100%;margin:4px 0';
$('dat').querySelector('.box h3').after(stb);
stb.onclick=()=>{$('dclose').click();stBuild();show(st)};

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
{const b=el('button','','🎨  Izgled ikone aplikacije');b.id='mIk';$('mq').after(b);b.onclick=()=>{mnu.classList.remove('on');ikBuild();show(ikp)}}
{const b=el('button','','🔔  Izgled notifikacije (boje, slova, Kur’an)');b.id='mNt';$('mIk').after(b);b.onclick=()=>{mnu.classList.remove('on');
  const A=window.AndroidIkona;if(A&&A.notifikacije)A.notifikacije();else alert('Ovo radi samo u instaliranoj aplikaciji na telefonu.')}}
{const b=el('button','','🧩  Izgled vidžeta');b.id='mVz';$('mIk').after(b);b.onclick=()=>{mnu.classList.remove('on');
  const A=window.AndroidIkona;if(A&&A.vidzeti)A.vidzeti();else alert('Ovo radi samo u instaliranoj aplikaciji na telefonu.')}}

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
  $('rmZ').onchange=e=>{S.ring=e.target.checked;$('rmZ').closest('label').nextElementSibling.hidden=!S.ring};
  $('rmL').onclick=()=>{if(--S.vm<0){S.vm=11;S.vy--}re()};$('rmD').onclick=()=>{if(++S.vm>11){S.vm=0;S.vy++}re()};
  b.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{S.d=+x.dataset.d;S.m=S.vm;S.y=S.vy;b.querySelectorAll('[data-d].on').forEach(y=>y.classList.remove('on'));x.classList.add('on')});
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
{item('mRm','🎙  Snimanje zadataka',()=>{rmNew();rmBuild();show(rmp)});
  new MutationObserver(()=>{if(!rmp.classList.contains('on')&&window.AndroidRok){if(rmRec)rmStop();window.AndroidRok.stopPlay()}}).observe(rmp,{attributes:true})}

/* ---------- primjena ---------- */
const oldLook=applyLook;
applyLook=function(){oldLook();stApply();document.body.style.fontFamily=FF[cfg.xff||0][0]||'';zkApply();try{fitClock()}catch(x){}};
applyRot();applyLook();
})();
