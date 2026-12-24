"""MNIST vira traço e monta a prova com letras que o treino não vê."""
from base import *;from multiprocessing import Pool
def um(a):
    try:return tr_mnist(a)
    except Exception:return None
if __name__=='__main__':
    for p,n in(('t',30000),('p',4000)):
        X,Y=mnist(p)
        with Pool(2) as po: L=po.map(um,X[:n],chunksize=200)
        L=[(int(y),l) for l,y in zip(L,Y) if l and len(l)<=4 and min(len(s) for s in l)>1];pickle.dump(L,open(f'mn_{p}.pkl','wb'));print(p,len(L))
    # prova
    r=np.random.default_rng(2027);_,T=fontes();M=pickle.load(open('mn_p.pkl','rb'));pd={d:[l for y,l in M if y==d] for d in range(10)};C=[]
    for i in range(1600): f=T[i%40];t=numero(r);C.append((t,escreve(t,lambda d:f[d],r),'letras'))
    for i in range(800):t=numero(r);C.append((t,escreve(t,lambda d:pd[d][r.integers(len(pd[d]))],r),'mnist'))
    pickle.dump(C,open('prova.pkl','wb'))
