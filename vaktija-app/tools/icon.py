# Ikona u obliku mihraba (providna okolina): python3 tools/icon.py
import math
from PIL import Image, ImageDraw
S = 1536  # 8x od 192

def arch(x0, x1, spring, top, bottom):
    # zašiljeni luk: dvije Bezierove krivulje do vrha
    mid = (x0 + x1) / 2
    def bez(p0, p1, p2, p3):
        for i in range(61):
            t = i / 60; u = 1 - t
            yield tuple(u**3*a + 3*u*u*t*b + 3*u*t*t*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3))
    h = spring - top
    left = list(bez((x0, spring), (x0, spring - h*.62), (mid - (x1-x0)*.17, top + h*.2), (mid, top)))
    right = [(2*mid - x, y) for x, y in reversed(left)]
    return [(x0, bottom)] + left + right + [(x1, bottom)]

gold, dark, green = (226, 184, 87, 255), (15, 42, 36, 255), (27, 78, 64, 255)
im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
d.polygon(arch(176, 1360, 700, 16, 1440), fill=gold)
d.polygon(arch(232, 1304, 708, 104, 1440), fill=dark)
d.polygon(arch(338, 1198, 728, 250, 1440), fill=gold)
d.polygon(arch(372, 1164, 734, 306, 1440), fill=green)
d.rounded_rectangle((128, 1392, 1408, 1520), 40, fill=gold)  # prag
for x in (338, 1164):                                          # kapiteli stubova
    d.rectangle((x - 30, 712, x + 64, 768), fill=gold)
# polumjesec
m = Image.new('L', (S, S), 0); md = ImageDraw.Draw(m)
md.ellipse((520, 650, 1000, 1130), fill=255)
md.ellipse((650, 610, 1070, 1030), fill=0)
im.paste(Image.new('RGBA', (S, S), gold), (0, 0), m)
d = ImageDraw.Draw(im)
pts = [(930 + (62 if i % 2 == 0 else 26)*math.sin(i*math.pi/5), 770 - (62 if i % 2 == 0 else 26)*math.cos(i*math.pi/5)) for i in range(10)]
d.polygon(pts, fill=gold)
im.resize((192, 192), Image.LANCZOS).save('app/src/main/res/mipmap-xxhdpi/ic_launcher.png')
im.resize((768, 768), Image.LANCZOS).save('/tmp/ikona.png')
