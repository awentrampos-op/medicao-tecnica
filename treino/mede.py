"""metade da prova que nunca foi usada para ajustar nada: sem ensinar e depois de ensinar a letra em quatro linhas"""
import pathlib,time,sys,numpy as np
from base import *;from playwright.sync_api import sync_playwright
_,T=fontes();lado=int(sys.argv[1]) if len(sys.argv)>1 else 1;T=T[lado::2];r=np.random.default_rng(500+lado);M=pickle.load(open('mn_p.pkl','rb'));pd={d:[l for y,l in M if y==d] for d in range(10)}
G=[]
for f in T:
    dg=lambda d:f[d];G.append(([(t,escreve(t,dg,r,alt=r.uniform(80,120),apert=.3)) for t in('12345','67890','13579','24680')],[(t,escreve(t,dg,r)) for t in(numero(r) for _ in range(40))]))
MN=[(t,escreve(t,lambda d:pd[d][r.integers(len(pd[d]))],r)) for t in(numero(r) for _ in range(500))]
JS="""([g,m])=>{const conta=(l)=>l.map(([t,x])=>{const a=leNumero(x);return[t,a?.texto??null,a?.certeza??0,a?.outra??null];});const g0=guarda;let R=[[],[],[],0];R[2]=conta(m);for(const[c,p]of g){letra_={};R[0].push(...conta(p));for(const[t,x]of c)R[3]+=ensinaTexto(x,t,true)?1:0;R[1].push(...conta(p));}letra_={};return R;}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=b.new_page();pg.goto((pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri());time.sleep(1);t0=time.time();R=pg.evaluate(JS,[G,MN]);print('linhas aceitas',R[3],'de',4*len(G),'ms',round((time.time()-t0)*1000/(80*len(G)+500)));b.close()
for n,l in(('letras novas',R[0]),('depois de ensinar',R[1]),('números reais MNIST',R[2])):
    ok=np.array([a[0]==a[1] for a in l]);av=np.array([a[2]<.8 for a in l]);of=np.array([a[0] in(a[1],a[3]) for a in l]);dg=np.mean([sum(x==y for x,y in zip(a[0],a[1]))/len(a[0]) if a[1] and len(a[1])==len(a[0]) else 0 for a in l])
    print(f'{n}: certas {ok.mean():.1%}, erro sem aviso {(~ok&~av).mean():.1%}, aviso à toa {(ok&av).mean():.1%}, certa ou oferecida {of.mean():.1%}')
    if len(sys.argv)>2: print([(a[0],a[1],round(a[2],2)) for a,o in zip(l,ok) if not o][:30])
