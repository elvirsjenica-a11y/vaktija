import subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../app/src/main/assets/')
def r(s,a,b,w,h,ang=0):
    f=f'/tmp/r/{s}_{a}_{b}_{ang}_{w}.rgba'; subprocess.run(['/tmp/s3',str(s),str(a),str(b),str(w),str(h),f,str(ang)],check=True); return Image.frombytes('RGBA',(w,h),open(f,'rb').read())
def sv(im,p,q=88): os.makedirs(os.path.dirname(OUT+p),exist_ok=True); im.save(OUT+p,quality=q,alpha_quality=92,method=5); print(p,im.size,flush=True)
ex=ThreadPoolExecutor(2); J=[]
def sanduk(b,n):
    A=Image.new('RGBA',(340*4,340*3))
    for i in range(12): 
        t=i/11; A.paste(r(0,0,b,340,340,round(82*t,1)),(i%4*340,i//4*340))
    sv(A,f'sanduk/{n}.webp')
def kor(a,p): sv(r(*a[:3],512,512,a[3] if len(a)>3 else 0),f'biljke/{p}.webp')
for b,n in enumerate(['drveni','gusarski','kraljevski','stari']): J.append(ex.submit(sanduk,b,n))
for a,p in [((3,0,0,1),'koral_crveni'),((3,0,1,2),'koral_zuti'),((3,0,2,3),'koral_ljubicasti'),((3,0,3,4),'koral_rozi'),((4,0,0,1),'spuzva_ljubicasta'),((4,0,1,2),'spuzva_zuta'),((4,0,2,5),'spuzva_plava'),((2,9,0),'mozak_rozi'),((2,9,1),'mozak_zeleni'),((2,8,0),'zvjezdasti'),((2,2,0),'stijena_koralna'),((2,1,1),'stijena'),((2,3,2),'stijena_siva')]: J.append(ex.submit(kor,a,p))
for a,n in ((1,'pijesak'),(2,'greben'),(3,'grad'),(4,'kamenje'),(5,'vulkan'),(6,'dubina')): J.append(ex.submit(lambda a=a,n=n: sv(r(1,a,0,1600,560),f'dno/{n}.webp')))
[j.result() for j in J]
