# Preuzima tekst i izgovor svake rijeci: El-Fatiha i sure 78-114 (Amme dzuz).
import json, os, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
W = 'app/src/main/assets/www/'
os.makedirs(W + 'q', exist_ok=True); os.makedirs('/tmp/q', exist_ok=True)
AJETI = {1:7,78:40,79:46,80:42,81:29,82:19,83:36,84:25,85:22,86:17,87:19,88:26,89:30,90:20,91:15,92:21,93:11,94:8,95:8,96:19,97:5,98:8,99:8,100:11,101:11,102:8,103:3,104:9,105:5,106:4,107:7,108:3,109:6,110:3,111:5,112:4,113:5,114:6}
def get(u, n=6):
    for i in range(n):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Accept': '*/*'}), timeout=40).read()
        except Exception as e:
            g = e; time.sleep(2 * (i + 1))
    raise SystemExit('Ne moze %s: %r' % (u, g))
sure = {}; zvuk = []; IZV = {}; RAZ = {}
for s, n in AJETI.items():
    ay = []; p = 1
    while p:
        j = json.loads(get(f'https://api.quran.com/api/v4/verses/by_chapter/{s}?words=true&word_fields=text_uthmani&per_page=50&page={p}'))
        for v in j['verses']:
            r = []
            for w in v['words']:
                if w['char_type_name'] != 'word': continue
                f = '%03d_%03d_%03d' % (s, v['verse_number'], len(r) + 1)
                assert w['audio_url'] and w['audio_url'].startswith('wbw/%03d_%03d_' % (s, v['verse_number'])), (f, w['audio_url'])
                IZV[f] = 'wbw/' + f + '.mp3'
                if not w['audio_url'].endswith(f + '.mp3'): RAZ.setdefault((s, v['verse_number']), []).append((f, w['position'], w['audio_url'], w['text_uthmani']))
                r.append(w['text_uthmani']); zvuk.append(f)
            ay.append(r)
        p = j['pagination']['next_page']
    assert len(ay) == n, (s, len(ay), n)
    sure[s] = ay
# Snimaka u ajetu mora biti tacno koliko i rijeci: sljedeci broj ne smije postojati.
VISAK = []
def kraj(x):
    s, a = x; u = 'https://audio.qurancdn.com/wbw/%03d_%03d_%03d.mp3' % (s, a, len(sure[s][a - 1]) + 1)
    for i in range(5):
        try:
            urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read(); VISAK.append(x); return
        except urllib.error.HTTPError as e:
            if e.code in (403, 404): return
        except Exception: pass
        time.sleep(2)
    raise SystemExit('Ne mogu provjeriti ' + u)
with ThreadPoolExecutor(8) as ex: list(ex.map(kraj, [(s, a) for s in sure for a in range(1, len(sure[s]) + 1)]))
print('VISAK', [(x, sure[x[0]][x[1] - 1]) for x in VISAK])
print('RAZLIKE', {k: len(v) for k, v in RAZ.items()})
def z(f):
    a = f'/tmp/q/{f}.mp3'; open(a, 'wb').write(get('https://audio.qurancdn.com/' + IZV[f]))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-ac', '1', '-ar', '24000', '-b:a', '40k', W + f'q/{f}.mp3'], check=True)
    assert os.path.getsize(W + f'q/{f}.mp3') > 1500, f
with ThreadPoolExecutor(8) as ex: list(ex.map(z, zvuk))
open(W + 'amme.js', 'w', encoding='utf-8').write('var AMME=' + json.dumps(sure, ensure_ascii=False, separators=(',', ':')) + ';')
open(W + 'kuran.ttf', 'wb').write(get('https://raw.githubusercontent.com/google/fonts/main/ofl/amiriquran/AmiriQuran-Regular.ttf'))
print('ajeta', sum(map(len, sure.values())), 'rijeci', len(zvuk))
assert len(set(IZV.values())) == len(IZV), 'isti snimak za dvije rijeci'
def dur(a): return subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a], capture_output=True, text=True).stdout.strip()
for (s, a), l in RAZ.items():
    print('RAZLIKA', s, a, l); q = []
    for k in range(1, len(sure[s][a - 1]) + 4):
        try: open('/tmp/x.mp3', 'wb').write(urllib.request.urlopen(urllib.request.Request('https://audio.qurancdn.com/wbw/%03d_%03d_%03d.mp3' % (s, a, k), headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()); q.append((k, dur('/tmp/x.mp3')))
        except Exception as e: q.append((k, str(e)[:30]))
    print('   ', sure[s][a - 1], q)
