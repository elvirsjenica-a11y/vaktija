# meduze, kruzici, mjehuri, biljke, kornjaca, raza, konjic, hobotnica, pozadine, svjetlo
from ribe import *
import ribe, math
from scipy.ndimage import distance_transform_edt, map_coordinates
A_=os.path.dirname(OUT)
def sv(im,p,q=88):
    os.makedirs(os.path.dirname(f'{A_}/{p}'),exist_ok=True); im.save(f'{A_}/{p}',quality=q,alpha_quality=92,method=5); print(p,flush=True)
def toim(c,a,size): # c premnozeno
    A=np.dstack([c,a]); A=cv2.resize(A.astype(np.float32),size,interpolation=cv2.INTER_AREA); al=A[...,3:]; rgb=np.where(al>1e-3,A[...,:3]/np.maximum(al,1e-3),0); return Image.fromarray((np.dstack([rgb,al]).clip(0,1)*255).astype(np.uint8),'RGBA')
def osvijetli(h,col,gloss=.5,pw=34):
    gy,gx=np.gradient(h); n=np.sqrt(gx**2+gy**2+1); nx,ny,nz=-gx/n,-gy/n,1/n; li=np.array([.25,-.78,.58]); li/=np.linalg.norm(li); d=nx*li[0]+ny*li[1]+nz*li[2]; dif=.36+.8*np.clip(d*.75+.25,0,1)
    hv=li+np.array([0,0,1]); hv/=np.linalg.norm(hv); sp=np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1); return (col*dif[...,None]+gloss*(sp**pw)[...,None]*.7+gloss*.2*(sp**6)[...,None]).clip(0,1)
def naduvaj(m,R,k=1.):
    d=distance_transform_edt(m>.5); t=np.clip(d/R,0,1); return gaussian_filter(np.sqrt(1-(1-t)**2)*R*k,2.5)
S=sys.argv[1:]
def do(n): return not S or n in S
# ---------- meduze (zvono, sivo-bijelo da se boji u aplikaciji)
def meduza(name,kind):
    n=768; y,x=np.mgrid[0:n,0:n]/n; cx=.5; u=(x-.5)/.42; top=.12; bot=.72; v=(y-top)/(bot-top)
    hw=np.sqrt(np.clip(1-(1-np.clip(v,0,1))**2.3,0,1)); flare=1+.05*ss(.8,1.,v); w=hw*flare; s=u/np.maximum(w,1e-3)
    wav=.025*np.cos(np.arcsin(s.clip(-1,1))*8); edge=1+wav; m=(1-ss(.985,1.0,np.abs(s)))*ss(0,.012,v)*(1-ss(edge-.02,edge+.005,v+.10*s*s))
    lon=np.arcsin(s.clip(-1,1)); rim=np.abs(s)**5; 
    al=.30+.45*rim+.28*ss(.75,1,v)+.22*(1-ss(0,.25,v)); c=np.ones((n,n,3))*.80
    if kind==0: # mjeseceva: cetiri prstena
        for dx,dy,q in ((-.27,.50,1),(.27,.50,1),(-.15,.31,.6),(.15,.31,.6)): ux=(x-.5)/.42-dx; uy=(v-dy)*1.5; d=np.hypot(ux,uy); r=np.exp(-((d-.155)/.04)**2)*ss(-.9,.3,-(ux*np.sign(-dx)*.6+uy)/np.maximum(d,1e-3)+.4)*q; al=al+r*.42; c=c+r[...,None]*.15
        al=al+.10*(.5+.5*np.cos(lon*40))**4*ss(.4,1,v)
    if kind==1: # prugasta
        r=ss(.3,.8,np.cos(lon*13)); al=al+.35*r*ss(.0,.3,v); c=c-.45*(r*ss(.1,.4,v))[...,None]
    if kind==2: # pjegava
        nn=noise(9,2,(n,n)); r=ss(.9,1.3,nn); al=al+.4*r; c=c+.2*r[...,None]
    if kind==3: # rebrasta svijetleca
        r=np.exp(-(np.abs(np.sin(lon*7))/.12)**2); al=al*.75+.6*r*ss(.08,.3,v); c=c+.2*r[...,None]
    core=np.exp(-(((x-.5)/.17)**2+((v-.55)/.28)**2)); al=al+.28*core; c=c+.2*core[...,None]
    hi=np.exp(-(((x-.36)/.07)**2+((v-.22)/.07)**2)); al=al+.5*hi; c=c+.4*hi[...,None]
    a=(al*m).clip(0,1); c=c.clip(0,1); sv(toim(c*a[...,None],a,(384,384)),f'meduze/{name}.webp')
