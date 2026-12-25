from ribe import *
import ribe
S=sys.argv[1:]
def do(n): return not S or n in S
def base(c): return lambda X,V,U,f: np.zeros((H,W,3))+C(c)
def grad(up,mid,dn,s=.45):
    def g(X,V,U,f):
        c=np.zeros((H,W,3))+C(mid); c=mix(c,up,ss(.1,.1+s*1.6,V)); return mix(c,dn,ss(-.1,-.1-s*1.6,V) if 0 else 1-ss(-.1-s*1.6,-.1,V))
    return g
def bar(X,V,x,w,bend=0,e=.008,slant=0): 
    q=X-(x+bend*V*V+slant*V); return ss(-w/2-e,-w/2+e,q)*(1-ss(w/2-e,w/2+e,q))
norm=dict(top=[(0,.055),(.12,.085),(.35,.19),(.58,.235),(.8,.19),(.93,.10),(1,.02)],bot=[(0,.055),(.12,.08),(.35,.17),(.58,.205),(.8,.165),(.93,.09),(1,.025)])
hi=dict(top=[(0,.05),(.08,.10),(.28,.27),(.5,.33),(.72,.27),(.9,.12),(1,.02)],bot=[(0,.05),(.08,.10),(.28,.25),(.5,.30),(.72,.23),(.9,.10),(1,.03)])
slim=dict(top=[(0,.03),(.15,.05),(.4,.105),(.65,.125),(.85,.095),(.95,.05),(1,.012)],bot=[(0,.03),(.15,.05),(.4,.105),(.65,.12),(.85,.085),(.95,.045),(1,.015)])
D1=(.12,.80,[(.16,.05),(.3,.085),(.5,.075),(.68,.09),(.78,.03)]); A1=(.12,.46,[(.15,.05),(.24,.085),(.36,.07),(.44,.03)])
HD=(.05,.80,[(.02,.10),(.12,.15),(.3,.11),(.55,.085),(.75,.04)]); HA=(.05,.60,[(.02,.09),(.12,.14),(.3,.10),(.5,.06)])
def clown(o1,o2,wh='#fdfdff'):
    def g(X,V,U,f):
        c=grad(o2,o1,o2)(X,V,U,f)
        for x,w,b in ((.70,.10,.05),(.40,.13,-.05),(.085,.055,.0)):
            q=bar(X,V,x+.02*np.exp(-(V/.4)**2)*(x>.3),w+.03,b); c=mix(c,'#0a0a10',q); c=mix(c,wh,bar(X,V,x+.02*np.exp(-(V/.4)**2)*(x>.3),w,b))
        return c
    return g
if do('klovn'): fish('klovn',**norm,pat=clown('#ff7a12','#e8480a'),tail='round',tc=('#ff7a12','#ff9a3a'),te='#101014',dor=D1,ana=A1,fe='#101014',pec=('#ff7a12','#ffa040'),iris='#c05010',scale=8)
if do('crniklovn'): fish('crniklovn',**norm,pat=clown('#202028','#0c0c12'),tail='round',tc=('#1c1c24','#e8e8f0'),dor=D1,ana=A1,fc=('#1a1a22','#3a3a44'),pec=('#1a1a22','#484852'),iris='#a06020',scale=8)
def tang(X,V,U,f):
    c=grad('#1238c8','#1f62f2','#2a7bff')(X,V,U,f)
    k=(((X-.42)/.34)**2+((V-.35)/.55)**2); m=1-ss(.85,1.0,k); h=1-ss(.8,1.05,((X-.47)/.13)**2+((V-.12)/.25)**2)
    c=mix(c,'#070b22',m*(1-h)); c=mix(c,'#070b22',bar(X,V,.80,.05,0,.01,.05)*(V>.2)*ss(.2,.4,V)); 
    y=ss(.13,.02,X) if 0 else 1-ss(.02,.17,X+.10*np.abs(V)); return mix(c,'#ffd21a',y)
if do('plavihirurg'): fish('plavihirurg',**hi,pat=tang,tail='flat',tc=('#ffd21a','#ffe04a'),te='#0a1240',th=.9,dor=HD,ana=HA,fc=('#1a50e0','#2f6cf5'),fe='#070b22',pec=('#2a6cf5','#ffd21a'),iris='#3050a0',scale=0,gloss=.4)
if do('zutihirurg'): fish('zutihirurg',**dict(hi,top=[(0,.05),(.08,.12),(.28,.29),(.5,.34),(.72,.27),(.88,.10),(1,.02)]),pat=grad('#f2b800','#ffdc14','#ffe95a'),tail='flat',tc=('#ffd81a','#ffea60'),th=.85,dor=(.04,.80,[(.0,.12),(.12,.18),(.3,.14),(.55,.11),(.75,.05)]),ana=HA,fc=('#ffd21a','#ffe858'),pec=('#ffdc30','#fff090'),iris='#806000',scale=6,scb=.3,gloss=.3)
def emper(X,V,U,f):
    c=np.zeros((H,W,3))+C('#132a86'); q=(V*7.5+X*3.2+.35*np.sin(X*9)); l=ss(.05,.5,np.cos(q*np.pi)); c=mix(c,'#ffd23a',l)
    c=mix(c,'#0c1650',bar(X,V,.73,.06,-.04)); c=mix(c,'#dfeeff',ss(.755,.77,X+.04*V*V)); c=mix(c,'#0c1650',bar(X,V,.865,.05,0,.01,-.03)*(V>-.35)); 
    return mix(c,'#ffb21a',1-ss(.0,.05,X))
