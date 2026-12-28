"use strict";
/* ---------------- parede curva e guarda-corpo ----------------
   A parede curva guarda a corda (medida reta de ponta a ponta, em `len`) e a flecha (`fl`: o ponto mais fundo da curva até a corda).
   `cur`: 'f' sai para fora do ambiente, 'd' entra nele. A posição do que está preso nela é medida ao longo da corda. */
const curvo=s=>!!s?.cur&&s.tipo!=='vão';
const deRaio=s=>s.raio>0?(s.raio>=s.len/2?s.raio-Math.sqrt(s.raio**2-s.len**2/4):s.len/2):null;
const flecha=s=>Math.max(1,Math.min(s.len/2,s.fl??deRaio(s)??s.flD??s.len*.15));
const raioDe=(s,f=flecha(s))=>(s.len**2/4+f*f)/(2*f), giroDe=s=>2*Math.asin(Math.min(1,s.len/2/raioDe(s))), desenvolve=s=>raioDe(s)*giroDe(s);
/* quanto a parede se afasta da corda na distância d: positivo entra no ambiente */
const hc=(f,d)=>{const s=f.o.s;if(!curvo(s))return 0;const h=flecha(s),r=raioDe(s,h),x=Math.max(-f.L/2,Math.min(f.L/2,d-f.L/2));return(Math.sqrt(Math.max(0,r*r-x*x))-(r-h))*(s.cur==='d'?1:-1);};
/* ponto medido a partir da face de verdade, e não da corda */
const pw=(f,d,p=0)=>pt(f,d,p+hc(f,d));
/* a curva em pedaços retos; o vão de uma janela ou porta fica sempre num pedaço só */
function passosC(sid){const f=face(sid),s=f.o.s,r=raioDe(s),n=Math.max(6,Math.min(28,Math.ceil(desenvolve(s)/120))),g=giroDe(s),l=[];for(let i=0;i<=n;i++)l.push(f.L/2+r*Math.sin(-g/2+g*i/n));l[0]=0;l[n]=f.L;
  const vaos=A.abs.filter(a=>a.seg===sid).map(a=>{const w=vd(a,'larg',800),t=tAb(a,f,w);return[Math.max(0,t),Math.min(f.L,t+w)];}).filter(v=>v[1]-v[0]>5);
  const q=l.filter(d=>!vaos.some(v=>d>v[0]&&d<v[1]));for(const v of vaos)q.push(...v);return q.sort((a,b)=>a-b).filter((d,i,t)=>!i||d-t[i-1]>1);}
function arcoC(sid,fora=0,ds=passosC(sid)){const f=face(sid),s=f.o.s,h=flecha(s),r=raioDe(s,h);return ds.map(d=>{const x=d-f.L/2,y=Math.sqrt(Math.max(0,r*r-x*x))/r,p=pw(f,d),k=s.cur==='d'?-1:1;return[p[0]+(f.u[0]*x/r*k-f.n[0]*y)*fora,p[1]+(f.u[1]*x/r*k-f.n[1]*y)*fora];});}
/* contorno da parede curva em planta: face de dentro e face de fora, no sentido do desenho */
function facesC(c,i,z){const s=c.segs[i];let a=arcoC(s.id),b=arcoC(s.id,espS(s));if(!direita(c)){a=a.reverse();b=b.reverse();}if(s.tipo!=='guarda'){b[0]=z[3];b[b.length-1]=z[2];}return[a,b];}
const poliC=(c,i,z)=>{const[a,b]=facesC(c,i,z);return[...a,...b.reverse()];};
/* contorno do ambiente com as curvas no lugar */
function contornoC(c){const v=verts(c),r=[];c.segs.forEach((s,i)=>{r.push(v[i]);if(curvo(s)){const a=arcoC(s.id);r.push(...(direita(c)?a:a.reverse()).slice(1,-1));}});if(!c.closed)r.push(v[v.length-1]);return r;}
/* traço de um gesto só que acompanha um arco de círculo */
function arcoDoTraco(ps,px){const a=ps[0],b=ps[ps.length-1],L=dist(a,b);if(L<70*px)return null;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],q=ps.map(p=>[(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1],-(p[0]-a[0])*u[1]+(p[1]-a[1])*u[0]]);
  const m=q.reduce((t,p)=>Math.abs(p[1])>Math.abs(t[1])?p:t,[0,0]),f=Math.abs(m[1]);if(f<L*.1||f<12*px||f>L*.56||q.some(p=>p[0]<-f*.25||p[0]>L+f*.25))return null;const h=Math.min(f,L/2),r=(L*L/4+h*h)/(2*h),sg=Math.sign(m[1]),tol=Math.max(3*px,h*.13);
  for(const p of q)if(Math.abs(Math.hypot(p[0]-L/2,p[1]*sg+(r-h))-r)>tol)return null;
  const g_=Math.atan2(u[1],u[0])/R,o=Math.round(g_/90)*90;return{ang:Math.abs(norm(g_-o))<=8?norm(o):Math.round(g_),len:Math.max(50,Math.round(L/10)*10),esq:sg>0,fl:Math.max(10,Math.round(h/10)*10),meio:ps[q.indexOf(m)]};}
const soltaCurva=s=>{for(const k of['cur','fl','flD','raio'])delete s[k];return s;};

/* guarda-corpo: vidro e alumínio, com ou sem vetrosystem por cima */
const GCS=[['vidro','Vidro e alumínio'],['vetro','Com vetrosystem'],['so','Só vetrosystem']];
const altGrade=s=>s.gc==='so'?0:s.alt||1100, altSeg=s=>s.tipo==='mureta'?s.alt||900:s.tipo==='vão'?0:s.tipo==='guarda'?(s.gc==='vetro'||s.gc==='so'?s.altT||A.pd||2600:s.alt||1100):A.pd||2600;
const espS=s=>s.tipo==='vão'?0:s.esp||(s.tipo==='guarda'?60:A.esp||150);
const textoGuarda=s=>`guarda-corpo ${{vetro:'de vidro e alumínio, com vetrosystem até o teto',so:'só de vetrosystem'}[s.gc]||'de vidro e alumínio'}${s.gc==='so'?'':`, altura ${s.alt?pf(s.alt):'a medir'}`}${s.altT?`, trilho de cima a ${pf(s.altT)}`:''}`;
const textoCurva=s=>curvo(s)?`curva para ${s.cur==='d'?'dentro':'fora'}, flecha ${s.fl!=null||s.raio?pf(flecha(s)):'a medir'}${s.fl!=null||s.raio?`, raio ${pf(raioDe(s),0)}, desenvolvimento ${pf(desenvolve(s),0)}`:''}`:'';
