# Pravi PNG ikonice (stil_boja) i activity-alias unose u manifestu. Pokretanje: python3 tools/ikone.py
import base64, pathlib, re
from playwright.sync_api import sync_playwright
M = pathlib.Path('app/src/main')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.set_content('<canvas id=c width=192 height=192></canvas>')
    pg.add_script_tag(path=str(M / 'assets/ikone.js'))
    data = pg.evaluate("""()=>IKONE.flatMap((ik,s)=>IKBOJE.map((c,n)=>{const x=document.getElementById('c').getContext('2d');
      x.clearRect(0,0,192,192);ik[1](x,c[1],c[2]);return[s+'_'+n,document.getElementById('c').toDataURL()]}))""")
    b.close()
for k, url in data:
    (M / f'res/mipmap-xxhdpi/ik_{k}.png').write_bytes(base64.b64decode(url.split(',')[1]))
(M / 'res/mipmap-xxhdpi/ic_launcher.png').write_bytes((M / 'res/mipmap-xxhdpi/ik_0_0.png').read_bytes())
al = ''.join(f'''        <activity-alias android:name=".Ik{k}" android:targetActivity=".MainActivity" android:exported="true" android:enabled="{str(k == '0_0').lower()}" android:icon="@mipmap/ik_{k}" android:banner="@mipmap/ik_{k}" android:label="Vaktija">
            <intent-filter><action android:name="android.intent.action.MAIN" /><category android:name="android.intent.category.LAUNCHER" /><category android:name="android.intent.category.LEANBACK_LAUNCHER" /></intent-filter>
        </activity-alias>
''' for k, _ in data)
f = M / 'AndroidManifest.xml'
s = f.read_text()
s = re.sub(r'\s*<intent-filter>\s*<action android:name="android.intent.action.MAIN" />\s*<category android:name="android.intent.category.LAUNCHER" />\s*<category android:name="android.intent.category.LEANBACK_LAUNCHER" />\s*</intent-filter>(?=\s*</activity>)', '', s)
s = re.sub(r' *<!--ikone-->.*?<!--/ikone-->\n', '', s, flags=re.S)
s = s.replace('        <receiver android:name=".Tick"', f'        <!--ikone-->\n{al}        <!--/ikone-->\n        <receiver android:name=".Tick"', 1)
f.write_text(s)
print(len(data))
