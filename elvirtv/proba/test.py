"""Prolazi kroz aplikaciju na emulatoru i pravi slike."""
import subprocess as sp, time, re, os, html, sys
O='/tmp/out/slike'; os.makedirs(O,exist_ok=True); bad=[]
def sh(*a): return sp.run(['adb','shell',*a],capture_output=True,text=True,timeout=90).stdout
def dump():
    for _ in range(4):
        sh('rm','-f','/sdcard/u.xml'); sh('uiautomator','dump','/sdcard/u.xml'); x=sh('cat','/sdcard/u.xml')
        if '<node' in x: return x
        time.sleep(1)
    return ''
def find(t,x=None):
    x=x or dump()
    for m in re.finditer(r'<node[^>]*>',x):
        n=m.group(0); v=[html.unescape(k) for k in re.findall(r'(?:text|content-desc|hint)="([^"]*)"',n)]
        if any(t==k for k in v) or any(t in k for k in v if len(t)>5):
            a=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',n).group(1)))); return (a[0]+a[2])//2,(a[1]+a[3])//2
def tap(t,long=False,must=True):
    for _ in range(6):
        p=find(t)
        if p:
            sh('input','swipe',*map(str,(*p,*p,'900' if long else '60'))); time.sleep(1.5); return p
        time.sleep(1.5)
    if must: bad.append('nema: '+t); print('NEMA',t,flush=True); shot('greska_'+re.sub(r'\W','',t)); (len(bad)>4 and (print('PREKID',bad,flush=True), os._exit(1)))
def have(t):
    for _ in range(6):
        if find(t): print('OK',t,flush=True); return
        time.sleep(1.5)
    bad.append('ne vidi se: '+t); print('NE VIDI SE',t,flush=True)