if do('carska'): fish('carska',**hi,pat=emper,tail='round',tc=('#ffb21a','#ffd860'),th=.75,dor=HD,ana=HA,fc=('#203a9a','#4a7cff'),fe='#9fd0ff',pec=('#203a9a','#6a90ff'),iris='#ffd040',scale=6,scb=.3)
def kralj(X,V,U,f):
    c=grad('#ff9a1a','#ffb52a','#ffd060')(X,V,U,f)
    for x in (.14,.27,.40,.53,.66,.775):
        c=mix(c,'#16246a',bar(X,V,x,.066,.05,.008,-.03)); c=mix(c,'#f4f8ff',bar(X,V,x,.036,.05,.008,-.03))
    return mix(c,'#2a50b0',ss(.80,.86,X)*ss(.0,.5,V)*.6)
if do('kraljevska'): fish('kraljevska',**hi,pat=kralj,tail='round',tc=('#ffc21a','#ffe070'),th=.75,dor=HD,ana=HA,fc=('#2a48b8','#5f8cff'),fe='#101c60',pec=('#ffc21a','#ffe880'),scale=6,scb=.3)
def skal(X,V,U,f):
    c=grad('#9aa8a0','#d8e4e4','#f6fbff')(X,V,U,f); c=mix(c,'#c89030',ss(.6,.9,X)*ss(.1,.6,V)*.6)
    for x,w,s in ((.10,.05,0),(.42,.085,.03),(.86,.05,-.03)): c=mix(c,'#141a1c',bar(X,V,x,w,0,.014,s)*.93)
    return c
if do('skalar'): fish('skalar',top=[(0,.05),(.1,.12),(.35,.33),(.55,.36),(.78,.22),(.92,.09),(1,.02)],bot=[(0,.05),(.1,.12),(.35,.33),(.55,.35),(.78,.20),(.92,.08),(1,.03)],L=440,nose=790,pat=skal,tail='fork',tc=('#b8c8c8','#e8f4f8'),th=1,tl=1.15,dor=(.02,.62,[(-.22,.30),(-.02,.28),(.16,.18),(.36,.12),(.55,.05)]),ana=(.02,.58,[(-.22,.30),(-.02,.27),(.16,.16),(.34,.10),(.5,.04)]),fc=('#6a7878','#d8e8e8'),pel=[(.64,0),(.60,.12),(.50,.36),(.46,.50),(.52,.30),(.57,.05)],pec=('#c8d8d8','#f0ffff'),iris='#e03020',scale=9,gloss=.6)
def lept(X,V,U,f):
    c=grad('#ffd21a','#fff2c0','#ffffff')(X,V,U,f); q=np.where(V>.05,X*13+V*6,X*13-V*6-1); c=mix(c,'#2a2a34',ss(.72,.92,np.cos(q*np.pi*.9))*ss(.12,.2,X)*(1-ss(.70,.76,X))*.85)
    c=mix(c,'#ff9a10',(1-ss(.05,.2,X))); c=mix(c,'#0a0a10',bar(X,V,.855,.06,0,.008,-.03)); return mix(c,'#0a0a10',(1-ss(.045,.055,np.hypot(X-.2,(V-.72)*.2))))
if do('leptirica'): fish('leptirica',top=[(0,.05),(.08,.14),(.28,.30),(.5,.33),(.7,.24),(.84,.09),(1,.018)],bot=[(0,.05),(.08,.14),(.28,.28),(.5,.30),(.7,.21),(.84,.075),(1,.018)],pat=lept,tail='flat',tc=('#ffc81a','#fff0a0'),th=.7,tl=.8,dor=HD,ana=HA,fc=('#ffc81a','#ffe060'),fe='#1a1a20',pec=('#fff0a0','#ffffff'),iris='#303030',scale=8)
def maur(X,V,U,f):
    c=grad('#ffffff','#fdf8e0','#ffffff')(X,V,U,f); c=mix(c,'#ffd020',bar(X,V,.33,.17,0,.03)); c=mix(c,'#ffb010',ss(.90,.93,X)*(V>-.1)); 
    c=mix(c,'#0c0c12',bar(X,V,.72,.20,.03,.008,-.05)); return mix(c,'#0c0c12',bar(X,V,.10,.13,0,.008))
if do('maurski'): fish('maurski',top=[(0,.05),(.08,.14),(.3,.30),(.5,.35),(.7,.25),(.85,.09),(1,.018)],bot=[(0,.05),(.08,.14),(.3,.28),(.5,.31),(.7,.22),(.85,.075),(1,.018)],L=520,nose=850,cy=440,pat=maur,tail='fork',tc=('#14141a','#30303a'),te='#ffffff',th=.7,tl=.8,dor=(.06,.62,[(-.30,.30),(-.38,.50),(-.10,.36),(.16,.18),(.36,.17),(.55,.08)],('#fff8d8','#ffffff')),ana=(.05,.55,[(.0,.12),(.12,.18),(.3,.10),(.48,.04)]),fc=('#1a1a22','#303038'),pec=('#e0e0d0','#ffffff'),iris='#b08040',scale=0,gloss=.35)
gold=dict(top=[(0,.05),(.12,.11),(.35,.24),(.58,.29),(.8,.22),(.93,.12),(1,.03)],bot=[(0,.05),(.12,.12),(.35,.27),(.58,.28),(.8,.18),(.93,.09),(1,.03)])
if do('zlatna'): fish('zlatna',**gold,L=480,nose=880,pat=grad('#e85008','#ff8a18','#ffd070'),tail='veil',tc=('#ff7a18','#ffd8a0'),th=1.25,tl=1.5,dor=(.22,.78,[(.12,.10),(.3,.20),(.5,.23),(.68,.18),(.76,.05)]),ana=(.1,.36,[(.0,.12),(.08,.20),(.22,.10),(.33,.03)]),fc=('#ff7a18','#ffc888'),pec=('#ff9030','#ffe0b0'),iris='#ffb020',scale=12,scb=1.,gloss=.75,al1=.5)
def koi(X,V,U,f):
    c=np.zeros((H,W,3))+C('#fbf6ee'); n=noise(46,11); c=mix(c,'#f0480c',ss(.15,.35,n+.7*V)); n2=noise(26,4); return mix(c,'#1a1a22',ss(1.0,1.15,n2+.5*V))
