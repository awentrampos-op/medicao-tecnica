"""Leitor de números escritos à caneta: MNIST + traços sintéticos com o jeito brasileiro (1 com bandeira, 7 cortado...)."""
import gzip,numpy as np,jax,jax.numpy as jnp,optax,cv2,json,base64,time
rng=np.random.default_rng(3)
def idx(f,o): return np.frombuffer(gzip.open('dados/'+f).read(),np.uint8,offset=o)
X=idx('train-images-idx3-ubyte.gz',16).reshape(-1,28,28);Y=idx('train-labels-idx1-ubyte.gz',8).astype(int)
XT=idx('t10k-images-idx3-ubyte.gz',16).reshape(-1,28,28);YT=idx('t10k-labels-idx1-ubyte.gz',8).astype(int)
def arco(cx,cy,rx,ry,a,b,n=18): t=np.radians(np.linspace(a,b,n)); return np.c_[cx+rx*np.cos(t),cy+ry*np.sin(t)]
P=lambda *q:np.array(q,float)
J=lambda *q:np.concatenate(q)
# x 0..1, y 0..1.6 (para baixo)
T={0:[[arco(.5,.8,.48,.78,-90,270,30)],[arco(.5,.8,.48,.78,-60,320,30)],[arco(.5,.8,.48,.78,-90,270,30),P((.85,.2),(.15,1.4))]],
1:[[P((.5,0),(.5,1.6))],[P((.1,.5),(.5,0),(.5,1.6))],[P((.0,.75),(.55,0),(.55,1.6))],[P((.15,.4),(.5,0),(.5,1.6)),P((.1,1.6),(.9,1.6))],[P((.65,0),(.35,1.6))],[P((.2,.25),(.5,0),(.45,1.6))]],
2:[[J(arco(.5,.42,.42,.42,-170,20),P((.05,1.55),(1,1.55)))],[J(arco(.5,.42,.42,.42,-160,30),P((.1,1.5)),arco(.2,1.42,.13,.13,150,330,8),P((1,1.6)))],[J(arco(.5,.42,.45,.42,-150,40),P((0,1.5),(.95,1.4)))]],
3:[[J(arco(.45,.4,.42,.4,-150,85),arco(.45,1.18,.5,.42,-85,150))],[P((.05,.02),(.9,.02),(.4,.6)),][:0]+[J(P((.05,.02),(.9,.02),(.4,.62)),arco(.42,1.12,.5,.48,-80,150))]],
4:[[P((.6,0),(.0,1.05),(1,1.05)),P((.7,.6),(.7,1.6))],[P((.1,0),(.1,.8),(.9,.8)),P((.8,0),(.8,1.6))],[P((.7,1.6),(.7,0),(0,1.1),(1,1.1))],[P((.15,0),(.05,.85),(.95,.8)),P((.85,.05),(.65,1.6))]],
5:[[J(P((.15,0),(.1,.65)),arco(.42,1.05,.5,.5,-125,140)),P((.15,0),(.95,0))],[J(P((.95,0),(.15,0),(.1,.65)),arco(.42,1.05,.5,.5,-125,140))]],
6:[[J(P((.8,0),(.35,.4),(.08,1.0)),arco(.5,1.12,.43,.45,180,-190,26))],[J(arco(.75,.85,.7,.85,-95,-180),arco(.5,1.15,.45,.42,180,-200,26))]],
7:[[P((0,0),(1,0),(.35,1.6))],[P((0,0),(1,0),(.35,1.6)),P((.25,.8),(.95,.8))],[P((0,.25),(0,0),(1,0),(.45,1.6)),P((.2,.75),(.95,.7))],[P((0,.02),(.95,0),(.7,.6),(.5,1.6))]],
8:[[J(arco(.5,.4,.36,.38,60,-240,20)[::1],arco(.5,1.18,.46,.42,-120,250,24))],[arco(.5,.4,.38,.4,-90,270,22),arco(.5,1.2,.46,.4,-90,270,22)],[J(P((.85,.15)),arco(.48,.4,.38,.38,-50,-250,16),P((.8,.95)),arco(.5,1.2,.42,.4,-20,230,16),P((.85,.2)))]],
9:[[J(arco(.45,.45,.42,.43,-10,-370,24),P((.85,.5),(.8,1.6)))],[J(arco(.45,.45,.42,.43,-20,-370,24),P((.87,.8)),arco(.45,1.1,.42,.48,0,130,10))],[arco(.45,.45,.42,.43,-90,270,24),P((.87,.4),(.6,1.6))]]}
def traco(d=None):
    d=rng.integers(10) if d is None else d; l=T[d][rng.integers(len(T[d]))]
    ang=rng.normal(0,.12); sh=rng.normal(-.12,.2); sx=rng.uniform(.6,1.15); f=rng.uniform(0,6.3,4); am=rng.uniform(0,.055)
    o=[]
    for s in l:
        q=[];
        for a,b in zip(s,s[1:]): q.append(a+(b-a)*np.linspace(0,1,8,endpoint=False)[:,None])
        q=np.concatenate(q+[s[-1:]]); k=rng.integers(1,8); q=np.c_[np.convolve(np.pad(q[:,0],k,'edge'),np.ones(2*k+1)/(2*k+1),'valid'),np.convolve(np.pad(q[:,1],k,'edge'),np.ones(2*k+1)/(2*k+1),'valid')]
        q=q+am*np.c_[np.sin(q[:,1]*4+f[0])+np.sin(q[:,0]*5+f[1]),np.sin(q[:,0]*4+f[2])+np.sin(q[:,1]*6+f[3])]+rng.normal(0,.035,2)
        x=q[:,0]*sx+q[:,1]*sh;y=q[:,1]; o.append(np.c_[x*np.cos(ang)-y*np.sin(ang),x*np.sin(ang)+y*np.cos(ang)])
    return d,o
