import json,glob,os,numpy as np
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__))+'/../app/src/main/assets/'; m={}
for f in glob.glob(A+'riba/meta_*.json'): m.update(json.load(open(f)))
if m: json.dump(m,open(os.path.dirname(os.path.abspath(__file__))+'/tacke.json','w'),indent=0,sort_keys=True); [os.remove(f) for f in glob.glob(A+'riba/meta_*.json')]
m=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/tacke.json')); L=[]
for f in sorted(glob.glob(A+'*/*.webp')):
    k=f[len(A):-5]; im=np.asarray(Image.open(f).convert('RGBA')).astype(float); a=im[...,3]; b=a[:a.shape[0]*3//4] if k.startswith('riba/') else a
    y=np.where((b>40).any(1))[0]; x=np.where((b>40).any(0))[0]; H,W=b.shape
    if not len(y): y=np.array([0,H-1]); x=np.array([0,W-1])
    q=m.get(k[5:],{}) if k.startswith('riba/') else {}; c=im[int(H*.35):int(H*.75)].reshape(-1,4); c=(c[:,:3]*c[:,3:]).sum(0)/max(c[:,3].sum(),1)/255
    L.append(f"{k} {x[0]/W:.4f} {y[0]/H:.4f} {(x[-1]+1)/W:.4f} {(y[-1]+1)/H:.4f} {c[0]:.3f} {c[1]:.3f} {c[2]:.3f} {q.get('px',0)} {q.get('py',0)} {q.get('ps',0)}")
open(A+'meta.txt','w').write('\n'.join(L)); print(len(L))
