"""Ajusta a rede e escreve rede.json (vira js/rede.js: `const REDE=...;`)."""
import json,base64,time,sys,numpy as np,jax,jax.numpy as jnp,optax,os
x_,y_=np.load('lx.npy'),np.load('ly.npy');C=(16,32,48);H=64
def ini(k):
    f=lambda k,s,n:jax.random.normal(k,s)*np.sqrt(2/n);a=jax.random.split(k,5);c=C
    return {'c1':f(a[0],(3,3,1,c[0]),9),'b1':jnp.zeros(c[0]),'c2':f(a[1],(3,3,c[0],c[1]),9*c[0]),'b2':jnp.zeros(c[1]),'c3':f(a[2],(3,3,c[1],c[2]),9*c[1]),'b3':jnp.zeros(c[2]),'d1':f(a[3],(16*c[2],H),16*c[2]),'e1':jnp.zeros(H),'d2':f(a[4],(H,11),H),'e2':jnp.zeros(11)}
def rede(p,x,key=None):
    for i in(1,2,3):
        x=jax.nn.relu(jax.lax.conv_general_dilated(x,p[f'c{i}'],(1,1),'SAME',dimension_numbers=('NHWC','HWIO','NHWC'))+p[f'b{i}']);x=jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,2,2,1),(1,2,2,1),'VALID')
    x=x.reshape(len(x),-1)
    if key is not None:x=x*jax.random.bernoulli(key,.8,x.shape)/.8
    return jax.nn.relu(x@p['d1']+p['e1'])@p['d2']+p['e2']
if __name__=='__main__':
    B=192;N=int(sys.argv[1]);opt=optax.adamw(optax.cosine_onecycle_schedule(N,4e-3),weight_decay=1e-3);p=ini(jax.random.key(0));st=opt.init(p);r=np.random.default_rng(0);nv=len(x_)-8000
    @jax.jit
    def passo(p,st,x,y,k):
        f=lambda p:optax.softmax_cross_entropy(rede(p,x,k),optax.smooth_labels(jax.nn.one_hot(y,11),.03)).mean();l,g=jax.value_and_grad(f)(p);u,st=opt.update(g,st,p);return optax.apply_updates(p,u),st,l
    pv=jax.jit(rede);t=time.time()
    for i in range(N):
        j=r.integers(0,nv,B);p,st,l=passo(p,st,x_[j].astype(np.float32)[...,None]/255,y_[j],jax.random.key(i))
        if i%500==0 or i==N-1:
            a=np.concatenate([np.asarray(pv(p,x_[q:q+500].astype(np.float32)[...,None]/255)).argmax(1) for q in range(nv,len(x_),500)]);print(i,round(float(l),3),'val',round(float((a==y_[nv:]).mean()),4),round(time.time()-t),flush=True)
        if i%500==499 or i==N-1:
            o={k:{'f':list(v.shape),'e':float(np.abs(v).max()/127),'d':base64.b64encode(np.clip(np.round(np.array(v)/(np.abs(v).max()/127)),-127,127).astype(np.int8).tobytes()).decode()} for k,v in p.items()};json.dump(o,open('rede.json','w'),separators=(',',':'))
    print(os.path.getsize('rede.json'))
