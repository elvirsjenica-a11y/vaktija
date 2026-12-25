// Mali 3D crtac (SDF): sanduk, morsko dno, stijene, korali. upotreba: scena3d vrsta a b sirina visina izlaz.rgba
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){V r={x,y,z};return r;} static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);} static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static float len(V a){return sqrtf(dot(a,a));} static V nrm(V a){return mul(a,1/len(a));}
static V mixv(V a,V b,float t){return add(mul(a,1-t),mul(b,t));} static float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static float ss(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static float hsh(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
static float nz(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);float r=0;for(int i=0;i<8;i++){int I=i&1,J=i>>1&1,K=i>>2;r+=(I?a:1-a)*(J?b:1-b)*(K?c:1-c)*hsh(x+I,y+J,z+K);}return r;}
static float fbm(V p,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*nz(p);p=add(mul(p,2.03f),v(3.1,1.7,5.3));a*=.5;}return s;}
static float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h);}
static float box(V p,V b,float r){V q=v(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);V m=v(fmaxf(q.x,0),fmaxf(q.y,0),fmaxf(q.z,0));return len(m)+fminf(fmaxf(q.x,fmaxf(q.y,q.z)),0)-r;}
static float caps(V p,V a,V b,float r0,float r1,float*t){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);if(t)*t=h;return len(sub(pa,mul(ba,h)))-(r0+(r1-r0)*h);}
static int S,A;static float B; static int mat; static V mp; // mp lokalna tacka
#define U(d_,m_,p_) {float q_=(d_);if(q_<d){d=q_;mat=m_;mp=p_;}}
typedef struct{V c,r;float s;int m;}E3; static E3 el[80];static int ne; typedef struct{V a,b;float r0,r1;int m;}CP; static CP cp[900];static int nc;
static float rf(void){return rand()/(float)RAND_MAX;}
static float ca,sa,cy_=1,sy_=0;
static float chest(V p){ // yaw
 V q=v(p.x*cy_-p.z*sy_,p.y,p.x*sy_+p.z*cy_); float d=1e9; float t=.055;
 // kutija
 V b=v(q.x,q.y-.42f,q.z); float o=box(b,v(1.,.42,.62),.03),in=box(v(b.x,b.y-.1f,b.z),v(1-t,.44,.62-t),.02); U(fmaxf(o,-in),1,q)
 float bx=fabsf(q.x); float bands=box(v(bx-.62f,b.y,b.z),v(.075,.445,.645),.01); bands=fminf(bands,box(v(bx-.98f,b.y,b.z),v(.045,.445,.645),.01)); bands=fminf(bands,box(v(q.x,fabsf(b.y)-.40f,b.z),v(1.025,.035,.645),.01)); U(fmaxf(bands,-in),2,q)
 V n=v(bx-.62f,fmodf(q.y+10.f,.2f)-.1f,fabsf(q.z)-.645f); if(q.y<.86f&&q.y>0) U(len(n)-.028f,2,q)
 // zlato
 float dd=box(v(q.x,q.y-.35f,q.z),v(.93,.36,.55),.02); if(dd<.15f){ float hh=.66f+.13f*(1-q.x*q.x)*(1-q.z*q.z*2)+.03f*nz(v(q.x*7,0,q.z*7)); float dg=1e9;V gp=q; for(int l=0;l<2;l++){float s=.13f;V g=v(q.x+l*.065f,q.y,q.z+l*.05f);int ix=floorf(g.x/s),iz=floorf(g.z/s);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float X=(ix+i+.5f)*s-l*.065f,Z=(iz+j+.5f)*s-l*.05f;if(fabsf(X)>.9f||fabsf(Z)>.5f)continue;float h1=hsh(ix+i,iz+j,l),h2=hsh(ix+i,iz+j,l+9);float HY=.66f+.13f*(1-X*X)*(1-Z*Z*2)+l*.03f;V c=v(q.x-X,q.y-HY,q.z-Z);if(h1>.90f){float e=len(c)-.055f;if(e<dg){dg=e;gp=v(h2,99,0);}continue;}V ax=nrm(v((h1-.5f)*1.3f,1,(h2-.5f)*1.3f));float al=dot(c,ax);V pr=sub(c,mul(ax,al));float r=len(pr);float ed=fmaxf(r-.075f,fabsf(al)-.014f);if(ed<dg){dg=ed;gp=v(r,1,0);}}} dg=fminf(dg,fmaxf(q.y-hh+.05f,dd)); float gd=dg; {int m=gp.y==99?6:3; U(gd,m,gp)} } else U(dd,3,q)
 // poklopac: sarka z=+.62,y=.84
 V h=v(q.x,q.y-.86f,q.z-.62f); V l=v(h.x,h.y*ca-h.z*sa,h.y*sa+h.z*ca); l.z+=.62f; // lokalno: y>0 , z -.62...62
 float r=sqrtf(l.y*l.y*1.35f+l.z*l.z); float cyl=fmaxf(fmaxf(r-.62f,-l.y),fabsf(l.x)-1.f),ci=fmaxf(fmaxf(r-.62f+t,-l.y-.1f),fabsf(l.x)-1.f+t); U(fmaxf(cyl*.85f,-ci*.85f),4,l)
 float lb=fmaxf(r-.65f,-l.y); float lx=fabsf(l.x); float w=fminf(fabsf(lx-.62f)-.075f,fabsf(lx-.98f)-.045f); w=fminf(w,fabsf(l.y-.03f)-.04f); w=fmaxf(w,lx-1.025f); U(fmaxf(fmaxf(lb,w),-ci)*.85f,2,l)
 // brava
 V k=v(l.x,l.y+.02f,l.z+.655f); U(box(k,v(.13,.15,.03),.02),5,k) 
 V rh=v(fabsf(q.x)-1.04f,q.y-.5f,q.z); float rr=sqrtf(rh.y*rh.y+rh.z*rh.z)-.14f; U(sqrtf(rr*rr+rh.x*rh.x)-.028f,2,q)
 return d;}