if do('meduze'):
    for i,nm in enumerate(['mjesecna','prugasta','pjegava','rebrasta']): meduza(nm,i)
# ---------- mjehur i kruzici
def krug():
    n=512; y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1; r=np.hypot(x,y)/.94; m=1-ss(.975,1.,r); rim=r**7
    a=.06+.62*rim; a+=.75*np.exp(-(((x+.38)/.2)**2+((y+.46)/.12)**2)); a+=.35*np.exp(-(((x-.42)/.24)**2+((y-.5)/.09)**2)); a+=.5*np.exp(-((r-.93)/.03)**2)*(.6-.4*y)
    a=(a*m).clip(0,1); return toim(np.ones((n,n,3))*a[...,None],a,(128,128))
def kruzic(k):
    n=512; y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1; r=np.hypot(x,y); m=1-ss(.80,.815,r); th=np.arctan2(y,x); g=np.exp(-(r/.33)**2)
    a=.10*m+.7*np.exp(-((r-.80)/.012)**2)+.35*np.exp(-(np.abs(r-.80)/.07))*(.6-.5*np.sin(th))+.75*g*(k!=1)+.28*np.exp(-((r-.62)/.10)**2)*(.5+.5*np.sin(th*2+1))
    if k==0:
        q=np.random.default_rng(3)
        for i in range(26): X,Y=q.normal(0,.30,2); s=q.uniform(.008,.035); a+=.6*np.exp(-(((x-X)**2+(y-Y)**2)/s**2))
    if k==2: a+=.35*np.exp(-(np.abs(np.sin(th*8+r*5))/.1)**2)*m*(1-r)
    if k==1: a+=.30*np.exp(-((r-.5)/.03)**2)+.25*np.exp(-((r-.3)/.03)**2)
    a=(a*(1-ss(.93,1.,r))).clip(0,1); return toim(np.ones((n,n,3))*a[...,None],a,(256,256))
if do('krug'):
    sv(krug(),'razno/mjehur.webp',95); [sv(kruzic(k),f'kruzici/{nm}.webp',92) for k,nm in enumerate(['sjajni','prstenovi','zraci'])]
    n=64; y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1; a=np.exp(-((x*x+y*y)/.16))*(1-ss(.8,1,np.hypot(x,y))); sv(toim(np.ones((n,n,3))*a[...,None],a,(n,n)),'razno/sjaj.webp',95)
    # pipak: traka 32x256
    h,w=256,32; y,x=(np.mgrid[0:h,0:w]+.5)/np.array([h,w])[:,None,None]; q=np.abs(x*2-1); a=(1-ss(.55,.95,q))*(.55+.45*q)*(1-y**1.5)*.9*(.75+.25*np.cos(y*60)); sv(toim(np.ones((h,w,3))*a[...,None],a,(w,h)),'razno/pipak.webp',95)
    a=(1-ss(.5,1.,q*(1+.25*np.sin(y*45))))*(1-y**2)*(.55+.4*np.sin(y*38+x*7)**2); sv(toim(np.ones((h,w,3))*a[...,None],a,(w,h)),'razno/krak.webp',95)
