import subprocess
D='app/src/main/res/drawable-nodpi/'
poz='<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F8BFF"/><stop offset="1" stop-color="#0737A0"/></linearGradient></defs><rect width="108" height="108" fill="url(#g)"/>'
# auto sprijeda
auto='''<g transform="translate(54 38)"><rect x="-17.5" y="9" width="7" height="8" rx="2" fill="#04205F"/><rect x="10.5" y="9" width="7" height="8" rx="2" fill="#04205F"/>
<path d="M-12.5 -3 L-9 -12 Q-8 -14.5 -5.3 -14.5 H5.3 Q8 -14.5 9 -12 L12.5 -3 Q18.5 -1.5 18.5 4 V10 Q18.5 13 15.5 13 H-15.5 Q-18.5 13 -18.5 10 V4 Q-18.5 -1.5 -12.5 -3Z" fill="#fff"/>
<path d="M-9.3 -3.4 L-6.7 -10.3 Q-6.3 -11.4 -5.1 -11.4 H5.1 Q6.3 -11.4 6.7 -10.3 L9.3 -3.4Z" fill="#0B4FC4"/>
<circle cx="-12.3" cy="4" r="2.9" fill="#FFC933"/><circle cx="12.3" cy="4" r="2.9" fill="#FFC933"/><rect x="-6.5" y="3" width="13" height="2.2" rx="1.1" fill="#0B4FC4"/><rect x="-6.5" y="6.6" width="13" height="2.2" rx="1.1" fill="#0B4FC4"/></g>'''
nat='<g transform="translate(54 54) scale(.86) translate(-54 -53)">'+auto+'<g font-family="Poppins" font-weight="700" fill="#fff" text-anchor="middle"><text x="54" y="70" font-size="18.5">Igo</text><text x="54" y="84" font-size="14.5">Sjenica</text></g></g>'
def r(ime,tijelo,vb='0 0 108 108',px=432):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{tijelo}</svg>'
    subprocess.run(['rsvg-convert','-w',str(px),'-o',ime],input=s.encode(),check=True)
r(D+'ikona_pozadina.png',poz); r(D+'ikona_natpis.png',nat)
k='<defs><clipPath id="c"><rect x="18" y="18" width="72" height="72" rx="16"/></clipPath></defs><g clip-path="url(#c)">'+poz+nat+'</g>'
r('app/src/main/res/mipmap-xxhdpi/ikona.png',k,'18 18 72 72',192)
r('/tmp/ikona.png',k,'18 18 72 72',512)
