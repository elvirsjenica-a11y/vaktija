"""Probni IPTV server za test aplikacije (izmišljeni kanali, test slika)."""
import json, time, sys, os, base64
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
B='http://10.0.2.2:8099'
G=['Sport','Film','Djeciji','Dokumentarni','Vijesti','Opsti']
CH=[(i+1,f'{n}',g) for i,(n,g) in enumerate([('Proba 1 HD',5),('Proba 2 HD',5),('Test Sport 1',0),('Test Sport 2',0),('Test Sport 3',0),('Test Film 1',1),('Test Film 2',1),('Test Kids',2),('Test Crtani',2),('Test Priroda',3),('Test Info 24',4),('Kanal Čaršija',5)])]
P=['Jutarnji program','Vijesti','Domaća serija: Komšije','Fudbal: pregled kola','Dokumentarni film o rijekama','Kviz','Film: Dugi put do kuće','Vremenska prognoza']
def xml():
    o=['<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE tv SYSTEM "xmltv.dtd"><tv>']
    for i,n,g in CH[:-1]: o.append(f'<channel id="k{i}.ba"><display-name>{n}</display-name></channel>')
    t0=int(time.time())//86400*86400-3*86400
    f=lambda t:time.strftime('%Y%m%d%H%M%S +0000',time.gmtime(t))
    for i,n,g in CH[:-1]:
        for k in range(5*24):
            t=t0+k*3600+(i%4)*600
            o.append(f'<programme start="{f(t)}" stop="{f(t+3600)}" channel="k{i}.ba"><title lang="bs">{P[(k+i)%len(P)]}</title></programme>')
    return ''.join(o)+'</tv>'
class H(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.0'
    def out(s,b,ct='application/json',code=200):
        if isinstance(b,str): b=b.encode()
        s.send_response(code); s.send_header('Content-Type',ct); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        u=urlparse(s.path); q={k:v[0] for k,v in parse_qs(u.query).items()}; a=q.get('action'); ok=q.get('username')=='proba' and q.get('password')=='tajna 1'
        print(s.path,flush=True)
        if u.path=='/player_api.php':
            if not ok: return s.out(json.dumps({'user_info':{'auth':0}}))
            if not a: return s.out(json.dumps({'user_info':{'auth':1,'status':'Active','exp_date':'1830000000'},'server_info':{'timezone':'Asia/Tokyo'}}))
            if a=='get_live_categories': return s.out(json.dumps([{'category_id':str(i),'category_name':g} for i,g in enumerate(G)]))
            if a=='get_live_streams': return s.out(json.dumps([{'stream_id':i,'name':n,'category_id':str(g),'stream_icon':f'{B}/logo.png' if i%3==0 else None,'epg_channel_id':f'k{i}.ba' if i<12 else None,'tv_archive':1 if i<4 else 0,'tv_archive_duration':'3' if i==1 else '7'} for i,n,g in CH]))
            if a=='get_vod_categories': return s.out(json.dumps([{'category_id':'1','category_name':'Akcija'},{'category_id':'2','category_name':'Komedija'}]))
            if a=='get_vod_streams': return s.out(json.dumps([{'stream_id':i,'name':f'Probni film broj {i}','category_id':str(i%2+1),'stream_icon':f'{B}/logo.png' if i%2 else '','container_extension':'ts'} for i in range(100,112)]))
            if a=='get_series_categories': return s.out(json.dumps([{'category_id':'1','category_name':'Domaće'}]))
            if a=='get_series': return s.out(json.dumps([{'series_id':5,'name':'Probna serija','category_id':'1','cover':''}]))
            if a=='get_series_info': return s.out(json.dumps({'episodes':{'1':[{'id':'1','episode_num':1,'title':'Početak','container_extension':'ts'},{'id':'2','episode_num':2,'title':'','container_extension':'ts'}],'2':[{'id':'3','episode_num':1,'title':'','container_extension':'ts'}]}}))
            if a=='get_simple_data_table': return s.out(json.dumps({'epg_listings':[]}))
        if u.path=='/xmltv.php' and ok or u.path=='/epg.xml': return s.out(xml(),'text/xml')
        if u.path=='/lista.m3u':
            return s.out(f'#EXTM3U url-tvg="{B}/epg.xml"\n'+''.join(f'#EXTINF:-1 tvg-id="" tvg-logo="" group-title="{G[g]}",{n}\n{B}/live/x/y/{i}.ts\n' for i,n,g in CH)+f'#EXTINF:-1 group-title="Filmovi",Film iz liste\n{B}/f/film.mp4\n','audio/x-mpegurl')
        if u.path=='/logo.png': return s.out(open('/tmp/logo.png','rb').read(),'image/png')
        if u.path.startswith('/live/'):
            # kao pravi kanal: vrijeme teče i kad niko ne gleda
            d=open('/tmp/v.ts','rb').read(); rate=len(d)/300; t0=time.time(); at=int((t0%290)*rate)//188*188
            s.send_response(200); s.send_header('Content-Type','video/mp2t'); s.end_headers(); i=at
            try:
                while i<len(d):
                    lim=at+int((time.time()-t0+4)*rate)
                    if i<lim: s.wfile.write(d[i:lim]); i=lim
                    time.sleep(.1)
            except OSError: pass
            return
        if u.path.endswith(('.ts','.mp4')): return s.out(open('/tmp/v.ts','rb').read(),'video/mp2t')
        s.out('nema','text/plain',404)
ThreadingHTTPServer(('0.0.0.0',8099),H).serve_forever()
