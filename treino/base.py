import pickle,numpy as np,cv2,gzip,sys
from traca import *
FORA={'cabin-sketch','cute-font','east-sea-dokdo','kolker-brush'}
def fontes():
    F={k:v for k,v in pickle.load(open('fontes.pkl','rb')).items() if k not in FORA};n=sorted(F);np.random.default_rng(1).shuffle(n)
    return [F[k] for k in n[40:]],[F[k] for k in n[:40]]
def torce(l,r,forca=1.):
    """a mesma letra escrita de novo: nunca sai igual"""
    l=[s.astype(float) for s in l];f=r.uniform(0,6.3,4);am=r.uniform(0,.05)*forca;a=r.normal(0,.07)*forca;sh=r.normal(-.04,.13)*forca;sx=r.uniform(.8,1.2)**forca;o=[]
    for s in l:
        q=s+am*np.c_[np.sin(s[:,1]*4+f[0])+np.sin(s[:,0]*5+f[1]),np.sin(s[:,0]*4+f[2])+np.sin(s[:,1]*6+f[3])]+r.normal(0,.03*forca,2)
        x=q[:,0]*sx+(q[:,1]-.8)*sh;y=q[:,1];o.append(np.c_[x*np.cos(a)-y*np.sin(a),x*np.sin(a)+y*np.cos(a)])
    return o
def numero(r):
    k=r.random()
    if k<.12: return str(r.integers(1,20)*5)
    n=int(r.integers(100,1000)) if k<.5 else int(r.integers(1000,6000))
    if r.random()<.55:n=n//10*10 if r.random()<.5 else n//5*5
    t=str(n)
    return t+',5' if r.random()<.04 else t
def escreve(t,dig,r,alt=None,apert=1.):
    """dig(d)->traços; devolve traços em px na ordem de quem escreve"""
    alt=alt or r.uniform(55,120);x=24;y0=r.uniform(20,40);dr=r.normal(0,.02);o=[]
    for ch in t:
        if ch==',':
            h=alt*r.uniform(.12,.24);o.append(np.c_[np.linspace(x+h*.4,x,5),np.linspace(y0+alt*.92,y0+alt*.92+h,5)]);x+=alt*.18;continue
        l=torce(dig(int(ch)),r);p=np.concatenate(l);m=p.min(0);h=max(np.ptp(p[:,1]),.8);k=alt*r.uniform(.86,1.1)/1.6
        o+=[(s-m)*k+[x,y0+dr*x+r.normal(0,alt*.035)] for s in l];x+=np.ptp(p[:,0])*k+alt*(r.uniform(.03,.3) if r.random()>.12*apert else r.uniform(-.06,.03))
    return [s.round(1).tolist() for s in o]
def mnist(parte):
    f={'t':('train-images-idx3-ubyte.gz','train-labels-idx1-ubyte.gz'),'p':('t10k-images-idx3-ubyte.gz','t10k-labels-idx1-ubyte.gz')}[parte];d='dados/'
    return np.frombuffer(gzip.open(d+f[0]).read(),np.uint8,offset=16).reshape(-1,28,28),np.frombuffer(gzip.open(d+f[1]).read(),np.uint8,offset=8).astype(int)
def tr_mnist(im): return normaliza(traca(cv2.GaussianBlur(cv2.resize(im,(168,168),interpolation=cv2.INTER_CUBIC),(0,0),2.2),105))