static float ground(float x,float z){ float w=.35f*nz(v(x*.5f,0,z*.5f))+.10f*nz(v(x*1.7f,3,z*1.7f)); float rp=sinf((z*1.0f+x*.25f+1.6f*nz(v(x*.7f,7,z*.7f)))*9.f); rp=.5f+.5f*rp; if(A==5)rp*=.5f; return w+.05f*rp*rp-.2f;}
static float map(V p){ float d=1e9;
 if(S==0) return chest(p);
 if(S==1||S==2){ if(S==1){float g=(p.y-ground(p.x,p.z)); U(g*.7f,10,p)}
  for(int i=0;i<ne;i++){V q=sub(p,el[i].c);float R=fmaxf(el[i].r.x,fmaxf(el[i].r.y,el[i].r.z));float L=len(q)-R*1.35f;if(L>.25f){U(L,el[i].m,p) continue;} V e=v(q.x/el[i].r.x,q.y/el[i].r.y,q.z/el[i].r.z);float k=len(e);float mr=fminf(el[i].r.x,fminf(el[i].r.y,el[i].r.z));float dd=(k-1)*mr;int m=el[i].m; 
   if(m==11||m==15){dd-=mr*(.75f*(fbm(add(mul(q,1.6f/mr*.6f),v(el[i].s,0,0)),4)-.45f)+.25f*fabsf(nz(add(mul(q,2.2f/mr),v(0,el[i].s,0)))-.5f)); dd*=.6f;}
   if(m==12){float w=nz(add(mul(p,4),v(el[i].s,0,0)))*7+p.x*5+p.y*3; dd-=.035f*fabsf(sinf(w*2.2f)); dd*=.6f;}
   if(m==13){float c=fmodf(fabsf(q.x*6+q.y*3)+.5f,1)-.5f,c2=fmodf(fabsf(q.z*6+q.y*5)+.5f,1)-.5f;dd-=.03f*ss(.4,.1,sqrtf(c*c+c2*c2));dd*=.7f;}
   U(dd,m,q)}
  if(A==3&&S==1){ for(int i=0;i<nc;i++){float t;V ax=nrm(sub(cp[i].b,cp[i].a));V q=sub(p,cp[i].a);float al=dot(q,ax),L=len(sub(cp[i].b,cp[i].a));V pr=sub(q,mul(ax,al));V u1=nrm(v(ax.y,-ax.x,.001f)),u2=v(ax.y*u1.z-ax.z*u1.y,ax.z*u1.x-ax.x*u1.z,ax.x*u1.y-ax.y*u1.x);float an=atan2f(dot(pr,u1),dot(pr,u2));float r=cp[i].r0*(1+(al<.18f?.28f:0));float dd=len(pr)-r+.045f*(.5f+.5f*cosf(an*14))*(al>.18f);dd=fmaxf(dd,fabsf(al-L/2)-L/2-.12f*(fbm(mul(p,5),2)-.5f));dd-=.05f*(fbm(mul(p,3.2f),3)-.45f);U(dd*.7f,14,p)} }
  return d;}
 if(S==3){ for(int i=0;i<nc;i++){float t;float dd=caps(p,cp[i].a,cp[i].b,cp[i].r0,cp[i].r1,&t);if(dd<d+.03f){ d=smin(d,dd,.03f);mat=cp[i].m;mp=v(p.y,t,cp[i].r1);} } d-=.012f*nz(mul(p,24)); return d*.85f;}
 if(S==4){ for(int i=0;i<nc;i++){float t;float dd=caps(p,cp[i].a,cp[i].b,cp[i].r0,cp[i].r1,&t); V ax=nrm(sub(cp[i].b,cp[i].a)); float al=dot(sub(p,cp[i].b),ax); dd=fmaxf(dd,al); V q=sub(p,cp[i].b);float r=len(sub(q,mul(ax,al))); float hol=fmaxf(r-cp[i].r1*.62f,-al-.6f); dd=fmaxf(dd,-hol); dd-=.02f*nz(mul(p,13)); if(dd<d){d=dd;mat=21;mp=v(al,r/cp[i].r1,i);} } return d*.8f;}
 return d;}
