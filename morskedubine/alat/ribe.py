# Crta sve ribe (originalna grafika) -> assets/riba/*.webp 512x512 : gore tijelo 512x384, dolje lijevo prsno peraje 256x128
import numpy as np, cv2, sys, os, json
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter
from PIL import Image
W,H=1024,768
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../app/src/main/assets/riba')
rng=np.random.default_rng(5)
def noise(s,seed=0,shape=(H,W)):
    r=np.random.default_rng(seed).normal(size=shape); g=gaussian_filter(r,s,mode='wrap'); return g/g.std()
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def C(h): 
    h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def mix(a,b,m): return a*(1-m[...,None])+(C(b) if isinstance(b,str) else b)*m[...,None]
def curve(pts,n=24,closed=True):
    p=np.array(pts,float)
    if closed: p=np.vstack([p,p[:1]])
    d=np.r_[0,np.cumsum(np.sqrt(((p[1:]-p[:-1])**2).sum(1)).clip(1e-6)**.5)]
    f=CubicSpline(d,p,bc_type='periodic' if closed else 'natural')
    return f(np.linspace(0,d[-1],n*len(p)))
def poly(pts,shape=(H,W)):
    m=np.zeros(shape,np.uint8); cv2.fillPoly(m,[np.round(np.array(pts)*16).astype(np.int32)],255,cv2.LINE_AA,4); return m/255.
class F:
    """platno: premnozene boje"""
    def __init__(s,h=H,w=W): s.ra=1.; s.c=np.zeros((h,w,3)); s.a=np.zeros((h,w)); s.h,s.w=h,w; s.Y,s.X=np.mgrid[0:h,0:w].astype(float)
    def over(s,rgb,a):
        s.c=rgb*a[...,None]+s.c*(1-a[...,None]); s.a=a+s.a*(1-a)
    def fin(s,pts,o,c0,c1,rays=26,al=.92,edge=None,al1=.7,spl=True,bands=None,spiky=0,ra=None):
        """pts obris, o izvor zraka, c0 boja u korijenu, c1 na rubu"""
        P=curve(pts) if spl else np.array(pts,float)
        m=poly(P,(s.h,s.w)); 
        if m.max()==0: return
        dx,dy=s.X-o[0],s.Y-o[1]; r=np.hypot(dx,dy); th=np.arctan2(dy,dx)
        th0=np.arctan2(*(P.mean(0)-np.array(o))[::-1]); dt=(th-th0+np.pi)%(2*np.pi)-np.pi
        mm=m>.5; rn=np.clip((r-r[mm].min())/(np.ptp(r[mm])+1e-6),0,1)
        ray=.5+.5*np.cos(dt*rays*2.2+np.sin(rn*3)*.4); ray=ray**2; ra=s.ra if ra is None else ra; ray=1-ra+ra*ray
        dist=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)
        col=C(c0)*(1-rn[...,None])+C(c1)*rn[...,None]
        if bands is not None: col=bands(s,rn,dt,col)
        lig=.72+.42*ray+.12*np.sin(dt*3+1); col=col*lig[...,None]
        if edge: col=mix(col,edge,1-ss(4,11,dist))
        a=m*(al*(1-rn)+al1*rn)*(.80+.2*ray)
        s.over(np.clip(col,0,1),np.clip(a,0,1))
