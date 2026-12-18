/* 20 oblika ikonice; crta na canvas 192×192 (koristi aplikacija i tools/ikone.py) */
window.IKONE=(()=>{
const T=Math.PI*2;
const P=(x,d,f)=>{x.fillStyle=f;x.fill(new Path2D(d))};
const C=(x,cx,cy,r,f)=>{x.beginPath();x.arc(cx,cy,r,0,T);x.fillStyle=f;x.fill()};
const E=(x,cx,cy,rx,ry,a,f)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,a,0,T);x.fillStyle=f;x.fill()};
const R=(x,a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
const rr=(x,a,b,w,h,r,f)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.fillStyle=f;x.fill()};
const star=(x,cx,cy,r1,r2,n,f)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?r2:r1;x.lineTo(cx+r*Math.sin(a),cy-r*Math.cos(a))}x.closePath();x.fillStyle=f;x.fill()};
const ln=(x,d,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(new Path2D(d))};
/* polumjesec: krug s izrezanim krugom */
const moon=(x,cx,cy,r,f,bg)=>{C(x,cx,cy,r,f);C(x,cx+r*.42,cy-r*.2,r*.82,bg)};
const circle=(x,b,m)=>{C(x,96,96,94,m);C(x,96,96,86,b)};
const square=(x,b,m)=>{rr(x,4,4,184,184,44,m);rr(x,11,11,170,170,38,b)};
return [
['Mihrab',(x,b,m)=>{const a=(x0,x1,s,t,f)=>P(x,`M${x0} 180V${s}C${x0} ${s-(s-t)*.62} ${96-(x1-x0)*.17} ${t+(s-t)*.2} 96 ${t}C${96+(x1-x0)*.17} ${t+(s-t)*.2} ${x1} ${s-(s-t)*.62} ${x1} ${s}V180Z`,f);
  a(22,170,87,2,m);a(29,163,88,13,b);a(42,150,91,31,m);a(46,146,92,38,b);moon(x,92,112,30,m,b);star(x,115,97,9,4,5,m);rr(x,16,174,160,16,5,m)}],
['Džamija',(x,b,m)=>{circle(x,b,m);P(x,'M58 118C50 92 76 82 96 60C116 82 142 92 134 118Z',m);R(x,58,120,76,34,m);R(x,34,70,13,84,m);R(x,145,70,13,84,m);P(x,'M34 70L40.5 48L47 70ZM145 70L151.5 48L158 70Z',m);P(x,'M84 154V138Q84 126 96 118Q108 126 108 138V154Z',b);R(x,94,44,4,18,m);moon(x,96,38,9,m,b)}],
['Polumjesec i zvijezda',(x,b,m)=>{circle(x,b,m);moon(x,86,96,56,m,b);star(x,128,80,24,10,5,m)}],
['Kaba',(x,b,m)=>{square(x,b,m);P(x,'M40 62L96 42L152 62L96 82Z',m);P(x,'M40 68L93 88V160L40 138Z','#111');P(x,'M99 88L152 68V138L99 160Z','#222');P(x,'M40 80L93 101V111L40 90ZM99 101L152 80V90L99 111Z',m);P(x,'M112 120L130 113V147L112 154Z',m)}],
['Zelena kupola',(x,b,m)=>{circle(x,b,m);P(x,'M52 122C40 92 70 76 96 56C122 76 152 92 140 122Z','#2e9e62');R(x,52,124,88,10,m);R(x,58,136,76,30,m);for(const i of[70,96,122])P(x,`M${i-7} 166V150Q${i-7} 142 ${i} 138Q${i+7} 142 ${i+7} 150V166Z`,b);R(x,94,36,4,22,m);moon(x,96,32,8,m,b)}],
['Osmokraka zvijezda',(x,b,m)=>{const s=(r,f)=>{x.save();x.translate(96,96);x.fillStyle=f;x.fillRect(-r,-r,r*2,r*2);x.rotate(Math.PI/4);x.fillRect(-r,-r,r*2,r*2);x.restore()};s(66,m);s(58,b);C(x,96,96,42,m);C(x,96,96,35,b);moon(x,94,96,22,m,b);star(x,112,88,8,3.5,5,m)}],
['Kur’an',(x,b,m)=>{square(x,b,m);P(x,'M94 62Q68 46 30 54V134Q68 126 94 142Z','#fdf8ea');P(x,'M98 62Q124 46 162 54V134Q124 126 98 142Z','#fdf8ea');for(let i=0;i<5;i++){ln(x,`M42 ${70+i*13}Q64 ${66+i*13} 84 ${76+i*13}`,3,b);ln(x,`M108 ${76+i*13}Q128 ${66+i*13} 150 ${70+i*13}`,3,b)}ln(x,'M24 60V142Q64 134 96 152Q128 134 168 142V60',7,m);ln(x,'M62 166L96 150L130 166',9,m)}],
['Tespih',(x,b,m)=>{circle(x,b,m);for(let i=0;i<22;i++){const a=i*T/22;if(i===11)continue;C(x,96+50*Math.sin(a),78-46*Math.cos(a),7,m)}rr(x,90,120,12,20,4,m);P(x,'M92 138H100L110 170H82Z',m)}],
['Fenjer',(x,b,m)=>{square(x,b,m);ln(x,'M96 18V34',5,m);C(x,96,40,8,m);P(x,'M62 72Q70 48 96 46Q122 48 130 72Z',m);P(x,'M66 76H126L140 112L120 150H72L52 112Z',m);P(x,'M80 86H112L124 112L110 140H82L68 112Z','#ffd96b');ln(x,'M96 86V140M68 112H124',4,b);R(x,70,154,52,10,m);P(x,'M84 166H108L96 180Z',m)}],
['Munara',(x,b,m)=>{circle(x,b,m);R(x,82,66,28,110,m);R(x,70,100,52,12,m);R(x,70,62,52,10,m);R(x,86,40,20,22,m);P(x,'M82 42L96 14L110 42Z',m);for(const y of[122,146])rr(x,92,y,8,16,4,b);rr(x,92,76,8,18,4,b);moon(x,142,56,16,m,b);star(x,48,72,9,4,5,m)}],
['Arabeska',(x,b,m)=>{C(x,96,96,94,b);for(let i=0;i<12;i++){const a=i*T/12;E(x,96+46*Math.sin(a),96-46*Math.cos(a),15,42,a,m);E(x,96+46*Math.sin(a),96-46*Math.cos(a),9,32,a,b)}star(x,96,96,46,30,12,m);C(x,96,96,22,b);star(x,96,96,18,9,8,m)}],
['Cvijet',(x,b,m)=>{for(let i=0;i<6;i++){const a=i*T/6;C(x,96+50*Math.sin(a),96-50*Math.cos(a),44,b)}C(x,96,96,50,b);for(let i=0;i<8;i++){const a=i*T/8;E(x,96+38*Math.sin(a),96-38*Math.cos(a),15,30,a,m)}C(x,96,96,26,b);C(x,96,96,17,'#ffcf4d')}],
['Tulipan',(x,b,m)=>{square(x,b,m);ln(x,'M96 110V170',9,'#3fa45b');P(x,'M96 164Q52 160 46 112Q90 120 96 164ZM96 164Q140 160 146 112Q102 120 96 164Z','#3fa45b');P(x,'M58 40Q76 50 80 66Q86 40 96 30Q106 40 112 66Q116 50 134 40Q142 108 96 114Q50 108 58 40Z',m)}],
['List',(x,b,m)=>{P(x,'M14 178Q0 40 96 22Q140 14 182 10Q186 100 144 148Q96 196 14 178Z',b);ln(x,'M24 170Q80 110 148 44',8,m);ln(x,'M62 132V90M62 132H106M94 100V62M94 100H136',6,m)}],
['Drvo',(x,b,m)=>{circle(x,b,m);const g='#3fa45b';for(const[c,d,r]of[[96,62,36],[62,86,28],[130,86,28],[80,98,26],[114,98,26]])C(x,c,d,r,g);P(x,'M86 168L90 112L72 94L78 90L94 104V80H100V108L116 92L122 98L102 118L106 168Z',m);R(x,52,166,88,7,m)}],
['Planina i sunce',(x,b,m)=>{circle(x,b,m);x.save();x.beginPath();x.arc(96,96,86,0,T);x.clip();C(x,126,62,22,'#ffc93c');P(x,'M0 160L68 66L130 160Z',m);P(x,'M68 66L90 100L76 94L66 106L56 92L48 94Z','#fff');P(x,'M70 160L132 96L192 160Z','#3fa45b');R(x,0,158,192,40,m);x.restore()}],
['Kap vode',(x,b,m)=>{P(x,'M96 4C120 44 170 88 170 122A74 66 0 0 1 22 122C22 88 72 44 96 4Z',b);ln(x,'M50 126Q52 160 84 170',10,m);moon(x,100,116,32,m,b);star(x,124,102,10,4.5,5,m)}],
['Sunce',(x,b,m)=>{star(x,96,96,94,68,16,m);C(x,96,96,62,b);C(x,96,96,36,'#ffc93c');ln(x,'M54 132Q96 108 138 132',7,m)}],
['Palma',(x,b,m)=>{circle(x,b,m);moon(x,142,54,17,m,b);ln(x,'M86 160Q104 118 92 74',11,m);P(x,'M92 74Q62 50 34 76Q66 68 92 78ZM92 74Q70 34 40 40Q76 48 90 76ZM92 74Q104 32 140 34Q108 46 96 76ZM92 74Q130 60 150 92Q122 76 94 80ZM92 74Q92 40 76 26Q100 40 96 74Z','#3fa45b');P(x,'M34 166Q96 140 158 166Q96 186 34 166Z',m)}],
['Srce',(x,b,m)=>{P(x,'M96 178C40 138 6 104 6 66C6 34 30 14 56 14C76 14 90 26 96 40C102 26 116 14 136 14C162 14 186 34 186 66C186 104 152 138 96 178Z',b);ln(x,'M96 164C50 130 20 100 20 66C20 42 36 28 56 28',5,m);moon(x,92,86,34,m,b);star(x,118,72,12,5,5,m)}]]
})();
/* boje za ikonicu aplikacije: [naziv, pozadina, šara] */
window.IKBOJE=[['Zelena i zlatna','#0f2a24','#e2b857'],['Plava i bijela','#12346b','#eef4ff'],['Bordo i zlatna','#6b1630','#f0c96a'],['Crna i zlatna','#101010','#d4a93c'],['Ljubičasta i roza','#3a1c63','#ffc2e2'],['Tirkizna i bijela','#0b6a70','#ffffff']];