if do('koi'): fish('koi',**slim,L=680,nose=930,pat=koi,tail='fork',tc=('#fff4e8','#ffffff'),th=.9,tl=.9,dor=(.32,.70,[(.24,.05),(.4,.08),(.55,.10),(.67,.05)]),ana=(.12,.28,[(.08,.05),(.16,.07),(.26,.02)]),fc=('#fff0e0','#ffffff'),pec=('#ffe8d8','#ffffff'),pecs=1.1,iris='#202020',eye=(.90,.3,.022),scale=9,scb=.8,gloss=.7)
def neon(X,V,U,f):
    c=grad('#1a3a3a','#a8c8c0','#e8f4ee')(X,V,U,f); c=mix(c,'#ff2a20',(1-ss(-.12,.0,V))*(1-ss(.5,.62,X))*.95); b=np.exp(-((V-.22-.1*X)/.17)**4)*ss(.1,.2,X); c=mix(c,'#19e6ff',b); return c+b[...,None]*np.array([.0,.15,.2])
if do('neon'): fish('neon',**slim,pat=neon,tail='fork',tc=('#b8d8d8','#e8ffff'),th=.75,tl=.8,dor=(.34,.55,[(.26,.07),(.36,.13),(.5,.10)]),ana=(.1,.42,[(.06,.05),(.16,.06),(.34,.09)]),fc=('#a8c8c8','#e0ffff'),pec=('#c0e0e0','#f0ffff'),pecs=.7,eye=(.875,.18,.042),iris='#30c8e8',scale=8,al1=.4)
def papig(X,V,U,f):
    n=noise(7,3); c=grad('#1a90b0','#22c0a8','#3ad890')(X,V,U,f); s=12*600/600*1.5; row=np.floor(U*600/11); q=((f.X+(row%2)*11)/22)%1; q2=(U*600/11)%1
    c=mix(c,'#ff6a9a',ss(.30,.46,np.hypot((q-.5),(q2-.5)*.8))*.85*(1-ss(.72,.78,X))); c=mix(c,'#ffb040',ss(.74,.80,X)*(1-ss(.3,.6,np.abs(V-.05)))); c=mix(c,'#ff5a80',bar(X,V,.86,.02,0,.006,.12)); return mix(c,'#28e0d0',ss(.955,.97,X))
if do('papagaj'): fish('papagaj',top=[(0,.06),(.12,.09),(.35,.18),(.58,.215),(.8,.185),(.93,.13),(1,.04)],bot=[(0,.06),(.12,.085),(.35,.16),(.58,.19),(.8,.165),(.93,.11),(1,.04)],pat=papig,tail='flat',tc=('#20b8c8','#ff80a8'),te='#1a80ff',dor=(.10,.78,[(.12,.05),(.3,.07),(.5,.07),(.7,.06)]),ana=(.12,.44,[(.1,.05),(.26,.06),(.4,.04)]),fc=('#ff80a0','#20c8d8'),fe='#1a70e0',pec=('#ffb040','#30e0d0'),iris='#ff9040',scale=11,scb=.9)
def puf(X,V,U,f):
    c=grad('#a87820','#e8c860','#fffdf2')(X,V,U,f); n=noise(9,8); c=mix(c,'#3a2408',ss(.95,1.2,n)*ss(-.15,.2,V)); return c
