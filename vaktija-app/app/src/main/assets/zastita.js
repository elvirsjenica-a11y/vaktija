/* Potpis iznad kaligrafije: ne pomjera se i ne brise; sakriva se samo sifrom. U kodu je samo otisak sifre. */
(()=>{
const MAIL='elvirfijuljanin@hotmail.com',SO='3c40fdb8d7b4f9e2',OT='75589d06d3033d3b7439d3275bc629d38abcf5382fd3ca5c7f866bc2f1a9ec4f',KRUG=20000,KEY='potpis';
const K=[],I=[];{let n=2;const fr=x=>((x-Math.floor(x))*4294967296)|0;while(K.length<64){let p=1;for(let i=2;i*i<=n;i++)if(n%i===0){p=0;break}if(p){if(I.length<8)I.push(fr(Math.sqrt(n)));K.push(fr(Math.cbrt(n)))}n++}}
const W=new Int32Array(64);
function sha(b){const L=b.length,N=((L+8>>6)+1)*64,m=new Uint8Array(N),v=new DataView(m.buffer);m.set(b);m[L]=128;v.setUint32(N-4,L*8);
  const H=I.slice(),r=(x,n)=>x>>>n|x<<32-n;
  for(let o=0;o<N;o+=64){for(let i=0;i<16;i++)W[i]=v.getInt32(o+i*4);
    for(let i=16;i<64;i++){const x=W[i-15],y=W[i-2];W[i]=W[i-16]+(r(x,7)^r(x,18)^x>>>3)+W[i-7]+(r(y,17)^r(y,19)^y>>>10)|0}
    let [a,b2,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){const t=h+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K[i]+W[i]|0,u=(r(a,2)^r(a,13)^r(a,22))+(a&b2^a&c^b2&c)|0;h=g;g=f;f=e;e=d+t|0;d=c;c=b2;b2=a;a=t+u|0}
    [a,b2,c,d,e,f,g,h].forEach((x,i)=>H[i]=H[i]+x|0)}
  const q=new Uint8Array(32),z=new DataView(q.buffer);H.forEach((x,i)=>z.setInt32(i*4,x));return q}
function tacna(s){let h=new TextEncoder().encode(SO+s.toLowerCase().replace(/[^a-z0-9]/g,''));for(let i=0;i<KRUG;i++)h=sha(h);return [...h].map(x=>x.toString(16).padStart(2,'0')).join('')===OT}
const get=()=>{try{return localStorage.getItem(KEY)==='0'}catch(e){return false}};
const css=document.createElement('style');css.textContent=`
#potpis{display:block;position:relative;z-index:6;margin:calc(var(--u)*-2.8) auto calc(var(--u)*2.2);padding:calc(var(--u)*.9) calc(var(--u)*2);background:none;border:0;font:500 calc(var(--u)*2.5)/1.2 Outfit,sans-serif;letter-spacing:.02em;color:var(--tx);opacity:.72;cursor:default;-webkit-user-select:none;user-select:none}
#potpis[hidden]{display:none}
#zas{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:#0009;padding:20px}
#zas.on{display:flex}
#zas form{width:100%;max-width:320px;background:var(--paper);color:var(--tx);border:1px solid var(--line);border-radius:18px;padding:20px;font:16px/1.4 Outfit,sans-serif;text-align:center;box-shadow:0 12px 40px #0008}
#zas b{display:block;font-size:20px}
#zas p{margin:6px 0 14px;font-size:14px;color:var(--tx)}
#zas input{width:100%;box-sizing:border-box;font:18px monospace;text-align:center;padding:12px;border-radius:12px;border:1px solid var(--mut);background:var(--card);color:var(--tx)}
#zas div{display:flex;gap:8px;margin-top:12px}
#zas button{flex:1;font:600 15px Outfit,sans-serif;min-height:48px;border-radius:12px;border:1px solid var(--mut);background:var(--card);color:var(--tx)}
#zas button[type=submit]{background:var(--tx);color:var(--paper);border-color:var(--tx)}
#zas button:disabled{opacity:.5}`;document.head.appendChild(css);
const p=document.createElement('button');p.id='potpis';p.type='button';p.textContent=MAIL;
document.querySelector('.top').prepend(p);
const d=document.createElement('div');d.id='zas';d.setAttribute('role','dialog');d.setAttribute('aria-label','Zaštićeno');
d.innerHTML=`<form><b>🔒 Zaštićeno</b><p id="zasP"></p><input type="password" id="zasI" autocomplete="off" autocapitalize="none" aria-label="Šifra" placeholder="Šifra"><div><button type="button" id="zasX">Zatvori</button><button type="submit" id="zasO"></button></div></form>`;
document.body.appendChild(d);
const $=i=>document.getElementById(i);let greske=0,cekaj=0;
const crtaj=()=>{p.hidden=get()};
const poruka=t=>$('zasP').textContent=t;
function otvori(){$('zasI').value='';$('zasO').textContent=get()?'Prikaži':'Sakrij';poruka(get()?'E-mail je sakriven. Šifra ga vraća.':'Ovo može sakriti samo vlasnik.');d.classList.add('on');$('zasX').focus()}
const zatvori=()=>d.classList.remove('on');
p.onclick=e=>{e.stopPropagation();otvori()};
['pointerdown','contextmenu'].forEach(t=>p.addEventListener(t,e=>e.stopPropagation()));
$('zasX').onclick=zatvori;d.addEventListener('click',e=>{e.stopPropagation();if(e.target===d)zatvori()});
['pointerdown','pointerup','pointermove'].forEach(t=>d.addEventListener(t,e=>e.stopPropagation()));
d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')zatvori()});
d.firstChild.onsubmit=e=>{e.preventDefault();const s=Math.ceil((cekaj-Date.now())/1000);
  if(s>0)return poruka('Previše pokušaja. Sačekaj '+s+' s.');
  if(!$('zasI').value.trim())return poruka('Upiši šifru.');
  const o=$('zasO');o.disabled=true;poruka('Provjeravam…');
  setTimeout(()=>{const ok=tacna($('zasI').value);o.disabled=false;$('zasI').value='';
    if(ok){greske=0;try{get()?localStorage.removeItem(KEY):localStorage.setItem(KEY,'0')}catch(x){}crtaj();zatvori()}
    else{if(++greske%5===0)cekaj=Date.now()+30000;poruka('Pogrešna šifra.')}},40)};
const nazad=window.vkBack;window.vkBack=()=>{if(d.classList.contains('on')){zatvori();return 1}return nazad?nazad():0};
const m=document.createElement('button');m.id='mPot';m.textContent='🔒  E-mail iznad kaligrafije';m.onclick=()=>{$('mnu').classList.remove('on');otvori()};
($('mNt')||$('mq')).after(m);
crtaj();
})();