# ---------- svjetlosne sare (kaustika), zrake
if do('svjetlo'):
    n=512; y,x=np.mgrid[0:n,0:n]/n*2*np.pi; I=np.zeros((n,n)); px,py=x.copy(),y.copy(); r=np.random.default_rng(8)
    pts=r.random((70,2)); d1=np.full((n,n),9.); d2=np.full((n,n),9.); wx=x/2/np.pi+.02*np.sin(2*y)+.013*np.sin(3*x+y); wy=y/2/np.pi+.02*np.sin(2*x+1)+.012*np.sin(3*y-x)
    for p in pts:
        dx=(wx-p[0]+.5)%1-.5; dy=(wy-p[1]+.5)%1-.5; d=np.hypot(dx,dy); d2=np.where(d<d1,d1,np.minimum(d2,d)); d1=np.minimum(d,d1)
    q=np.exp(-(d2-d1)/.014)*.85+np.exp(-(d2-d1)/.05)*.25; q=gaussian_filter(q,1.2,mode='wrap').clip(0,1); sv(toim(np.ones((n,n,3))*q[...,None],q,(256,256)),'razno/kaustika.webp',92)
    h,w=512,256; y,x=(np.mgrid[0:h,0:w]+.5)/np.array([h,w])[:,None,None]; a=np.zeros((h,w))
    for c,s,g in ((.5,.16,.55),(.32,.05,.4),(.66,.07,.45),(.45,.03,.3),(.78,.03,.25),(.2,.03,.25)): a+=g*np.exp(-((x-c)/s)**2)
    a*=(1-ss(.1,1.,y))*ss(0,.03,x)*ss(1,.97,x)*ss(0,.12,x)*ss(1,.88,x); sv(toim(np.ones((h,w,3))*a[...,None],a,(w,h)),'razno/zraka.webp',92)
# ---------- biljke
def traka(f,pts,ws,c0,c1,rib=True):
    p=curve(pts,n=30,closed=False); t=np.linspace(0,1,len(p)); w=np.interp(t,np.linspace(0,1,len(ws)),ws); d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; nn=np.c_[-d[:,1],d[:,0]]
    L=p+nn*w[:,None]; R=p-nn*w[:,None]; N=len(p); M=np.zeros((f.h,f.w,3),np.float32); AL=np.zeros((f.h,f.w),np.uint8)
    for i in range(N-1):
        c=C(c0)*(1-t[i])+C(c1)*t[i]; k=.82+.18*np.sin(i*.35)
        cv2.fillConvexPoly(M,np.round(np.array([L[i],L[i+1],p[i+1],p[i]])*16).astype(np.int32),(c*k*1.15).tolist(),cv2.LINE_8,4); cv2.fillConvexPoly(M,np.round(np.array([R[i],R[i+1],p[i+1],p[i]])*16).astype(np.int32),(c*k*.68).tolist(),cv2.LINE_8,4)
    cv2.fillPoly(AL,[np.round(np.r_[L,R[::-1]]*16).astype(np.int32)],255,cv2.LINE_AA,4); m=AL/255.; M=np.where(M.sum(2,keepdims=True)>0,M,cv2.dilate(M,np.ones((3,3)))); f.over(M.clip(0,1).astype(float),m)
