"""imagem de um número -> traços de caneta (esqueleto percorrido, seguindo reto nos cruzamentos)"""
import numpy as np,cv2
def traca(im,lim=128):
    """im uint8, tinta clara; devolve lista de polilinhas em px"""
    b=(im>=lim).astype(np.uint8)*255; b=cv2.copyMakeBorder(b,3,3,3,3,cv2.BORDER_CONSTANT)
    sk=cv2.ximgproc.thinning(b,thinningType=cv2.ximgproc.THINNING_GUOHALL)>0; P=set(zip(*[a.tolist() for a in np.nonzero(sk)]))
    if not P: return []
    def viz(p):
        y,x=p;o=[(y+a,x+c) for a,c in((-1,0),(1,0),(0,-1),(0,1)) if (y+a,x+c) in P]
        for a,c in((-1,-1),(-1,1),(1,-1),(1,1)):
            if (y+a,x+c) in P and (y+a,x) not in P and (y,x+c) not in P:o.append((y+a,x+c))
        return o
    V={p:viz(p) for p in P}; no={p for p in P if len(V[p])!=2}; E=[];vis=set()
    for n in no:
        if not V[n]: E.append([n])
        for q in V[n]:
            if (n,q) in vis: continue
            c=[n,q];vis.add((n,q))
            while c[-1] not in no:
                k=[z for z in V[c[-1]] if z!=c[-2]]
                if not k: break
                c.append(k[0])
            vis.add((c[-1],c[-2]));E.append(c)
    us={p for e in E for p in e}
    for p in sorted(P-us):
        if p in us: continue
        c=[p,V[p][0]];us|={p,V[p][0]}
        while True:
            k=[z for z in V[c[-1]] if z!=c[-2]]
            if not k or k[0]==p: c.append(p);break
            c.append(k[0]);us.add(k[0])
        E.append(c)
    ys=[p[0] for p in P];T=max(max(ys)-min(ys),1)
    # tira espinhos
    for _ in range(2):
        gr={}
        for e in E:
            for z in(e[0],e[-1]): gr[z]=gr.get(z,0)+1
        E=[e for e in E if not(len(e)<T*.09 and (gr[e[0]]==1)!=(gr[e[-1]]==1) and len(E)>1)]
        # emenda
        m=True
        while m:
            m=False;pt={}
            for i,e in enumerate(E):
                pt.setdefault(e[0],[]).append((i,0));pt.setdefault(e[-1],[]).append((i,1))
            for z,l in pt.items():
                if len(l)<2: continue
                d=[]
                for i,f in l:
                    e=E[i];k=min(len(e)-1,max(3,int(T*.12)));a=e[k] if f==0 else e[-1-k];v=np.array([a[0]-z[0],a[1]-z[1]],float);d.append(v/(np.linalg.norm(v)+1e-9))
                best=None
                for a in range(len(l)):
                    for c in range(a+1,len(l)):
                        if l[a][0]==l[c][0]: continue
                        s=float(d[a]@d[c])
                        if best is None or s<best[0]: best=(s,a,c)
                if best and (best[0]<-.5 or len(l)==2):
                    (i,fi),(j,fj)=l[best[1]],l[best[2]];a=E[i] if fi==1 else E[i][::-1];c=E[j] if fj==0 else E[j][::-1]
                    E=[e for k,e in enumerate(E) if k not in(i,j)]+[a+c[1:]];m=True;break
    o=[]
    for e in E:
        q=np.array([[x-3,y-3] for y,x in e],float)
        if len(q)>5:
            k=max(1,int(T*.02));w=np.ones(2*k+1)/(2*k+1);r=np.c_[np.convolve(np.pad(q[:,0],k,'edge'),w,'valid'),np.convolve(np.pad(q[:,1],k,'edge'),w,'valid')];r[0],r[-1]=q[0],q[-1];q=r[::max(1,int(T*.025))] if len(r)>8 else r
            if len(q)and not np.allclose(q[-1],r[-1]): q=np.vstack([q,r[-1:]])
        o.append(q)
    return o
def normaliza(l,alt=1.6):
    a=np.concatenate(l);m=a.min(0);h=max(np.ptp(a[:,1]),np.ptp(a[:,0])*.8,1);return [((s-m)*alt/h).round(4) for s in l]
