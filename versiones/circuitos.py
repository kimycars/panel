import re,json,math,sys,site
sys.path.append(site.getusersitepackages())
V='circ-svg/'
J={l['layoutId']:l.get('f1-orientation',0) for x in json.load(open(V+'c.json',encoding='utf8')) for l in x['layouts']}
T=[('au-1953','Melbourne','melbourne-2'),('cn-2004','Shanghái','shanghai-1'),('jp-1962','Suzuka','suzuka-2'),('bh-2002','Baréin','bahrain-1'),('sa-2021','Yeda','jeddah-1'),('us-2022','Miami','miami-1'),('ca-1978','Montreal','montreal-6'),('mc-1929','Mónaco','monaco-6'),('es-1991','Barcelona','catalunya-6'),('at-1969','Spielberg','spielberg-3'),('gb-1948','Silverstone','silverstone-8'),('be-1925','Spa','spa-francorchamps-4'),('hu-1986','Budapest','hungaroring-3'),('nl-1948','Zandvoort','zandvoort-5'),('it-1922','Monza','monza-7'),('es-2026','Madrid','madring-1'),('az-2016','Bakú','baku-1'),('my-1999','Sepang','sepang-1'),('sg-2008','Singapur','marina-bay-4'),('us-2012','Austin','austin-1'),('mx-1962','México','mexico-city-3'),('br-1940','Interlagos','interlagos-2'),('us-2023','Las Vegas','las-vegas-1'),('qa-2004','Lusail','lusail-1'),('ae-2009','Yas Marina','yas-marina-2')]
def cub(d):
    S=[];p=None;ini=None
    for c,a in re.findall('([MLCZ])([^MLCZ]*)',d):
        n=[float(v) for v in re.findall(r'-?\d*\.?\d+(?:e-?\d+)?',a)]; q=list(zip(n[::2],n[1::2]))
        if c=='M': p=ini=q[0]; q=q[1:]; c='L'
        if c=='L':
            for x in q: S.append(L(p,x)); p=x
        elif c=='C':
            for i in range(0,len(q),3): S.append((p,*q[i:i+3])); p=q[i+2]
        elif c=='Z' and math.dist(p,ini)>.01: S.append(L(p,ini)); p=ini
    return S
lerp=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
L=lambda a,b:(a,lerp(a,b,1/3),lerp(a,b,2/3),b)
def corta(s,t):
    a,b,c=[lerp(s[i],s[i+1],t) for i in range(3)]; d,e=lerp(a,b,t),lerp(b,c,t); f=lerp(d,e,t); return (s[0],a,d,f),(f,e,c,s[3])
pt=lambda s,t:corta(s,t)[0][3]
out={}
for id,nom,lay in T:
    det=open(V+'det/'+lay+'.svg').read(); D=re.findall(r' d="([^"]*)"',det)
    S=cub(D[0] if D else re.findall(r' d="([^"]*)"',open(V+lay+'.svg').read())[0]); info='sin meta'
    if len(D)>1:
        r=cub(D[1])[:4]; c=(sum(s[0][0] for s in r)/4,sum(s[0][1] for s in r)/4)
        _,i,t=min((math.dist(pt(s,k/40),c),i,k/40) for i,s in enumerate(S) for k in range(41))
        a,b=corta(S[i],t); S=[b]+S[i+1:]+S[:i]+[a]
        S=[s for s in S if max(math.dist(s[0],x) for x in s[1:])>.02]
        n=[float(x) for x in re.findall(r'-?\d+\.?\d*',D[2])]; v=list(zip(n[::2],n[1::2]))[:3]
        # la punta de la flecha es el vértice más alejado del lado más corto... se toma el vértice cuyo ángulo es distinto
        l=[math.dist(v[(k+1)%3],v[(k+2)%3]) for k in range(3)]; m=sorted(range(3),key=lambda k:l[k])
        punta=m[0] if l[m[1]]-l[m[0]]>l[m[2]]-l[m[1]] else m[2]; o=[v[k] for k in range(3) if k!=punta]; w=(v[punta][0]-(o[0][0]+o[1][0])/2,v[punta][1]-(o[0][1]+o[1][1])/2)
        tg=pt(S[0],.3) if math.dist(S[0][0],S[0][3])>1 else S[1][3]; dot=(tg[0]-S[0][0][0])*w[0]+(tg[1]-S[0][0][1])*w[1]
        info=f"flecha {[round(x,1) for x in l]} dot {dot:.1f}"
        if dot<0: S=[s[::-1] for s in S[::-1]]
    # giro: la orientación de la televisión; si queda más alto que ancho, se gira 90 grados más
    def enc(g):
        g=math.radians(g); R=lambda p:(p[0]*math.cos(g)-p[1]*math.sin(g),p[0]*math.sin(g)+p[1]*math.cos(g))
        N=[tuple(R(p) for p in s) for s in S]; X=[pt(s,k/8) for s in N for k in range(9)]
        x0,x1=min(p[0] for p in X),max(p[0] for p in X); y0,y1=min(p[1] for p in X),max(p[1] for p in X)
        return N,x0,x1,y0,y1,min(278/(x1-x0),164/(y1-y0))
    g=J.get(lay,0); A,B=enc(g),enc(g+90); usa=B if B[5]>A[5]*1.35 else A
    N,x0,x1,y0,y1,k=usa; F=lambda p:f"{round(152+(p[0]-(x0+x1)/2)*k,1):g},{round(95+(p[1]-(y0+y1)/2)*k,1):g}"
    if id=='my-1999':  # esta fuente no trae la meta de Sepang: se pone hacia la mitad de la recta de tribuna
        f=lambda p:tuple(map(float,F(p).split(','))); _,i,t=min((math.dist(f(pt(s,j/40)),(147,97)),i,j/40) for i,s in enumerate(N) for j in range(1,40)); a,b=corta(N[i],t); N=[b]+N[i+1:]+N[:i]+[a]
    out[id]=(nom,'M'+F(N[0][0])+''.join('C'+' '.join(F(p) for p in s[1:]) for s in N)+'Z'); print(id,lay,'giro',g,'+90' if usa is B else '',len(N),info)
js='''// Trazados de los circuitos de 2026 en un lienzo de 304 x 190. Salen de github.com/julesr0y/f1-circuits-svg (licencia CC BY 4.0, © Jules Roy),
// dibujados sobre OpenStreetMap. Cada curva empieza en la línea de meta y avanza en el sentido de la carrera. Se generan con versiones/circuitos.py.
const CIRCUITOS = {
'''+''.join(f"  '{i}': ['{n}', '{d}'],\n" for i,(n,d) in out.items())+'};\n'
open('circuitos.js','w',encoding='utf8',newline='\n').write(js); print(len(js))
from html import escape
open('circ.html','w',encoding='utf8').write('<meta charset=utf8><body style="margin:0;background:#15161b;color:#fff;font:14px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:8px">'+''.join(f'<div><svg viewBox="0 0 304 190"><path d="{d}" fill="none" stroke="#fff" stroke-width="5"/><path d="{d}" fill="none" stroke="red" stroke-width="5" pathLength="100" stroke-dasharray="8 200"/><circle r=6 fill="lime" cx="{d[1:].split("C")[0].split(",")[0]}" cy="{d[1:].split("C")[0].split(",")[1]}"/></svg>{n}</div>' for n,d in out.values()))
