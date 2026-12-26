"""Skida dodatne besplatne fontove (OFL/Apache, Google Fonts) i zadrzava samo one koji imaju nasa slova."""
import re, os, urllib.request, urllib.parse, io, sys
from fontTools.ttLib import TTFont
W = 'app/src/main/assets/www/'; O = W + 'fontovi/dod/'; os.makedirs(O, exist_ok=True)
imena = re.findall(r"'([^']+)'", re.search(r"const DODATNI = \[(.*?)\];", open(W + 'jezgro.js', encoding='utf-8').read(), re.S).group(1))
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/4.0'}), timeout=40).read()
ok = 0
for n in imena:
    try:
        css = get('https://fonts.googleapis.com/css?family=' + urllib.parse.quote(n) + '&subset=latin,latin-ext').decode()
        b = get(re.search(r'url\((https://[^)]+)\)', css).group(1)); cm = TTFont(io.BytesIO(b)).getBestCmap()
        nema = [z for z in 'čćžšđČĆŽŠĐ' if ord(z) not in cm]
        if nema: print('bez nasih slova:', n, ''.join(nema)); continue
        open(O + n.replace(' ', '') + '.ttf', 'wb').write(b); ok += 1
    except Exception as e: print('nije skinut:', n, e)
print('fontova:', ok); sys.exit(0 if ok > 60 else 1)
