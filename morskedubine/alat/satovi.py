import base64,io,os
from PIL import Image
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__)); O=D+'/../app/src/main/assets/satovi'; os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto('file://'+D+'/satovi.html')
    for n in g.evaluate('imena'):
        for f,s in (('sat',''),('kaz','_k')): Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"{f}('{n}')").split(',')[1]))).resize((512,512),Image.LANCZOS).save(f'{O}/{n}{s}.webp',quality=90,alpha_quality=95)