static V cam,fw,rt,up; static V LG;
static float shadow(V p){float r=1,t=.03f;for(int i=0;i<36;i++){float d=map(add(p,mul(LG,t)));if(d<.001f)return 0;r=fminf(r,9*d/t);t+=cl(d,.02f,.35f);if(t>5)break;}return r;}
static V H(int h){return v(powf((h>>16&255)/255.f,2.2f),powf((h>>8&255)/255.f,2.2f),powf((h&255)/255.f,2.2f));}
static int cW[4]={0x8a4a1c,0x33282a,0x9a1a1c,0x2a7a70},cM[4]={0xd8a030,0xb8c4cc,0xf0b830,0xb87840};
static V shade(V p,V rd,float*al){ float d=map(p);int m=mat;V q=mp;(void)d; float e=S==1?.004f:.0015f; V n=nrm(v(map(add(p,v(e,0,0)))-map(sub(p,v(e,0,0))),map(add(p,v(0,e,0)))-map(sub(p,v(0,e,0))),map(add(p,v(0,0,e)))-map(sub(p,v(0,0,e)))));
 V c=v(.5,.5,.5),em=v(0,0,0);float sp=.15f,sh=20,met=0;
 if(m==1||m==4){ float a=m==1?q.y:atan2f(q.z,q.y)*.55f; float pl=a*5.2f;int ip=floorf(pl);float f=pl-ip;float g=fbm(v(q.x*2.2f+ip*7,a*38,q.z*3),4);c=mul(H(cW[(int)B]),.45f+1.15f*g+.35f*(hsh(ip,3,m)-.5f));c=mul(c,ss(0,.07,f)*ss(1,.93,f)*.75f+.25f);c=mixv(c,H(0x4a7a58),ss(.52,.7,fbm(mul(q,2.7f),4))*(B==3?.9f:.30f));sp=.25f;}
 if(m==2||m==5){c=H(cM[(int)B]);float g=fbm(mul(q,7),4);c=mixv(c,H(B==3?0x2a9a80:0x4a2c14),ss(.48,.72,g)*.8f);sp=1.1f;sh=26;met=1; if(m==5){float r=sqrtf(q.x*q.x+(q.y-.02f)*(q.y-.02f));if(r<.035f||(fabsf(q.x)<.014f&&q.y<0&&q.y>-.08f)){c=v(.01,.01,.01);sp=0;}}}
 if(m==3){c=H(0xffc02a);if(q.y==1)c=mul(c,.7f+.5f*ss(.075,.05,q.x)*(q.x>.055f?.7f:1));sp=2.2f;sh=30;met=1;em=mul(H(0xffa020),.16f*ss(0,.8,sa>0?sa:-sa));}
 if(m==6){int g=(int)(q.x*5);static int gc[5]={0xff1040,0x10d060,0x2060ff,0xf8f0ff,0xc030ff};c=H(gc[g]);sp=3;sh=60;em=mul(c,.25f);}
 static int sand[7]={0,0xe8cf9a,0xead2a0,0x8a9288,0xc8c09a,0x38343a,0x4a6488};
 if(m==10){ float g=fbm(mul(p,1.4f),4),fz=hsh(p.x*130,p.y*130,p.z*130);c=mul(H(sand[A]),.62f+.55f*g+.22f*(fz-.5f));sp=.06f; if(fz>.985f)c=mul(c,1.5f);
   if(A==5){float l=fabsf(fbm(v(p.x*.9f,0,p.z*.9f),4)-.47f);em=mul(H(0xff5008),2.2f*ss(.022,.0,l));} }
 if(m==11){ static int rk[7]={0x8c8274,0x9a8c78,0x7c7868,0x707a80,0x98947e,0x262226,0x2a3850};float g=fbm(mul(p,3.2f),5);c=mul(H(rk[A]),.45f+1.1f*g);c=mixv(c,A==5?H(0x803010):H(0x5a7a3a),ss(.1,.8,n.y)*ss(.42,.62,fbm(mul(p,2.1f),4))*.65f); if(A==2){float g2=fbm(add(mul(p,1.7f),v(9,2,1)),3);c=mixv(c,H(0xc04a80),ss(.52,.64,g2)*.75f);c=mixv(c,H(0xe88a30),ss(.60,.70,fbm(add(mul(p,2.3f),v(1,8,3)),3))*.8f);} if(A==5){float l=fabsf(fbm(mul(p,1.5f),4)-.47f);em=mul(H(0xff4808),1.6f*ss(.018,.0,l));}sp=.12f;}
 if(m==12){float w=nz(add(mul(p,4),v(0,0,0)))*7+p.x*5+p.y*3;(void)w;c=mul(H(B==0?0xe0709a:B==1?0x58c878:0xe8b040),.6f+.6f*fbm(mul(p,6),3));sp=.2f;}
 if(m==13){c=mul(H(0xe87838),.7f+.5f*fbm(mul(p,5),3));}
 if(m==14){float g=fbm(mul(p,4),5);c=mul(H(0xd0c8b0),.45f+.9f*g);c=mixv(c,H(0x4a7a58),ss(.45,.62,fbm(mul(p,1.9f),4))*.7f);}
 if(m==15){c=mul(H(0x30a0ff),.5f+.8f*fbm(mul(p,3),3));em=mul(H(0x20c0ff),.35f);sp=2;sh=50;}
 if(m==20){static int cc[4]={0xe84a28,0xf0a030,0x8a50e0,0xff78a8};c=mul(H(cc[(int)B]),.55f+.45f*nz(mul(p,30)));c=mixv(c,H(0xfff0e0),ss(.6,1.,q.y)*(q.z<.03f?.85f:0));sp=.25f;}
 if(m==21){static int cc[3]={0x9a48d8,0xf0c020,0x30b0c0};c=mul(H(cc[(int)B]),.6f+.7f*fbm(mul(p,9),3));c=mul(c,.45f+.55f*ss(.55,.75,q.y+(q.x>-.05f?.2f:0)));c=mixv(c,v(1,1,1),ss(-.05,.0,q.x)*.25f);}
 float ao=0,k=1;for(int i=1;i<6;i++){float h=(S==1?.07f:.045f)*i;ao+=(h-map(add(p,mul(n,h))))*k;k*=.72f;}ao=cl(1-(S==1?2.2f:3.2f)*ao,.12f,1);
 float sd=shadow(add(p,mul(n,.012f)));float df=cl(dot(n,LG),0,1)*sd; V hv=nrm(sub(LG,rd));float s=powf(cl(dot(n,hv),0,1),sh)*sp*sd; float fr=powf(1-cl(-dot(n,rd),0,1),3);
 float ca2=1; if(S==1){float a=sinf(p.x*3+2*nz(mul(p,1.3f))*3),b=sinf(p.z*3.4f+2*nz(add(mul(p,1.1f),v(5,5,5)))*3);ca2=.92f+.35f*powf(1-fabsf(a+b)*.5f,5);}
 V kl=v(1.55,1.62,1.55),sk=v(.20,.36,.50),bo=v(.10,.13,.12); V L=add(mul(kl,df*ca2),add(mul(sk,(.5f+.5f*n.y)*ao*1.25f),mul(bo,(.5f-.5f*n.y)*ao)));
 V o=add(had(c,L),em); o=add(o,mul(met?c:v(1,1,1),s*(met?1.4f:.6f))); o=add(o,mul(v(.25,.5,.65),fr*ao*.35f*(met?1.6f:.8f))); *al=1; return o;}
