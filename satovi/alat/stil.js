// Dizajn svih 80 satova. Radi u pregledniku (stranica) i vraca SVG tekst.
const BROJ={
 r:{0:"M30 5C12 5 5 20 5 50S12 95 30 95S55 80 55 50S48 5 30 5Z",1:"M14 22L34 5V95",2:"M7 28C7 12 18 5 30 5S54 13 54 30C54 48 30 62 6 95H55",3:"M8 18C12 9 20 5 30 5C44 5 52 14 52 26C52 40 42 47 28 47C44 47 55 56 55 71C55 86 44 95 30 95C18 95 9 89 5 79",4:"M42 95V5L5 68H56",5:"M51 5H14L10 45C15 40 22 37 30 37C45 37 55 49 55 66C55 84 44 95 29 95C18 95 9 90 5 81",6:"M46 6C22 14 5 38 5 66C5 84 15 95 30 95S55 84 55 66S45 38 30 38C17 38 8 48 5.5 60",7:"M5 5H55L22 95",8:"M30 47C17 47 9 38 9 26S17 5 30 5S51 14 51 26S43 47 30 47C15 47 5 57 5 71S15 95 30 95S55 85 55 71S45 47 30 47Z",9:"M14 94C38 86 55 62 55 34C55 16 45 5 30 5S5 16 5 34S15 62 30 62C43 62 52 52 54.5 40"},
 u:{0:"M15 5H45L55 15V85L45 95H15L5 85V15Z",1:"M18 18L32 5V95",2:"M5 18L15 5H45L55 15V40L5 80V95H55",3:"M5 15L15 5H45L55 15V38L45 48L55 58V85L45 95H15L5 85M22 48H45",4:"M40 95V5L5 60V68H56",5:"M55 5H5V42H45L55 52V85L45 95H15L5 85",6:"M55 15L45 5H15L5 15V85L15 95H45L55 85V52L45 42H5",7:"M5 5H55V18L25 60V95",8:"M15 5H45L55 15V38L45 48H15L5 38V15ZM15 48L5 58V85L15 95H45L55 85V58L45 48",9:"M5 85L15 95H45L55 85V15L45 5H15L5 15V48L15 58H55"}};