def rende(l,esp=None):
    """igual ao que o aplicativo faz: caixa de 20 px, traço grosso, centro de massa no meio"""
    a=np.concatenate(l);m=a.min(0);t=max((a.max(0)-m).max(),1e-6);k=17/t; esp=esp or 2.3
    im=np.zeros((112,112),np.uint8)
    for s in l: cv2.polylines(im,[np.round(((s-m)*k*4+24)*16).astype(np.int32)],False,255,max(1,int(round(esp*4))),cv2.LINE_AA,4)
    im=cv2.resize(im,(28,28),interpolation=cv2.INTER_AREA).astype(np.float32); w=im.sum(); yy,xx=np.mgrid[:28,:28]; M=np.float32([[1,0,13.5-(im*xx).sum()/w],[0,1,13.5-(im*yy).sum()/w]])
    return cv2.warpAffine(im,M,(28,28)).astype(np.uint8)
def aug(im):
    a,s=rng.normal(0,.12),rng.uniform(.85,1.12);sh=rng.normal(0,.12);c,z=np.cos(a),np.sin(a);A=np.array([[c,-z+sh],[z,c]])*s;t=np.array([13.5,13.5])-A@np.array([13.5,13.5])+rng.normal(0,.7,2)
    o=cv2.warpAffine(im,np.float32(np.c_[A,t]),(28,28)); r=rng.random()
    if r<.15:o=cv2.dilate(o,np.ones((2,2),np.uint8))
    return o
def lixo():
    r=rng.random()
    if r<.5: # dois numeros juntos
        _,a=traco();_,b=traco();dx=max(s[:,0].max() for s in a)-min(s[:,0].min() for s in b)+rng.uniform(.02,.4);return rende(a+[s+[dx,0] for s in b])
    if r<.75: # pedaco: traco curto deitado, ou parte de um numero de varios tracos
        w=rng.uniform(.6,1);return rende([np.linspace([0,0],[w,rng.normal(0,.15)],8)])
    _,a=traco();s=a[0];k=len(s)//2
    d=s[:k] if rng.random()<.5 else s[k:]
    d=d[np.r_[0:len(d)]] ; e=np.ptp(d,0)
    return rende([d]) if e[0]>.35 and e[1]<.9 else rende([np.linspace([0,0],[1,rng.normal(0,.2)],8)])