static float tm(float x){x*=S==1?(A==1||A==2?.50f:A==5?.8f:.62f):1.05f;x=x*(2.51f*x+.03f)/(x*(2.43f*x+.59f)+.14f);return powf(cl(x,0,1),1/2.2f);}
int main(int c,char**a){ S=atoi(a[1]);A=atoi(a[2]);B=atof(a[3]);int W=atoi(a[4]),HH=atoi(a[5]);float ang=c>7?atof(a[7]):0;srand(7+A*13+(int)(c>7?ang:0)*(S!=0)); LG=nrm(v(-.35,1,-.55)); ca=cosf(ang*3.14159f/180);sa=-sinf(ang*3.14159f/180); float f=2.4f; V tg=v(0,.75,0); cam=v(0,2.2,-7.2);
 if(S==0){cy_=cosf(.42f);sy_=sinf(.42f);f=4.0f;tg=v(0,1.12,0);cam=v(0,2.75,-7);}
 if(S==1){ cam=v(0,2.35,-7);tg=v(0,.05,0);f=1.75f; int n=A==1?7:A==2?26:A==3?24:A==4?14:A==5?26:20;
  for(int i=0;i<n;i++){float z=-2.6f+rf()*9,x=(rf()*2-1)*(5.5f+z*.65f);float s=(A==1?.12f:.28f)+rf()*rf()*(A==1?.2f:.85f)*(z>0?1.25f:.55f); if(z<0&&fabsf(x)<2.2f)s*=.35f; el[ne].r=v(s*(1+rf()*.5f),s*(.6f+rf()*.6f),s*(.8f+rf()*.4f));el[ne].c=v(x,ground(x,z)+s*.12f,z);el[ne].s=rf()*50;el[ne].m=(A==2&&i%5==1)?12:(A==2&&i%5==3)?13:(A==6&&i%3==0)?15:11;ne++;}
  if(A==3){float px[5]={-4.2,-2.3,3.1,4.9,1.0},pz[5]={2.2,4.2,2.8,4.6,6.};for(int i=0;i<5;i++){float g=ground(px[i],pz[i]);cp[nc++]=(CP){v(px[i],g-.2f,pz[i]),v(px[i]+(rf()-.5f)*.5f,g+1.+rf()*1.9f,pz[i]+(rf()-.5f)*.3f),.34,.34,14};}
   cp[nc++]=(CP){v(-1.9,.10,-.3),v(-.1,.12,1.3),.3,.3,14};cp[nc++]=(CP){v(2.0,.10,.3),v(3.6,.2,-.5),.28,.28,14};} }
 if(S==2){int m=A==9?12:A==8?13:11; if(A>7){tg=v(0,.5,0);f=5.4f;el[ne++]=(E3){v(0,.35,0),v(.95,.85,.9),3,m}; if(A==8){el[ne++]=(E3){v(.7,.2,-.4),v(.5,.45,.5),5,m};}}
   else{f=3.9f;el[ne++]=(E3){v(-.2,.4,0),v(1.0,.85,.8),B*9+3,11};el[ne++]=(E3){v(.9,.2,-.3),v(.6,.5,.6),B*9+8,11};el[ne++]=(E3){v(-1.05,.1,-.4),v(.4,.35,.4),B*5+1,11};} }
 if(S==3){tg=v(0,1.0,0);f=4.7f; typedef struct{V p,d;float r;int l;}T;static T st[2000];int n=0;for(int i=0;i<6;i++){float t=i*1.05f+rf()*.5f;st[n++]=(T){v(cosf(t)*.08f,-.05,sinf(t)*.08f),nrm(v(cosf(t)*(.35f+.4f*rf()),1,sinf(t)*.5f)),.105,0};}
  while(n&&nc<330){T t=st[--n];float L=(.42f+.16f*rf())*powf(.83f,t.l);V e=add(t.p,mul(t.d,L));cp[nc++]=(CP){t.p,e,t.r,t.r*.72f,20};if(t.l<4){int k=2+(rf()<.35f);for(int i=0;i<k;i++){V d=nrm(add(t.d,v((rf()-.5f)*1.7f,.18f+rf()*.3f,(rf()-.5f)*1.3f)));st[n++]=(T){e,d,t.r*.74f,t.l+1};}}}}
 if(S==4){tg=v(0,.98,0);f=5.2f;for(int i=0;i<8;i++){float t=i*.785f+.3f*rf();float R=.12f+.5f*(i%2?1:.55f);V b=v(cosf(t)*R*.6f,-.05,sinf(t)*R*.5f);cp[nc++]=(CP){b,v(cosf(t)*R*1.5f,1.0f+rf()*1.05f,sinf(t)*R),.12,.17+.06f*rf(),21};}}
 fw=nrm(sub(tg,cam));rt=nrm(v(fw.z,0,-fw.x));up=v(fw.y*rt.z-fw.z*rt.y,fw.z*rt.x-fw.x*rt.z,fw.x*rt.y-fw.y*rt.x);
 unsigned char*o=calloc(W*HH,4);int AA=2; float far=S==1?17:12;
 for(int y=0;y<HH;y++)for(int x=0;x<W;x++){V s=v(0,0,0);float sA=0;for(int k=0;k<AA*AA;k++){float X=(x+(k%AA+.5f)/AA-W*.5f)/HH*2,Y=-(y+(k/AA+.5f)/AA-HH*.5f)/HH*2;V rd=nrm(add(mul(fw,f),add(mul(rt,X),mul(up,Y))));float t=S==1?2.5f:4.2f,d=0;int i;for(i=0;i<260;i++){d=map(add(cam,mul(rd,t)));if(d<.0011f*t*.4f)break;t+=d;if(t>far)break;}if(t<far&&d<.02f){float al;V cc=shade(add(cam,mul(rd,t)),rd,&al);if(S==1)al=ss(far,far-6.5f,t);float r=tm(cc.x),g=tm(cc.y),b=tm(cc.z);s=add(s,mul(v(r,g,b),al));sA+=al;}}
  unsigned char*q=o+4*(y*W+x);if(sA>0){q[0]=cl(s.x/sA*255,0,255);q[1]=cl(s.y/sA*255,0,255);q[2]=cl(s.z/sA*255,0,255);q[3]=cl(sA/(AA*AA)*255,0,255);}}
 FILE*F=fopen(a[6],"wb");fwrite(o,4,W*HH,F);fclose(F);return 0;}