def bodlje(f):
    r=np.random.default_rng(2); M=np.zeros((H,W),np.uint8)
    for a in np.linspace(0,2*np.pi,58,endpoint=False):
        cx,cy_=560,400; x=cx+np.cos(a)*232; y=cy_+np.sin(a)*205; q=[(x+np.cos(a)*32,y+np.sin(a)*32),(x-np.sin(a)*6,y+np.cos(a)*6),(x+np.sin(a)*6,y-np.cos(a)*6)]
        if x<770: cv2.fillPoly(M,[np.round(np.array(q)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    f.over(np.zeros((H,W,3))+C('#f2dca0'),M/255.)
if do('napuhaca'): fish('napuhaca',top=[(0,.07),(.08,.14),(.25,.36),(.5,.43),(.75,.36),(.92,.18),(1,.05)],bot=[(0,.07),(.08,.16),(.25,.42),(.5,.52),(.75,.43),(.92,.20),(1,.06)],L=480,nose=800,pat=puf,under=bodlje,tail='round',tc=('#d8b050','#fff0b0'),th=.65,tl=.75,dor=(.06,.24,[(.0,.08),(.08,.12),(.2,.05)]),ana=(.06,.22,[(.0,.08),(.08,.10),(.18,.05)]),fc=('#d8b050','#ffe8a0'),pec=('#e8c868','#fff4c0'),eye=(.80,.42,.075),iris='#40d0b0',scale=0,gill=False,pel=False,gloss=.8,thick=1.)
def lav(X,V,U,f):
    c=np.zeros((H,W,3))+C('#f8ece0'); q=X*30+1.3*np.sin(V*3+X*5); c=mix(c,'#a02818',ss(-.1,.25,np.cos(q*np.pi*.9))); return mix(c,'#601408',ss(.55,.8,np.cos(q*np.pi*.9))*.6)
def lepeza(f):
    def zr(x,y,a0,a1,n,l,w,c0='#c03a20',c1='#fff0e0'):
        for i,a in enumerate(np.linspace(a0,a1,n)):
            ll=l*(1-.25*abs(i/(n-1)-.45)); e=(x+np.cos(a)*ll,y-np.sin(a)*ll); nx,ny=np.sin(a),np.cos(a); mx,my=x+np.cos(a)*ll*.55,y-np.sin(a)*ll*.55
            f.fin([(x-nx*4,y-ny*4),(mx-nx*w,my-ny*w),e,(mx+nx*w*.7,my+ny*w*.7),(x+nx*4,y+ny*4)],(x,y),c0,c1,rays=4,bands=lambda s,rn,dt,col:mix(col,'#8a1c10',ss(.0,.4,np.cos(rn*30))),al1=.8)
    f.zr=zr
    for i in range(12):
        x=f.Xp(.22+.045*i); y=f.Ty(.22+.045*i)+14; zr(x,y,1.75-.0*i,1.75,2,175-abs(i-6)*7,11)
def lepeza2(f):
    f.zr(f.Xp(.66),f.By(.66)-70,np.pi*.98,np.pi*1.62,11,300,15); f.zr(f.Xp(.12),f.By(.12)-10,np.pi*1.05,np.pi*1.5,6,110,12)
if do('lav'): fish('lav',**norm,L=500,nose=850,pat=lav,under=lepeza,after=lepeza2,tail='round',tc=('#e8c8b0','#fff4ea'),th=.8,tl=.9,fbands=lambda s,rn,dt,col:mix(col,'#a03020',ss(.2,.5,np.cos(rn*26))),pec=None,iris='#d02010',scale=6,pel=False)
def mand(X,V,U,f):
    c=np.zeros((H,W,3))+C('#1040e0'); w=noise(20,21); q=V*5+w*1.0+np.sin(X*18)*1.0; l=ss(.0,.35,np.cos(q*np.pi*.8)); c=mix(c,'#ff7a10',l); c=mix(c,'#20d8a0',ss(.90,.99,np.cos(q*np.pi*.8+np.pi))*.8); return mix(c,'#18c0b0',ss(.8,.9,X)*(V<0)*.8)
if do('mandarinka'): fish('mandarinka',**norm,pat=mand,tail='round',tc=('#ff7a10','#1a60ff'),te='#20e0ff',dor=[(.12,.44,[(.1,.10),(.22,.15),(.36,.12)]),(.5,.78,[(.42,.18),(.52,.27),(.62,.18),(.74,.06)])],ana=(.12,.46,[(.1,.09),(.24,.13),(.4,.08)]),fc=('#ff8a20','#1850ff'),fe='#30e8ff',pec=('#1850ff','#30d8ff'),pecs=1.3,eye=(.87,.5,.055),iris='#ff6a10',scale=0,fbands=lambda s,rn,dt,col:mix(col,'#ff8a20',ss(.4,.8,np.cos(rn*16+dt*8))))
disc=dict(top=[(0,.06),(.06,.16),(.25,.36),(.5,.42),(.75,.34),(.92,.15),(1,.03)],bot=[(0,.06),(.06,.16),(.25,.35),(.5,.41),(.75,.32),(.92,.13),(1,.04)])
def diskus(X,V,U,f):
    n=noise(15,9); c=np.zeros((H,W,3))+C('#e8441a'); q=V*6.5+n*.9+X*3; c=mix(c,'#28d0e0',ss(.15,.5,np.cos(q*np.pi*.95))); return mix(c,'#6a1408',bar(X,V,.86,.03,0,.02)*.5)
if do('diskus'): fish('diskus',**disc,L=500,nose=810,pat=diskus,tail='round',tc=('#e85a30','#a0f0f0'),th=.65,tl=.75,dor=(.04,.78,[(.0,.09),(.14,.11),(.4,.08),(.68,.05)]),ana=(.04,.7,[(.0,.09),(.14,.11),(.4,.08),(.62,.04)]),fc=('#d83a18','#30d0e0'),fe='#80f8ff',pec=('#ffb0a0','#c0ffff'),iris='#ff2010',scale=0,gloss=.4)
def betaS(f): pass
if do('beta'): fish('beta',**slim,L=430,nose=890,cy=360,pat=lambda X,V,U,f:mix(grad('#1a0a80','#3a1ae0','#8a20e0')(X,V,U,f),'#18c8ff',ss(.2,.9,noise(5,3))*.5),tail='veil',tc=('#4a1af0','#ff2a90'),th=1.9,tl=2.1,dor=(.2,.62,[(-.02,.42),(.18,.46),(.36,.34),(.55,.12)]),ana=(.08,.66,[(-.22,.56),(.0,.60),(.24,.42),(.5,.18)]),fc=('#3a1ae0','#ff40a0'),pec=('#ff40a0','#ffa0d0'),pecs=.8,eye=(.885,.2,.045),iris='#20c0e0',scale=8,al1=.55)
def crven(X,V,U,f):
    c=grad('#c01810','#f04030','#ffc0b0')(X,V,U,f); return mix(c,'#ffe8e0',ss(.3,.8,np.cos(V*18))*(1-ss(.70,.74,X))*.45)
if do('vojnik'): fish('vojnik',**norm,pat=crven,tail='fork',tc=('#e02a1a','#ff8070'),dor=[(.10,.32,[(.08,.10),(.2,.17),(.3,.06)]),(.34,.8,[(.36,.08),(.5,.11),(.66,.11),(.77,.04)])],ana=A1,fc=('#e02a1a','#ff9a88'),pec=('#ff6050','#ffc0b8'),eye=(.86,.2,.072),iris='#ff5030',scale=13,scb=1.1)
def ciklid(X,V,U,f):
    c=grad('#0a50d0','#2a90ff','#80d0ff')(X,V,U,f)
    for x in np.arange(.08,.74,.105): c=mix(c,'#0a1a50',bar(X,V,x,.045,0,.02)*ss(-.95,-.3,V)*.85)
    return mix(c,'#0a1a50',bar(X,V,.86,.025,0,.01,-.03)*(V>.1)*.8)
if do('ciklid'): fish('ciklid',**norm,pat=ciklid,tail='round',tc=('#2a80ff','#a0e0ff'),dor=D1,ana=A1,fc=('#2070f0','#c0ecff'),fe='#102060',pec=('#60b8ff','#d0f4ff'),iris='#ffb030',scale=10)
def skusa(X,V,U,f):
    c=grad('#0a4a5a','#a8d8e0','#ffffff')(X,V,U,f); q=X*34+np.sin(V*7+X*20)*1.1; return mix(c,'#062430',ss(.1,.5,np.cos(q*np.pi*.7))*ss(.05,.25,V)*.9)
tun=dict(top=[(0,.018),(.12,.05),(.35,.125),(.6,.15),(.82,.11),(.94,.05),(1,.01)],bot=[(0,.018),(.12,.05),(.35,.125),(.6,.15),(.82,.105),(.94,.05),(1,.015)])
fl=lambda s:[(x,.028,) for x in ()]
if do('skusa'): fish('skusa',**slim,L=700,nose=930,pat=skusa,tail='moon',tc=('#406870','#88b8c0'),th=.75,tl=.75,dor=[(.52,.68,[(.48,.05),(.56,.09),(.66,.05)]),(.2,.32,[(.17,.04),(.23,.05),(.3,.01)])],ana=(.2,.32,[(.17,.04),(.23,.05),(.3,.01)]),fc=('#406870','#90b8c0'),pec=('#406870','#a0c8d0'),pecs=.7,eye=(.90,.2,.026),iris='#d8e8c0',scale=0,gloss=1.)
def tuna(X,V,U,f): 
    c=grad('#08204a','#90b8d8','#f8fcff',.3)(X,V,U,f); return mix(c,'#ffd020',bar(X,V,.4,.6,0,.1)*np.exp(-((V-.25)/.09)**2)*.7)
if do('tuna'): fish('tuna',**tun,L=690,nose=930,pat=tuna,tail='moon',tc=('#2a4468','#506c90'),th=.95,tl=.8,dor=[(.5,.68,[(.46,.05),(.58,.10),(.67,.06)]),(.26,.38,[(.16,.13),(.2,.15),(.3,.05)],('#ffd020','#ffe870'))],ana=(.22,.36,[(.12,.13),(.16,.15),(.27,.05)],('#ffd020','#ffe870')),fc=('#2a4468','#6080a8'),pec=('#304868','#6888a8'),pecs=1.1,eye=(.905,.15,.028),iris='#e8f0f0',scale=0,gloss=1.)
def bara(X,V,U,f):
    c=grad('#3a5a5a','#c0d8d8','#ffffff')(X,V,U,f)
    for x in np.arange(.1,.7,.055): c=mix(c,'#203a40',bar(X,V,x,.02,0,.01,.03)*ss(.0,.4,V)*.7)
    return c
if do('barakuda'): fish('barakuda',top=[(0,.022),(.15,.04),(.4,.07),(.65,.08),(.82,.065),(.92,.035),(1,.008)],bot=[(0,.022),(.15,.04),(.4,.075),(.65,.08),(.82,.07),(.92,.045),(1,.02)],L=760,nose=960,pat=bara,tail='fork',tc=('#405858','#708888'),th=.75,tl=.7,dor=[(.44,.56,[(.40,.05),(.46,.08),(.54,.05)]),(.2,.32,[(.16,.06),(.22,.08),(.3,.03)])],ana=(.2,.32,[(.16,.06),(.22,.08),(.3,.03)]),fc=('#506868','#88a0a0'),pec=('#607878','#a0b8b8'),pecs=.6,eye=(.88,.25,.024),iris='#f0e890',scale=7,gloss=1.,mouth=1.4)
def pirana(X,V,U,f):
    c=grad('#3a4a58','#8a9aa8','#e83018')(X,V,U,f); return c+(ss(1.2,1.8,noise(2.5,5))*.35)[...,None]
if do('pirana'): fish('pirana',top=[(0,.05),(.1,.12),(.35,.27),(.6,.30),(.8,.23),(.93,.12),(1,.03)],bot=[(0,.05),(.1,.12),(.35,.26),(.6,.30),(.8,.24),(.93,.16),(1,.08)],L=540,nose=860,pat=pirana,tail='fork',tc=('#3a4048','#686e78'),th=.9,dor=(.26,.55,[(.2,.08),(.32,.15),(.5,.10)]),ana=(.08,.42,[(.04,.06),(.16,.07),(.36,.10)],('#e03018','#a02010')),fc=('#4a5058','#808890'),pec=('#e04028','#ff8060'),iris='#ff3010',scale=7,scb=.7,gloss=.9,mouth=1.5)
def kirnja(X,V,U,f):
    c=grad('#7a1810','#c83a20','#e87850')(X,V,U,f); g=noise(1,6); sx,sy=((X*24)%1-.5),((U*24+np.floor(X*24)%2*.5)%1-.5); return mix(c,'#40c8ff',1-ss(.15,.23,np.hypot(sx,sy)))
if do('kirnja'): fish('kirnja',top=[(0,.07),(.12,.10),(.35,.18),(.6,.215),(.8,.17),(.93,.09),(1,.03)],bot=[(0,.07),(.12,.095),(.35,.165),(.6,.20),(.8,.18),(.93,.12),(1,.07)],pat=kirnja,tail='round',tc=('#a82a18','#e06040'),te='#3090e0',dor=(.12,.76,[(.12,.09),(.25,.11),(.45,.08),(.68,.06)]),ana=(.14,.36,[(.12,.07),(.22,.10),(.33,.05)]),fc=('#a82a18','#d85a38'),fe='#3090e0',pec=('#e06040','#ffb080'),iris='#ffb020',scale=6,mouth=1.6)
def triger(X,V,U,f):
    c=grad('#a89060','#e8dcb8','#ffffff')(X,V,U,f); c=mix(c,'#101420',ss(.0,.08,np.minimum(X-.18-.25*(1-np.abs(V-.0)),.80-X-.0*V)*1.)*(np.abs(V+.05)<.55)*(X<.66)); c=mix(c,'#ffe040',bar(X,V,.66,.02,0,.006,-.16)); c=mix(c,'#1a60e0',bar(X,V,.80,.03,0,.006,-.12)*(V>-.3)); c=mix(c,'#101420',bar(X,V,.765,.035,0,.006,-.12)*(V>-.3))
    c=mix(c,'#ffb020',np.exp(-((V+.12+(X-.9)*.8)/.06)**2)*ss(.68,.74,X)); return mix(c,'#1a60e0',ss(.965,.98,X))
if do('triger'): fish('triger',top=[(0,.045),(.08,.07),(.28,.22),(.52,.29),(.72,.22),(.88,.11),(1,.025)],bot=[(0,.045),(.08,.07),(.28,.22),(.52,.29),(.72,.21),(.88,.10),(1,.03)],pat=triger,tail='flat',tc=('#c8b890','#fff4d8'),th=.7,tl=.8,dor=[(.08,.44,[(.06,.07),(.2,.12),(.38,.10)]),(.5,.66,[(.48,.08),(.54,.10),(.62,.02)],('#303030','#505050'))],ana=(.08,.42,[(.06,.07),(.2,.12),(.36,.08)]),fc=('#e0d8c0','#ffffff'),pec=('#ffe0a0','#ffffff'),eye=(.77,.62,.034),iris='#ff9020',scale=8,pel=False)
def sard(X,V,U,f):
    c=grad('#1a4a7a','#c8dcea','#ffffff',.35)(X,V,U,f); return mix(c,'#102a48',(1-ss(.012,.018,np.hypot(((X*11)%1-.5)/11,(V-.12)*.11)))*(X>.25)*(X<.72)*.7)
if do('srdela'): fish('srdela',**slim,L=660,nose=910,pat=sard,tail='fork',tc=('#7898b0','#b8d0e0'),th=.75,tl=.75,dor=(.42,.60,[(.38,.05),(.46,.09),(.57,.07)]),ana=(.14,.3,[(.12,.03),(.2,.045),(.28,.02)]),fc=('#7898b0','#c0d8e8'),pec=('#90b0c8','#d8ecf8'),pecs=.6,eye=(.89,.15,.032),iris='#f0f4d0',scale=9,scb=.8,gloss=1.2)
def dug(X,V,U,f):
    import colorsys; h=np.clip(.0+ (V+1)/2*.8,0,1); c=cv2.cvtColor(np.dstack([h*360,np.full((H,W),.85),np.full((H,W),.98)]).astype(np.float32),cv2.COLOR_HSV2RGB).astype(float); return c
if do('duga'): fish('duga',**norm,pat=dug,tail='fork',tc=('#ff4a80','#ffd040'),te='#6040ff',dor=D1,ana=A1,fc=('#8a40ff','#ff60c0'),pec=('#40d0ff','#ffe060'),iris='#ffffff',scale=11,scb=.9,gloss=.8)
if do('smaragd'): fish('smaragd',**norm,L=560,pat=grad('#0a8a70','#30e0b0','#c0ffe8'),tail='fork',tc=('#30d0a8','#b0ffe8'),dor=D1,ana=A1,fc=('#30d0a8','#a8ffe0'),pec=('#60e8c8','#d8fff4'),iris='#208060',scale=11,scb=.9,gloss=.8)
if do('grama'): fish('grama',**norm,pat=lambda X,V,U,f:mix(grad('#7a10c0','#a828e8','#d060ff')(X,V,U,f),'#ffd010',1-ss(.38,.58,X+.05*noise(4,2))),tail='round',tc=('#ffcc10','#ffe870'),dor=(.12,.8,[(.16,.06),(.3,.09),(.5,.08),(.7,.08)],('#ffb020','#d050ff')),ana=(.12,.46,[(.15,.06),(.26,.09),(.4,.06)],('#ffd020','#ffe860')),fc=('#a828e8','#e080ff'),pec=('#d060ff','#ffb0ff'),iris='#402080',scale=8)
def ruz(X,V,U,f): return mix(grad('#ff5a90','#ffa0b8','#fff0f4')(X,V,U,f),'#ffffff',ss(.4,.9,np.cos(X*42))*.35)
if do('antija'): fish('antija',**norm,pat=ruz,tail='moon',tc=('#ff5a90','#ffd040'),dor=(.10,.8,[(.1,.09),(.3,.10),(.5,.09),(.68,.20),(.74,.06)]),ana=A1,fc=('#ff6a98','#ffc060'),pec=('#ff90b0','#ffe0e8'),iris='#a040ff',scale=9)
# ---- morski psi, delfin, kit
sh=dict(top=[(0,.022),(.15,.045),(.4,.105),(.62,.125),(.82,.095),(.94,.05),(1,.012)],bot=[(0,.022),(.15,.04),(.4,.08),(.62,.095),(.82,.075),(.94,.03),(1,.0)])
def skrge(f,n=5):
    for i in range(n):
        x=f.Xp(.735+.018*i); M=np.zeros((H,W),np.uint8); y=384+4; cv2.ellipse(M,(int(x),int(y)),(7,32-i*2),0,100,260,255,3,cv2.LINE_AA); f.over(np.zeros((H,W,3))+.08,M/255.*.6*f.a)
sf=dict(tail='shark',th=.95,tl=.85,L=720,nose=950,scale=0,mouth=0,gill=False,pel=[(.36,0),(.32,.02),(.25,.05),(.27,.02),(.29,-.0)],eye=(.895,.22,.015),gloss=.45,pecs=1.35)
sdor=[(.46,.64,[(.40,.13),(.43,.165),(.50,.12),(.60,.03)]),(.14,.22,[(.10,.04),(.13,.045),(.2,.01)])]
def usta(f):
    M=np.zeros((H,W),np.uint8); q=curve([(f.Xp(.93),384+34),(f.Xp(.90),384+30),(f.Xp(.865),384+40)],closed=False); cv2.polylines(M,[np.round(q).astype(np.int32)],False,255,4,cv2.LINE_AA); f.over(np.zeros((H,W,3))+.05,M/255.*.8*f.a); skrge(f)
if do('ajkula'): fish('ajkula',**sh,**sf,pat=grad('#48586a','#8094a4','#f4f8fa',.18),tc=('#4a5a6a','#5c6e80'),dor=sdor,ana=(.16,.24,[(.12,.03),(.15,.04),(.22,.01)]),pec=('#4a5a6a','#66788a'),iris='#101010',after=usta,al1=.99,ra=.12)
def tigar(X,V,U,f):
    c=grad('#4a6058','#90a898','#f8fbf4',.18)(X,V,U,f); q=X*22+np.sin(V*4)*.5; return mix(c,'#1c2a28',ss(.3,.7,np.cos(q*np.pi*.9))*ss(-.15,.3,V)*(1-ss(.72,.8,X))*.75)
if do('tigrasta'): fish('tigrasta',**sh,**sf,pat=tigar,tc=('#485a54','#5c7068'),dor=sdor,ana=(.16,.24,[(.12,.03),(.15,.04),(.22,.01)]),pec=('#485a54','#64786e'),iris='#101010',after=usta,al1=.99,ra=.12)
dl=dict(top=[(0,.025),(.15,.055),(.4,.115),(.62,.13),(.80,.115),(.875,.075),(.905,.035),(1,.014)],bot=[(0,.02),(.15,.045),(.4,.095),(.62,.11),(.80,.08),(.875,.045),(.905,.033),(1,.018)])
def ustad(f):
    M=np.zeros((H,W),np.uint8); q=curve([(f.Xp(.995),384+1),(f.Xp(.92),384+4),(f.Xp(.875),384+1),(f.Xp(.86),384-8)],closed=False); cv2.polylines(M,[np.round(q).astype(np.int32)],False,255,3,cv2.LINE_AA); f.over(np.zeros((H,W,3))+.05,M/255.*.75*f.a)
if do('delfin'): fish('delfin',**dl,L=700,nose=940,pat=grad('#3a566e','#7c9cb4','#f0f8fc',.22),tail='moon',tc=('#3a566e','#4a6a84'),th=.42,tl=.9,dor=(.42,.60,[(.32,.12),(.36,.15),(.46,.11),(.56,.03)]),fc=('#3a566e','#4a6a84'),pec=('#3a566e','#54748e'),pecs=1.05,pel=False,eye=(.845,.0,.013),iris='#201810',scale=0,mouth=0,gill=False,after=ustad,gloss=.8,al1=.99,ra=.12)
wh=dict(top=[(0,.02),(.15,.045),(.4,.105),(.62,.13),(.82,.10),(.95,.05),(1,.012)],bot=[(0,.02),(.15,.045),(.4,.11),(.62,.155),(.82,.14),(.95,.07),(1,.015)])
def kitp(X,V,U,f):
    c=grad('#16324c','#34607e','#a8c8d8',.3)(X,V,U,f); q=(U+.02)*95+X*3; c=mix(c,'#1a3a52',ss(.2,.8,np.cos(q*np.pi))*(V<-.12)*ss(.42,.55,X)*.75); return c*(1+.05*noise(12,3))[...,None]+(ss(2.,2.8,noise(3,12))*.12)[...,None]
def kitu(f):
    M=np.zeros((H,W),np.uint8); q=curve([(f.Xp(.995),384+2),(f.Xp(.92),384+6),(f.Xp(.83),384+20),(f.Xp(.79),384+42)],closed=False); cv2.polylines(M,[np.round(q).astype(np.int32)],False,255,4,cv2.LINE_AA); f.over(np.zeros((H,W,3))+.04,M/255.*.7*f.a)
if do('kit'): fish('kit',**wh,L=760,nose=980,pat=kitp,tail='moon',tc=('#16324c','#24465e'),th=.5,tl=.95,dor=(.20,.32,[(.16,.035),(.2,.045),(.28,.015)]),fc=('#16324c','#24465e'),pec=('#1c3a54','#6c98b0'),pecs=1.8,pel=False,eye=(.775,-.22,.010),iris='#201810',scale=0,mouth=0,gill=False,after=kitu,gloss=.35,al1=.99,ra=.12)
def orkap(X,V,U,f):
    c=np.zeros((H,W,3))+C('#10141c'); c=mix(c,'#f8fbff',1-ss(-.62,-.5,V+.35*np.sin(X*8-1.2)*(X<.6))); return mix(c,'#f8fbff',1-ss(.8,1.05,((X-.80)/.052)**2+((V-.33)/.17)**2))
if do('orka'): fish('orka',**wh,L=700,nose=945,pat=orkap,tail='moon',tc=('#10141c','#1c222c'),th=.5,tl=.9,dor=(.44,.60,[(.40,.17),(.43,.22),(.49,.15),(.57,.03)]),fc=('#10141c','#1c222c'),pec=('#10141c','#1c222c'),pecs=1.3,pel=False,eye=(.85,.02,.011),iris='#201810',scale=0,mouth=0,gill=False,after=kitu,gloss=.8,al1=.99,ra=.12)
# udicarka (dubinska riba sa svjetiljkom)
def udi(f):
    q=curve([(f.Xp(.72),f.Ty(.72)+10),(f.Xp(.70),f.Ty(.72)-95),(f.Xp(.86),f.Ty(.72)-150),(f.Xp(1.02),f.Ty(.72)-85)],closed=False); M=np.zeros((H,W),np.uint8); cv2.polylines(M,[np.round(q).astype(np.int32)],False,255,7,cv2.LINE_AA); f.over(np.zeros((H,W,3))+C('#5a4030'),M/255.)
    x,y=q[-1]; d=np.hypot(f.X-x,f.Y-y); f.over(np.zeros((H,W,3))+C('#60ffe0'),np.exp(-(d/38)**2)*.55); f.over(np.zeros((H,W,3))+C('#eafffa'),1-ss(11,17,d))
def zubi(f):
    M=np.zeros((H,W),np.uint8); cy=384; mo=[(f.Xp(1.0),cy-20),(f.Xp(.93),cy-2),(f.Xp(.80),cy+2),(f.Xp(.72),cy+30),(f.Xp(.80),cy+62),(f.Xp(.93),cy+66),(f.Xp(1.0),cy+45)]
    P=curve(mo); f.over(np.zeros((H,W,3))+C('#200808'),poly(P)*f.a)
    for i in range(9):
        t=i/8; x=f.Xp(.76+.225*t); y=cy+2-20*t**2; l=(34 if i%2 else 22); yb=cy+58-6*t
        for tr in ([(x-7,y-4),(x+7,y-4),(x+2,y+l)],[(x-3,yb+6),(x+11,yb+6),(x+4,yb-l*.9)]): f.over(np.zeros((H,W,3))+C('#f0f4e0'),poly(tr)*np.clip(gaussian_filter(f.a,3)*1.2,0,1))
if do('udicarka'): fish('udicarka',top=[(0,.06),(.1,.10),(.3,.22),(.55,.30),(.78,.24),(.93,.11),(1,.04)],bot=[(0,.06),(.1,.10),(.3,.22),(.55,.31),(.78,.29),(.93,.20),(1,.10)],L=500,nose=820,pat=lambda X,V,U,f:grad('#3a2620','#5c4034','#382826')(X,V,U,f)*(1+.16*noise(6,8))[...,None],tail='round',tc=('#5a3c30','#8a6050'),th=.75,dor=(.06,.3,[(.04,.08),(.14,.11),(.26,.06)]),ana=(.06,.26,[(.04,.08),(.14,.09),(.22,.05)]),fc=('#5a3c30','#8a6050'),pec=('#6a4838','#9a7060'),pecs=.8,pel=False,eye=(.80,.55,.026),iris='#b0fff0',scale=0,mouth=0,gill=False,after=lambda f:(zubi(f),udi(f)),gloss=.35)
# murina
mur=lambda X,V,U,f:mix(grad('#c89a10','#f0c820','#fff080')(X,V,U,f),'#3a2408',ss(.75,1.,noise(6,31)))
if do('murina'): fish('murina',top=[(0,.004),(.1,.03),(.4,.045),(.8,.05),(.93,.045),(.98,.025),(1,.01)],bot=[(0,.004),(.1,.025),(.4,.035),(.8,.045),(.93,.04),(.98,.025),(1,.015)],L=920,nose=985,pat=mur,tail=None,dor=(.0,.84,[(.03,.018),(.3,.03),(.6,.028),(.8,.012)]),fc=('#d8a818','#fff0a0'),pec=None,pel=False,eye=(.955,.3,.010),iris='#ffffff',scale=0,mouth=.8,gill=False)
json.dump(ribe.META,open(OUT+'/meta_%s.json'%('all' if not S else 'x'),'w'))