const SEG={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"};
const DOT={0:"01110100011001110101110011000101110",1:"00100011000010000100001000010001110",2:"01110100010000100010001000100011111",3:"11111000100010000010000011000101110",4:"00010001100101010010111110001000010",5:"11111100001111000001000011000101110",6:"00110010001000011110100011000101110",7:"11111000010001000100010000100001000",8:"01110100011000101110100011000101110",9:"01110100011000101111000010001001100"};
const cx=document.createElement('canvas').getContext('2d');
let uid=0;
function segPath(c,t){const h=t/2,g=1.6,L=5,R=55,T=5,B=95,M=50;
 const hor=y=>`M${L+g} ${y}l${h} ${-h}H${R-g-h}l${h} ${h}l${-h} ${h}H${L+g+h}Z`, ver=(x,a,b)=>`M${x} ${a+g}l${h} ${h}V${b-g-h}l${-h} ${h}l${-h} ${-h}V${a+g+h}Z`;
 const S={a:hor(T),g:hor(M),d:hor(B),f:ver(L,T,M),b:ver(R,T,M),e:ver(L,M,B),c:ver(R,M,B)};
 return (c=='all'?'abcdefg':SEG[c]).split('').map(k=>S[k]).join('')}
function dotPath(c,k,sq){let o='';const s=c=='all'?'1'.repeat(35):DOT[c];
 for(let i=0;i<35;i++)if(s[i]=='1'){const x=7+(i%5)*11.5,y=8+Math.floor(i/5)*14;o+=sq?`M${x-k} ${y-k*1.2}h${2*k}v${2.4*k}h${-2*k}Z`:`M${x-k} ${y}a${k} ${k} 0 1 0 ${2*k} 0a${k} ${k} 0 1 0 ${-2*k} 0Z`}return o}
// lice broja: {a:sirina/visina, c:sirina dvotacke, draw(ch,H,x,y,paint,extra)} - x sredina celije, y vrh
function face(f){
 if(f.f){const fam=f.f;cx.font=`200px ${fam}`;const cs=f.ind?'٠١٢٣٤٥٦٧٨٩':'0123456789';let w=0,as=0,de=0;
  for(const c of cs){const m=cx.measureText(c);w=Math.max(w,m.width);as=Math.max(as,m.actualBoundingBoxAscent);de=Math.max(de,m.actualBoundingBoxDescent)}
  const u=as+de,a=w/u*(f.sx||1);
  return {a:a+(f.gap||0),c:f.c||.26,draw(ch,H,x,y,p,e,hollow){const fs=200*H/u,bl=y+as*H/u;
   if(ch==':'){const r=H*.068;return [.32,.72].map(k=>`<circle cx="${x}" cy="${y+H*k}" r="${r+(e>0?e:0)}" fill="${p}"/>`).join('')}
   const t=f.ind?cs[+ch]:ch;
   return `<text x="${x}" y="${bl}" transform="translate(${x} 0) scale(${f.sx||1} 1) translate(${-x} 0)" font-family="${fam}" font-size="${fs}" text-anchor="middle" fill="${hollow?'none':p}" stroke="${e||hollow?p:'none'}" stroke-width="${hollow||2*e}" stroke-linejoin="round">${t}</text>`}}}
 const sk=f.sl?-10:0;
 return {loc:1,a:.6+(f.gap??.13)+(f.sl?.03:0),c:.3,draw(ch,H,x,y,p,e){const s=H/100;
  const tr=`transform="translate(${x-30*s-(f.sl?0:0)} ${y}) scale(${s}) translate(${f.sl?9:0} 0) skewX(${sk})"`;e=(e||0)/s;
  if(ch==':'){const q=f.t=='seg'||f.t=='u'||f.sq,r=(f.t=='dot'?6:(f.w||9)*.62+2.2)+Math.max(0,e);return `<g ${tr}>`+[30,70].map(k=>q?`<rect x="${30-r}" y="${k-r}" width="${2*r}" height="${2*r}" fill="${p}"/>`:`<circle cx="30" cy="${k}" r="${r}" fill="${p}"/>`).join('')+'</g>'}
  if(f.t=='seg')return `<path ${tr} d="${segPath(ch,f.w||9)}" fill="${p}" stroke="${p}" stroke-width="${2*e}"/>`;
  if(f.t=='dot')return `<path ${tr} d="${dotPath(ch,f.w||5,f.sq)}" fill="${p}" stroke="${p}" stroke-width="${2*e}"/>`;
  return `<path ${tr} d="${BROJ[f.t][ch]}" fill="none" stroke="${p}" stroke-width="${(f.w||9)+2*e}" stroke-linecap="${f.cap||'round'}" stroke-linejoin="${f.t=='u'?'miter':'round'}" ${f.dash?`stroke-dasharray="${f.dash}"`:''}/>`}}}
function paint(p,y,H,defs){if(typeof p=='string')return p;const id='g'+(uid++);
 defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y}" y2="${y+H}">${p.map((c,i)=>`<stop offset="${p.hard?(i/p.length):(i/(p.length-1))}" stop-color="${c}"/>`).join('')}</linearGradient>`);return `url(#${id})`}
function cell(F,s,ch,H,x,y,fill,defs){let o='';const P=F.loc?paint(fill,0,100,defs):paint(fill,y,H,defs),k=H/100;const f=(b)=>{const id='b'+(uid++);defs.push(`<filter id="${id}" x="-100%" y="-60%" width="300%" height="220%"><feGaussianBlur stdDeviation="${b*k}"/></filter>`);return `filter="url(#${id})"`};
 if(s.sh!==0)o+=`<g ${f(3.2)} opacity="${s.sh||.55}" transform="translate(${k} ${2*k})">${F.draw(ch,H,x,y,'#000',1.5*k,s.hollow?s.hollow*k:0)}</g>`;
 if(s.ghost&&ch!=':'&&s.d.t)o+=F.draw('all',H,x,y,s.ghost,0);
 if(s.glow)o+=`<g ${f(9)} opacity=".9">${F.draw(ch,H,x,y,s.glow,2.5*k)}</g><g ${f(3.5)} opacity=".85">${F.draw(ch,H,x,y,s.glow,1*k)}</g>`;
 if(s.ex)for(let i=s.ex[1];i>0;i--)o+=F.draw(ch,H,x+i*k,y+i*k,s.ex[0],(s.ol?s.ol[1]:0)*k);
 if(s.ol)o+=F.draw(ch,H,x,y,s.ol[0],s.ol[1]*k);
 o+=F.draw(ch,H,x,y,P,0,s.hollow?s.hollow*k:0);
 if(s.core&&ch!=':')o+=F.draw(ch,H,x,y,s.core[0],-s.core[1]*k);
 return o}
const LAY={line:[800,200],small:[800,220],date:[800,300],stack:[440,440],card:[800,230]};
function bgSvg(b,W,H,defs){if(!b)return '';const m=5,r=b.r??36;let fill=b.f||'none';if(Array.isArray(fill)){const id='g'+uid++;defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${fill.map((c,i)=>`<stop offset="${i/(fill.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`);fill=`url(#${id})`}
 return `<rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" rx="${r}" fill="${fill}" fill-opacity="${b.o??1}" stroke="${b.s||'none'}" stroke-width="${b.sw||4}"/>`+(b.s2?`<rect x="${m+9}" y="${m+9}" width="${W-2*m-18}" height="${H-2*m-18}" rx="${Math.max(0,r-9)}" fill="none" stroke="${b.s2}" stroke-width="2"/>`:'')}
function digital(s){const F=face(s.d),[W,H]=LAY[s.l],defs=[];const a=F.a,c=F.c,m=s.bg?34:22,ro=s.ro||.46;
 const fills=Array.isArray(s.c)&&s.c.hms?s.c.hms:[s.c,s.c,s.c];const sl=[];let base='',hB,hS;const colon=(x,y,h,i)=>base+=cell(F,s,':',h,x,y,s.cc||fills[i],defs);
 if(s.l=='line'){hB=Math.min(H-(s.bg?62:44),(W-2*m)/(6*a+2*c));hS=hB;let x=(W-hB*(6*a+2*c))/2,y=(H-hB)/2;for(let i=0;i<6;i++){sl.push([i>>1,x+a*hB/2,y]);x+=a*hB;if(i==1||i==3){colon(x+c*hB/2,y,hB,i>>1);x+=c*hB}}}
 else if(s.l=='small'||s.l=='date'){const top=s.l=='date'?206:H,g=.07;hB=Math.min(top-(s.l=='date'?36:50),(W-2*m)/(4*a+c+g+2*a*ro));hS=hB*ro;let x=(W-hB*(4*a+c+g+2*a*ro))/2,y=s.l=='date'?22:(H-hB)/2;for(let i=0;i<4;i++){sl.push([i>>1,x+a*hB/2,y]);x+=a*hB;if(i==1){colon(x+c*hB/2,y,hB,0);x+=c*hB}}
  x+=g*hB;for(let i=0;i<2;i++){sl.push([2,x+a*hS/2,s.up?y:y+hB-hS]);x+=a*hS}
  if(s.l=='date')s.dt=[W/2,Math.min(y+hB+(H-y-hB)*.68,H-(s.bg?34:22)),s.ds||46]}
 else if(s.l=='stack'){hB=Math.min(178,(W-2*m-10)/(2*a+.12+2*a*.4));hS=hB*.4;const tw=hB*(2*a+.12+2*a*.4),x0=(W-tw)/2,y0=(H-2*hB-26)/2;
  for(let i=0;i<4;i++)sl.push([i>>1,x0+(i%2+.5)*a*hB,y0+(i>>1)*(hB+26)]);for(let i=0;i<2;i++)sl.push([2,x0+hB*(2*a+.12)+(i+.5)*a*hS,y0+2*hB+26-hS])}
 else {const cw=(W-40-2*22)/3;hB=Math.min(150,(cw-26)/(2*a));hS=hB;for(let g=0;g<3;g++){const X=20+g*(cw+22);base+=`<rect x="${X}" y="16" width="${cw}" height="${H-32}" rx="${s.cr??26}" fill="${(s.card.hms||[s.card,s.card,s.card])[g]}" fill-opacity="${s.co??1}" stroke="${s.cs||'none'}" stroke-width="3"/>`;for(let i=0;i<2;i++)sl.push([g,X+cw/2+(i?.5:-.5)*a*hB,(H-hB)/2])}}
 const rows=[],slots=[];let sheet='',yy=0,ww=0;const d2=[];const pad=h=>Math.ceil(h*(s.glow?.24:.1)+(s.ex?s.ex[1]*h/100:0)+4);
 for(let g=0;g<3;g++){const h=g==2?hS:hB,p=pad(h),cw=Math.ceil(a*h*(s.d.sl||s.d.it?1.25:1.06))+2*p,ch=Math.ceil(h*1.02)+2*p;const prev=rows.findIndex((r,i)=>r[2]==cw&&r[3]==ch&&JSON.stringify(fills[i])==JSON.stringify(fills[g])&&i<g);
  if(prev>=0&&!s.split){rows.push(rows[prev]);continue}
  for(let n=0;n<10;n++){const id='c'+uid++;d2.push(`<clipPath id="${id}"><rect x="${n*cw}" y="${yy}" width="${cw}" height="${ch}"/></clipPath>`);sheet+=`<g clip-path="url(#${id})">${cell(F,s,String(n),h,n*cw+cw/2,yy+p,fills[g],d2)}`+(s.split?`<rect x="${n*cw}" y="${yy+p+h/2-2.5}" width="${cw}" height="5" fill="${s.split}"/>`:'')+'</g>'}
  rows.push([0,yy,cw,ch,p]);ww=Math.max(ww,cw*10);yy+=ch}
 for(const [g,x,y] of sl)slots.push([g,Math.round(x-rows[g][2]/2)|0,Math.round(y-rows[g][4])|0]);
 const D=[];const bg=bgSvg(s.bg,W,H,D);
 return {W,H,base:`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs.concat(D).join('')}</defs>${bg}${base}</svg>`,sheet:`<svg xmlns="http://www.w3.org/2000/svg" width="${ww}" height="${yy}"><defs>${d2.join('')}</defs>${sheet}</svg>`,sw:ww,sh:yy,meta:{w:W,h:H,r:rows.map(r=>r.slice(1,4)),s:slots,dt:s.dt?[...s.dt.map(Math.round)]:null,dc:s.dc||'#FFFFFF',df:s.df??12,nc:s.nc||[].concat(fills[0])[0],nf:s.nf||'sans-serif',nb:s.nb?1:0}}}
const hms=(...a)=>({hms:a,__p:1,length:0});
const H3=(h,m,s)=>{const a=[h,m,s];a.hms=a;return a};
const v=n=>'v'+n;
const GL={f:'#ffffff',o:.16,s:'rgba(255,255,255,.45)',sw:2},DK={f:'#05080f',o:.5};
const DIG=[
 {n:'Crni Inter',l:'small',d:{f:v(0)},c:'#fff'},
 {n:'Crveni LED',l:'line',d:{t:'seg',w:11,sl:1},c:'#ff2a22',glow:'#ff1408',ghost:'rgba(255,60,40,.13)'},
 {n:'Zlatni serif',l:'date',d:{f:v(6)},c:['#fff3b8','#e8b23a','#9a6410'],ol:['#4a2d00',2],dc:'#ffe08a',df:6,nf:'serif'},
 {n:'Neon roza',l:'line',d:{t:'r',w:6},c:'#fff0fa',glow:'#ff1fa8'},
 {n:'Tanki bijeli',l:'date',d:{f:v(84)},c:'#fff',dc:'#fff',df:64,nf:'sans-serif-thin'},
 {n:'Plakat',l:'small',d:{f:v(14)},c:'#ffd400',ol:['#1b1b1b',3]},
 {n:'Tačkasti zeleni',l:'line',d:{t:'dot',w:4.7},c:'#4dff7a',ghost:'rgba(140,255,170,.12)',glow:'#00c040'},
 {n:'3D narandžasti',l:'small',d:{f:v(15)},c:['#ffd36b','#ff7a18'],ex:['#8a2d00',9]},
 {n:'Rukopis',l:'date',d:{f:v(35),it:1,gap:.03},c:'#ffe6f2',ol:['#9c2f63',1.6],dc:'#ffd0e4',df:35,ds:54,nf:'cursive'},
 {n:'Preklopni sat',l:'card',d:{f:v(38)},c:'#f4f4f4',card:'#1d1f24',co:.92,split:'rgba(0,0,0,.75)',sh:0},
 {n:'Plavi LED tanki',l:'small',d:{t:'seg',w:5},c:'#59d2ff',glow:'#0084ff',ghost:'rgba(120,200,255,.12)'},
 {n:'Strip',l:'line',d:{f:v(18)},c:H3('#ff5d5d','#ffd23f','#3ddc97'),ol:['#fff',4]},
 {n:'Obrub bijeli',l:'small',d:{f:v(12),gap:.03},c:'#fff',hollow:3},
 {n:'Piksel igra',l:'line',d:{t:'dot',w:5.8,sq:1},c:['#d7ff5e','#5aa800'],ex:['#1d3d00',4]},
 {n:'Pisaća mašina',l:'date',d:{f:v(36)},c:'#2b1d12',bg:{f:['#f6ead0','#e2cfa5'],o:.88,s:'#7a5a33',sw:3,r:10},dc:'#6b3f1d',df:36,sh:0,nf:'monospace'},
 {n:'Ledeni staklo',l:'small',d:{f:v(33)},c:['#ffffff','#a9dcff'],bg:GL},
 {n:'Dvostruka zlatna',l:'line',d:{t:'r',w:12},c:['#ffe9a0','#c98a1b'],core:['#3a2300',4.2]},
 {n:'Uspravni toranj',l:'stack',d:{f:v(0)},c:H3('#ffffff','#ff4d4d','#ffd0d0')},
 {n:'Vatra',l:'small',d:{f:v(61),it:1},c:['#fff27a','#ff8a00','#e01500'],ol:['#3a0500',2.5],glow:'#ff5a00'},
 {n:'Arapske brojke',l:'date',d:{f:'amiri',ind:1,gap:.04},c:['#fff0b0','#dba62f'],dc:'#f3d88a',df:40,ol:['#1d3a26',2.4],nf:'serif'},
 {n:'LCD kalkulator',l:'line',d:{t:'seg',w:9,sl:1},c:'#1c2618',bg:{f:['#b9c8a0','#9db082'],o:.93,s:'#39432f',sw:6,r:18},ghost:'rgba(30,45,20,.09)',sh:.18},
 {n:'Kurziv Bitter',l:'date',d:{f:v(16),it:1},c:'#fff',dc:'#ffb38a',df:16,cc:'#ff8a4d',nf:'serif'},
 {n:'Tirkizni tehno',l:'line',d:{t:'u',w:6,cap:'butt'},c:'#6ffff0',glow:'#00b8a9'},
 {n:'Smaragd',l:'small',d:{f:v(40)},c:['#d2ffe3','#12b76a','#00552e'],ol:['#e9d18a',1.8]},
 {n:'Mjehurići',l:'line',d:{t:'r',w:19,gap:.24},c:H3(['#ffd1ec','#ff5fb4'],['#d6e4ff','#5b8cff'],['#d9ffd6','#4ccf5a']),ol:['#fff',2.5]},
 {n:'Stara knjiga',l:'date',d:{f:v(22),it:1},c:'#fdf3dc',dc:'#e7c98f',df:22,ds:50,nf:'serif'},
 {n:'Tamna traka',l:'line',d:{f:v(64)},c:'#fff',cc:'#ff5252',bg:{...DK,r:95},nf:'sans-serif-light'},
 {n:'Ljubičasti neon',l:'stack',d:{t:'r',w:6},c:'#f6eaff',glow:'#8a2bff'},
 {n:'Mono plavi',l:'line',d:{f:v(5)},c:'#9ecbff',bg:{f:'#0b1d3a',o:.6,s:'#4e8ed8',sw:3,r:14},nf:'monospace'},
 {n:'Hrom',l:'small',d:{f:v(37)},c:['#ffffff','#9aa5b1','#f3f6f9','#5c6670'],ol:['#1e242b',2.2]},
 {n:'Semafor tačke',l:'small',d:{t:'dot',w:5},c:'#ffb000',bg:{f:'#0c0c0c',o:.72,s:'#3b3b3b',sw:4,r:16},ghost:'rgba(255,190,60,.12)',glow:'#ff7b00'},
 {n:'Elegant kurziv',l:'date',d:{f:v(71),it:1},c:'#ffffff',dc:'#d9e6ff',df:71,ds:50,nf:'serif'},
 {n:'Vjenčani',l:'small',d:{f:v(74),it:1},c:['#ffe3ea','#e0899f'],ol:['#6d2338',1.8]},
 {n:'Bijele kartice',l:'card',d:{f:v(12)},c:H3('#e63946','#1d3557','#2a9d8f'),card:'#ffffff',co:.86,sh:0,cr:40},
 {n:'Ugaoni masivni',l:'line',d:{t:'u',w:14,cap:'butt',gap:.24},c:['#ffb347','#ff5e00'],ol:['#2a0f00',2.4]},
 {n:'Nebo i more',l:'date',d:{f:v(23),it:1},c:['#ffffff','#7fd4ff'],dc:'#bfeaff',df:63,nf:'sans-serif-light'},
 {n:'Isprekidani šav',l:'small',d:{t:'r',w:8,dash:'9 11'},c:'#fffbe8',ol:['#b3243f',4]},
 {n:'Kursor terminal',l:'line',d:{f:v(50)},c:'#39ff5a',bg:{f:'#001a06',o:.66,s:'#0e6b25',sw:3,r:8},glow:'#00a02a',nf:'monospace'},
 {n:'Zalazak',l:'small',d:{f:v(28)},c:['#ffe29a','#ff6f61','#7a2a8c']},
 {n:'Arabeska kartice',l:'card',d:{f:'amiri',ind:1,gap:.03},c:'#ffe9b0',card:'#0c4a34',co:.82,cs:'#e2b64d',sh:.4,cr:60},
 {n:'Retro piksel',l:'small',d:{f:'unif'},c:'#ffffff',ex:['#d6006c',7],nf:'monospace'},
 {n:'Tekstil plavi',l:'line',d:{f:v(48),it:1},c:['#e3f0ff','#3a7bff'],ol:['#081c4a',2.2],nf:'serif'},
 {n:'Siva mapa',l:'stack',d:{f:v(92)},c:'#f2f2f2',bg:{f:'#1b2430',o:.55,s:'rgba(255,255,255,.3)',sw:2,r:60},nf:'serif'},
 {n:'Duga',l:'line',d:{t:'r',w:11},c:['#ff3b3b','#ff9f1c','#ffe600','#2ecc71','#2d9cff','#a14bff']},
 {n:'Kompakt crveni',l:'small',d:{f:v(3),sx:.82},c:'#ff3344',ol:['#fff',2.8]},
 {n:'Bijeli LED',l:'date',d:{t:'seg',w:7,sl:1},c:'#ffffff',glow:'#9fc4ff',ghost:'rgba(255,255,255,.1)',dc:'#ffffff',df:13},
 {n:'Bakreni',l:'small',d:{f:v(17)},c:['#ffd9c0','#c66a3a','#6b2b12'],ol:['#2c1007',1.6]},
 {n:'Mliječna pločica',l:'date',d:{f:v(42)},c:'#17202c',bg:{f:'#ffffff',o:.68,r:44},dc:'#c0392b',df:42,sh:0},
 {n:'Obrub zeleni',l:'small',d:{f:v(21),gap:.03},c:'#7dffb0',hollow:3.2,glow:'#00a85a'},
 {n:'Žuti dvobojni',l:'small',d:{f:v(10)},c:H3('#ffffff','#ffe14d','#ffe14d'),nf:'serif'}
];
// ---------- ANALOGNI ----------
const P=(r,deg)=>[r*Math.sin(deg*Math.PI/180),-r*Math.cos(deg*Math.PI/180)].map(x=>x.toFixed(2));
const pol=(n,r,o=0,r2)=>{let s='';const k=r2?2*n:n;for(let i=0;i<k;i++)s+=(i?'L':'M')+P(r2&&i%2?r2:r,o+i*360/k).join(' ');return s+'Z'};
function scal(n,r,d){let s='';for(let i=0;i<=360;i+=2)s+=(i?'L':'M')+P(r+d*Math.cos(n*i*Math.PI/180),i).join(' ');return s+'Z'}
function shape(k,r){return k=='sq'?`M${-r+24} ${-r}H${r-24}Q${r} ${-r} ${r} ${-r+24}V${r-24}Q${r} ${r} ${r-24} ${r}H${-r+24}Q${-r} ${r} ${-r} ${r-24}V${-r+24}Q${-r} ${-r} ${-r+24} ${-r}Z`:k=='oct'?pol(8,r*1.0,22.5):k=='hex'?pol(6,r):k=='star'?pol(8,r,0,r*.86):k=='fl'?scal(12,r-3,3):k=='dod'?pol(12,r,15):`M0 ${-r}A${r} ${r} 0 1 1 -0.01 ${-r}Z`}
const RO=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
function gr(defs,f,rad){if(!Array.isArray(f))return f;const id='q'+uid++;const st=f.map((c,i)=>`<stop offset="${i/(f.length-1)}" stop-color="${c}"/>`).join('');defs.push(rad?`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="-15" r="105">${st}</radialGradient>`:`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-70" y1="-90" x2="70" y2="90">${st}</linearGradient>`);return `url(#${id})`}
const SHD='<filter id="sd" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy=".8" stdDeviation="1.6" flood-color="#000" flood-opacity=".7"/></filter>';
const glw=c=>`<filter id="gw" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feFlood flood-color="${c}"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function dial(s){const d=[SHD];let bg='',o='';const R=95;
 if(s.gl)d.push(glw(s.gl));
 if(s.f)bg+=`<path d="${shape(s.k,R)}" fill="${gr(d,s.f,s.rad)}" fill-opacity="${s.o??1}"/>`;
 if(s.pat){const id='p'+uid++;d.push(`<clipPath id="${id}"><path d="${shape(s.k,s.pr||R)}"/></clipPath>`);let q='';const c=s.pat[1];
  if(s.pat[0]=='ara')for(const r of [88,66,44,24])for(let i=0;i<4;i++)q+=`<rect x="${-r*.707}" y="${-r*.707}" width="${r*1.414}" height="${r*1.414}" transform="rotate(${i*22.5})"/>`;
  if(s.pat[0]=='ray')for(let i=0;i<72;i++){const a=P(18,i*5),b=P(96,i*5);q+=`<path d="M${a}L${b}"/>`}
  if(s.pat[0]=='gui')for(let i=0;i<36;i++)q+=`<ellipse rx="86" ry="30" transform="rotate(${i*5})"/>`;
  if(s.pat[0]=='rin')for(let r=12;r<95;r+=6)q+=`<circle r="${r}"/>`;
  if(s.pat[0]=='pet')for(let i=0;i<12;i++)q+=`<path d="M0 0C22 -30 18 -62 0 -78C-18 -62 -22 -30 0 0Z" transform="rotate(${i*30})"/>`;
  bg+=`<g clip-path="url(#${id})" fill="none" stroke="${c}" stroke-width="${s.pat[2]||.6}">${q}</g>`}
 for(const [r,w,c] of s.ri||[])o+=`<path d="${shape(s.k,r)}" fill="none" stroke="${gr(d,c)}" stroke-width="${w}"/>`;
 const tick=(n,t)=>{if(!t)return;const [ty,r1,r2,w,c]=t;for(let i=0;i<n;i++){if(n==60&&i%5==0&&s.t12)continue;if(n==12&&s.skipq&&i%3==0)continue;const e=i*360/n;const cc=Array.isArray(c)?c[i%c.length]:c;
  if(ty=='l'){o+=`<path d="M${P(r1,e).join(' ')}L${P(r2,e).join(' ')}" stroke="${cc}" stroke-width="${w}" stroke-linecap="${s.rc?'round':'butt'}"/>`}
  else if(ty=='o')o+=`<circle cx="${P(r1,e)[0]}" cy="${P(r1,e)[1]}" r="${w}" fill="${cc}"/>`;
  else if(ty=='d')o+=`<path d="M0 ${-r1}L${w} ${-(r1+r2)/2}L0 ${-r2}L${-w} ${-(r1+r2)/2}Z" transform="rotate(${e})" fill="${cc}"/>`;
  else if(ty=='t')o+=`<path d="M${-w} ${-r1}H${w}L0 ${-r2}Z" transform="rotate(${e})" fill="${cc}"/>`}};
 tick(60,s.t60);tick(12,s.t12);
 if(s.nu){const u=s.nu;cx.font=`100px ${u.f}`;for(let i=0;i<12;i++){if(u.q&&i%(u.q)!=0)continue;const t=u.s=='ro'?RO[i]:u.s=='in'?String(i||12).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]):String(i||12);const m=cx.measureText(t),up=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2*u.z/100;const a=i*30;let rr=u.r;if(s.k=='sq'&&!u.rot){rr=u.r*Math.min(1.18,1/Math.max(Math.abs(Math.sin(a*Math.PI/180)),Math.abs(Math.cos(a*Math.PI/180))))}
   const [x,y]=P(rr,a);const c=Array.isArray(u.c)?u.c[i%u.c.length]:u.c;const st=u.ol?`stroke="${u.ol}" stroke-width="1.6" paint-order="stroke" stroke-linejoin="round"`:'';const fill=u.h?`fill="none" stroke="${c}" stroke-width="1"`:`fill="${c}" ${st}`;
   o+=u.rot?`<text transform="rotate(${a}) translate(0 ${-u.r+up})" text-anchor="middle" font-family="${u.f}" font-size="${u.z}" ${fill}>${t}</text>`:`<text x="${x}" y="${+y+up}" text-anchor="middle" font-family="${u.f}" font-size="${u.z}" ${fill}>${t}</text>`}}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="-100 -100 200 200"><defs>${d.join('')}</defs>${bg}<g filter="url(#${s.gl?'gw':'sd'})">${o}</g></svg>`}
const HA={
 bat:(l,w)=>`<rect x="${-w/2}" y="${-l}" width="${w}" height="${l+12}" rx="${w/2}"/>`,
 kv:(l,w)=>`<rect x="${-w/2}" y="${-l}" width="${w}" height="${l+14}"/>`,
 tap:(l,w)=>`<path d="M${-w/2} 14L${-w*.18} ${-l}H${w*.18}L${w/2} 14Z"/>`,
 dau:(l,w)=>`<path d="M0 ${-l}L${w} -9L0 14L${-w} -9Z"/>`,
 mac:(l,w)=>`<path d="M${-w/2} 12V${-l+12}L0 ${-l}L${w/2} ${-l+12}V12Z"/>`,
 lis:(l,w)=>`<path d="M0 ${-l}C${w} ${-l*.55} ${w} ${-l*.3} 1.3 0V12H-1.3V0C${-w} ${-l*.3} ${-w} ${-l*.55} 0 ${-l}Z"/>`,
 bre:(l,w)=>`<path d="M-1.4 12L-1.1 ${-l+20}H1.1L1.4 12Z"/><path d="M0 ${-l}L1.4 ${-l+16}H-1.4Z"/><path fill-rule="evenodd" d="M0 ${-l+11}a5.4 5.4 0 1 0 .01 0ZM0 ${-l+13.6}a2.8 2.8 0 1 1 -.01 0Z"/>`,
 str:(l,w)=>`<path d="M-1.3 12V${-l+18}H${-w}L0 ${-l}L${w} ${-l+18}H1.3V12Z"/>`,
 pik:(l,w)=>`<path d="M-1.3 12V${-l+22}C${-w*1.7} ${-l+26} ${-w*1.3} ${-l+12} 0 ${-l}C${w*1.3} ${-l+12} ${w*1.7} ${-l+26} 1.3 ${-l+22}V12Z"/>`,
 ske:(l,w,c)=>`<path d="M${-w/2} 8V${-l+5}L0 ${-l}L${w/2} ${-l+5}V8Z" fill="none" stroke="${c}" stroke-width="1.7"/><path d="M0 12V-10" stroke="${c}" stroke-width="2"/>`,
 lum:(l,w,c,i)=>`<rect x="${-w/2}" y="${-l}" width="${w}" height="${l+10}" rx="1.5"/><rect x="${-w/2+1.4}" y="${-l+2}" width="${w-2.8}" height="${l-18}" rx="1" fill="${i}"/>`};
const SE={ln:l=>`<path d="M-.7 20L-.4 ${-l}H.4L.7 20Z"/>`,krug:l=>`<path d="M-.6 22V${-l}H.6V22Z"/><circle cy="18" r="4"/>`,tac:l=>`<path d="M-.6 20V${-l}H.6V20Z"/><circle cy="${-l+16}" r="4.2"/>`,str:l=>`<path d="M-.6 20V${-l+10}H.6V20Z"/><path d="M0 ${-l}L3.2 ${-l+11}H-3.2Z"/>`,deb:l=>`<path d="M-1.3 22V${-l}H1.3V22Z"/>`,mj:l=>`<path d="M-.6 14V${-l}H.6V14Z"/><path d="M4 12.5A6.5 6.5 0 1 0 4 23.5A5 5 0 1 1 4 12.5Z"/>`};
function hand(s,w){const d=[SHD.replace('stdDeviation="1.6"','stdDeviation="1.2"')];if(s.gl)d.push(glw(s.hg||s.gl));const [ty,hl,hw,ml,mw,hc,mc]=s.h,[st,sl,sc]=s.s;let o;
 if(w=='h')o=`<g fill="${hc}">${HA[ty](hl,hw,hc,s.in||'#fff')}<circle r="${s.hub||4.5}"/></g>`;
 if(w=='m')o=`<g fill="${mc||hc}">${HA[ty](ml,mw,mc||hc,s.in||'#fff')}<circle r="${(s.hub||4.5)-.6}"/></g>`;
 if(w=='s')o=`<g fill="${sc}">${SE[st](sl)}<circle r="3.2"/></g><circle r="1.2" fill="${s.pin||'#fff'}"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="800" viewBox="-18 -100 36 200"><defs>${d.join('')}</defs><g filter="url(#${s.gl?'gw':'sd'})">${o}</g></svg>`}
const G='#e9c25a',W='#ffffff';
const ANA=[
 {n:'Bijeli prozirni',k:'c',t60:['l',90,93,.8,W],t12:['l',84,93,2.2,W],nu:{f:v(64),z:19,r:70,c:W},h:['bat',46,5,68,3.6,W],s:['ln',80,'#ff4040']},
 {n:'Zlatni rimski',k:'c',ri:[[94,2.4,['#fff1b5','#b57a18','#ffe9a0']],[72,.6,G]],t60:['o',90,0,.7,G],nu:{f:v(6),z:15,r:81,c:G,s:'ro',rot:1},h:['bre',46,5,70,4,'#ffe08a'],s:['mj',78,'#ffffff']},
 {n:'Neon plavi',k:'c',gl:'#0090ff',ri:[[88,1.8,'#d8f1ff']],t12:['l',74,82,2.4,'#d8f1ff'],rc:1,h:['bat',42,4,64,3,'#e6f6ff'],s:['ln',72,'#ff7ad9'],hg:'#0090ff'},
 {n:'Tamno staklo',k:'c',f:'#0a0f18',o:.55,ri:[[94,1.4,'rgba(255,255,255,.5)']],t60:['l',86,90,.7,'#9fb2c8'],t12:['l',82,90,2,W],nu:{f:v(33),z:20,r:66,c:W,q:3},h:['bat',42,5,64,3.6,W],s:['krug',76,'#ffb300']},
 {n:'Arapske brojke',k:'c',f:'#073b2a',o:.72,pat:['ara','rgba(233,194,90,.28)',.6],pr:62,ri:[[94,2,G],[64,.8,G]],t60:['o',90.5,0,.7,G],nu:{f:'amiri',z:24,r:77,c:'#ffe9ae',s:'in'},h:['lis',42,4.5,60,3.6,'#ffe08a'],s:['mj',72,'#ffffff']},
 {n:'Plakat žuti',k:'c',nu:{f:v(14),z:30,r:78,c:'#ffd400',ol:'#1a1a1a'},h:['kv',42,7,62,5,W],s:['deb',74,'#ff3d2e']},
 {n:'Željeznica',k:'c',f:W,o:.9,ri:[[94,2,'#c9ced4']],t60:['l',85,90,1.6,'#111'],t12:['l',72,90,4.2,'#111'],h:['tap',52,9,78,7,'#111'],s:['krug',70,'#e2001a'],hub:5},
 {n:'Tačke u boji',k:'c',t60:['o',90,0,.9,'rgba(255,255,255,.8)'],t12:['o',82,0,5,['#ff5252','#ff9f1c','#ffe600','#9be15d','#2ecc71','#1abc9c','#2dd4ff','#2d7dff','#6c5ce7','#b44bff','#ff4bd8','#ff4b88']],h:['bat',42,6,62,4.4,W],s:['tac',74,'#ffe600']},
 {n:'Kvadrat bijeli',k:'sq',ri:[[92,2.2,W]],nu:{f:v(23),z:21,r:70,c:W},h:['kv',42,4,64,2.8,W],s:['ln',76,'#5ee0ff']},
 {n:'Ružičasto zlato',k:'fl',f:['#ffe9e4','#f3b8ae'],o:.8,ri:[[93,1.6,'#b5655a']],t12:['d',74,88,2.2,'#a04c42'],t60:['o',84,0,.7,'#a04c42'],nu:{f:v(35),z:24,r:56,c:'#7d2f28',q:3},h:['lis',38,4.5,60,3.4,'#8a3a31'],s:['ln',72,'#2e6f73']},
 {n:'Pilotski',k:'c',f:'#10151a',o:.86,ri:[[94,2.6,'#5a6672']],t60:['l',86,90.5,.9,'#e9f1e4'],t12:['l',82,90.5,2.4,'#e9f1e4'],nu:{f:v(27),z:20,r:68,c:'#e9f1e4'},h:['lum',44,8,68,6.4,'#e9f1e4'],in:'#9be28f',s:['str',80,'#ff8a1f']},
 {n:'Rukopis bijeli',k:'c',nu:{f:v(35),z:27,r:78,c:W},h:['lis',42,4,64,3.2,W],s:['tac',74,'#ffc2dd']},
 {n:'Smaragdna osmica',k:'star',f:['#0c6b4b','#053527'],o:.78,ri:[[93,1.8,G],[84,.6,G]],nu:{f:v(39),z:15,r:67,c:'#ffeab0',s:'ro'},h:['dau',38,4,56,3.4,G],s:['ln',66,'#fff'],t60:['o',78.5,0,.6,G]},
 {n:'Neon roza kvadrat',k:'sq',gl:'#ff1fa0',ri:[[86,1.8,'#ffe6f5']],nu:{f:v(64),z:20,r:64,c:'#ffe6f5',q:3},t12:['o',66,0,1.8,'#ffe6f5'],skipq:1,h:['bat',38,3.6,56,2.8,'#ffe6f5'],s:['ln',68,'#9dfcff']},
 {n:'Samo kazaljke',k:'c',t12:['o',88,0,1.8,W],h:['mac',52,7,80,5.4,W],s:['ln',88,'#ff3b30'],hub:5.5},
 {n:'Pisaća mašina',k:'c',f:['#f8edd4','#dcc597'],rad:1,o:.88,ri:[[94,2,'#6b4a2b'],[90,.6,'#6b4a2b']],t60:['l',84,88,.8,'#4a321c'],nu:{f:v(36),z:18,r:72,c:'#3a2513'},h:['pik',42,4,64,3,'#2b1a0c'],s:['krug',74,'#a32018']},
 {n:'Plavi čelik',k:'c',f:['#3d6fb5','#10264a'],rad:1,o:.75,pat:['ray','rgba(255,255,255,.12)',.7],ri:[[94,2,'#cfd9e6']],t12:['l',72,88,3,'#f1f5fa'],t60:['l',85,88,.7,'#cfd9e6'],h:['dau',46,4.4,70,3.6,'#f1f5fa'],s:['str',78,'#ffcf40']},
 {n:'Dječiji',k:'c',ri:[[93,4,W]],nu:{f:v(18),z:25,r:75,c:['#ff4d4d','#ff9f1c','#ffd60a','#7bd63f','#22c1a5','#36a9ff'],ol:'#ffffff'},h:['bat',38,8,56,6,'#36a9ff','#ff5fa8'],s:['tac',68,'#ff9f1c'],hub:6},
 {n:'Heksagon',k:'hex',ri:[[94,1.8,'#7dfff0'],[86,.7,'#7dfff0']],t12:['t',72,62,3,'#7dfff0'],h:['ske',42,6,58,5,W],s:['ln',66,'#ff5a7a']},
 {n:'Turski lale',k:'fl',f:['#8c1022','#4d0712'],rad:1,o:.78,pat:['pet','rgba(255,215,130,.4)',.9],ri:[[93,1.6,G]],nu:{f:'amiri',z:20,r:81,c:'#ffe2a0',s:'in'},h:['lis',38,4.6,58,3.6,'#ffe9b8'],s:['mj',70,W]},
 {n:'Obrub brojke',k:'c',nu:{f:v(0),z:27,r:76,c:W,h:1},h:['ske',42,7,64,5.6,W],s:['ln',74,'#6bff9c']},
 {n:'Minimal crta',k:'c',ri:[[94,.9,'rgba(255,255,255,.85)']],t12:['l',88,94,1.2,W],h:['kv',46,1.8,74,1.2,W],s:['ln',84,'#ffcc00'],hub:2.6},
 {n:'Vojni 24',k:'c',f:'#39432b',o:.8,ri:[[94,1.6,'#1b2113']],t60:['t',91,85,1,'#e7e0c0'],nu:{f:v(5),z:16,r:70,c:'#f3ecd0'},h:['lum',42,8,64,6.4,'#f3ecd0'],in:'#39432b',s:['str',80,'#ff5b36']},
 {n:'Mjesečina',k:'c',f:['#243b7a','#0a1030'],rad:1,o:.62,ri:[[94,1,'#cfd8ff']],t60:['o',88,0,.6,'#cfd8ff'],t12:['d',78,92,1.8,'#fff'],nu:{f:v(71),z:20,r:64,c:'#e8ecff'},h:['dau',38,3.4,58,2.8,'#ffffff'],s:['mj',72,'#ffe58a']},
 {n:'Osmougao crveni',k:'oct',ri:[[95,3,'#ff3b3b']],nu:{f:v(38),z:22,r:71,c:W},t60:['o',83.5,0,.7,'#ff8a8a'],h:['mac',40,6,60,4.6,W],s:['krug',72,'#ff3b3b']},
 {n:'Mramor',k:'c',f:['#ffffff','#d9dde3','#ffffff'],o:.62,ri:[[94,1.6,'#b28a3a']],t12:['l',80,90,1.6,'#b28a3a'],nu:{f:v(31),z:18,r:67,c:'#3a3a3a',q:3,s:'ro'},h:['dau',42,3.6,66,3,'#7a5a1d'],s:['ln',78,'#222'],pin:'#b28a3a'},
 {n:'Giljoš plavi',k:'c',f:'#04233f',o:.6,pat:['gui','rgba(120,200,255,.35)',.45],ri:[[94,1.8,'#8fd3ff'],[72,.6,'#8fd3ff']],nu:{f:v(17),z:18,r:82,c:'#e4f5ff',rot:1},h:['bre',42,5,64,4,W],s:['ln',72,'#ffb14d']},
 {n:'Radar',k:'c',f:'#001b0a',o:.6,pat:['rin','rgba(70,255,130,.3)',.6],ri:[[94,1.6,'#46ff82']],t60:['l',88,93,.7,'#46ff82'],nu:{f:v(50),z:16,r:76,c:'#8dffb4',q:3},h:['tap',42,5,66,4,'#b9ffd0'],s:['ln',86,'#46ff82']},
 {n:'Starinski veliki',k:'c',ri:[[95,1.2,W],[63,.8,W]],t60:['l',91,95,.8,W],nu:{f:v(34),z:22,r:77,c:W,s:'ro',rot:1},h:['pik',42,4.6,62,3.6,W],s:['ln',72,'#ffd166']},
 {n:'Zalazak duga',k:'dod',ri:[[95,3.4,['#ffe259','#ff5f6d','#8e2de2']]],nu:{f:v(61),z:22,r:72,c:['#ffe259','#ffc658','#ffa35c','#ff7f63','#ff5f6d','#ec4f88','#d043a5','#b13bc0','#c65bff','#e08bff','#ffb0c8','#ffd59a']},h:['bat',40,6,60,4.4,W],s:['tac',72,'#ffe259']}
];