def biljka(name,fn): f=F(1024,1024); fn(f); sv(toim(f.c,f.a,(512,512)),f'biljke/{name}.webp')
if do('biljke'):
    def trava(c):
        def g(f):
            r=np.random.default_rng(4)
            for i in range(46):
                x=512+r.normal(0,120); b=(x-512)*.7+r.normal(0,60); h=r.uniform(420,930); s=r.uniform(-50,50); k=r.uniform(.7,1.25); cc=[('#0c4a2a','#5cd060'),('#5a1040','#ff70b0'),('#0a3a5a','#50d0e0')][c]; a=np.clip(C(cc[0])*k,0,1); e=np.clip(C(cc[1])*k,0,1); hx=lambda q:'#%02x%02x%02x'%tuple(int(v*255) for v in q)
                traka(f,[(x,1020),(x+b*.2+s*.4,1020-h*.33),(x+b*.55-s*.5,1020-h*.67),(x+b+s,1020-h)],[9,13,11,1],hx(a),hx(e))
        return g
    biljka('trava',trava(0)); biljka('trava_roza',trava(1)); biljka('trava_plava',trava(2))
    def kelp(f):
        r=np.random.default_rng(6)
        for j,(x,h) in enumerate(((300,860),(700,800),(510,930))):
            st=curve([(x,1020),(x+30,1020-h*.35),(x-25,1020-h*.7),(x+10,1020-h)],closed=False)
            for i in range(6,len(st)-2,6):
                p=st[i]; s=1 if (i//6)%2 else -1; l=r.uniform(110,170)*(1-.45*i/len(st)); traka(f,[p,(p[0]+s*l*.45,p[1]-34),(p[0]+s*l*.8,p[1]-70),(p[0]+s*l,p[1]-l*.75)],[4,24,20,1],'#4a5a10','#b8c840')
            traka(f,[tuple(q) for q in st[::24]]+[tuple(st[-1])],[9,7,5,2],'#3a4a10','#90a030')
    biljka('kelp',kelp)
    def lep(c0,c1):
        def g(f):
            r=np.random.default_rng(9)
            def gr(x,y,a,l,w,d):
                if d>9 or w<1.2: return
                a2=a+r.normal(0,.10); X=x+math.cos(a2)*l; Y=y-math.sin(a2)*l; segs.append((x,y,X,Y,w,d)); gr(X,Y,a2+r.uniform(.12,.42),l*.90,w*.78,d+1); gr(X,Y,a2-r.uniform(.12,.42),l*.90,w*.78,d+1)
            segs=[]; [gr(512,1015,1.57+q,104,15,0) for q in (-.55,-.18,.18,.55)]
            for dk in (1,0):
                M=np.zeros((1024,1024,3),np.float32); AL=np.zeros((1024,1024),np.uint8)
                for (x,y,X,Y,w,d) in sorted(segs,key=lambda s:-s[5]):
                    c=C(c0)*(1-d/9)+C(c1)*d/9; q=[(int(x*16),int((y+dk*5)*16)),(int(X*16),int((Y+dk*5)*16))]; cv2.line(M,*q,(c*(.45 if dk else 1.)).tolist(),int(w)+2,cv2.LINE_8,4); cv2.line(AL,*q,255,int(w)+1,cv2.LINE_AA,4)
                    if not dk and w>4: cv2.line(M,(q[0][0]-int(w*4),q[0][1]),(q[1][0]-int(w*4),q[1][1]),(np.clip(c*1.4,0,1)).tolist(),max(1,int(w*.3)),cv2.LINE_AA,4)
                f.over(M.clip(0,1).astype(float),AL/255.)
        return g
    biljka('lepeza_ljubicasta',lep('#5a1880','#e080ff')); biljka('lepeza_narandzasta',lep('#a02808','#ffb050'))
    def anem(c0,c1):
        def g(f):
            r=np.random.default_rng(3); y,x=np.mgrid[0:1024,0:1024]; q=[]
            for i in range(120): a=r.uniform(.12,3.02); q.append((abs(a-1.57)*-1,a))
            for _,a in sorted(q):
                l=r.uniform(330,520)*(.45+.55*math.sin(a)); bx=512+math.cos(a)*170+r.normal(0,30); by=900-r.uniform(0,60); s=r.uniform(-.35,.35); p=[(bx,by),(bx+math.cos(a+s)*l*.35,by-math.sin(a+s)*l*.35),(bx+math.cos(a-s)*l*.7,by-math.sin(a-s)*l*.7),(bx+math.cos(a)*l,by-math.sin(a)*l)]
                traka(f,p,[17,15,13,15],c0,c1); e=p[-1]; d=np.hypot(x-e[0],y-e[1]); f.over(np.zeros((1024,1024,3))+np.clip(C(c1)*1.25+.15-.3*ss(-15,15,y-e[1])[...,None],0,1),1-ss(17,19,d))
        return g
    biljka('anemona',anem('#2a6a50','#a0f0b0')); biljka('anemona_roza',anem('#7a2060','#ffb0d8'))
    def zvij(f):
        y,x=np.mgrid[0:1024,0:1024]; a=np.arctan2(y-600,x-512)+.25; r=np.hypot(x-512,(y-600)*1.55); R=150+210*(np.cos(a*5)*.5+.5)**1.6; m=1-ss(-3,3,r-R); h=naduvaj(m,95,.9); b=noise(5,3,(1024,1024)); h+=ss(.8,1.4,b)*7*(m>.5); f.over(osvijetli(h,np.zeros((1024,1024,3))+C('#f06a28')*(1+.1*b[...,None]),.3),m)
    biljka('zvijezda',zvij)
    def skolj(f):
        y,x=np.mgrid[0:1024,0:1024]; 
        def half(cy,fl,col,sc):
            a=np.arctan2(x-512,(cy-y)*fl*sc); r=np.hypot(x-512,(y-cy)*sc); R=330*(1+.03*np.cos(a*22)); m=(1-ss(-3,3,r-R))*(np.abs(a)<1.45); h=(1-(r/R).clip(0,1)**2)*120+14*np.cos(a*22)*(r/330).clip(0,1); f.over(osvijetli(gaussian_filter(h,2),np.zeros((1024,1024,3))+C(col)*(1-.15*np.cos(r/16))[...,None],.6),m)
        half(800,1,'#ffb8c8',1.05); half(810,1,'#fff0f0',2.2); half(815,-1,'#f090a8',2.0); d=np.hypot(x-512,y-780); h=np.sqrt(np.clip(70**2-d**2,0,None)); f.over(osvijetli(h,np.zeros((1024,1024,3))+C('#f4f0ff'),1.),1-ss(68,71,d))
    biljka('skoljka',skolj)
# ---------- posebna bica
if do('bica'):
    f=F(); Y,X=f.Y,f.X
    # kornjaca, gleda desno
    def el(cx,cy,a,b,ang=0): q=np.radians(ang); u=(X-cx)*np.cos(q)+(Y-cy)*np.sin(q); w=-(X-cx)*np.sin(q)+(Y-cy)*np.cos(q); return np.hypot(u/a,w/b)
    def koza(m,c,seed): 
        b=noise(7,seed); e=np.abs(noise(11,seed+1)); f.over(osvijetli(naduvaj(m,60,.8)+2.5*b*(m>.5),mix(np.zeros((H,W,3))+C(c),'#e8e0a8',1-ss(.05,.35,e)),.3),m)
    koza(poly(curve([(330,430),(250,470),(170,520),(200,455),(300,395)])),'#5a7a48',2)
    koza(poly(curve([(740,350),(800,315),(870,290),(935,300),(950,335),(915,365),(850,380),(790,405),(740,420)])),'#6a8a50',4)
    m=1-ss(.985,1.015,el(525,400,275,118,-4)*(1+.0*X)); m2=m*(Y<440+.0*X); 
    f.over(osvijetli(naduvaj(1-ss(.98,1.02,el(530,425,255,75,-3)),75,.8),np.zeros((H,W,3))+C('#e8d8a0'),.3),1-ss(.98,1.02,el(530,425,255,75,-3)))
    hx=(X-525)/92; hy=(Y-385)/80; row=np.floor(hy); px=(hx+(row%2)*.5)%1-.5; py=hy%1-.5; ed=np.maximum(np.abs(px)*1.05+np.abs(py)*.25,np.abs(py)*.95); plo=ss(.40,.47,ed)
    d=el(525,380,280,150,-4); m=(1-ss(.985,1.01,d))*(1-ss(422,432,Y+(X-525)*.07)); hh=np.sqrt(np.clip(1-d**2,0,1))*120; col=np.zeros((H,W,3))+C('#7a5a28'); col=mix(col,'#c89a48',ss(.2,.0,np.hypot(px,py)-.12)*.7*(1+.3*noise(6,5)).clip(0,1)); col=mix(col,'#2c1e0c',plo); f.over(osvijetli(gaussian_filter(hh-9*plo,2),col,.6),m)
    drawEye(f,890,322,13,'#806020'); M=np.zeros((H,W),np.uint8); cv2.polylines(M,[np.array([(948,345),(920,350),(895,362)])],False,255,4,cv2.LINE_AA); f.over(np.zeros((H,W,3)),M/255.*.6)
    save('kornjaca',f,('#5a7a48','#90b070'),2.,(690,425),pecpts=[(500,100),(440,50),(330,20),(180,40),(40,110),(170,130),(320,140),(440,150)])
    # raza (manta), pogled koso
    f=F(); Y,X=f.Y,f.X; P=[(850,372),(800,340),(660,300),(520,200),(380,120),(420,250),(440,340),(330,380),(440,420),(430,500),(400,640),(540,560),(680,455),(800,420)]
    traka(f,[(420,380),(280,392),(150,378),(30,400)],[12,7,4,2],'#1c2c40','#2c4058'); m=poly(curve(P)); h=naduvaj(m,120,.55); c=mix(np.zeros((H,W,3))+C('#24384e'),'#e8f2f8',ss(.7,1.2,noise(9,14))*(1-ss(.0,1,np.abs(Y-380)/300))*.8); c=mix(c,'#c8dce8',np.exp(-(((X-700)/60)**2+((np.abs(Y-380)-60)/22)**2))*.7)
    [traka(f,[(835,380+s*32),(880,380+s*46),(915,380+s*34)],[15,12,5],'#24384e','#34506a') for s in (-1,1)]; f.over(osvijetli(h,c,.4),m); drawEye(f,800,344,10,'#304050'); drawEye(f,800,416,10,'#304050'); save('raza',f,None,0,(0,0),extra=dict(k='raza'))
    # morski konjic
    f=F(); Y,X=f.Y,f.X; q=[(560,150),(500,175),(470,250),(505,340),(520,430),(480,520),(440,590),(460,660),(520,670),(540,620),(505,600)]
    f.fin([(478,300),(400,320),(380,390),(420,440),(500,430)],(560,370),'#ffb030','#fff0b0',rays=22)
    p=curve(q,n=26,closed=False); t=np.linspace(0,1,len(p)); w=np.interp(t,[0,.08,.16,.3,.45,.6,.8,1],[40,44,34,56,60,34,18,8]); m=np.zeros((H,W)); hg=np.zeros((H,W)); 
    for (a,b),r in zip(p[::2],w[::2]): d=np.hypot(X-a,Y-b); hg=np.maximum(hg,np.sqrt(np.clip(r*r-d*d,0,None))); m=np.maximum(m,1-ss(r-1.5,r+1.5,d))
    k=np.zeros((H,W)); id_=np.zeros((H,W)); D=np.full((H,W),1e9)
    for i,(a,b) in enumerate(p[::2]): d=np.hypot(X-a,Y-b); id_=np.where(d<D,i,id_); D=np.minimum(d,D)
    ring=.5+.5*np.cos(id_*.62); sn=poly(curve([(575,125),(640,170),(700,182),(704,200),(640,205),(570,200)])); f.over(osvijetli(naduvaj(sn,22),np.zeros((H,W,3))+C('#f0a020'),.4),sn)
    for x,y in ((525,112),(550,100),(500,125)): traka(f,[(x,150),(x-6,y+10),(x-8,y-14)],[10,7,2],'#e88a10','#ffd060')
    c=mix(np.zeros((H,W,3))+C('#f0a020'),'#fff0b0',ss(0,40,X-np.interp(Y,p[:200,1],p[:200,0])*1.+5)*(Y>230)*(Y<520)*.6); f.over(osvijetli(gaussian_filter(hg+5*ring*(m>.5)*(id_>14),1.5),c,.5),m); drawEye(f,570,150,14,'#803010'); save('konjic',f,None,0,(0,0),extra=dict(k='konjic'))
    # hobotnica
    f=F(); Y,X=f.Y,f.X
    for i,s in enumerate((-1.,-.72,-.42,-.15,.15,.42,.72,1.)):
        L_=280-60*abs(s); traka(f,[(512+s*70,400),(512+s*190,470),(512+s*170,560),(512+s*260+20*(-1)**i,560+L_*.35),(512+s*330,500+L_*.4)],[40,34,25,15,4],'#c83a50','#ff9a98')
    m=poly(curve([(512,60),(400,100),(360,220),(410,340),(430,430),(512,460),(594,430),(614,340),(664,220),(624,100)])); f.over(osvijetli(naduvaj(m,140,.9)+2*noise(6,3)*(m>.5),mix(np.zeros((H,W,3))+C('#d84a60'),'#ffb0a0',ss(.8,1.5,noise(13,7))*.7),.6),m)
    for s in (-1,1): drawEye(f,512+s*66,345,26,'#ffd860')
    save('hobotnica',f,None,0,(0,0),extra=dict(k='hobotnica')); json.dump(ribe.META,open(OUT+'/meta_b.json','w'))
# ---------- pozadine vode 1080x1920 (720x1280)
def voda(nm,cs,sun,cx=.5,far=None,seed=1,stars=0):
    h,w=1280,720; y,x=(np.mgrid[0:h,0:w]+.5)/np.array([h,w])[:,None,None]; st=np.linspace(0,1,len(cs)); c=np.dstack([PchipInterpolator(st,[C(q)[k] for q in cs])(y) for k in range(3)])
    d=np.hypot((x-cx)*.75,(y+.05)*1.); c=c+sun*np.exp(-(d/.28)**2)[...,None]*np.array([.75,.95,.9])+sun*.35*np.exp(-(d/.6)**2)[...,None]*np.array([.4,.8,.9])
    an=np.arctan2(x-cx,y+.35); r=noise(5,seed,(1,2048))[0]*.6+noise(16,seed+1,(1,2048))[0]; ray=np.interp(an,np.linspace(-1.6,1.6,2048),r); c=c+(ss(.2,2.2,ray)*sun*.16*(1-ss(.1,.8,y)))[...,None]*np.array([.6,1,1])
    s=noise(1,seed,(64,64)); s=np.abs(noise(9,seed+2,(h,w))+.5*np.sin(y*260+4*noise(30,seed+3,(h,w)))); c=c+((1-ss(.0,.5,s))*(1-ss(.0,.085,y))*sun*.35)[...,None]
    if far:
        for k,(hh,op) in enumerate(((.60,.35),(.68,.55),(.75,.75))):
            n1=noise(38,seed+7+k,(1,w+200))[0][:w]*.030+noise(9,seed+17+k,(1,w+200))[0][:w]*.008; m=ss(-.004,.010,y-(hh+n1)[None,:]); m=m*(1-ss(.88,1.,y)*.4); c=mix(c,far,m*op)
    if stars:
        q=np.random.default_rng(seed)
        for i in range(stars): X,Y=q.random(2); s=q.uniform(.0012,.004); b=q.uniform(.2,.8); c+= (b*np.exp(-(((x-X)*.56)**2+(y-Y)**2)/s**2))[...,None]*np.array([.4,1,.95])
    c=c*(1-.28*ss(.35,.75,np.hypot(x-.5,(y-.45)*.75)))[...,None]; c=c+np.random.default_rng(1).normal(0,.006,(h,w,1)); sv(Image.fromarray((c.clip(0,1)*255).astype(np.uint8)),f'pozadine/{nm}.webp',90)
if do('pozadine'):
    voda('tirkizna',['#4fd8e8','#12a0c8','#0a6a9c','#0a4a78','#0d5a80'],.75,.45,'#0a4468',1)
    voda('plava',['#2aa0f0','#0a62c8','#083a90','#062a6a','#0a3a78'],.7,.6,'#051f50',5)
    voda('dubina',['#0c4a78','#062a52','#031634','#020a1e','#03101f'],.35,.5,'#010816',9)
    voda('ponoc',['#06203a','#031226','#020a18','#01050e','#020a14'],.10,.5,'#00040a',13,stars=70)
    voda('zelena',['#8ae8b0','#2ab890','#0c7a70','#075048','#0a5a50'],.65,.4,'#053a38',17)
    voda('zalazak',['#ffc080','#f07a68','#8a4a90','#3a2a70','#2a2458'],.34,.5,'#241a4a',21)
    voda('ljubicasta',['#b080f0','#6a48d0','#3a2a98','#1e1868','#241c68'],.55,.6,'#140f48',25)
    voda('kristalna',['#d0fff8','#6ae0e8','#30b8d8','#1a90b8','#2098b8'],.6,.5,'#1a7aa0',29)