def lote(n):
    x=np.zeros((n,28,28),np.uint8);y=np.zeros(n,int)
    for i in range(n):
        r=rng.random()
        if r<.45: k=rng.integers(len(X));x[i]=aug(X[k]);y[i]=Y[k]
        elif r<.88: y[i],l=traco();x[i]=rende(l,rng.uniform(1.8,3.2))
        else: x[i]=lixo();y[i]=10
    return x.astype(np.float32)[...,None]/255,y
def ini(k):
    f=lambda k,s,n:jax.random.normal(k,s)*np.sqrt(2/n); a=jax.random.split(k,5)
    return {'c1':f(a[0],(3,3,1,12),9),'b1':jnp.zeros(12),'c2':f(a[1],(3,3,12,24),108),'b2':jnp.zeros(24),'c3':f(a[2],(3,3,24,32),216),'b3':jnp.zeros(32),'d1':f(a[3],(288,48),288),'e1':jnp.zeros(48),'d2':f(a[4],(48,11),48),'e2':jnp.zeros(11)}
def rede(p,x,key=None):
    for i,pad in((1,'SAME'),(2,'SAME'),(3,'SAME')):
        x=jax.nn.relu(jax.lax.conv_general_dilated(x,p[f'c{i}'],(1,1),pad,dimension_numbers=('NHWC','HWIO','NHWC'))+p[f'b{i}'])
        x=jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,2,2,1),(1,2,2,1),'VALID')
    x=x.reshape(len(x),-1)
    if key is not None: x=x*jax.random.bernoulli(key,.75,x.shape)/.75
    return jax.nn.relu(x@p['d1']+p['e1'])@p['d2']+p['e2']
N=3600;opt=optax.adamw(optax.cosine_onecycle_schedule(N,4e-3),weight_decay=1e-4);p=ini(jax.random.key(0));st=opt.init(p)
@jax.jit
def passo(p,st,x,y,k):
    f=lambda p:optax.softmax_cross_entropy(rede(p,x,k),optax.smooth_labels(jax.nn.one_hot(y,11),.03)).mean()
    l,g=jax.value_and_grad(f)(p);u,st=opt.update(g,st,p);return optax.apply_updates(p,u),st,l
from multiprocessing import Pool
def faz(s):
    global rng;rng=np.random.default_rng(s);return lote(128)
prev=jax.jit(rede)
if __name__=='__main__':
    t=time.time()
    with Pool(2) as po:
        for i,(x,y) in enumerate(po.imap_unordered(faz,range(100,100+N),chunksize=4)):
            p,st,l=passo(p,st,x,y,jax.random.key(i))
            if i%400==0:print(i,float(l),round(time.time()-t),flush=True)
    ac=np.mean(np.concatenate([np.asarray(prev(p,XT[i:i+500].astype(np.float32)[...,None]/255))[:,:10].argmax(1) for i in range(0,10000,500)])==YT)
    rng=np.random.default_rng(9);z=[traco() for _ in range(3000)];xs=np.stack([rende(l) for _,l in z]).astype(np.float32)[...,None]/255;print('mnist',ac,'tracos',np.mean(np.asarray(prev(p,xs)).argmax(1)==np.array([d for d,_ in z])))
    out={k:{'f':list(v.shape),'e':float(np.abs(v).max()/127),'d':base64.b64encode(np.clip(np.round(np.array(v)/(np.abs(v).max()/127)),-127,127).astype(np.int8).tobytes()).decode()} for k,v in p.items()}
    json.dump(out,open('rede.json','w'),separators=(',',':'));import os;print(os.path.getsize('rede.json'))
