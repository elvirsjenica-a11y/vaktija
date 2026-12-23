/* Ramovi oko cijelog ekrana: 200 ukrasnih ramova (20 šara × 10 oblika), 100 3D funkcija.
   Dodir na ram otvara izbor. Sve se crta kao SVG po mjeri ekrana. */
(()=>{
const D=window.VKD;if(!D)return;
const {panel,show,shut,body,item,cfg,keep,B,primijeni,mnu,app}=D;
const P=Math.PI,sin=Math.sin,cos=Math.cos;

/* ---------- gornji rub: tačke (u,v), u 0..1 slijeva, v 0 = vrh, 1 = gdje luk počinje ---------- */
const bez=(p,n=26)=>{const o=[];for(let i=0;i<p.length-1;i+=3)for(let k=0;k<=n;k++){const t=k/n,s=1-t;o.push([0,1].map(j=>s*s*s*p[i][j]+3*s*s*t*p[i+1][j]+3*s*t*t*p[i+2][j]+t*t*t*p[i+3][j]))}return o};
const par=h=>h.concat(h.slice(0,-1).reverse().map(([u,v])=>[1-u,v]));
const elipsa=(n=60)=>Array.from({length:n+1},(_,i)=>{const a=P-P*i/n;return [.5+.5*cos(a),1-sin(a)]});
const OBLICI=[
 ['Lučni',.115,()=>elipsa()],
 ['Mihrab',.17,()=>par(bez([[0,1],[0,.55],[.2,.2],[.5,0]]))],
 ['Osmanski luk',.17,()=>par(bez([[0,1],[0,.62],[.08,.5],[.24,.44],[.38,.39],[.47,.24],[.5,0]]))],
 ['Potkovica',.16,()=>par([[0,1],[.05,1]].concat(bez([[.05,1],[-.03,.45],[.14,0],[.5,0]])))],
 ['Višelisni luk',.14,()=>{const n=9,o=[];for(let i=0;i<=180;i++){const t=i/180,a=P-P*t,r=.86+.14*Math.abs(sin(n*P*t));o.push([.5+.5*cos(a)*(t<.02||t>.98?1:r+.0),1-sin(a)*r])}o[0]=[0,1];o[180]=[1,1];return o}],
 ['Stepenasti',.12,()=>{const h=[],n=5;for(let i=0;i<n;i++){h.push([i*.085,1-i/n],[i*.085,1-(i+1)/n])}h.push([.5,0]);return par(h)}],
 ['Perzijski luk',.16,()=>par(bez([[0,1],[0,.6],[.03,.46],[.14,.37]]).concat([[.5,0]]))],
 ['Trolisni luk',.15,()=>par(bez([[0,1],[-.01,.55],[.1,.4],[.22,.55],[.2,.18],[.34,0],[.5,0]]))],
 ['Zaobljeni',0,null],
 ['Uvučeni uglovi',0,'uvuk'],
 ['Kupola',.2,()=>par(bez([[0,1],[0,.8],[.1,.78],[.2,.76],[.06,.42],[.36,.3],[.5,0]]))],
 ['Osmougaoni',0,'osmo']];

/* zatvorena linija rama, od donjeg lijevog ugla u krug */
function linija(ob,x0,y0,x1,y1,luk,r){
  const T=OBLICI[ob],w=x1-x0,pts=[],arc=(cx,cy,R,a,b)=>{for(let i=0;i<=10;i++){const t=(a+(b-a)*i/10)*P/180;pts.push([cx+R*cos(t),cy+R*sin(t)])}};
  r=Math.min(r,w/3);
  if(T[2]==='uvuk'){const q=Math.max(r,16);arc(x0,y1,q,0,-90);arc(x0,y0,q,90,0);arc(x1,y0,q,180,90);arc(x1,y1,q,270,180)}
  else if(T[2]==='osmo'){const q=Math.max(r,16);pts.push([x0+q,y1],[x0,y1-q],[x0,y0+q],[x0+q,y0],[x1-q,y0],[x1,y0+q],[x1,y1-q],[x1-q,y1])}
  else{arc(x0+r,y1-r,r,90,180);
    if(typeof T[2]==='function')T[2]().forEach(([u,v])=>pts.push([x0+u*w,y0+v*luk]));
    else{arc(x0+r,y0+r,r,180,270);arc(x1-r,y0+r,r,270,360)}
    arc(x1-r,y1-r,r,0,90)}
  pts.push(pts[0]);return pts}

/* hod po liniji: tačka na dužini s, pomjerena za t okomito (plus = prema sredini) */
function hod(pts,glat){
  const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const uk=L[L.length-1],N=Math.max(80,Math.round(uk/2)),X=[],Y=[];let j=0;
  for(let i=0;i<N;i++){const s=uk*i/N;while(L[j+1]<s)j++;const k=(s-L[j])/((L[j+1]-L[j])||1);X.push(pts[j][0]+(pts[j+1][0]-pts[j][0])*k);Y.push(pts[j][1]+(pts[j+1][1]-pts[j][1])*k)}
  const g=Math.max(1,Math.round(glat/(uk/N))),NX=[],NY=[];
  for(let i=0;i<N;i++){const a=(i-g+N)%N,b=(i+g)%N;let dx=X[b]-X[a],dy=Y[b]-Y[a];const m=Math.hypot(dx,dy)||1;NX.push(-dy/m);NY.push(dx/m)}
  const f=(s,t)=>{let q=((s/uk)%1+1)%1*N,i=Math.floor(q)%N,k=q-Math.floor(q),n=(i+1)%N;const m=(A)=>A[i]+(A[n]-A[i])*k;return [m(X)+m(NX)*t,m(Y)+m(NY)*t]};
  f.uk=uk;return f}

/* ---------- 20 šara: jedan komad, u 0..1 duž rama, v -1..1 poprijeko; s = linije, f = puni oblici ---------- */
const kr=(F,n=14)=>Array.from({length:n+1},(_,i)=>F(i/n));
const krug=(u,v,ru,rv,n=14)=>kr(t=>[u+ru*cos(2*P*t),v+rv*sin(2*P*t)],n);
const list=(u,v,a,d,s,k)=>{const o=[];for(const z of [1,-1])for(let i=0;i<=7;i++){const t=z>0?i/7:1-i/7,w=s*sin(P*Math.pow(t,.75))*z;o.push([u+(d*t*cos(a)-w*sin(a))/k,v+d*t*sin(a)+w*cos(a)])}return o};
const spir=(u,v,r,a,kraj,k,sm=1)=>kr(t=>{const q=a+sm*kraj*t,R=r*(1-t*.86);return [u+R*cos(q)/k,v+R*sin(q)]},20);
const zvj=(u,v,R,r,n,k,a0=0)=>Array.from({length:2*n+1},(_,i)=>{const q=a0+P*i/n,R1=i%2?r:R;return [u+R1*cos(q)/k,v+R1*sin(q)]});
const SARE=[
 /* naziv, stil, dužina komada u odnosu na poluširinu, crtež(k) */
 ['Turska lala','T',2.4,k=>({s:[[[0,-.8],[1,-.8]]],f:[[[.5,-.7],[.36,-.45],[.24,-.1],[.2,.8],[.36,.25],[.5,.95],[.64,.25],[.8,.8],[.76,-.1],[.64,-.45],[.5,-.7]],list(.5,-.8,.5,1,.14,k),list(.5,-.8,P-.5,1,.14,k)]})],
 ['Rumi arabeska','A',4,k=>({s:[kr(t=>[t,.55*sin(2*P*t)],24),spir(.25,.05,.52,-P/2,4.6,k),spir(.75,-.05,.52,P/2,4.6,k)],f:[list(.02,0,-.9,1,.24,k),list(.52,0,.9,1,.24,k),krug(.25,.05,.13/k,.13),krug(.75,-.05,.13/k,.13)]})],
 ['Osmokraka zvijezda','I',2.6,k=>({s:[zvj(.5,0,.98,.74,8,k,P/8),[[0,0],[.5-.98/k,0]],[[.5+.98/k,0],[1,0]]],f:[zvj(.5,0,.58,.3,8,k),krug(0,0,.2/k,.2),krug(1,0,.2/k,.2)]})],
 ['Krivudava loza','K',4,k=>({s:[kr(t=>[t,.6*sin(2*P*t)],24),spir(.42,-.55,.32,P,5,k),spir(.92,.55,.32,P,5,k,-1)],f:[list(.13,.42,-1.2,1.05,.2,k),list(.25,.6,.35,.9,.17,k),list(.63,-.42,1.2,1.05,.2,k),list(.75,-.6,-.35,.9,.17,k)]})],
 ['Kufi meandar','A',2.6,()=>({s:[[[0,.85],[0,-.85],[.8,-.85],[.8,.45],[.3,.45],[.3,-.25],[.55,-.25]],[[0,.85],[1,.85]]],f:[]})],
 ['Osmanski karanfil','T',2.6,k=>({s:[[[0,-.85],[1,-.85]]],f:[-1.05,-.52,0,.52,1.05].map(a=>list(.5,-.6,P/2+a,1.5-.35*Math.abs(a),.19,k)).concat([krug(.5,-.62,.24/k,.24)])})],
 ['Polumjesec i zvijezda','I',3.2,k=>({s:[],f:[kr(t=>{const a=.75+(2*P-1.5)*t;return [.33+.85*cos(a)/k,.85*sin(a)]},18).concat(kr(t=>{const a=2*P-.95-(2*P-1.9)*t;return [.33+(.25+.62*cos(a))/k,.66*sin(a)]},16)),zvj(.72,0,.52,.2,5,k,P/2),]})],
 ['Pletenica','K',2.4,()=>({s:[kr(t=>[t,.8*sin(2*P*t)],20),kr(t=>[t,-.8*sin(2*P*t)],20)],f:[]})],
 ['Girih mreža','I',2.4,()=>({s:[[[0,0],[.25,.95],[.75,.95],[1,0]],[[0,0],[.25,-.95],[.75,-.95],[1,0]],[[.25,.95],[.5,0],[.75,.95]],[[.25,-.95],[.5,0],[.75,-.95]]],f:[[[.36,0],[.5,.36],[.64,0],[.5,-.36],[.36,0]]]})],
 ['Trostruki uvojak','K',3,()=>({s:[0,1,2].map(i=>kr(t=>[t,.8*sin(2*P*(t+i/3))],22)),f:[]})],
 ['Buta kapljica','O',2.2,k=>({s:[spir(.45,-.2,.3,0,5,k)],f:[kr(t=>{const a=2*P*t,r=.62*(1+.1*sin(a));return [.45+r*cos(a)/k*(1-.0),-.3+r*sin(a)]},14).filter((p,i)=>i<2||i>5).concat([]),[[.45-.2/k,.25],[.45+.62/k,-.1],[.45+.85/k,.95],[.45+.25/k,.62],[.45-.2/k,.25]]]})],
 ['Džamijski lukovi','T',1.7,()=>({s:[[[.06,-.9],[.06,.1]].concat(bez([[.06,.1],[.06,.55],[.3,.7],[.5,.98]],8),bez([[.5,.98],[.7,.7],[.94,.55],[.94,.1]],8),[[.94,-.9]]),[[0,-.9],[1,-.9]]],f:[krug(.5,-.15,.16,.3)]})],
 ['Spirale','K',2.6,k=>({s:[bez([[0,-.75],[.3,-.8],[.95,-.95],[.95,.05]],14).concat(spir(.95-.62/k,.05,.62,0,6.2,k)),[[0,-.75],[1,-.75]]],f:[]})],
 ['Uže','O',1,()=>({s:[bez([[0,-.9],[.2,-.1],[.8,.1],[1,.9]],10),[[0,-.9],[1,-.9]],[[0,.9],[1,.9]]],f:[]})],
 ['Krune','T',1.8,()=>({s:[],f:[[[.02,-.95],[.02,-.2],[.2,-.2],[.2,.1],[.1,.35],[.3,.4],[.5,1],[.7,.4],[.9,.35],[.8,.1],[.8,-.2],[.98,-.2],[.98,-.95],[.02,-.95]]]})],
 ['Arapski rombovi','A',2,k=>({s:[[[0,0],[.5,.95],[1,0],[.5,-.95],[0,0]]],f:[zvj(.5,0,.55,.24,4,k)]})],
 ['Palmete','O',2.6,k=>({s:[kr(t=>[t,-.9+.5*sin(P*t)],10)],f:[-1.3,-.7,0,.7,1.3].map(a=>list(.5,-.45,P/2+a,1.42-.42*Math.abs(a),.14,k)).concat([list(0,-.9,P/2,.9,.14,k)])})],
 ['Biseri','O',2.2,k=>({s:[krug(.5,0,.8/k,.8,18)],f:[krug(.5,0,.42/k,.42),krug(0,0,.2/k,.2),krug(1,0,.2/k,.2)]})],
 ['Dupli cik-cak','A',1.6,()=>({s:[[[0,-.2],[.5,.9],[1,-.2]],[[0,-.9],[.5,.2],[1,-.9]]],f:[]})],
 ['Oblaci (čintemani)','T',3.4,k=>({s:[kr(t=>[.05+.9*t,-.62+.3*sin(4*P*t)],20)],f:[krug(.5,.62,.3/k,.3),krug(.5-.42/k,.0,.3/k,.3),krug(.5+.42/k,.0,.3/k,.3),krug(0,.35,.2/k,.2),krug(1,.35,.2/k,.2)]})],
 ['Obična linija','',0,null],['Dvostruka linija','',0,null]];
const STIL={T:'Turski',A:'Arapski',I:'Islamski',K:'Krivudavi',O:'Orijentalni'};
/* redoslijed: svaki red druga šara i drugi oblik */
const RAM=[];for(let i=0;i<200;i++)RAM.push([(i%20),(Math.floor(i/20)+i%20)%10]);

/* ---------- boje: glavna, druga ---------- */
const BOJE=[['#d4af37','#0b3d2e'],['#c9a227','#5a1020'],['#f1d06a','#10264d'],['#b87333','#2b1a10'],['#c0c7cf','#1b2733'],['#ffffff','#1f9d7a'],['#1f9d7a','#fff3d0'],['#0d8bd9','#ffffff'],['#1f4fbf','#f1d06a'],['#11998e','#f7ecc9'],
 ['#b8325c','#ffe3ea'],['#c62828','#fff3d0'],['#7a1f2b','#d4af37'],['#6a3fbf','#f1d06a'],['#b0309a','#ffffff'],['#e65100','#fff1d6'],['#6d4c41','#f3e2c7'],['#00838f','#d9f6f2'],['#2e7d32','#f1d06a'],['#000000','#d4af37'],['#37474f','#cfd8dc'],['#ff5e8a','#2b0a1a'],['#39ff14','#06210a'],['#00e5ff','#031c2b']];
const hx=c=>{c=String(c||'').trim();if(/^#[0-9a-f]{3}$/i.test(c))c='#'+[...c.slice(1)].map(x=>x+x).join('');return /^#[0-9a-f]{6}$/i.test(c)?c:'#1f9d7a'};
const mij=(a,b,k)=>{a=hx(a);b=hx(b);return '#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('')};

/* ---------- 100 3D funkcija: 10 vrsta × 10 pravaca ---------- */
const TRI=['Izdignut','Urezan','Duga sjena','Reljef','Lebdi u zraku','Neonski sjaj','Dvobojni blok','Slojevi','Staklo','Metal'];
const PRAV=[['↘',1,1],['↓',0,1],['↙',-1,1],['←',-1,0],['↖',-1,-1],['↑',0,-1],['↗',1,-1],['→',1,0],['⤢ ka sredini','z',-1],['⤡ prema vani','z',1]];
const triIme=i=>TRI[Math.floor(i/10)]+' '+PRAV[i%10][0];

let br=0;
/* cijeli crtež rama za zadanu veličinu */
function svg(o,w,h,mj=1){
  const id='rm'+(++br),pol=o.sir*mj,od=o.od*mj+pol+1,S=SARE[o.sara],tl=OBLICI[o.oblik],luk=tl[1]?o.luk*mj:0;
  const f=hod(linija(o.oblik,od,od,w-od,h-od,luk,Math.max(o.ugao*mj,pol*.6)),pol*1.1);
  const q=n=>n.toFixed(1);
  const put=(F)=>{let s='';for(let i=0,n=Math.round(f.uk/3);i<n;i++){const p=f(f.uk*i/n,F);s+=(i?'L':'M')+q(p[0])+' '+q(p[1])}return s+'Z'};
  let L='',Pn='';const deb=o.deb*mj;
  if(S[3]){
    const k=S[2]*100/o.gust,n=Math.max(8,Math.round(f.uk/(pol*k))),d=f.uk/n,C=S[3](k),amp=pol*(o.rub?.74:.98);
    const crt=(p,z,i)=>{let s='';p.forEach(([u,v],m)=>{const a=f((i+u)*d,v*amp);s+=(m?'L':'M')+q(a[0])+' '+q(a[1])});return s+(z?'Z':'')};
    for(let i=0;i<n;i++){C.s.forEach(p=>L+=crt(p,0,i));C.f.forEach(p=>Pn+=crt(p,1,i))}
  }else if(S[0]==='Dvostruka linija')L=put(-pol*.6)+put(pol*.6);
  const rub=o.rub&&S[3]?put(-pol*.97)+put(pol*.97):'';
  const obl=`<g id="${id}">${S[0]==='Obična linija'?`<path d="${put(0)}" fill="none" stroke-width="${q(pol*1.1)}"/>`:''}${L?`<path d="${L}" fill="none" stroke-width="${q(deb*(S[3]?1:1.6))}" stroke-linejoin="round" stroke-linecap="round"/>`:''}${Pn?`<path d="${Pn}" stroke-width=".3" stroke-linejoin="round"/>`:''}${rub?`<path d="${rub}" fill="none" stroke-width="${q(deb*.9)}"/>`:''}</g>`;
  const c1=o.c1,c2=o.c2,c3=o.c3||mij(c1,'#000000',.6),use=(c,dx=0,dy=0,x='')=>`<use href="#${id}" fill="${c}" stroke="${c}" ${dx||dy?`transform="translate(${q(dx)} ${q(dy)})"`:''} ${x}/>`;
  let ispod='',iznad='',gl=c1,def='',css='';
  if(o.tri!=null){
    const v=Math.floor(o.tri/10),pr=PRAV[o.tri%10],dub=o.dub*mj;
    const pom=(c,z,x='')=>pr[1]==='z'?`<use href="#${id}" fill="${c}" stroke="${c}" transform="translate(${q(w/2)} ${q(h/2)}) scale(${(1+pr[2]*2*z/w).toFixed(4)} ${(1+pr[2]*2*z/h).toFixed(4)}) translate(${q(-w/2)} ${q(-h/2)})" ${x}/>`:use(c,pr[1]*z*.75,pr[2]*z*.75,x);
    const n=Math.max(2,Math.min(9,Math.ceil(dub))),niz=(F)=>{let s='';for(let i=n;i>=1;i--)s+=F(i/n,dub*i/n);return s};
    const sj=mij(c1,'#ffffff',.65);
    if(v===0)ispod=niz((t,z)=>pom(mij(c3,'#000000',t*.35),z));
    if(v===1){ispod=pom('#ffffff',dub*.28,'opacity=".75"')+pom('#000000',-dub*.28,'opacity=".8"');gl=mij(c1,'#000000',.12)}
    if(v===2)ispod=niz((t,z)=>pom('#000000',z*1.6,`opacity="${(.34*(1-t)+.06).toFixed(2)}"`));
    if(v===3){ispod=pom(c3,dub*.4)+pom(sj,-dub*.22);gl='G'}
    if(v===4)css=pr[1]==='z'?`filter:drop-shadow(0 0 ${q(dub*.5)}px #000b)`:`filter:drop-shadow(${q(pr[1]*dub*.9)}px ${q(pr[2]*dub*.9)}px ${q(dub*.35)}px #000a)`;
    if(v===5){ispod=pom(mij(c1,'#000000',.45),dub*.5,'opacity=".7"');gl=mij(c1,'#ffffff',.55);css=`filter:drop-shadow(0 0 ${q(1+dub*.12)}px ${c1}) drop-shadow(0 0 ${q(2+dub*.45)}px ${c1})`}
    if(v===6)ispod=niz((t,z)=>pom(t>.5?c3:c2,z));
    if(v===7)ispod=[1,.66,.33].map(t=>pom(t>.8?c3:t>.5?c2:mij(c1,c2,.4),dub*t*1.25,`opacity="${(1.05-t*.5).toFixed(2)}"`)).join('');
    if(v===8){ispod=pom('#000000',dub*.55,'opacity=".3"');iznad=pom('#ffffff',-dub*.12-.4,'opacity=".55"');gl='P'}
    if(v===9){ispod=niz((t,z)=>pom(mij(c3,'#000000',.2+t*.4),z*.7));gl='M'}
  }
  const st=(L)=>L.map(([a,c])=>`<stop offset="${a}%" stop-color="${c}"/>`).join('');
  let glavni=gl;
  if(gl==='G'||gl==='M'){const l=mij(c1,'#ffffff',.6),t=mij(c1,'#000000',.4);
    def=`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${q(w*.5)}" y2="${q(w*.5)}" spreadMethod="reflect">${st(gl==='G'?[[0,l],[50,c1],[100,t]]:[[0,t],[18,c1],[30,'#ffffff'],[42,c1],[60,t],[78,c1],[88,l],[100,t]])}</linearGradient>`;glavni=`url(#${id}g)`}
  const lice=gl==='P'?use(c1,0,0,'opacity=".62"'):use(glavni);
  const traka=o.pod&&SARE[o.sara][0]!=='Obična linija'?`<path d="${put(0)}" fill="none" stroke="${c2}" stroke-width="${q(pol*2)}"/>`:'';
  const uglovi=o.ug?`<path fill-rule="evenodd" fill="${c2}" d="M0 0H${w}V${h}H0Z${put(0)}"/>`:'';
  return {html:`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="${css}" aria-hidden="true"><defs>${def}${obl}</defs>${uglovi}${traka}${ispod}${lice}${iznad}</svg>`,dodir:put(0)}}

/* ---------- podešavanja ---------- */
const POC={sara:3,oblik:0,sir:9,deb:1.4,od:2,luk:95,gust:100,ugao:18,rub:1,pod:0,ug:0,c1:'#d4af37',c2:'#0b3d2e',c3:'',tri:0,dub:4,nx:0,ny:0,op:100};
const R=()=>cfg.ram2;
const naslijedi=()=>getComputedStyle(app).getPropertyValue('--acc').trim();
/* dosadašnji ram oko aplikacije prelazi u novi, istog izgleda, da se i on može dodirnuti */
if(!cfg.ram2&&B.okvir){const M={luk:[0,21-1],tanki:[8,20],debeli:[8,20],dupli:[8,21],zlatni:[8,20],sare:[8,13],uglovi:[9,20]}[B.okvir]||[8,20];
  cfg.ram2=Object.assign({},POC,{oblik:M[0],sara:M[1],sir:B.okvir==='tanki'?1.8:B.okvir==='luk'?4.5:6,od:3,luk:90,rub:0,tri:null,c1:B.ramBoja?hx(B.ramBoja):B.okvir==='zlatni'?'#c9a227':'',c2:'#d4af37'});
  B.okvir='';keep();primijeni()}
const sloj=document.createElement('div');sloj.id='vkRam';app.appendChild(sloj);
const css=document.createElement('style');document.body.appendChild(css);
let zadnji='';
function crtaj(sila){
  const o=R(),w=innerWidth,h=innerHeight;
  if(!o){sloj.innerHTML='';css.textContent='';zadnji='';return}
  const p=Object.assign({},POC,o);p.c1=p.c1?hx(p.c1):hx(naslijedi());p.c2=hx(p.c2);p.luk=Math.min(p.luk,h*.4);
  const kljuc=JSON.stringify(p)+w+'x'+h;if(!sila&&kljuc===zadnji)return;zadnji=kljuc;
  const s=svg(p,w,h);
  sloj.innerHTML=s.html+`<svg class="dod" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${s.dodir}" fill="none" stroke="transparent" stroke-width="${Math.max(26,p.sir*2+6)}" pointer-events="stroke"/></svg>`;
  const v=sloj.firstChild;v.style.opacity=p.op/100;
  if(p.nx||p.ny)v.style.transform=`perspective(900px) rotateX(${p.nx}deg) rotateY(${p.ny}deg) scale(${(1-Math.max(Math.abs(p.nx),Math.abs(p.ny))*.004).toFixed(3)})`;
  const b=Math.round(p.od+p.sir*2+7),top=OBLICI[p.oblik][1]?Math.max(b,Math.round([0,1,6].includes(p.oblik)?p.od+p.luk*.97+p.sir-38:p.od+p.luk+p.sir*2-32)):b;
  if(!app.classList.contains('tv'))css.textContent=`#app .wrap{padding-left:${b}px!important;padding-right:${b}px!important;padding-top:${top}px!important;padding-bottom:${b+8}px!important}`;
  else css.textContent=''}
let tm=0;const spremi=()=>{clearTimeout(tm);tm=setTimeout(keep,250);requestAnimationFrame(()=>crtaj())};
addEventListener('resize',()=>setTimeout(crtaj,120));
new MutationObserver(()=>crtaj()).observe(app,{attributes:true,attributeFilter:['class','data-theme']});

/* ---------- panel ---------- */
const pan=panel('xRam2','Ram oko ekrana','half');let kart='ram',filt='';
sloj.addEventListener('click',e=>{if(!e.target.closest('path'))return;e.stopPropagation();
  /* dugme koje se našlo ispod rama i dalje radi */
  const n=document.elementsFromPoint(e.clientX,e.clientY).find(x=>!sloj.contains(x)&&app.contains(x)&&x.closest('button'));
  if(n)n.closest('button').click();else otvori()});
function otvori(){gradi();show(pan)}
const nov=o=>{cfg.ram2=Object.assign({},POC,cfg.ram2||{c1:'#d4af37'},o);spremi()};
const vidi=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting&&e.target._c){e.target._c();e.target._c=null;vidi.unobserve(e.target)}}),{rootMargin:'200px'});
function mreza(b,L,crt,na,on){const g=document.createElement('div');g.className='rmg';b.appendChild(g);
  L.forEach(i=>{const x=document.createElement('button');x.className=on(i)?'rx on':'rx';x._c=()=>crt(x,i);g.appendChild(x);vidi.observe(x);
    x.onclick=()=>{g.querySelectorAll('.on').forEach(y=>y.classList.remove('on'));x.classList.add('on');na(i)}});return g}
function gradi(){
  const b=body(pan),o=Object.assign({},POC,R()||{});vidi.disconnect();b.innerHTML='';pan.querySelector('.bd').scrollTop=0;
  const d=(tag,cls,h)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(h!=null)e.innerHTML=h;return e};
  const red=d('div','rmt');b.appendChild(red);
  [['ram','🖼 200 ramova'],['tri','🧊 100 3D'],['mj','↔ Raširi'],['boje','🎨 Boje'],['obl','🕌 Oblik']].forEach(([k,n])=>{const x=d('button',kart===k?'on':'',n);x.onclick=()=>{kart=k;gradi()};red.appendChild(x)});
  const uzorak=(x,q,w,h,t)=>{x.innerHTML=svg(Object.assign({},o,{c1:o.c1?hx(o.c1):hx(naslijedi()),c2:hx(o.c2),nx:0,ny:0},q),w,h,1).html+`<small>${t}</small>`};
  const kliz=(t,k,min,max,st,j)=>{const l=d('label','',`${t}: <b>${o[k]}${j||''}</b>`),i=d('input');i.type='range';i.min=min;i.max=max;i.step=st;i.value=o[k];i.oninput=()=>{o[k]=+i.value;l.lastChild.textContent=i.value+(j||'');nov({[k]:+i.value})};b.append(l,i)};
  const prek=(t,k)=>{const x=d('button','rs',(o[k]?'☑ ':'☐ ')+t);x.onclick=()=>{o[k]=o[k]?0:1;x.textContent=(o[k]?'☑ ':'☐ ')+t;nov({[k]:o[k]})};b.appendChild(x)};
  if(kart==='ram'){
    const f=d('div','rmt');b.appendChild(f);[['','Svi']].concat(Object.entries(STIL)).forEach(([k,n])=>{const x=d('button',filt===k?'on':'',n);x.onclick=()=>{filt=k;gradi()};f.appendChild(x)});
    const bez=d('div','rmt');b.appendChild(bez);const nz=d('button','','Bez rama');nz.onclick=()=>{cfg.ram2=null;keep();crtaj();gradi()};bez.appendChild(nz);
    [[20,'Obična linija'],[21,'Dvostruka linija']].forEach(([s,n])=>{const x=d('button',R()&&o.sara===s?'on':'',n);x.onclick=()=>{nov({sara:s});gradi()};bez.appendChild(x)});
    mreza(b,RAM.map((_,i)=>i).filter(i=>!filt||SARE[RAM[i][0]][1]===filt),(x,i)=>uzorak(x,{sara:RAM[i][0],oblik:RAM[i][1],sir:6.5,deb:.9,od:1,luk:OBLICI[RAM[i][1]][1]*230,ugao:12,tri:null,gust:100,rub:1,ug:0,pod:0},98,136,`${i+1}. ${SARE[RAM[i][0]][0]}`),
      i=>nov({sara:RAM[i][0],oblik:RAM[i][1],luk:Math.round(OBLICI[RAM[i][1]][1]*innerHeight*.95)||POC.luk,sir:Math.max(7,o.sir),rub:1}),i=>R()&&o.sara===RAM[i][0]&&o.oblik===RAM[i][1])}
  if(kart==='tri'){
    kliz('Dubina 3D','dub',1,24,1);
    const n=d('div','rmt');b.appendChild(n);const x=d('button',o.tri==null?'on':'','Bez 3D');x.onclick=()=>{nov({tri:null});gradi()};n.appendChild(x);
    TRI.forEach((t,v)=>{b.appendChild(d('h4','',t));mreza(b,PRAV.map((_,i)=>v*10+i),(y,i)=>uzorak(y,{tri:i,sir:9,deb:1.6,od:7,luk:OBLICI[o.oblik][1]*200,ugao:14,dub:5,ug:0},98,104,PRAV[i%10][0]),i=>nov({tri:i,dub:Math.max(3,(R()||o).dub||4)}),i=>o.tri===i).classList.add('g5')})}
  if(kart==='mj'){
    kliz('Širina rama','sir',1,30,.5);kliz('Debljina linija','deb',.4,6,.2);kliz('Razmak od ivice ekrana','od',0,60,1);
    kliz('Visina luka (gore)','luk',0,320,5);kliz('Gustoća šare','gust',40,260,5,'%');kliz('Zaobljenost uglova','ugao',0,120,2);
    kliz('Dubina 3D','dub',1,24,1);kliz('3D nagib gore–dole','nx',-30,30,1,'°');kliz('3D nagib lijevo–desno','ny',-30,30,1,'°');kliz('Vidljivost','op',15,100,5,'%');
    prek('Ivične linije uz šaru','rub');prek('Obojena podloga ispod šare','pod');prek('Oboji uglove izvan rama','ug')}
  if(kart==='boje'){
    b.appendChild(d('h4','','Gotovi spojevi boja'));const g=d('div','rmb');b.appendChild(g);
    BOJE.forEach(([p,q])=>{const x=d('button',o.c1===p&&o.c2===q?'on':'');x.style.background=`linear-gradient(135deg,${p} 50%,${q} 50%)`;x.setAttribute('aria-label',p);x.onclick=()=>{nov({c1:p,c2:q,c3:''});gradi()};g.appendChild(x)});
    const a=d('button','rs','Boja kao u aplikaciji');a.onclick=()=>{nov({c1:'',c3:''});gradi()};b.appendChild(a);
    [['c1','Boja rama'],['c2','Druga boja (podloga, uglovi, slojevi)'],['c3','Boja 3D dubine']].forEach(([k,n])=>{const l=d('label','',n+' '),i=d('input');i.type='color';i.value=o[k]?hx(o[k]):k==='c1'?hx(naslijedi()):mij(o.c1||naslijedi(),'#000000',.6);i.oninput=()=>nov({[k]:i.value});l.appendChild(i);b.appendChild(l)});
    prek('Obojena podloga ispod šare','pod');prek('Oboji uglove izvan rama','ug')}
  if(kart==='obl'){
    b.appendChild(d('h4','','Oblik rama (svaki ide uz svaku šaru)'));
    mreza(b,OBLICI.map((_,i)=>i),(x,i)=>uzorak(x,{oblik:i,sir:5,deb:.9,od:1,luk:OBLICI[i][1]*230,ugao:12,tri:null,ug:0},98,136,OBLICI[i][0]),i=>nov({oblik:i,luk:Math.round(OBLICI[i][1]*innerHeight*.95)||o.luk}),i=>o.oblik===i)}
}
const st=item('🖼  Ram oko ekrana (200 ramova, 100 3D)',otvori);mnu.insertBefore(st,mnu.firstChild);
window.VKRAM={otvori,crtaj,RAM,SARE,OBLICI,nov};
crtaj();
})();