n=0
def shot(t):
    global n; n+=1
    open(f'{O}/{n:02d}_{t}.png','wb').write(sp.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
def typ(field,s): tap(field); sh('input','text',s.replace(' ','%s')); 
def back(): sh('input','keyevent','4'); time.sleep(1.5)
for p in ('policy_control',): sh('settings','put','global','window_animation_scale','0')
sh('settings','put','secure','immersive_mode_confirmations','confirmed')
sh('pm','grant','ba.dubnice.elvirtv','android.permission.POST_NOTIFICATIONS')
sh('am','start','-n','ba.dubnice.elvirtv/.MainActivity'); time.sleep(6); shot('prijava')
# 1) samo korisnik i lozinka; server se pita samo prvi put
have('Server operatera nije podešen. Dodirni i podesi jednom.')
typ('Korisničko ime','proba'); typ('Lozinka','kriva'); sh('input','keyevent','66'); time.sleep(2)
have('Server operatera'); typ('Adresa servera','10.0.2.2:8099'); shot('server_jednom'); tap('SAČUVAJ'); time.sleep(4)
have('Pogrešno korisničko ime ili lozinka.'); shot('pogresna')
tap('Prikaži lozinku'); tap('kriva'); [sh('input','keyevent','67') for _ in range(7)]; sh('input','keyevent','123'); [sh('input','keyevent','67') for _ in range(6)]
sh('input','text','tajna%s1'); sh('input','keyevent','66'); time.sleep(8); have('Sportski'); shot('pocetna')
tap('Kanali'); have('Proba 1 HD'); shot('kanali')
tap('TV program'); have('DANAS'); shot('program')
have('Unazad do 3 dana. Dodirnite emisiju da je pustite.')
tap('JUČER'); shot('jucer')
def log(): return open('/tmp/out/server.txt',errors='replace').read()
def shifts(): return re.findall(r'GET /timeshift/proba/tajna%201/(\d+)/([\d:-]+)/(\d+)\.ts',log())
import datetime as dt
tok=lambda: dt.datetime.utcnow()+dt.timedelta(hours=9)
sh('input','tap','500','1300'); time.sleep(8); shot('emisija_jucer')
q=shifts(); print('jucer',q,flush=True)
if not q or not (3<(tok()-dt.datetime.strptime(q[-1][1],'%Y-%m-%d:%H-%M')).total_seconds()/3600<48): bad.append('emisija od jucer')
back(); back()
if find('DANAS') or find('JUČER'): back()
tap('Proba 1 HD'); time.sleep(6); shot('plejer')
P={}
def panel(t):
    """Otvori meni u plejeru i dodirni dugme; pozicija se zapamti jer se meni brzo sakrije."""
    for _ in range(5):
        if t in P: break
        sh('input','tap','1100','200'); time.sleep(1); x=dump()
        for k in ('⏮ Od početka','⏪ 10 min','⏪ 1 min','⏸ Pauza','● Uživo'):
            p=find(k,x) if x else None
            if p: P[k]=p
        if t in P: print('meni',P,flush=True)
        time.sleep(11)
    if t not in P: bad.append('nema dugmeta '+t); print('NEMA',t,flush=True); shot('nema_dugmeta'); return
    sh('input','tap','1100','200'); time.sleep(1); shot('plejer_meni'); sh('input','tap',*map(str,P[t])); time.sleep(7)
n0=len(shifts()); panel('⏮ Od početka'); q=shifts(); print('od pocetka',q[n0:],flush=True)
if len(q)<=n0 or not q[-1][1].endswith('-10') or not (0<=(tok()-dt.datetime.strptime(q[-1][1],'%Y-%m-%d:%H-%M')).total_seconds()<=3700): bad.append('od pocetka emisije')
time.sleep(5); n0=len(shifts()); panel('⏪ 10 min'); q=shifts(); print('10 min',q[n0:],flush=True)
if len(q)<=n0: bad.append('10 min unazad')
shot('unazad'); time.sleep(5); n0=log().count('GET /live/'); panel('● Uživo')
if log().count('GET /live/')<=n0: bad.append('nazad na uzivo')
time.sleep(12); sh('input','swipe','1100','300','1100','300','1000'); time.sleep(3); have('DANAS'); shot('drzi_u_plejeru'); back(); back()
if not find('Kanali'): back()
tap('Test Sport 1',long=True); have('DANAS'); have('Vijesti'); shot('drzi_prst'); tap('Dodaj u omiljene'); have('Ukloni iz omiljenih'); back(); have('★ Test Sport 1')
tap('Test Sport 2',long=True); have('Lista ne čuva prošle emisije za ovaj kanal.'); tap('Snimaj kanal'); tap('●  Snimaj: Test Sport 2'); time.sleep(3); have('Pauziraj snimanje'); shot('snima'); tap('Prekini snimanje'); time.sleep(3); tap('Zatvori'); back()
print(sh('ls','-l','/sdcard/Android/data/ba.dubnice.elvirtv/files/Snimci'),flush=True)
# crveni kruzic: pocni, pauza, nastavi, prekini
tap('Početna'); shot('kruzic'); tap('Snimanje'); have('Izaberi kanal za snimanje'); shot('kruzic_prozor')
tap('Izaberi kanal za snimanje'); typ('Traži kanal za snimanje','kids'); time.sleep(1); shot('kruzic_izbor'); tap('Test Kids'); time.sleep(8)
have('Pauziraj snimanje'); shot('kruzic_snima'); tap('Pauziraj snimanje'); have('Nastavi snimanje'); shot('kruzic_pauza')
D='/sdcard/Android/data/ba.dubnice.elvirtv/files/Snimci/'
vel=lambda: int(sh('sh','-c',"'stat -c %s "+D+"Test_Kids*'").strip() or 0)
v1=vel(); time.sleep(12); v2=vel(); print('pauza, velicina',v1,v2,flush=True)
if v1!=v2 or not v1: bad.append('pauza ne staje')
tap('Zatvori'); shot('kruzic_pauza_pocetna'); tap('Snimanje, pauza')
tap('Nastavi snimanje'); time.sleep(10); have('Pauziraj snimanje'); tap('Prekini snimanje'); time.sleep(3); have('Izaberi kanal za snimanje'); tap('Zatvori'); have('Snimanje')
sp.run('adb pull '+D+' /tmp/snimci',shell=True,capture_output=True); import glob
for f in glob.glob('/tmp/snimci/**/Test_Kids*',recursive=True):
    t=[float(x) for x in sp.run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=dts_time','-of','csv=p=0',f],capture_output=True,text=True).stdout.replace(',','').split() if x!='N/A']
    g=[b-a for a,b in zip(t,t[1:])]; print('SNIMAK sekundi',round(t[-1]-t[0],1),'najveci skok',round(max(g),2),'najmanji',round(min(g),2),flush=True)
    if max(g)>1.5 or min(g)<-1 or t[-1]-t[0]<12: bad.append('snimak nije spojen')
    break
else: bad.append('nema snimka Test_Kids')
tap('Kanali')
tap('Traži'); sh('input','text','carsija'); time.sleep(2); have('Kanal Čaršija'); shot('trazi'); back(); back()
if not find('Filmovi'): back()
tap('Filmovi'); time.sleep(3); have('Probni film broj 100'); shot('filmovi')
tap('Serije'); tap('Probna serija'); have('Epizoda 1'); shot('epizode'); back()
tap('Početna'); have('Omiljeni'); shot('pocetna2')
tap('Više'); have('Prijavljeni nalog: proba'); shot('vise')
tap('Moji snimci'); have('Snimaka: 2'); shot('snimci'); tap('Test Sport 2'); time.sleep(5); shot('snimak_pusten'); back(); back()
if not find('Promijeni nalog ili M3U listu'): tap('Više')
tap('Promijeni nalog ili M3U listu'); have('Server: 10.0.2.2:8099'); shot('korisnik_zapamcen'); tap('Xtream kod'); have('PRIJAVI SE'); shot('xtream'); tap('PRIJAVI SE'); time.sleep(8); have('Sportski')
tap('Više'); tap('Promijeni nalog ili M3U listu'); tap('M3U lista'); typ('Link na M3U listu','http://10.0.2.2:8099/lista.m3u'); back(); shot('m3u'); tap('UČITAJ LISTU'); time.sleep(8); have('Sportski'); shot('pocetna_m3u')
tap('Kanali'); have('Test Sport 1'); shot('kanali_m3u'); 
tap('Filmovi'); have('Film iz liste')
sh('am','force-stop','ba.dubnice.elvirtv'); sh('am','start','-n','ba.dubnice.elvirtv/.MainActivity'); time.sleep(6); have('Sportski')
tap('Više'); tap('Gledaj na televizoru'); tap('UKLJUČI'); time.sleep(3); have('ISKLJUČI'); shot('televizor')
sp.run(['adb','forward','tcp:8090','tcp:8090'])
px=sh('run-as','ba.dubnice.elvirtv','cat','shared_prefs/elvirtv.xml'); kod=re.search(r'name="tvCode">(\d+)',px).group(1)
r=sp.run(['node','elvirtv/proba/tv.js','http://127.0.0.1:8090/',kod],capture_output=True,text=True,timeout=240); print(r.stdout,r.stderr[-1500:],flush=True)
if 'TV OK' not in r.stdout: bad.append('televizor')
tap('ISKLJUČI'); time.sleep(2); have('UKLJUČI'); back()
sh('settings','put','system','accelerometer_rotation','0'); sh('settings','put','system','user_rotation','1'); time.sleep(4); shot('polozeno')
log=sp.run(['adb','logcat','-d'],capture_output=True,text=True,errors='replace').stdout
cr=re.findall(r'.*(?:FATAL EXCEPTION|AndroidRuntime).*',log); open('/tmp/out/log.txt','w').write('\n'.join(cr))
if 'FATAL EXCEPTION' in '\n'.join(cr): bad.append('pad aplikacije')
open('/tmp/out/rezultat.txt','w').write('\n'.join(bad) or 'SVE OK'); print('REZULTAT',bad or 'SVE OK')
