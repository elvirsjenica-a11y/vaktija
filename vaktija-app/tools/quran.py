"""Fetches the Quran text (tajweed markup) and the Bosnian translation at build time and writes assets/q/*.js."""
import json, os, re, time, unicodedata, urllib.request

A = 'app/src/main/assets'

def get(url, tries=5):
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'vaktija-build'})
            return urllib.request.urlopen(req, timeout=90).read()
        except Exception as e:
            print('retry', url, e)
            time.sleep(5 * (n + 1))
    raise SystemExit('cannot download ' + url)

def edition(name):
    return json.loads(get('https://api.alquran.cloud/v1/quran/' + name))['data']['surahs']

def bare(t):
    t = re.sub(r'\[[a-z](:\d+)?\[|\]', '', t)
    return ''.join(c for c in t if not unicodedata.combining(c))

ar, bs = edition('quran-tajweed'), edition('bs.korkut')
assert len(ar) == len(bs) == 114
os.makedirs(A + '/q', exist_ok=True)
index, total = [], 0
for s, t in zip(ar, bs):
    n = s['number']
    assert len(s['ayahs']) == len(t['ayahs']), n
    rows = [[a['text'].replace('﻿', '').strip(), b['text'].strip(), a['page']] for a, b in zip(s['ayahs'], t['ayahs'])]
    if n not in (1, 9):
        # the app shows the basmala as a heading, so drop it where the source glues it to ayah 1
        words = rows[0][0].split(' ')
        if bare(words[0]).replace('\u0640', '').startswith('\u0628\u0633\u0645') and len(words) > 4:
            rows[0][0] = ' '.join(words[4:])
    if n in (1, 2, 9, 67, 95, 114):
        print('SAMPLE', n, rows[0][0][:90], '|', rows[0][1][:30])
    name = s['name']
    words = name.split(' ')
    if bare(words[0]) == 'سورة':
        name = ' '.join(words[1:])
    index.append([name, len(rows), rows[0][2], rows[-1][2]])
    total += len(rows)
    with open(f'{A}/q/{n}.js', 'w', encoding='utf-8') as f:
        f.write(f'Q({n},' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ')')
assert total == 6236 and index[-1][3] == 604, (total, index[-1])
with open(A + '/q/index.js', 'w', encoding='utf-8') as f:
    f.write('window.QI=' + json.dumps(index, ensure_ascii=False, separators=(',', ':')))
open(A + '/fonts/AmiriQuran.ttf', 'wb').write(get('https://raw.githubusercontent.com/google/fonts/main/ofl/amiriquran/AmiriQuran-Regular.ttf'))
for name, path in [('Sehereza', 'scheherazadenew/ScheherazadeNew-Regular.ttf'), ('Latif', 'lateef/Lateef-Regular.ttf'),
                   ('Nash', 'notonaskharabic/NotoNaskhArabic%5Bwght%5D.ttf')]:
    open(f'{A}/fonts/{name}.ttf', 'wb').write(get('https://raw.githubusercontent.com/google/fonts/main/ofl/' + path))
    print('FONT ok', name)
print('quran ok', total)

# report whether the audio addresses used by the app answer
urls = ['https://server8.mp3quran.net/afs/001.mp3', 'https://server8.mp3quran.net/afs/114.mp3']
for d in ['Alafasy_128kbps', 'Abdul_Basit_Murattal_192kbps', 'Husary_128kbps', 'Minshawy_Murattal_128kbps',
          'Abdurrahmaan_As-Sudais_192kbps', 'Saood_ash-Shuraym_128kbps', 'MaherAlMuaiqly128kbps', 'Ghamadi_40kbps']:
    urls.append(f'https://everyayah.com/data/{d}/067030.mp3')
for u in urls:
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'}), timeout=30)
        print('AUDIO', r.status, r.headers.get('Content-Type'), u)
    except Exception as e:
        print('AUDIO FAIL', e, u)
