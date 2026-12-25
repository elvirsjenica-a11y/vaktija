# Sinteza svih zvukova
import numpy as np, os, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=22050; O=os.path.dirname(os.path.abspath(__file__))+'/../app/src/main/assets/zvuk'; os.makedirs(O,exist_ok=True)
r=np.random.default_rng(12)
def bp(x,a,b,n=2): return sosfilt(butter(n,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,n=2): return sosfilt(butter(n,a,fs=SR,output='sos'),x)
def sv(n,x,pk=.8):
    x=x/np.abs(x).max()*pk; wavfile.write('/tmp/z.wav',SR,(x*32767).astype(np.int16)); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/z.wav','-c:a','libvorbis','-q:a','4',f'{O}/{n}.ogg'],check=True); print(n,round(len(x)/SR,2),'s rms',round(float(np.sqrt((x**2).mean())),3))
def mj(f,d,up=.5):
    t=np.arange(int(SR*d))/SR; ff=f*(1+up*t/d); return np.sin(2*np.pi*np.cumsum(ff)/SR)*np.exp(-t*5.5/d)*np.minimum(t*400,1)
def dod(x,y,t,g=1.):
    i=int(t*SR); y=y[:len(x)-i]; 
    if len(y)>0: x[i:i+len(y)]+=y*g
def rev(x,d=2.5,w=.35,cut=1800):
    n=int(SR*d); h=lp(r.normal(size=n),cut)*np.exp(-np.arange(n)/SR*6.9/d); h/=np.sqrt((h**2).sum()); y=fftconvolve(np.r_[x,np.zeros(n)],h)[:len(x)+n]; return np.r_[x,np.zeros(n)]+w*y
def grozd(d,n,f0=350,f1=1500,dens=1.):
    x=np.zeros(int(SR*(d+.4)))
    for _ in range(n): t=r.beta(1.3,2.)*d; f=np.exp(r.uniform(np.log(f0),np.log(f1))); dod(x,mj(f,r.uniform(.035,.13)*(700/f)**.3,r.uniform(.15,.9)),t,r.uniform(.2,1)*(f0/f)**.35)
    return x
# more: petlja bez spoja (kruzni sum)
N=SR*20; F=np.fft.rfftfreq(N,1/SR); S=np.fft.rfft(r.normal(size=N)); w=(1/np.maximum(F,28)**1.05)*np.exp(-(F/900)**1.2)*(1-np.exp(-(F/45)**2)); b=np.fft.irfft(S*w); b/=b.std(); t=np.arange(N)/N*2*np.pi; b*=1+.35*np.sin(2*t)+.22*np.sin(5*t+1)
S=np.fft.rfft(r.normal(size=N)); w=np.exp(-((F-650)/300)**2); c=np.fft.irfft(S*w); c/=c.std(); c*=(.5+.5*np.sin(3*t+2))**2
x=b+.13*c; g=np.zeros(N+SR)
for _ in range(38): dod(g,mj(r.uniform(260,900),r.uniform(.05,.14),.5),r.uniform(0,20),r.uniform(.05,.35))
g[:SR]+=g[N:]; x=x+g[:N]*1.6; sv('more',x,.75)
for i,(d,n) in enumerate(((1.1,16),(1.8,34),(.7,8))): sv(f'mjehurici{i+1}',lp(grozd(d,n),3200),.7)
def skripa(d,f0,f1):
    n=int(SR*d); t=np.arange(n)/n; rate=f0+(f1-f0)*np.sin(t*np.pi*.9)**1.2+9*np.interp(np.arange(n),np.arange(0,n,900),r.normal(size=len(range(0,n,900)))); ph=np.cumsum(rate)/SR; im=np.diff(np.floor(ph),prepend=0)*(.55+.45*r.random(n)); y=sum(g*bp(im,a,b) for a,b,g in ((330,430,1.),(700,860,.8),(1250,1500,.7),(2100,2500,.3))); return y*np.sin(np.pi*t)**.6
def udar(): t=np.arange(int(SR*.6))/SR; return np.sin(2*np.pi*(78*t-22*t*t))*np.exp(-t*11)*1.+bp(r.normal(size=len(t)),180,900)*np.exp(-t*32)*.7
x=np.zeros(int(SR*3.4)); sk=skripa(1.35,38,95); sk/=np.abs(sk).max(); dod(x,sk,0,.8); u=udar(); dod(x,u,.02,.22); gz=grozd(2.2,64,300,1700); gz/=np.abs(gz).max(); dod(x,gz,.75,.85); sv('sanduk_otvori',lp(rev(x,.7,.18),3000),.85)
x=np.zeros(int(SR*1.7)); sk=skripa(.7,85,45); sk/=np.abs(sk).max(); dod(x,sk,0,.5); u=udar(); u/=np.abs(u).max(); dod(x,u,.68,1.); gz=grozd(.6,9); dod(x,gz/np.abs(gz).max(),.8,.3); sv('sanduk_zatvori',lp(rev(x,.7,.2),2200),.85)
def pjesma(noteovi,tot,seed):
    x=np.zeros(int(SR*tot))
    for t0,d,tac,gr,am in noteovi:
        n=int(SR*d); u=np.linspace(0,1,n); f=np.exp(np.interp(u,np.linspace(0,1,len(tac)),np.log(tac))); k=np.hanning(1501); k/=k.sum(); f=np.convolve(np.pad(f,750,'edge'),k,'valid'); f=f*(1+.012*np.sin(2*np.pi*5.2*u*d)*u); ph=2*np.pi*np.cumsum(f)/SR; y=sum(np.sin(ph*h+h)*a for h,a in ((1,1.),(2,.42),(3,.20),(4,.10),(5,.05)))
        if gr: y=y*(1+.55*np.sin(2*np.pi*gr*u*d))
        y=y+.05*bp(r.normal(size=n),200,900); e=np.minimum(u/.16,1)**1.5*np.minimum((1-u)/.28,1)**1.4; dod(x,y*e,t0,am)
    return lp(rev(x,4.2,.75,1100),1700)
sv('kit1',pjesma([(0,2.6,[150,190,420,360],0,1),(2.9,1.8,[330,520,610,300],0,.8),(5,3.0,[210,170,120,95],16,.9)],8.4,1),.85)
sv('kit2',pjesma([(0,3.4,[95,110,160,130,85],0,1),(3.7,1.2,[400,760,900],0,.55),(5.1,1.2,[420,800,690],0,.5),(6.6,2.6,[260,340,220,140],11,.9)],9.4,2),.85)
sv('kit3',pjesma([(0,1.5,[240,480,560,520],0,.8),(1.9,1.5,[240,500,600,430],0,.8),(3.8,3.6,[360,300,230,150,110],0,1)],7.6,3),.85)
x=np.zeros(int(SR*.9)); t=np.arange(int(SR*.4))/SR; dod(x,bp(r.normal(size=len(t)),220,1100)*np.sin(np.pi*t/.4)**2,0,.7); gz=grozd(.45,9,500,1600); dod(x,gz/np.abs(gz).max(),.08,.6); sv('dodir',lp(x,2600),.7)