def fish(name,top,bot,pat,L=600,nose=880,cy=384,thick=.9,scale=9,scb=.55,tail='fork',tc=('#ffaa33','#ffcc66'),te=None,th=1.,tl=1.,
         dor=None,ana=None,fc=None,fe=None,pec=('#ffcc66','#ffe0a0'),pecs=1.,eye=(.86,.22,.05),iris='#e8c040',mouth=1,gloss=.55,under=None,after=None,gill=True,pel=True,fbands=None,pat2=None,al1=.7,ra=1.):
    f=F(); f.ra=ra; x0=nose-L; X=(f.X-x0)/L
    xs=np.linspace(0,1,len(top)); 
    if isinstance(top[0],tuple): tx,tv=zip(*top); T=PchipInterpolator(tx,tv)
    else: T=PchipInterpolator(xs,top)
    if isinstance(bot[0],tuple): bx,bv=zip(*bot); B=PchipInterpolator(bx,bv)
    else: B=PchipInterpolator(np.linspace(0,1,len(bot)),bot)
    Xc=X.clip(0,1); t=T(Xc); b=B(Xc); U=(cy-f.Y)/L          # gore pozitivno
    mid=(t-b)/2; hh=((t+b)/2).clip(1e-4); V=(U-mid)/hh
    xl=np.linspace(0,1,200); pts=np.r_[np.c_[x0+xl*L,cy-T(xl)*L],np.c_[x0+xl[::-1]*L,cy+B(xl[::-1])*L]]
    m=poly(pts)
    Ty=lambda x:cy-float(T(x))*L; By=lambda x:cy+float(B(x))*L; Xp=lambda x:x0+x*L
    fc=fc or tc; f.Xp,f.Ty,f.By,f.L=Xp,Ty,By,L
    if under: under(f)
    # rep
    h0=float(T(0)+B(0))/2*L; k=L/600; tcx=x0+14; ce=cy-(float(T(0))-float(B(0)))/2*L
    R=170*k*tl; Q=130*k*th
    if tail=='fork': p=[(tcx,ce-h0*.9),(tcx-R*.5,ce-Q*.62),(tcx-R*1.05,ce-Q*1.12),(tcx-R*.78,ce-Q*.45),(tcx-R*.55,ce),(tcx-R*.78,ce+Q*.45),(tcx-R*1.05,ce+Q*1.12),(tcx-R*.5,ce+Q*.62),(tcx,ce+h0*.9)]
    elif tail=='round': p=[(tcx,ce-h0*.9),(tcx-R*.45,ce-Q*.72),(tcx-R*.86,ce-Q*.66),(tcx-R*1.0,ce),(tcx-R*.86,ce+Q*.66),(tcx-R*.45,ce+Q*.72),(tcx,ce+h0*.9)]
    elif tail=='flat': p=[(tcx,ce-h0*.9),(tcx-R*.45,ce-Q*.6),(tcx-R*.92,ce-Q*.95),(tcx-R*.8,ce-Q*.3),(tcx-R*.78,ce+Q*.3),(tcx-R*.92,ce+Q*.95),(tcx-R*.45,ce+Q*.6),(tcx,ce+h0*.9)]
    elif tail=='moon': p=[(tcx,ce-h0*.95),(tcx-R*.34,ce-Q*.55),(tcx-R*.95,ce-Q*1.45),(tcx-R*.62,ce-Q*.6),(tcx-R*.42,ce),(tcx-R*.62,ce+Q*.6),(tcx-R*.95,ce+Q*1.45),(tcx-R*.34,ce+Q*.55),(tcx,ce+h0*.95)]
    elif tail=='shark': p=[(tcx+10,ce-h0*.95),(tcx-R*.35,ce-Q*.55),(tcx-R*1.15,ce-Q*1.7),(tcx-R*.75,ce-Q*.75),(tcx-R*.45,ce-Q*.05),(tcx-R*.62,ce+Q*.35),(tcx-R*.72,ce+Q*.8),(tcx-R*.3,ce+Q*.42),(tcx+10,ce+h0*.95)]
    elif tail=='veil': p=[(tcx,ce-h0*.9),(tcx-R*.5,ce-Q*1.05),(tcx-R*1.2,ce-Q*1.5),(tcx-R*1.45,ce-Q*.9),(tcx-R*1.15,ce-Q*.35),(tcx-R*1.3,ce+Q*.1),(tcx-R*1.15,ce+Q*.4),(tcx-R*1.5,ce+Q*1.1),(tcx-R*1.1,ce+Q*1.5),(tcx-R*.45,ce+Q*.95),(tcx,ce+h0*.9)]
    else: p=None
    if p: f.fin(p,(tcx+90*k,ce),tc[0],tc[1],edge=te,bands=fbands,al1=al1)
    # ledjno i trbusno peraje: (x1,x2, [(x,h)...]) visina iznad obrisa u jedinicama L
    for d,sgn in ((dor,1),(ana,-1)):
        for q in (d if isinstance(d,list) else [d] if d else []):
            x1,x2,hp=q[:3]; col=q[3] if len(q)>3 else fc; ed=q[4] if len(q)>4 else fe
            yb=lambda x:(Ty(x)+16*k) if sgn>0 else (By(x)-16*k)
            base=[(Xp(x),yb(x)) for x in np.linspace(x1,x2,14)]
            P=curve([(Xp(x),(Ty(x) if sgn>0 else By(x)) - sgn*h*L) for x,h in [(x2,0)]+hp[::-1]+[(x1,0)]],closed=False)
            ox=Xp((x1+x2)/2+.12); oy=(yb((x1+x2)/2))+sgn*L*.42
            f.fin(np.vstack([base,P]),(ox,oy),col[0],col[1],rays=46,edge=ed,spl=False,bands=fbands,al1=al1)
    if pel and pel is not True: f.fin([(Xp(a),By(a)-12*k+0) if i==0 else (Xp(a),By(.6)+q*L) for i,(a,q) in enumerate(pel)],(Xp(pel[0][0])+20,By(pel[0][0])-60),*fc,edge=fe)
    elif pel: f.fin([(Xp(.66),By(.66)-14*k),(Xp(.60),By(.6)+.03*L),(Xp(.50),By(.6)+.115*L),(Xp(.50),By(.55)+.05*L),(Xp(.57),By(.57)-10*k)],(Xp(.68),By(.66)-50*k),*fc,edge=fe)
    # tijelo
    z=np.sqrt((1-V.clip(-1,1)**2)); hm=thick*hh*L*z*np.sqrt(ss(-.06,.10,X))*np.sqrt(1-ss(.93,1.03,X)*.6)
    hm=gaussian_filter(hm,2.2)
    if scale:
        s=scale*k*1.5; row=np.floor((V*hh*L)/(s*.55)); fx=((f.X+ (row%2)*s*.5)/s)%1-.5; fy=((V*hh*L)/(s*.55))%1-.5
        sc=np.hypot(fx*1.1+.18,fy*.8); hm=hm+scb*1.9*(1-ss(.2,.62,sc))*ss(-.02,.1,X)*(1-ss(.70,.76,X))*z
    gy,gx=np.gradient(hm); n=np.sqrt(gx**2+gy**2+1); nx,ny,nz=-gx/n,-gy/n,1/n
    li=np.array([.25,-.78,.58]); li/=np.linalg.norm(li)
    d=nx*li[0]+ny*li[1]+nz*li[2]; dif=.36+.80*np.clip(d*.75+.25,0,1)
    hv=li+np.array([0,0,1]); hv/=np.linalg.norm(hv); sp=np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1)
    col=pat(X,V,U,f)
    if gill: 
        gx_=X-(.715-.10*(V*.9)**2*np.sign(1)); gm=np.exp(-(gx_/.007)**2)*(np.abs(V)<.62); col=col*(1-.38*gm[...,None]); col=col*(1+.13*np.exp(-((gx_-.016)/.012)**2)*(np.abs(V)<.6))[...,None]
    amb=np.array([.80,.93,1.1]); warm=np.array([1.08,1.02,.95])
    k1=dif[...,None]; col=col*k1*(amb*(1-k1.clip(0,1))+warm*k1.clip(0,1))
    col=col+gloss*(sp**38)[...,None]*.75+gloss*.22*(sp**7)[...,None]
    rim=(1-nz)**3*np.clip(-ny,0,1); col=col+rim[...,None]*np.array([.25,.4,.5])*.7
    f.over(col.clip(0,1),m*(ss(-.005,.075,X) if tail else 1))
    if mouth:
        mx,my=Xp(1)-2,cy-(float(T(1))-float(B(1)))/2*L; M=np.zeros((H,W),np.uint8)
        q=curve([(mx+2,my+5*k),(mx-18*k,my+9*k),(mx-36*k,my+19*k)],closed=False); cv2.polylines(M,[np.round(q*16).astype(np.int32)],False,255,int(4*k)+1,cv2.LINE_AA,4)
        f.over(np.zeros((H,W,3))+.05,cv2.GaussianBlur(M,(0,0),1)/255.*.6*f.a*mouth)
    if eye:
        ex,ev,er=eye; exx=Xp(ex); eyy=cy-(float((T(ex)-B(ex))/2)+ev*float((T(ex)+B(ex))/2))*L; er=er*L
        drawEye(f,exx,eyy,er,iris)
    if after: after(f)
    f.ra=ra; save(name,f,pec,pecs,(Xp(.665),cy-(float((T(.665)-B(.665))/2)-.22*float((T(.665)+B(.665))/2))*L),fe)
