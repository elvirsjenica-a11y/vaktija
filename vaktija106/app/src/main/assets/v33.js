/* Opcije iz Vaktije 33: izgled svakog polja, 3D slova, slike, pozadine, vidžeti */
(()=>{
const FN=["Inter Black", "Caladea Bold", "Carlito Bold", "DejaVu Sans Bold", "DejaVu Sans Cond Bold", "DejaVu Mono Bold", "DejaVu Serif Bold", "DejaVu Serif Cond Bold", "Free Mono Regular", "Free Sans Regular", "Free Serif Regular", "Lora Italic", "Poppins Bold", "Anonymous Pro Bold", "Anton Regular", "Archivo Black Regular", "Bitter Italic Light", "Cardo Bold", "Comic Relief Bold", "Crimson Bold", "DM Sans Italic Light", "Fira Sans Black", "Gelasio Italic", "Montserrat Italic Light", "Roboto Italic Light", "Source Sans Italic Light", "Liberation Mono Bold", "Liberation Sans Bold", "Liberation Narrow Bold", "Liberation Serif Bold", "LM Mono 10 Regular", "LM Roman 10 Bold", "LM Sans 10 Bold", "Adventor Bold", "Bonum Bold", "Chorus Regular", "Cursor Bold", "Heros Bold", "Heros Cond Bold", "Pagella Bold", "Schola Bold", "Termes Bold", "Inter Bold", "Caladea Bold Italic", "Carlito Bold Italic", "DejaVu Sans Bold Oblique", "DejaVu Sans Cond Bold Oblique", "DejaVu Mono Bold Oblique", "DejaVu Serif Bold Italic", "DejaVu Serif Cond Bold Italic", "Free Mono Bold", "Free Sans Bold", "Free Serif Bold", "Lora Italic Bold", "Poppins Bold Italic", "Anonymous Pro Bold Italic", "Bitter Italic", "Cardo Italic", "Comic Relief Regular", "Crimson Bold Italic", "DM Sans Italic", "Fira Sans Black Italic", "Gelasio Italic Bold", "Montserrat Italic", "Roboto Light", "Source Sans Italic", "Liberation Mono Bold Italic", "Liberation Sans Bold Italic", "Liberation Narrow Bold Italic", "Liberation Serif Bold Italic", "LM Mono Caps10 Regular", "LM Roman 10 Italic", "LM Sans 10 Regular", "Adventor Bold Italic", "Bonum Bold Italic", "Cursor Bold Italic", "Heros Bold Italic", "Heros Cond Bold Italic", "Pagella Bold Italic", "Schola Bold Italic", "Termes Bold Italic", "Inter Bold Italic", "Caladea Italic", "Carlito Italic", "DejaVu Sans Extra Light", "DejaVu Sans Cond Oblique", "DejaVu Mono Oblique", "DejaVu Serif Italic", "DejaVu Serif Cond Italic", "Free Mono Bold Oblique", "Free Sans Bold Oblique", "Free Serif Bold Italic", "Lora", "Poppins Italic", "Anonymous Pro Italic", "Bitter Italic Bold", "Cardo Regular", "Crimson Italic", "DM Sans Italic Bold", "Fira Sans Bold"];
const TEXTCOL=[];
for(let h=0;h<360;h+=30)for(const l of [18,32,48,64,80])TEXTCOL.push('hsl('+h+',75%,'+l+'%)');
for(let h=0;h<360;h+=18)TEXTCOL.push('hsl('+h+',90%,88%)');
['#000','#222','#444','#666','#888','#aaa','#ccc','#eee','#fff','#f5f5dc'].forEach(c=>TEXTCOL.push(c));
['#ffd700','#d4af37','#c9a227','#b8860b','#e6be8a','#cd7f32','#b87333','#c0c0c0','#8a9a5b','#0a7a42'].forEach(c=>TEXTCOL.push(c));
TEXTCOL.length=100;
const BGCOL=[];
for(let h=0;h<360;h+=30)for(const l of [14,28,45,65,85])BGCOL.push('hsl('+h+',65%,'+l+'%)');
for(let i=0;i<40;i++){const h1=(i*37)%360,h2=(h1+40+(i*23)%140)%360,l=i%2?'35%':'55%';
 BGCOL.push('linear-gradient('+(i*41%360)+'deg,hsl('+h1+',70%,'+l+'),hsl('+h2+',70%,'+(i%2?'20%':'72%')+'))')}
BGCOL.length=100;
/* ===== 100 šara i arabeski (10 oblika x 10 palete) ===== */
const PAL=[['#0b3d2e','#c9a227'],['#102a43','#e0c068'],['#6b1020','#f3e3c3'],['#111','#d4af37'],['#f7f3e6','#1f6b4a'],['#0e6e73','#f2ffff'],['#4a1f6e','#f3b6d6'],['#e8892b','#5b2a0c'],['#4b5563','#f3f4f6'],['#5b3a29','#f1dfc0']];
const GEO=[
'<path d="M14 14h36v36H14zM32 6l26 26-26 26L6 32z"/><circle cx="32" cy="32" r="6"/>',
'<path d="M32 4l24 14v28L32 60 8 46V18zM32 4V0M32 60v4M56 18l8-4M8 18L0 14M56 46l8 4M8 46l-8 4"/>',
'<circle cx="0" cy="0" r="16"/><circle cx="64" cy="0" r="16"/><circle cx="0" cy="64" r="16"/><circle cx="64" cy="64" r="16"/><circle cx="32" cy="32" r="16"/><circle cx="32" cy="0" r="16"/><circle cx="0" cy="32" r="16"/><circle cx="64" cy="32" r="16"/><circle cx="32" cy="64" r="16"/>',
'<path d="M32 4l28 28-28 28L4 32zM32 16l16 16-16 16-16-16z"/>',
'<circle cx="32" cy="20" r="12"/><circle cx="44" cy="32" r="12"/><circle cx="32" cy="44" r="12"/><circle cx="20" cy="32" r="12"/><circle cx="32" cy="32" r="4"/><circle cx="0" cy="0" r="6"/><circle cx="64" cy="0" r="6"/><circle cx="0" cy="64" r="6"/><circle cx="64" cy="64" r="6"/>',
'<circle cx="16" cy="16" r="4" fill="FG"/><circle cx="48" cy="16" r="4" fill="FG"/><circle cx="16" cy="48" r="4" fill="FG"/><circle cx="48" cy="48" r="4" fill="FG"/><circle cx="32" cy="32" r="2.5" fill="FG"/>',
'<path d="M0 20Q16 0 32 20T64 20M0 44Q16 24 32 44T64 44"/>',
'<path d="M0 44l16-16 16 16 16-16 16 16M0 16l16-16 16 16 16-16 16 16"/>',
'<path d="M32 10v44M10 32h44"/><rect x="2" y="2" width="8" height="8"/><rect x="54" y="2" width="8" height="8"/><rect x="2" y="54" width="8" height="8"/><rect x="54" y="54" width="8" height="8"/>',
'<path d="M0 32C16 32 24 20 32 2c8 18 16 30 32 30-16 0-24 12-32 30C24 44 16 32 0 32z"/>'];
function patUri(g,p){const bg=PAL[p][0],fg=PAL[p][1];
 const s='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="'+bg+'"/><g fill="none" stroke="'+fg+'" stroke-width="1.6">'+GEO[g].replace(/FG/g,fg)+'</g></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(s)}
const PATS=[];for(let p=0;p<10;p++)for(let g=0;g<10;g++)PATS.push(patUri(g,p));
const T3N=['Izvučeno','Duboko','Neon','Reljef','Retro','Zlatno','Ledeno','Vatreno','Duga','Obris','Duga sjena','Ugravirano'];
function lerpc(a,b,t){const p=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));const A=p(a),B=p(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
function stack(ang,dep,colfn){const a=ang*Math.PI/180,o=[];for(let i=1;i<=dep;i++)o.push(Math.round(Math.cos(a)*i*10)/10+'px '+Math.round(Math.sin(a)*i*10)/10+'px 0 '+colfn(i/dep));return o}
function t3css(t){ // {s,a,d,c}
 const dep=t.d,ang=t.a,col=t.c;let sh=[],stroke='0',tc=null;
 switch(t.s){
 case 0:sh=stack(ang,dep,k=>col);break;
 case 1:sh=stack(ang,dep*2,k=>lerpc(col,'#000000',k*.6));sh.push('0 '+dep+'px '+dep*1.5+'px #0008');break;
 case 2:sh=['0 0 4px #fff','0 0 10px '+col,'0 0 20px '+col,'0 0 36px '+col,'0 0 60px '+col];tc='#fff';break;
 case 3:sh=['-1px -1px 0 #fffc','1px 1px 0 #0009','2px 2px 4px #0006'];break;
 case 4:sh=stack(ang,dep,k=>['#e63946','#f4a261','#2a9d8f','#264653'][Math.min(3,Math.floor(k*4))]);break;
 case 5:sh=stack(ang,dep,k=>lerpc('#ffe27a','#8a6400',k));tc='#fff3c4';break;
 case 6:sh=stack(ang,dep,k=>lerpc('#e8fbff','#1b6ca8',k));sh.push('0 0 12px #8fd3ff');tc='#fff';break;
 case 7:sh=stack(ang,dep,k=>lerpc('#ffd23f','#b3120b',k));sh.push('0 0 18px #ff5a1f');tc='#fff2a8';break;
 case 8:sh=stack(ang,dep,k=>'hsl('+Math.round(k*300)+',90%,55%)');break;
 case 9:stroke='2px '+col;tc='transparent';sh=stack(ang,Math.max(2,dep/2),k=>col);break;
 case 10:sh=['0 0 0 transparent'];const a=ang*Math.PI/180;for(let i=2;i<=dep*2;i+=2)sh.push(Math.round(Math.cos(a)*i)+'px '+Math.round(Math.sin(a)*i)+'px '+Math.round(i/3)+'px rgba(0,0,0,'+(0.5-i/(dep*5)).toFixed(2)+')');break;
 case 11:sh=['1px 1px 0 #fffb','-1px -1px 1px #000a'];break;
 }
 return {sh:sh.join(','),stroke,tc}}
function starPts(n,ro,ri){const o=[];for(let i=0;i<2*n;i++){const a=(-90+i*180/n)*Math.PI/180,r=i%2?ri:ro;o.push((50+r*Math.cos(a)).toFixed(1)+'% '+(50+r*Math.sin(a)).toFixed(1)+'%')}return 'polygon('+o.join(',')+')'}
const SHAPES=[
 {n:'Pravougaonik',reset:1},{n:'Zaobljen',br:'18px'},{n:'Pilula',br:'999px'},{n:'Kvadrat',ar:1,br:'0'},{n:'Kvadrat zaobljen',ar:1,br:'22%'},{n:'Krug',ar:1,br:'50%'},{n:'Oval',br:'50%'},
 {n:'Luk gore (mihrab)',br:'50% 50% 0 0 / 100% 100% 0 0'},{n:'Luk dolje',br:'0 0 50% 50% / 0 0 100% 100%'},{n:'Luk lijevo',br:'50% 0 0 50% / 100% 0 0 100%'},{n:'Luk desno',br:'0 50% 50% 0 / 0 100% 100% 0'},{n:'List',br:'100% 0 100% 0'},
 {n:'Šiljasti luk',cp:'polygon(0 100%,0 42%,6% 30%,16% 19%,30% 9%,50% 0,70% 9%,84% 19%,94% 30%,100% 42%,100% 100%)',pad:'.7em 1.2em'},
 {n:'Šesterokut',cp:'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)',pad:'.4em 1.4em'},
 {n:'Osmerokut',cp:'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)',pad:'.5em 1em'},
 {n:'Romb',cp:'polygon(50% 0,100% 50%,50% 100%,0 50%)',pad:'.8em 1.8em'},
 {n:'Zvijezda 8',ar:1,cp:starPts(8,50,38),pad:'1.1em'},{n:'Zvijezda 6',ar:1,cp:starPts(6,50,36),pad:'1.1em'},{n:'Zvijezda 12',ar:1,cp:starPts(12,50,40),pad:'1.1em'},
 {n:'Oznaka',cp:'polygon(0 0,88% 0,100% 50%,88% 100%,0 100%)',pad:'.3em 1.3em .3em .6em'}];
const ROTP=[['Ravno',[0,0,0]],['Izometrijski lijevo',[-20,-30,0]],['Izometrijski desno',[-20,30,0]],['Odozgo',[45,0,0]],['Odozdo',[-45,0,0]],['Perspektiva lijevo',[0,-40,0]],['Perspektiva desno',[0,40,0]],['Nagnuto lijevo',[20,-25,-8]],['Nagnuto desno',[20,25,8]],['Poluokret',[0,60,0]],['Naslonjeno',[55,0,-12]],['Dijagonalno',[25,-30,-20]]];
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const V=()=>{const v=cfg.v33||(cfg.v33={});v.s=v.s||{};v.d=v.d||[];return v};
const keep=()=>{try{save();return true}catch(e){alert('Nema dovoljno prostora za pohranu.');return false}};

/* ---------- slike se čuvaju u bazi, jer su prevelike za obična podešavanja ---------- */
const slike={};
const baza=(mode,fn)=>new Promise((ok,no)=>{const q=indexedDB.open('v33',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onerror=()=>no(q.error);
  q.onsuccess=()=>{const d=q.result,t=d.transaction('s',mode),r=fn(t.objectStore('s'));t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onabort=()=>{d.close();no(t.error)}}});
const stavi=(k,v)=>{slike[k]=v;return baza('readwrite',s=>s.put(v,k)).catch(()=>alert('Sliku nije moguće sačuvati.'))};
const brisi=k=>{delete slike[k];baza('readwrite',s=>s.delete(k)).catch(()=>{})};
function izaberi(max,cb){const i=el('input');i.type='file';i.accept='image/*';i.style.display='none';document.body.appendChild(i);
  i.onchange=()=>{const f=i.files[0];i.remove();if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onerror=()=>alert('Ovu sliku nije moguće otvoriti.');
    im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=el('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      cb(c.toDataURL(/png|webp|gif/.test(f.type)?'image/png':'image/jpeg',.86))};im.src=r.result};r.readAsDataURL(f)};i.click()}

/* ---------- 100 šara: ista zbirka kao u Vaktiji 33 ---------- */
/* pozadina: {c:boja} {g:prelaz} {p:šara,z:veličina} {i:ključ slike} */
function pozadina(b){
  if(!b)return '';
  if(b.p!=null)return `background:url("${PATS[b.p]}") 0 0/${b.z||64}px repeat!important`;
  if(b.i)return slike[b.i]?`background:url("${slike[b.i]}") center/cover no-repeat!important`:'';
  if(b.g)return `background:${b.g}!important`;
  return b.c?`background:${b.c}!important`:''}

/* ---------- polja: [naziv, cijelo polje, brojevi, šta se okreće u prostoru] ---------- */
const POLJA={clock:['Sat','#cw',null,['#clock']],date:['Datum i dan','#dw','#dw .num',['#day','#dtxt']],cd:['Odbrojavanje','.cd','#cdt',['#cdl','#cdt']],
  zikr:['Kaligrafija iznad sata','.bism',null,null],band:['Traka s hadisima','#band',null,null],wband:['Traka s temperaturom','#wband',null,null]};
const polje=k=>{
  if(POLJA[k])return POLJA[k];
  if(k.startsWith('row:')){const r=`.rw[data-rid="${k.slice(4)}"]`;return ['Namaz: '+(window.selRname||'').replace(/^⚙\s*/,''),r,`${r}>span:nth-child(2),${r}>span:nth-child(3)`,[r+'>span']]}
  if(k.startsWith('d'))return ['Moj dodatak','#v3'+k,`#v3${k} .num`,[`#v3${k} .in3`]];
  return POLJA[k]};
const imaBr=k=>k!=='clock'&&!!polje(k)[2]&&!(nadji(k)&&!/\d/.test((nadji(k)||{}).t||''));
const nadji=k=>V().d.find(x=>x.k===k);
const svaki=(sel,rep)=>sel.split(',').map(x=>x+rep).join(',');

function izjave(q){ /* izgled slova za cijelo polje ili samo za brojeve */
  const a=[],t=q.t3&&t3css(q.t3);
  if(q.ff!=null)a.push(`font-family:vf${q.ff},Arial!important`);
  if(t&&t.tc)a.push(`color:${t.tc}!important`);else if(q.col)a.push(`color:${q.col}!important`);
  if(q.b!=null)a.push(`font-weight:${q.b?700:400}!important`);
  if(q.it)a.push('font-style:italic!important');
  if(q.up)a.push('text-transform:uppercase!important');
  if(q.ls)a.push(`letter-spacing:${q.ls}px!important`);
  if(t){a.push(`text-shadow:${t.sh||'none'}!important`);if(t.stroke!=='0')a.push(`-webkit-text-stroke:${t.stroke}!important`)}
  return a}
function okvir(q,dod,red){
  const a=[],b=pozadina(q.bg);if(b)a.push(b);
  const sh=q.sh!=null&&SHAPES[q.sh];
  if(sh){a.push(`border-radius:${sh.br||0}!important`);if(sh.cp)a.push(`clip-path:${sh.cp}!important`);
    if(sh.pad&&q.pad==null)a.push(`padding:${red?'0 13%':sh.pad}!important`);
    if(dod&&sh.ar)a.push('aspect-ratio:1/1!important','display:flex!important','align-items:center','justify-content:center')}
  if(q.rad!=null)a.push(`border-radius:${q.rad}px!important`);
  if(q.pad!=null)a.push(`padding:${q.pad}px ${Math.round(q.pad*1.6)}px!important`);
  if(q.bw)a.push(`border:${q.bw}px ${q.bs||'solid'} ${q.bc||'#c9a227'}!important`);
  if(q.sj)a.push(`box-shadow:0 ${Math.round(q.sj/3)}px ${q.sj}px #000a!important`);
  return a}
function css(){
  const S=V().s;let o='';
  for(const k in S){const f=polje(k);if(!f)continue;
    const a=S[k].a||{},n=S[k].n||{},root=f[1],w=izjave(a),dod=!!nadji(k);
    const kut=okvir(a,dod,k.startsWith('row:'));
    if(w.length||kut.length)o+=`${root}{${w.concat(kut).join(';')}}\n`;
    if(w.length){const p=w.map(x=>x.replace(/:(.*)!important/,':inherit!important'));o+=`${svaki(root,' *:not(button)')}{${p.join(';')}}\n`}
    if(a.al)o+=`${root}{text-align:${a.al}!important}\n`;
    if(k==='cd'&&(a.bg||a.sh!=null))o+='.cd::before{display:none!important}\n';
    if(k==='clock'&&(a.bg||a.sh!=null))o+='#cw::before{display:none!important}\n';
    if(f[2]){const wn=izjave(n).concat(okvir(n,false));
      if(wn.length){const s=f[2];o+=`${s.split(',').map(x=>'#app '+x).join(',')}{${wn.join(';')}}\n`;
        const wi=izjave(n);if(wi.length&&k==='cd')o+=`#app #cdt *{${wi.map(x=>x.replace(/:(.*)!important/,':inherit!important')).join(';')}}\n`}
      if(n.bg||n.rad!=null||n.bw||n.sh!=null)o+=`${f[2].split(',').map(x=>'#app '+x).join(',')}{${k==='date'||nadji(k)?'display:inline-block;':''}line-height:1.15}\n`;
      const r=n.t3&&n.t3.r;if(r&&(r[0]||r[1]||r[2]))o+=`${f[2]}{transform:${okret(r)};display:${k==='cd'?'block':'inline-block'}}\n`}
    const r=a.t3&&a.t3.r;
    if(r&&(r[0]||r[1]||r[2])){
      if(f[3])o+=`${f[3].join(',')}{transform:${okret(r)}${k==='date'?';display:block':''}}\n`;
      else if(k==='zikr')o+=`.bism{rotate:${osa(r)}}\n`}}
  const e=V().bg,b=pozadina(e);
  const v=V().veo==null?80:V().veo;
  if(b)o+=`#app{${b.replace('background:',`background:linear-gradient(color-mix(in srgb,var(--paper) ${v}%,transparent),color-mix(in srgb,var(--paper) ${v}%,transparent)),`).replace(/,(#[0-9a-f]+|hsl\([^)]*\))!important$/,',linear-gradient($1,$1)!important')}}\n#app>#bg,#app>#bgo,#bg,#bgo{display:none!important}\n`;
  return o}
const okret=r=>`perspective(700px) rotateX(${r[0]}deg) rotateY(${r[1]}deg) rotateZ(${r[2]}deg)`;
function osa(r){ /* tri okreta svedena na jednu osu, jer transform već koristi pomjeranje */
  const m=new DOMMatrix(`rotateX(${r[0]}deg) rotateY(${r[1]}deg) rotateZ(${r[2]}deg)`),c=Math.max(-1,Math.min(1,(m.m11+m.m22+m.m33-1)/2)),u=Math.acos(c)*180/Math.PI;
  const x=m.m23-m.m32,y=m.m31-m.m13,z=m.m12-m.m21;return (x||y||z)?`${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)} ${u.toFixed(2)}deg`:'none'}
const stil=el('style');document.head.appendChild(stil);
const primijeni=()=>{stil.textContent=css()};
const sacuvaj=()=>{primijeni();keep()};

/* brojevi u datumu dobijaju svoj omot, da mogu imati poseban izgled */
const brojke=s=>esc(s).replace(/\d+/g,m=>`<span class="num">${m}</span>`);
const dt=$('dtxt');
function omotaj(){const w=document.createTreeWalker(dt,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())if(/\d/.test(w.currentNode.data)&&!w.currentNode.parentNode.closest('.num'))L.push(w.currentNode);
  L.forEach(n=>{const s=el('span','',brojke(n.data));n.replaceWith(...s.childNodes)})}
new MutationObserver(omotaj).observe(dt,{childList:true,subtree:true,characterData:true});omotaj();

/* ---------- moji dodaci: 3D slova i slike ---------- */
const app=$('app');
function crtaj(d){
  let e=$('v3'+d.k);
  if(!e){e=el('div','v3d','<div class="in3"></div>');e.id='v3'+d.k;app.appendChild(e);vezi(d.k,e);EL[d.k]=()=>e;EN[d.k]=d.img?'Slika':'3D slova'}
  e.style.fontSize=`calc(var(--u)*${d.fs||9})`;
  e.firstChild.innerHTML=d.img?(slike[d.img]?`<img alt="" src="${slike[d.img]}" style="width:calc(var(--u)*${d.w||36})">`:''):brojke(d.t).replace(/\n/g,'<br>')}
function vezi(k,e){
  let g=null;
  e.addEventListener('contextmenu',v=>v.preventDefault());
  e.addEventListener('pointerdown',v=>{const q=pget(k),ed=document.body.classList.contains('edit');
    g={x:v.clientX,y:v.clientY,ox:q.x,oy:q.y,on:ed,t:setTimeout(()=>{if(g&&!g.m){editOn();esel(k);otvori(k);g=null}},600)};if(ed)esel(k);try{e.setPointerCapture(v.pointerId)}catch(x){}});
  e.addEventListener('pointermove',v=>{if(!g)return;if(!g.m&&Math.hypot(v.clientX-g.x,v.clientY-g.y)<8)return;
    if(!g.m){g.m=1;clearTimeout(g.t);if(!g.on){editOn();esel(k)}}
    const q=pget(k),[a,b]=rdv(v.clientX-g.x,v.clientY-g.y);q.x=Math.round(g.ox+a);q.y=Math.round(g.oy+b);applyPos()});
  const kraj=()=>{if(!g)return;clearTimeout(g.t);if(!g.m&&!g.on){editOn();esel(k)}g=null;keep()};
  e.addEventListener('pointerup',kraj);e.addEventListener('pointercancel',kraj)}
function dodaj(o){const v=V(),d=Object.assign({k:'d'+Date.now().toString(36)},o);v.d.push(d);
  if(!d.img)v.s[d.k]={a:{ff:o.ff!=null?o.ff:12,col:'#0a7a42',t3:o.t3||{s:[0,1,5,7,8][v.d.length%5],a:45,d:8,c:'#7a5a00',r:[0,0,0]}}};
  crtaj(d);sacuvaj();applyPos();editOn();esel(d.k);return d}
function ukloni(k){const v=V(),d=nadji(k);if(!d)return;if(d.img)brisi(d.img);brisi('p'+k);v.d=v.d.filter(x=>x!==d);delete v.s[k];delete cfg.pos[k];
  const e=$('v3'+k);cur='clock';delete EL[k];delete EN[k];if(e)e.remove();sacuvaj();zatvori();esel('clock')}

/* ---------- panel za jedno polje ---------- */
const ep=el('div','','<header><b></b><button data-del>🗑</button><button data-x>Gotovo ✔</button></header><div class="tabs"></div><div class="bd3"></div>');ep.id='v3p';document.body.appendChild(ep);
const TABS=[['font','🔤 Font'],['col','🎨 Boja slova'],['bg','🖼 Pozadina'],['pat','✨ Šare'],['sh','⬭ Oblik'],['t3','🧊 3D slova'],['bor','▭ Okvir']];
let tab='font',kk=null,br=false;
function otvori(k){kk=k;if(!imaBr(k))br=false;ep.classList.add('on');$('stpan').style.display='none';document.body.classList.add('v3on');crtajPanel()}
function zatvori(){ep.classList.remove('on');document.body.classList.remove('v3on');kk=null}
ep.querySelector('[data-x]').onclick=zatvori;
ep.querySelector('[data-del]').onclick=()=>{if(confirm('Ukloniti ovaj dodatak?'))ukloni(kk)};
ep.addEventListener('keydown',e=>e.stopPropagation());
const Q=()=>{const s=V().s,o=s[kk]=s[kk]||{};const p=br?'n':'a';return o[p]=o[p]||{}};
const T0=()=>({s:0,a:45,d:8,c:'#7a5a00',r:[0,0,0]});
function klizac(p,l,min,max,v,fn,j=''){const w=el('label','kl',`${l}: <span>${v}${j}</span>`),i=el('input');i.type='range';i.min=min;i.max=max;i.value=v;i.oninput=()=>{w.firstElementChild.textContent=i.value+j;fn(+i.value)};p.append(w,i)}
function boja(p,l,v,fn){const w=el('label','bo',l+' '),i=el('input');i.type='color';i.value=/^#[0-9a-f]{6}$/i.test(v||'')?v:'#c9a227';i.oninput=()=>fn(i.value);w.appendChild(i);p.appendChild(w)}
function mreza(p,n,cls,each){const g=el('div','g3 '+(cls||''));for(let i=0;i<n;i++){const b=el('button');g.appendChild(b);each(b,i)}p.appendChild(g);
  g.addEventListener('click',e=>{const b=e.target.closest('button');if(b){g.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on')}});return g}
const dugme=(p,t,fn,on)=>{const b=el('button',on?'d3 on':'d3',t);b.onclick=fn;p.appendChild(b);return b};
function crtajPanel(){
  const isRow=kk.startsWith('row:'),d=nadji(kk),B=ep.lastChild,tb=ep.querySelector('.tabs'),q=Q();
  ep.querySelector('b').textContent=polje(kk)[0];ep.querySelector('[data-del]').style.display=d?'':'none';
  tb.innerHTML='';TABS.forEach(([k,l])=>{const b=el('button',k===tab?'on':'',l);b.onclick=()=>{tab=k;crtajPanel()};tb.appendChild(b);if(k===tab)setTimeout(()=>{tb.scrollLeft=b.offsetLeft-40},0)});
  B.innerHTML='';B.scrollTop=0;
  const r=el('div','r3');B.appendChild(r);
  if(imaBr(kk)){dugme(r,'Cijelo polje',()=>{br=false;crtajPanel()},!br);dugme(r,'Samo brojevi',()=>{br=true;crtajPanel()},br)}
  if(isRow)dugme(r,'Isti stil za sve namaze',e=>{const src=V().s[kk];document.querySelectorAll('.rw').forEach(x=>V().s['row:'+x.dataset.rid]=JSON.parse(JSON.stringify(src||{})));sacuvaj();e.target.textContent='Gotovo ✔'});
  dugme(r,'↺ Početni izgled',()=>{delete V().s[kk];brisi('p'+kk);sacuvaj();crtajPanel()});
  if(EL[kk]&&!d||isRow)dugme(r,'Još: 200 boja, 300 3D stilova',()=>{const k=kk;zatvori();if(isRow)cur='row';else esel(k);window.fstBuild()});
  if(d&&!d.img){const i=el('textarea');i.rows=2;i.value=d.t;i.oninput=()=>{d.t=i.value;crtaj(d);keep()};B.appendChild(i);klizac(B,'Veličina slova',3,40,d.fs||9,v=>{d.fs=v;crtaj(d);keep()})}
  if(d&&d.img)klizac(B,'Širina slike',8,100,d.w||36,v=>{d.w=v;crtaj(d);keep()},'%');
  const set=o=>{Object.assign(q,o);sacuvaj()};
  if(tab==='font'){
    const w=el('div','r3');B.appendChild(w);
    [['<b>B</b>','b',1,0],['<i>I</i>','it',1,0],['AA','up',1,0]].forEach(([l,p])=>{const x=dugme(w,l,()=>{set({[p]:q[p]?0:1});x.classList.toggle('on',!!q[p])},!!q[p])});
    if(!br&&!isRow&&kk!=='band'&&kk!=='wband')[['⬅','left'],['↔','center'],['➡','right']].forEach(([l,v])=>dugme(w,l,()=>set({al:v})));
    klizac(B,'Razmak slova',-3,30,q.ls||0,v=>set({ls:v}));
    dugme(B,'Osnovni font',()=>{delete q.ff;sacuvaj();crtajPanel()});
    mreza(B,100,'f',(b,i)=>{b.className=q.ff===i?'on':'';b.style.fontFamily='vf'+i;b.innerHTML=`Sabah 5:26<small>${i+1}. ${FN[i]}</small>`;b.onclick=()=>set({ff:i})})}
  if(tab==='col'){
    dugme(B,'Osnovna boja',()=>{delete q.col;sacuvaj();crtajPanel()});
    mreza(B,100,'',(b,i)=>{b.className=q.col===TEXTCOL[i]?'on':'';b.style.background=TEXTCOL[i];b.onclick=()=>{set({col:TEXTCOL[i]})}});
    boja(B,'Bilo koja boja',q.col,v=>set({col:v}))}
  if(tab==='bg'||tab==='pat'){izborPozadine(B,()=>q.bg,b=>set({bg:b}),'p'+kk+(br?'n':''),tab);
    if(tab==='bg'){klizac(B,'Zaobljenost uglova',0,80,q.rad||0,v=>set({rad:v}));klizac(B,'Unutrašnji razmak',0,60,q.pad||0,v=>set({pad:v}))}}
  if(tab==='sh')mreza(B,SHAPES.length,'t',(b,i)=>{const s=SHAPES[i];b.className=q.sh===i?'on':'';b.innerHTML=`<i style="${s.br?'border-radius:'+s.br+';':''}${s.cp?'clip-path:'+s.cp:''}"></i><small>${s.n}</small>`;
      b.onclick=()=>{delete q.rad;if(s.reset){delete q.sh;sacuvaj()}else{if(!q.bg&&!q.bw)q.bg={c:'#c9a227'};set({sh:i})}}});
  if(tab==='t3'){
    const t=q.t3||T0(),up=o=>{q.t3=Object.assign(q.t3||T0(),o);sacuvaj()};
    dugme(B,'Isključi 3D',()=>{delete q.t3;sacuvaj();crtajPanel()});
    mreza(B,T3N.length,'t',(b,i)=>{const s=t3css({s:i,a:45,d:5,c:t.c});b.className=q.t3&&q.t3.s===i?'on':'';b.innerHTML=`<em style="text-shadow:${s.sh};${s.tc?'color:'+s.tc+';':''}${s.stroke!=='0'?'-webkit-text-stroke:'+s.stroke:''}">Aa 5</em><small>${T3N[i]}</small>`;b.onclick=()=>up({s:i})});
    B.appendChild(el('label','kl','Smjer dubine'));
    const S=[['↖',225],['↑',270],['↗',315],['←',180],['•',-1],['→',0],['↙',135],['↓',90],['↘',45]];
    mreza(B,9,'dir',(b,i)=>{b.textContent=S[i][0];b.onclick=()=>up(S[i][1]<0?{d:0}:{a:S[i][1],d:(q.t3&&q.t3.d)||8})});
    klizac(B,'Dubina',0,40,t.d,v=>up({d:v}));boja(B,'Boja dubine',t.c,v=>up({c:v}));
    if(kk!=='band'&&kk!=='wband'){B.appendChild(el('label','kl','Okret u prostoru (kao u Wordu)'));
      mreza(B,ROTP.length,'t',(b,i)=>{b.innerHTML=`<small>${ROTP[i][0]}</small>`;b.onclick=()=>{up({r:ROTP[i][1].slice()});crtajPanel()}});
      [['Nagib naprijed/nazad',70],['Okret lijevo/desno',70],['Rotacija',180]].forEach(([l,m],i)=>klizac(B,l,-m,m,(t.r||[0,0,0])[i],v=>{const r=((q.t3||t).r||[0,0,0]).slice();r[i]=v;up({r})},'°'))}}
  if(tab==='bor'){
    klizac(B,'Debljina okvira',0,16,q.bw||0,v=>set({bw:v}));
    const N=[['solid','Puna'],['double','Dvostruka'],['dashed','Crtice'],['dotted','Tačkice'],['ridge','Ispupčena'],['groove','Žlijeb'],['inset','Udubljena'],['outset','Izdignuta']];
    mreza(B,8,'t',(b,i)=>{b.className=q.bs===N[i][0]?'on':'';b.innerHTML=`<i style="background:none;border:5px ${N[i][0]} #c9a227"></i><small>${N[i][1]}</small>`;b.onclick=()=>set({bs:N[i][0],bw:q.bw||4})});
    boja(B,'Boja okvira',q.bc,v=>set({bc:v}));
    klizac(B,'Zaobljenost',0,80,q.rad||0,v=>set({rad:v}));klizac(B,'Sjena polja',0,40,q.sj||0,v=>set({sj:v}))}}
function izborPozadine(B,uzmi,stavljaj,kljuc,sta){
  const c=uzmi()||{};
  dugme(B,'Bez pozadine',()=>{stavljaj(null);B.querySelectorAll('.g3 .on').forEach(x=>x.classList.remove('on'))});
  if(sta!=='pat'){dugme(B,'📁 Moja slika',()=>izaberi(1100,async u=>{await stavi(kljuc,u);stavljaj({i:kljuc})}));
    mreza(B,100,'',(b,i)=>{const v=BGCOL[i],gr=v.indexOf('gradient')>0;b.className=(c.c||c.g)===v?'on':'';b.style.background=v;b.onclick=()=>stavljaj(gr?{g:v}:{c:v})});
    boja(B,'Bilo koja boja',c.c,v=>stavljaj({c:v}))}
  if(sta!=='bg'){let z=c.z||64;mreza(B,100,'',(b,i)=>{b.className=c.p===i?'on':'';b.style.background=`url("${PATS[i]}") 0 0/32px`;b.onclick=()=>stavljaj({p:i,z})});
    klizac(B,'Veličina šare',24,160,z,v=>{z=v;const n=uzmi();if(n&&n.p!=null)stavljaj({p:n.p,z})})}}

/* dugme „Stil“ u traci za uređivanje otvara ovaj panel */
$('est').onclick=()=>{const k=cur==='row'?(window.selRid!=null?'row:'+window.selRid:null):cur;if(k)otvori(k)};
const staro=$('eset').onclick;$('eset').onclick=()=>{if(nadji(cur))otvori(cur);else staro()};

/* ---------- namaz se pomjera i lijevo-desno ---------- */
rowT=id=>{const y=(cfg.rowy||{})[id]||0,x=(cfg.rowx||{})[id]||0,q=(cfg.rowsz||{})[id]||{};return `translate(${x}px,${y}px) scale(${q.sx||1},${q.sy||1})`};
rw.addEventListener('pointermove',v=>{if(!rd)return;cfg.rowx=cfg.rowx||{};if(rd.x0==null)rd.x0=cfg.rowx[rd.id]||0;
  cfg.rowx[rd.id]=Math.max(-400,Math.min(400,Math.round(rd.x0+rdv(v.clientX-rd.sx,v.clientY-rd.sy)[0])));rd.r.style.transform=rowT(rd.id)});
$('er').addEventListener('click',()=>{if(cur!=='row'||window.selRid==null)return;if(cfg.rowx)delete cfg.rowx[window.selRid];if(cfg.rowy)delete cfg.rowy[window.selRid];if(cfg.rowsz)delete cfg.rowsz[window.selRid];
  const r=document.querySelector(`.rw[data-rid="${window.selRid}"]`);if(r)r.style.transform=rowT(window.selRid);keep()});
$('s_editr').addEventListener('click',()=>{cfg.rowx={};keep()});

/* ---------- jedan dodir na polje otvara uređivanje ---------- */
let dod=null;
app.addEventListener('pointerdown',v=>{dod=null;const uredi=document.body.classList.contains('edit');
  const p=v.target.closest('#cw,#dw,.cd,.bism,.rw,.band,.v3d');
  if(uredi){if(!p)dod={van:1,x:v.clientX,y:v.clientY};return}
  if(cfg.v33&&cfg.v33.bez1)return;if(!p||p.classList.contains('v3d')||v.target.closest('button'))return;
  dod={p,x:v.clientX,y:v.clientY,t:Date.now()}},true);
app.addEventListener('pointerup',v=>{const g=dod;dod=null;if(!g||Math.hypot(v.clientX-g.x,v.clientY-g.y)>9)return;
  if(g.van){zatvori();editOff();return}
  if(Date.now()-g.t>450)return;
  holdCancel();const p=g.p;
  if(p.classList.contains('band')){setTimeout(()=>otvori(p.id),0);return}
  setTimeout(()=>{ /* tek poslije klika, da se polje ne otvori dva puta */
    editOn();if(p.classList.contains('rw')){const id=p.dataset.rid,r=document.querySelector(`.rw[data-rid="${id}"]`)||p;for(const n in EL)EL[n]().classList.remove('sel');cur='row';window.selRid=id;window.selRname=r.querySelector('b').textContent;r.classList.add('sel');
      $('et').textContent=window.selRname+' — povucite prstom gdje želite';$('ez').textContent=''}
    else esel(p.id==='cw'?'clock':p.id==='dw'?'date':p.classList.contains('cd')?'cd':'zikr')},0);
  p.addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true})},true);
const staroOff=editOff;editOff=()=>{staroOff();document.querySelectorAll('.rw.sel').forEach(x=>x.classList.remove('sel'));zatvori()};
$('edone').onclick=()=>editOff();

/* ---------- izbornik: opcije Vaktije 33 i vidžeti ---------- */
const op=el('div','dx','<header><b></b><button data-x aria-label="Zatvori">✕</button></header><div class="bd"><div class="in"></div></div>');op.id='v3o';document.body.appendChild(op);
op.querySelector('[data-x]').onclick=()=>op.classList.remove('on');op.addEventListener('keydown',e=>e.stopPropagation());
const naslov=t=>{op.querySelector('header b').textContent=t;const b=op.querySelector('.in');b.innerHTML='';op.classList.add('on');op.querySelector('.bd').scrollTop=0;return b};
function opcije(){
  const b=naslov('Opcije Vaktija 33'),h=t=>b.appendChild(el('h4','',t)),sek=()=>b.appendChild(el('div','v3sek'));
  h('Uredi polje');const u=el('div','ch');b.appendChild(u);
  const idi=(k)=>{op.classList.remove('on');if(!k.startsWith('row:')&&EL[k]){editOn();esel(k)}otvori(k)};
  for(const k in POLJA){if((k==='zikr'&&!cfg.bism)||(POLJA[k][1][0]==='#'&&$(POLJA[k][1].slice(1)).offsetParent===null))continue;const x=el('button','',POLJA[k][0]);x.onclick=()=>idi(k);u.appendChild(x)}
  document.querySelectorAll('.rw').forEach(r=>{const x=el('button','',r.querySelector('b').textContent);x.onclick=()=>{editOn();cur='row';window.selRid=r.dataset.rid;window.selRname=x.textContent;op.classList.remove('on');otvori('row:'+r.dataset.rid)};u.appendChild(x)});
  V().d.forEach(d=>{const x=el('button','',d.img?'🖼 Slika':esc(d.t.slice(0,18)));x.onclick=()=>idi(d.k);u.appendChild(x)});
  h('Dodaj 3D slova');const t=el('input');t.type='text';t.value='Elhamdulillah';t.maxLength=120;b.appendChild(t);
  const c=el('div','ch');c.style.marginTop='8px';b.appendChild(c);
  const nov=(l,fn)=>{const x=el('button','',l);x.onclick=fn;c.appendChild(x)};
  nov('➕ Dodaj na ekran',()=>{const s=t.value.trim();if(!s)return alert('Prvo upišite tekst.');op.classList.remove('on');dodaj({t:s})});
  nov('✉ Moj e-mail na ekran',()=>{op.classList.remove('on');dodaj({t:'elvirfijuljanin@hotmail.com',fs:4,ff:2,t3:{s:3,a:45,d:2,c:'#7a5a00',r:[0,0,0]}})});
  nov('🖼 Slika na ekran',()=>izaberi(900,async s=>{const k='s'+Date.now().toString(36);await stavi(k,s);op.classList.remove('on');dodaj({img:k,w:36})}));
  h('Jedan dodir');const l=el('label','v3c','<input type="checkbox"> Jedan dodir na polje otvara uređivanje i pomjeranje');l.firstChild.checked=!V().bez1;l.firstChild.onchange=e=>{V().bez1=!e.target.checked;keep()};b.appendChild(l);
  h('Pozadina ekrana: 100 boja i prelaza');izborPozadine(sek(),()=>V().bg,x=>{V().bg=x;sacuvaj()},'ekran','bg');
  h('Pozadina ekrana: 100 šara i arabeski');izborPozadine(sek(),()=>V().bg,x=>{V().bg=x;sacuvaj()},'ekran','pat');
  klizac(b,'Ublaži pozadinu ekrana (da se slova bolje vide)',0,95,V().veo==null?80:V().veo,x=>{V().veo=x;sacuvaj()},'%');
  h('Vraćanje');const z=el('button','b s','♻ Vrati početni izgled 10.6');z.style.width='100%';b.appendChild(z);
  z.onclick=()=>{if(!confirm('Ukloniti sve boje, fontove, šare, dodatke i pomjeranja?'))return;V().d.slice().forEach(d=>ukloni(d.k));Object.keys(slike).forEach(brisi);cfg.v33={};cfg.sty={};cfg.pos={};cfg.rowx={};cfg.rowy={};cfg.rowsz={};
    keep();location.reload()};
  b.appendChild(el('p','v3m','✉ elvirfijuljanin@hotmail.com'))}
function vidzeti(){
  const b=naslov('Vidžeti'),A=window.AndroidIkona;
  b.appendChild(el('p','','Dodirnite vidžet da ga dodate na početni ekran. Telefon će tražiti potvrdu. Boje, slova i oblik mijenjate poslije na samom vidžetu.'));
  if(!A||!A.popis){b.appendChild(el('p','','Ovo radi samo u instaliranoj aplikaciji na telefonu.'));return}
  let L=[];try{L=JSON.parse(A.popis())}catch(e){}
  const G=[['Uredljivi i kaligrafija',/Dvo$|Kal/],['Vremena namaza',/Mali|\$Red|Kvadrat|Srednji|Veliki/],['Preliv boja',/Duga|Zora|More/],['3D sa sekundama',/\$Dv/],['Prozirni',/\$Tv|Prozirni/],['Satovi',/Sat\d/],['Analogni satovi',/\$An/]];
  const x=el('button','b s','🧩 Izgled svih vidžeta (boja, oblik)');x.style.width='100%';x.onclick=()=>A.vidzeti();b.appendChild(x);
  G.forEach(([n,r])=>{const M=L.filter(w=>r.test(w[0]));L=L.filter(w=>!r.test(w[0]));if(!M.length)return;b.appendChild(el('h4','',n));const c=el('div','ch');b.appendChild(c);
    M.forEach(w=>{const y=el('button','','➕ '+esc(w[1]));y.onclick=()=>{if(!A.dodaj(w[0]))alert('Ovaj telefon ne dozvoljava dodavanje iz aplikacije. Držite prst na praznom mjestu početnog ekrana → Vidžeti → Vaktija 10.6.')};c.appendChild(y)})})}
const mnu=$('mnu'),stavka=(id,t,fn)=>{const b=el('button','',t);b.id=id;mnu.insertBefore(b,mnu.firstChild);b.onclick=()=>{mnu.classList.remove('on');fn()}};
{const v=$('mVz');if(v)v.remove()}
stavka('mVid','🧩  Vidžeti',vidzeti);stavka('mV33','✨  Opcije Vaktija 33',opcije);

const nazad=window.vkBack;
window.vkBack=()=>{if(ep.classList.contains('on')){zatvori();return 1}if(op.classList.contains('on')){op.classList.remove('on');return 1}if($('stpan').style.display==='block'){$('stpan').style.display='none';return 1}return nazad()};
const noc=nightOpen;nightOpen=()=>{if(!ep.classList.contains('on')&&!op.classList.contains('on'))noc()};

/* veća lista ilahija i učenje označenih sura otvaraju se iz zupčanika „Zvuk“ */
{const b=el('div','fld','<b>📂 Više ilahija i učača</b><small>Lista ilahija, označene sure, osam učača</small>'),x=el('button','','Otvori');b.appendChild(x);$('f_kur').after(b);x.onclick=()=>{$('aclose').click();$('xAud').click()}}

primijeni();lastKey='';try{tick()}catch(e){}
baza('readonly',s=>s.getAllKeys()).then(async K=>{for(const k of K||[])slike[k]=await baza('readonly',s=>s.get(k));V().d.forEach(crtaj);applyPos();primijeni()}).catch(()=>{V().d.forEach(crtaj);applyPos()});
})();
