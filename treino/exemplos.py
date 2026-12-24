"""Leitor de números escritos à caneta. Três fontes: letras manuscritas de licença aberta (traços tirados delas), MNIST e modelos do jeito brasileiro (1 com bandeira, 7 cortado).
Os números são desenhados como o aplicativo desenha: 36 x 36, traço de largura fixa, centro de massa no meio. A classe 10 é "isto não é um número inteiro"."""
import json,base64,time,sys,pickle,numpy as np,cv2
from base import *
from modelos import modelos
rng=np.random.default_rng(3)
FT,_=fontes();MO=modelos();MT=pickle.load(open('mn_t.pkl','rb'))
def cru(r):
    d=int(r.integers(10));k=r.random()
    if k<.55: return d,FT[r.integers(len(FT))][d]
    if k<.7: return d,MO[d][r.integers(len(MO[d]))]
    y,l=MT[r.integers(len(MT))];return y,l
L=36                                                   # lado da imagem; o número ocupa 24
def rende(l,esp=2.0):
    a=np.concatenate(l);m=a.min(0);t=max((a.max(0)-m).max(),1e-6);k=24/t;im=np.zeros((L*4,L*4),np.uint8)
    for s in l: cv2.polylines(im,[np.round(((s-m)*k*4+24)*16).astype(np.int32)],False,255,max(1,int(round(esp*4-.8))),cv2.LINE_AA,4)
    im=cv2.resize(im,(L,L),interpolation=cv2.INTER_AREA).astype(np.float32);w=im.sum();yy,xx=np.mgrid[:L,:L];c=(L-1)/2;M=np.float32([[1,0,c-(im*xx).sum()/w],[0,1,c-(im*yy).sum()/w]]);return cv2.warpAffine(im,M,(L,L)).astype(np.uint8)
def parte(s,r):
    n=len(s);k=int(n*r.uniform(.3,.7));return s[:k+1] if r.random()<.5 else s[k:]
def lixo(r):
    k=r.random();a=torce(cru(r)[1],r);b=torce(cru(r)[1],r);pa=np.concatenate(a);dx=pa[:,0].max()-np.concatenate(b)[:,0].min()+r.uniform(-.05,.4)
    if k<.4: return a+[s+[dx,0] for s in b]                      # dois números
    if k<.6: # número com um pedaço do vizinho
        q=b[r.integers(len(b))];q=parte(q,r) if len(q)>6 else q;return a+[q+[dx,0]] if r.random()<.5 else a+[q-[q[:,0].max()-pa[:,0].min()+r.uniform(0,.3),0]]
    if len(a)>1 and k<.85: # falta um traço
        q=[s for i,s in enumerate(a) if i==r.integers(len(a))] or a[:1];p=np.concatenate(q)
        if np.ptp(p[:,1])>.95: return None
        return q
    return [np.c_[np.linspace(0,r.uniform(.6,1),8),r.normal(0,.12)*np.linspace(0,1,8)]]
def lote(s):
    r=np.random.default_rng(s);n=1024;x=np.zeros((n,L,L),np.uint8);y=np.zeros(n,np.int32)
    for i in range(n):
        k=r.random()
        if k<.84: d,l=cru(r);x[i]=rende(torce(l,r,r.uniform(.5,1.7)),r.uniform(1.5,2.6));y[i]=d
        else:
            l=None
            while l is None or min(len(q) for q in l)<2 or np.ptp(np.concatenate(l),0).max()<.1: l=lixo(r)
            x[i]=rende(l,r.uniform(1.5,2.6));y[i]=10
    return x,y
if __name__=='__main__':
    from multiprocessing import get_context
    t=time.time()
    with get_context('fork').Pool(2) as po: D=po.map(lote,range(1000,1000+int(sys.argv[1])),chunksize=4)
    x=np.concatenate([d[0] for d in D]);y=np.concatenate([d[1] for d in D]);np.save('lx.npy',x);np.save('ly.npy',y);print(x.shape,round(time.time()-t))
    im=np.vstack([np.hstack(list(x[i*24:i*24+24])) for i in range(12)]);cv2.imwrite('lote.png',cv2.resize(im,None,fx=2,fy=2));print(y[:24])
