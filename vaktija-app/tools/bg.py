"""Downloads freely licensed background photos from Wikimedia Commons into assets/bg/ with their credits.
tools/bg.json, when present, pins the exact files; otherwise candidates are searched."""
import json, os, re, time, urllib.parse, urllib.request

A = 'app/src/main/assets/bg'
UA = {'User-Agent': 'vaktija-build/1.0 (https://github.com/elvirsjenica-a11y/vaktija)'}
QUERIES = ['Islamic geometric tile pattern', 'Alhambra tilework', 'Shah mosque Isfahan dome interior', 'Sheikh Lotfollah mosque ceiling',
           'Blue Mosque Istanbul exterior', 'Masjid an-Nabawi Medina', 'Kaaba Masjid al-Haram', 'Dome of the Rock', 'Sheikh Zayed Mosque night',
           'mosque silhouette sunset', 'Nasir al-Mulk mosque', 'Stari Most Mostar', 'crescent moon night sky', 'Gazi Husrev-beg mosque']

def get(url, tries=5):
    for n in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        except Exception as e:
            print('retry', e)
            time.sleep(8 * (n + 1))
    return None

def api(**params):
    base = {'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata|mime', 'iiurlwidth': 1280}
    raw = get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({**base, **params}))
    time.sleep(1)
    return sorted(json.loads(raw).get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 0)) if raw else []

def info(p):
    i = (p.get('imageinfo') or [None])[0]
    if not i or i.get('mime') != 'image/jpeg' or i['width'] < 1200:
        return None
    m = i.get('extmetadata', {})
    lic = m.get('LicenseShortName', {}).get('value', '')
    if not re.match(r'(CC0|Public domain|CC BY(-SA)? [0-9.]+)', lic):
        return None
    author = re.sub(r'<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:80]
    return {'t': p['title'], 'u': i.get('thumburl') or i['url'], 'l': lic, 'a': ' '.join(author.split())}

os.makedirs(A, exist_ok=True)
pins = json.load(open('tools/bg.json', encoding='utf-8')) if os.path.exists('tools/bg.json') else None
found = []
if pins:
    for x in pins:
        for p in api(titles=x['t']):
            i = info(p)
            if i:
                found.append({**i, 'd': x.get('d', 0)})
else:
    seen = set()
    for q in QUERIES:
        good = [i for i in map(info, api(generator='search', gsrsearch=q + ' filetype:bitmap', gsrnamespace=6, gsrlimit=15)) if i and i['t'] not in seen]
        for i in good[:4]:
            seen.add(i['t'])
            found.append(i)
out = []
for i in found:
    data = get(i['u'])
    time.sleep(1)
    if data and len(data) < 700_000:
        name = f'{len(out)}.jpg'
        open(f'{A}/{name}', 'wb').write(data)
        out.append({'f': name, 't': i['t'], 'l': i['l'], 'a': i['a'], 'd': i.get('d', 0)})
open(f'{A}/index.js', 'w', encoding='utf-8').write('window.BGI=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print('BG ok', len(out))
