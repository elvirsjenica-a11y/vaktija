"""Od snimka ekrana napravi deklaraciju koja je samo slika, za probu razdvajanja na telefonu."""
import sys, io, json, base64
from PIL import Image
i = Image.open(sys.argv[1]).convert('RGB'); w, h = i.size
p = [y for y in range(int(h * .15), int(h * .8)) if i.getpixel((w // 2, y))[0] > 235 and i.getpixel((60, y))[0] > 235]
i = i.crop((36, min(p), w - 36, max(p))); i.thumbnail((900, 900)); b = io.BytesIO(); i.save(b, 'JPEG', quality=62)
d = {'tip': 'dekl', 'ime': 'Proba slike', 'w': 100, 'h': round(100 * i.height / i.width, 1), 'slike': {'s1': 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()}}
d['strane'] = [{'p': [{'k': 'slika', 'sl': 's1', 'x': 0, 'y': 0, 'w': 100, 'h': d['h']}]}]
t = json.dumps(d); print('slika', i.size, len(t))
open(sys.argv[2], 'w').write("am start -a android.intent.action.SEND -t text/plain -n ba.dubnice.deklaracije/.Glavna --es android.intent.extra.TEXT '" + t + "'")
