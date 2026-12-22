# Pravi sve slike i layoute za aplikaciju Satovi.  python3 gen.py <folder fontova> <pregled folder>
import sys,os,re,json,glob,io,shutil
from playwright.sync_api import sync_playwright
from PIL import Image
FD,OUT=sys.argv[1],sys.argv[2];here=os.path.dirname(os.path.abspath(__file__));M=here+'/../app/src/main';R=M+'/res'
for d in ('drawable-xxhdpi','drawable-nodpi','layout','layout-v31','xml','values'):os.makedirs(f'{R}/{d}',exist_ok=True)
os.makedirs(M+'/assets',exist_ok=True);os.makedirs(OUT,exist_ok=True)
js=open(here+'/stil.js').read()
def fp(n):return glob.glob(f'{FD}/{n}.[to]tf')[0]
ids=sorted(set(map(int,re.findall(r'v\((\d+)\)',js))))
css=''.join(f"@font-face{{font-family:v{i};src:url('/f/{os.path.basename(fp(i))}')}}" for i in ids)+"@font-face{font-family:amiri;src:url('/f/amiri.ttf')}@font-face{font-family:unif;src:url('/f/unifont.otf')}"
def save(b,p,pal=True):
    im=Image.open(io.BytesIO(b)).convert('RGBA')
    im.save(p);return im
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page(viewport={'width':1000,'height':1000})
    def h(rt):
        u=rt.request.url
        if '/f/' in u: rt.fulfill(path=f"{FD}/{u.split('/f/')[1]}",headers={'Access-Control-Allow-Origin':'*'})
        else: rt.fulfill(body='<!doctype html><style>'+css+'body{margin:0;background:transparent}svg{display:block}</style><body></body>',content_type='text/html')
    pg.route('**/*',h);pg.goto('http://x.local/')
    pg.evaluate("Promise.all([...document.fonts].map(f=>f.load()))");pg.add_script_tag(content=js+';window.DIG=DIG;window.ANA=ANA;')
    def shot(svg,w,h):
        pg.set_viewport_size({'width':max(100,w),'height':max(100,h)});pg.evaluate("s=>{document.body.innerHTML=s}",svg)
        return pg.screenshot(omit_background=True,clip={'x':0,'y':0,'width':w,'height':h})
    na,nd=pg.evaluate("[ANA.length,DIG.length]");assert (na,nd)==(30,50),(na,nd)
    meta={'a':[],'d':[]};dfs=set()
    for i in range(na):
        o=pg.evaluate("i=>({n:ANA[i].n,d:dial(ANA[i]),h:hand(ANA[i],'h'),m:hand(ANA[i],'m'),s:hand(ANA[i],'s')})",i);k=f'a{i+1:02d}'
        L=save(shot(o['d'],800,800),f'{R}/drawable-xxhdpi/{k}_d.png')
        for q,ang in (('h',10*30+8/2),('m',8*6+3),('s',36*6)):
            H=save(shot(o[q],144,800),f'{R}/drawable-xxhdpi/{k}_{q}.png');C=Image.new('RGBA',(800,800));C.paste(H,(328,0));L=Image.alpha_composite(L,C.rotate(-ang,Image.BICUBIC))
        L.resize((300,300),Image.LANCZOS).save(f'{R}/drawable-nodpi/p_{k}.png');L.resize((360,360),Image.LANCZOS).save(f'{OUT}/{k}.png');meta['a'].append(o['n'])
    from PIL import ImageDraw,ImageFont
    for i in range(nd):
        o=pg.evaluate("i=>{const r=digital(DIG[i]);r.n=DIG[i].n;return r}",i);k=f'd{i+1:02d}';m=o['meta'];m['n']=o['n']
        B=save(shot(o['base'],o['W'],o['H']),f'{M}/assets/{k}_b.png');S=save(shot(o['sheet'],o['sw'],o['sh']),f'{M}/assets/{k}_s.png')
        L=B.copy()
        for (g,x,y),c in zip(m['s'],'100836'):
            ry,cw,ch=m['r'][g];cel=S.crop((int(c)*cw,ry,int(c)*cw+cw,ry+ch));T=Image.new('RGBA',L.size);T.paste(cel,(x,y));L=Image.alpha_composite(L,T)
        if m['dt']:
            dfs.add(m['df']);f=ImageFont.truetype(fp(m['df']),m['dt'][2]);T=Image.new('RGBA',L.size);dr=ImageDraw.Draw(T);t='utorak, 22. decembar'
            sh=(0,0,0,0) if o['n'] in('Pisaća mašina','Mliječna pločica') else (0,0,0,130)
            dr.text((m['dt'][0]+2,m['dt'][1]+3),t,font=f,fill=sh,anchor='ms');dr.text(m['dt'][:2],t,font=f,fill=m['dc'],anchor='ms');L=Image.alpha_composite(L,T)
            m['dsh']=1 if sh[3] else 0
        L.save(f'{OUT}/{k}.png');L.resize((L.width//2,L.height//2),Image.LANCZOS).save(f'{R}/drawable-nodpi/p_{k}.png');meta['d'].append(m)
    b.close()
from fontTools.ttLib import TTFont
from fontTools import subset
for i in dfs:
    f=TTFont(fp(i));s=subset.Subsetter();s.populate(text='abcdefghijklmnopqrstuvwxyzčćšžđABCDEFGHIJKLMNOPQRSTUVWXYZČĆŠŽĐ0123456789., ');s.subset(f);f.flavor=None;f.save(f'{M}/assets/f{i}.ttf')
json.dump(meta,open(M+'/assets/s.json','w'),ensure_ascii=False,separators=(',',':'))
X='<?xml version="1.0" encoding="utf-8"?>\n';NS='xmlns:android="http://schemas.android.com/apk/res/android"';FL='android:layout_width="match_parent" android:layout_height="match_parent"'
strs='';rec='';cls=''
def esc(s):return s.replace("'","\\'")
for i in range(80):
    an=i<30;j=i+1 if an else i-29;k=('a' if an else 'd')+f'{j:02d}';C=k.upper()
    if an:
        ha=f'<AnalogClock {FL} android:dial="@drawable/{k}_d" android:hand_hour="@drawable/{k}_h" android:hand_minute="@drawable/{k}_m"'
        open(f'{R}/layout-v31/{k}.xml','w').write(f'{X}<FrameLayout {NS} android:id="@+id/k" {FL}>{ha} android:hand_second="@drawable/{k}_s"/></FrameLayout>\n')
        open(f'{R}/layout/{k}.xml','w').write(f'{X}<FrameLayout {NS} android:id="@+id/k" {FL}><FrameLayout android:id="@+id/t" {FL}>{ha}/><TextClock android:layout_width="wrap_content" android:layout_height="wrap_content" android:layout_gravity="bottom|center_horizontal" android:layout_marginBottom="28dp" android:format12Hour="ss" android:format24Hour="ss" android:textColor="#FFFFFF" android:shadowColor="#000000" android:shadowRadius="4" android:textSize="14sp"/></FrameLayout><ImageView android:id="@+id/b" {FL} android:scaleType="fitCenter" android:visibility="gone" android:contentDescription="@string/{k}"/></FrameLayout>\n')
        w=h=110;nm='Analogni %02d - %s'%(j,meta['a'][i]);cw=ch=2
    else:
        m=meta['d'][i-30];nm='Digitalni %02d - %s'%(j,m['n']);cw,ch=(2,2) if m['w']==440 else (4,2) if m['h']==300 else (4,1);w=110 if cw==2 else 250;h=110 if ch==2 else 48
    strs+=f'<string name="{k}">{esc(nm)}</string>\n'
    open(f'{R}/xml/{k}.xml','w').write(f'{X}<appwidget-provider {NS} android:minWidth="{w}dp" android:minHeight="{h}dp" android:targetCellWidth="{cw}" android:targetCellHeight="{ch}" android:minResizeWidth="{60 if an or cw==2 else 110}dp" android:minResizeHeight="40dp" android:updatePeriodMillis="1800000" android:previewImage="@drawable/p_{k}" android:initialLayout="@layout/{k if an else "dig"}" android:resizeMode="horizontal|vertical" android:widgetCategory="home_screen"/>\n')
    rec+=f'''        <receiver android:name=".Vidzeti${C}" android:exported="true" android:label="@string/{k}"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/{k}"/></receiver>\n'''
    cls+=f'    public static class {C} extends Baza {{}}\n'
open(f'{R}/layout/dig.xml','w').write(f'''{X}<FrameLayout {NS} android:id="@+id/k" {FL}><TextClock android:id="@+id/t" {FL} android:gravity="center" android:maxLines="1" android:autoSizeTextType="uniform" android:autoSizeMinTextSize="12sp" android:autoSizeMaxTextSize="96sp" android:format12Hour="HH:mm:ss" android:format24Hour="HH:mm:ss" android:textColor="#FFFFFF" android:shadowColor="#000000" android:shadowRadius="4" android:textSize="40sp"/><ImageView android:id="@+id/b" {FL} android:scaleType="fitCenter" android:visibility="gone" android:contentDescription="@string/app"/></FrameLayout>\n''')
open(f'{R}/values/strings.xml','w').write(f'{X}<resources>\n<string name="app">Satovi vidžeti</string>\n{strs}</resources>\n')
open(M+'/java/ba/dubnice/satovi/Vidzeti.java','w').write('package ba.dubnice.satovi;\n\n/** Svaki sat je poseban vidzet u izborniku telefona (pravi ga alat/gen.py). */\npublic class Vidzeti {\n'+cls+'}\n')
t=open(here+'/AndroidManifest.predlozak.xml').read();open(M+'/AndroidManifest.xml','w').write(t.replace('<!--VIDZETI-->',rec.strip()))
def sheet(ks,cols,cw,ch,out):
    im=Image.new('RGB',(cols*cw,-(-len(ks)//cols)*ch));px=Image.linear_gradient('L').resize(im.size);im=Image.composite(Image.new('RGB',im.size,(70,40,95)),Image.new('RGB',im.size,(40,105,130)),px)
    for n,k in enumerate(ks):
        p=Image.open(f'{OUT}/{k}.png');p.thumbnail((cw-14,ch-14));im.paste(p,((n%cols)*cw+(cw-p.width)//2,n//cols*ch+(ch-p.height)//2),p)
    im.save(out)
sheet([f'a{i:02d}' for i in range(1,31)],5,300,300,OUT+'/analogni.png');sheet([f'd{i:02d}' for i in range(1,26)],3,480,190,OUT+'/dig1.png');sheet([f'd{i:02d}' for i in range(26,51)],3,480,190,OUT+'/dig2.png')