def drawEye(f,x,y,r,iris):
    d=np.hypot(f.X-x,f.Y-y); e=1.3
    f.over(np.zeros((f.h,f.w,3))+.06,(1-ss(r*1.02,r*1.25,d))*.75)
    irisc=C(iris)*(.65+.55*ss(-r,r,(f.Y-y)))[...,None]*(1-.35*ss(r*.75,r,d))[...,None]
    f.over(irisc.clip(0,1),1-ss(r-e,r+e,d)); f.over(np.zeros((f.h,f.w,3))+.02,1-ss(r*.60-e,r*.60+e,d))
    d2=np.hypot(f.X-x-r*.24,f.Y-y+r*.30); f.over(np.ones((f.h,f.w,3)),(1-ss(r*.15,r*.27,d2))*.95)
    d3=np.hypot(f.X-x+r*.25,f.Y-y-r*.3); f.over(np.ones((f.h,f.w,3))*.8,(1-ss(r*.05,r*.22,d3))*.35)
META={}
def save(name,f,pec,pecs,att,fe=None,pecpts=None,extra=None):
    g=F(256,512); g.ra=f.ra
    if pec is not None:
        P=pecpts or [(496,118),(430,62),(300,30),(150,60),(60,130),(150,170),(300,176),(430,146)]
        g.fin(P,(560,122),pec[0],pec[1],rays=17,edge=fe,al1=.55 if g.ra>.5 else .95)
    A=np.zeros((1024,1024,4)); A[:H,:,:3]=f.c; A[:H,:,3]=f.a; A[H:,:512,:3]=g.c; A[H:,:512,3]=g.a
    if name not in ('kit','orka','ajkula','tigrasta','delfin','raza'): A=A[::2,::2]*.25+A[1::2,::2]*.25+A[::2,1::2]*.25+A[1::2,1::2]*.25
    a=A[...,3:4]; rgb=np.where(a>1e-3,A[...,:3]/np.maximum(a,1e-3),0)
    # rubne boje prosiri u prozirno
    mk=(a[...,0]<.02).astype(np.uint8)
    im=np.dstack([rgb.clip(0,1)*255,a[...,0]*255]).astype(np.uint8)
    os.makedirs(OUT,exist_ok=True); Image.fromarray(im,'RGBA').save(f'{OUT}/{name}.webp',quality=88,alpha_quality=92,method=5)
    META[name]=dict(px=round(att[0]/W,4),py=round(att[1]/H,4),ps=pecs if pec is not None else 0,**(extra or {}))
    print(name,flush=True)
