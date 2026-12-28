"use strict";
/* ---------------- toque, caneta e mouse ---------------- */
const dedos=new Map(),quem=new Map();let pin=null,ini=null;
/* O dedo faz tudo o que a caneta faz. Enquanto a caneta está na mão (usada há poucos segundos), o toque do dedo continua valendo e só o
   arrasto muda: ele move a folha, para a mão apoiada não riscar. Contato largo é a palma e não conta. */
let ultCaneta=-1e9;const usaCaneta=()=>{ultCaneta=performance.now();},canetaHa=ms=>performance.now()-ultCaneta<ms;
const palma=e=>e.pointerType==='touch'&&Math.max(e.width||0,e.height||0)>90;
const folga_=e=>e.pointerType==='touch'?14:7;
for(const t of['touchstart','touchmove'])$('cv').addEventListener(t,e=>e.preventDefault(),{passive:false});
const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];};
const mundo=p=>foto?UF(...p):U(...p);
/* o Safari às vezes devolve a lista vazia: nesse caso vale o próprio evento */
const juntos=e=>{const l=e.getCoalescedEvents?.();return l&&l.length?l:[e];};
const tintasDaqui=()=>foto?foto.inks:elev?(achaSeg(elev).s.inks??=[]):A.inks;
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(document.activeElement?.blur)document.activeElement.blur();const p=pos(e);if(e.pointerType==='touch'&&([...quem.values()].includes('pen')||palma(e)||canetaHa(250)))return;
  /* contato que o aparelho não avisou que terminou não pode travar os próximos */
  if(e.isPrimary&&dedos.size&&!arr){dedos.clear();quem.clear();pin=null;ini=null;traco=null;}
  /* a mão encostou antes da ponta: solta a mão e começa pela caneta */
  if(e.pointerType==='pen'){usaCaneta();if(dedos.size&&!arr){dedos.clear();quem.clear();pin=null;ini=null;traco=null;}}
  try{cv.setPointerCapture(e.pointerId);}catch{}dedos.set(e.pointerId,p);quem.set(e.pointerId,e.pointerType);
  if(dedos.size===2){traco=null;ini=null;const[a,b]=[...dedos.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return;}
  if(dedos.size>2)return;ini={p,mov:false,lim:folga_(e),t0:performance.now(),dedo:e.pointerType==='touch',pan:(e.pointerType==='touch'&&canetaHa(8000))||e.button===1||tool==='sel'};
  ini.alca=alcaEm(p);if(ini.alca)ini.pan=false;
  if(tool==='sel'&&!ini.alca&&!foto&&sel&&['pt','ab','it','cuba','el'].includes(sel.t)&&(sel.t!=='el'||elev||!obj(sel)?.forma)){const h=toca(mundo(p));if(h&&h.t===sel.t&&h.id===sel.id){ini.obj=preparaMover(mundo(p));if(ini.obj)ini.pan=false;}}
  const m=mundo(p);if(!ini.pan){if(tool==='cota')traco={cota:true,a:ima(m),b:ima(m),pen:e.pointerType==='pen'};else if(elev&&(tool==='abertura'||tool==='itens'&&armado&&!IT[armado].pt&&!IT[armado].cuba))traco={rz:true,a:gruda(m),b:gruda(m),pen:e.pointerType==='pen'};else if(tool==='caneta'||tool==='parede'&&!foto)traco={ps:[m],pen:e.pointerType==='pen'};else if(NEL[tool]&&!foto&&!elev)traco={de:m,seg:segPerto(m),rs:[m],pen:e.pointerType==='pen'};else if(tool==='borracha')apaga(m);}});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='pen')usaCaneta();if(!dedos.has(e.pointerId))return;const p=pos(e),v=dedos.get(e.pointerId);dedos.set(e.pointerId,p);
  if(dedos.size===2&&pin){const[a,b]=[...dedos.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];zoom(d/pin.d,pin.m,m);pin={d,m};return redesenha();}
  if(!ini)return;if(Math.hypot(p[0]-ini.p[0],p[1]-ini.p[1])>ini.lim)ini.mov=true;
  if(ini.pan){if(ini.mov)mover(p[0]-v[0],p[1]-v[1]);return redesenha();}
  const m=mundo(p);if(ini.obj){if(ini.mov)moveObj(ini.obj,m);return redesenha();}
  if(traco?.cota){traco.b=ima(m,traco.a.p);return redesenha();}if(traco?.rz){traco.b=gruda(m);return redesenha();}
  if(ini.alca){if(ini.mov){if(!arr)pegaAlca(ini.alca);puxa(m);}return redesenha();}
  if(traco?.rs){for(const k of juntos(e))traco.rs.push(mundo(pos(k)));if(!traco.livre){const q=traco.rs;let L=0;for(let i=1;i<q.length;i++)L+=dist(q[i],q[i-1]);let af=0;for(const w of q)af=Math.max(af,dist(w,q[0]));if(af*V.s>24&&L>1.3*dist(q[0],m)+26/V.s)traco.livre=true;}if(traco.livre){traco.ps=traco.rs;traco.ret=null;return redesenha();}}
  if(traco?.ps){for(const k of juntos(e))traco.ps.push(mundo(pos(k)));}
  else if(traco?.seg){const f=traco.seg.f,t=(m[0]-f.a[0])*f.u[0]+(m[1]-f.a[1])*f.u[1],k=(m[0]-f.a[0])*f.n[0]+(m[1]-f.a[1])*f.n[1];const gr=n=>Math.round(n/10)*10,im=n=>n<120?0:n>f.L-120?f.L:gr(n);let a=im(Math.min(traco.seg.t,t)),b=im(Math.max(traco.seg.t,t));traco.v={a,b,p:Math.max(50,gr(k))};traco.ret=ret(f,a,b-a,0,traco.v.p);}
  else if(tool==='borracha')apaga(m);redesenha();});
const solta=e=>{if(e.pointerType==='pen')usaCaneta();if(!dedos.has(e.pointerId))return;dedos.delete(e.pointerId);quem.delete(e.pointerId);if(pin){if(arr)soltaAlca();if(!dedos.size)pin=null;ini=null;traco=null;return redesenha();}
  if(!ini)return;const t=traco,i=ini,p=mundo(pos(e));traco=null;ini=null;if(arr){soltaAlca();return tudo();}if(e.type!=='pointerup')return redesenha();
  if(i.alca&&!i.mov)return tocaAlca(i.alca);if(i.obj&&i.mov){fi=Math.max(0,campos().findIndex(f=>!f.o&&valor(f.k)==null));return tudo();}
  if(t?.cota){if(i.mov&&dist((foto?SF:S)(t.a.p),(foto?SF:S)(t.b.p))>14)criaCota(t.a,t.b);else{const k=cotaEm(i.p);if(k)escolhe({t:'cota',id:k.id});else avisa('Risque de um ponto ao outro do que você quer cotar.');}return tudo();}
  if(t?.rz&&i.mov&&Math.abs(t.a[0]-t.b[0])*V.s>12&&Math.abs(t.a[1]-t.b[1])*V.s>12){criaNoRetangulo(t);return tudo();}
  if(!i.mov&&!(tool==='caneta')){if(i.pan&&tool==='borracha')apaga(mundo(i.p));else if(!i.pan||tool==='sel'||i.dedo&&performance.now()-i.t0<700)toque(mundo(i.p));}
  else if(t?.ps){if(tool==='caneta'){marca();tintasDaqui().push({cor,ps:t.ps.map(q=>q.map(n=>+n.toFixed(1)))});}else if(t.livre)pecaTraco(t.rs);else{guardaBuf();tracoParede(t.ps);queueMicrotask(mostraSel);}}
  else if(t?.rs&&cortaPeca(t.rs)){}
  else if(t?.v&&t.v.b-t.v.a>=50){guardaBuf();marca();const f=t.seg.f,k=(t.v.a>f.L-t.v.b&&t.v.a>0)?'D':'E',o={id:id(),tipo:tool,seg:t.seg.sid,canto:k,de:k==='D'?f.L-t.v.b:t.v.a,c:t.v.b-t.v.a,p:t.v.p,alt:null,ok:{}};if(noTeto(o)){const u=A.els.find(x=>x.tipo===tool);if(u){o.alt=u.alt;if(u.ref)o.ref=u.ref;}}
    if(o.de===0)o.ok.de=true;A.els.push(o);escolhe({t:'el',id:o.id});}
  else if(t&&!t.seg&&NEL[tool]&&!t.rz)avisa(A.chains.length?'Comece o arrasto encostado numa parede.':'Desenhe as paredes primeiro.');
  tudo();};
cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',solta);cv.addEventListener('lostpointercapture',solta);
cv.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);if(e.ctrlKey||Math.abs(e.deltaY)>=60&&!e.deltaX)zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),p,p);else mover(-e.deltaX,-e.deltaY);redesenha();},{passive:false});
/* toque curto numa alça: canto abre o cartão do canto; lado escolhe a medida daquele lado */
function tocaAlca(h){guardaBuf();if(h.t==='canto')sel={t:'canto',de:h.e?'e':'c',id:(h.e||h.c).id,i:h.i};else if(h.e){daForma(h.e);acerta(h.e);sel={t:'el',id:h.e.id};fi=Math.max(0,campos().findIndex(f=>f.k==='l'+h.i));return tudo();}else sel={t:'seg',id:h.c.segs[h.i].id};fi=0;geral=false;tudo();}
/* traço que começa e termina na borda de uma peça que já existe: recorte, dente ou chanfro */
function cortaPeca(ps,livre=false){const px=1/V.s,l=A.els.filter(e=>e.tipo===tool&&face(e.seg)),e=l.sort((a,b)=>(sel?.id===b.id)-(sel?.id===a.id)).find(e=>{const F=e.forma||{x:0,y:0,segs:[{ang:90,len:e.p},{ang:0,len:e.c},{ang:-90,len:e.p},{ang:180,len:e.c}]},q=ps.map(p=>paraLocal(e,p)),a=naCadeia(F,q[0],22*px),b=naCadeia(F,q[q.length-1],22*px);return a&&b&&dist(q[0],q[q.length-1])>12*px&&(livre||a.i!==b.i&&!(a.i===3||b.i===3))&&!(livre&&dist(ps[0],ps[ps.length-1])<34*px);});
  if(!e)return false;guardaBuf();marca();const F=daForma(e),q=ps.map(p=>paraLocal(e,p));return redesenhaPeca(e,naCadeia(F,q[0],1e9),naCadeia(F,q[q.length-1],1e9),q,px);}
function pecaTraco(ps){guardaBuf();if(!cortaPeca(ps,true))pecaLivre(tool,ps,1/V.s);}
function mover(dx,dy){mexeu=true;if(foto){VF.x-=dx/VF.s;VF.y-=dy/VF.s;}else{V.x-=dx/V.s;V.y+=dy/V.s;}}
function zoom(k,a,b){mexeu=true;if(foto){const m=UF(...a);VF.s=Math.max(.05,Math.min(6,VF.s*k));VF.x=m[0]-b[0]/VF.s;VF.y=m[1]-b[1]/VF.s;}else{const m=U(...a);V.s=Math.max(.02,Math.min(2,V.s*k));V.x=m[0]-b[0]/V.s;V.y=m[1]+b[1]/V.s;}}
function apaga(m){const l=tintasDaqui(),r=14/(foto?VF.s:V.s),i=l.findIndex(k=>k.ps.some(p=>Math.hypot(p[0]-m[0],p[1]-m[1])<r));if(i>=0){marca();tintasDaqui().splice(i,1);return;}const k=cotaEm((foto?SF:S)(m),10);if(k){marca();A.cotas=A.cotas.filter(c=>c!==k);if(sel?.id===k.id)sel=null;esquadraTudo();}}
function toca(m){ /* o que está embaixo do dedo */
  if(foto){const r=30/VF.s,p=A.pts.filter(q=>q.foto===foto.id).map(q=>({q,d:Math.min(Math.hypot(q.fx*foto.w-m[0],q.fy*foto.h-m[1]),Math.hypot(q.fx*foto.w-m[0],q.fy*foto.h+42/VF.s-m[1]))})).filter(o=>o.d<r).sort((a,b)=>a.d-b.d)[0];if(p)return{t:'pt',id:p.q.id};const k=cotaEm(SF(m));return k?{t:'cota',id:k.id}:null;}
  if(elev){const l=naParede(elev),r=16/V.s,pr=l.filter(x=>x.t==='pt').map(x=>({x,d:Math.hypot(m[0]-(x.b.t0+x.b.t1)/2,x.o.piso?Math.max(0,m[1]-x.b.z1,x.b.z0-m[1]):m[1]-(x.b.z0+x.b.z1)/2)})).filter(q=>q.d<r+(q.x.b.t1-q.x.b.t0)/2).sort((a,b)=>a.d-b.d)[0];if(pr)return{t:'pt',id:pr.x.o.id};
    const k=cotaEm(S(m),12);if(k)return{t:'cota',id:k.id};const d=8/V.s,c=l.filter(x=>x.t!=='pt'&&m[0]>x.b.t0-d&&m[0]<x.b.t1+d&&m[1]>x.b.z0-d&&m[1]<x.b.z1+d).sort((a,b)=>(a.b.t1-a.b.t0)*(a.b.z1-a.b.z0)-(b.b.t1-b.b.t0)*(b.b.z1-b.b.z0))[0];if(c)return{t:c.t,id:c.o.id};
    const L=face(elev).L,pd=A.pd||2600;return m[0]>-160&&m[0]<L+160&&m[1]>-260&&m[1]<pd+160?{t:'seg',id:elev}:null;}
  const r=20/V.s;let b=null,md=r;for(const p of A.pts){const f=p.seg&&face(p.seg);if(!f)continue;const q=pw(f,p.dist==null?p.t??f.L/2:daEsq(f,p.canto,p.dist),p.piso?vd(p,'af',0):0),d=Math.hypot(q[0]-m[0],q[1]-m[1]);if(d<md){md=d;b={t:'pt',id:p.id};}}if(b)return b;
  const dentro=q=>q&&dentroPoli(q,m);
  for(const a of A.abs){const f=face(a.seg),l=vd(a,'larg',800),t=tAb(a,f,l),z=hc(f,Math.max(0,Math.min(f.L,t+l/2)));if(dentro(ret(f,t,l,60+z,z-(A.esp||150)-60)))return{t:'ab',id:a.id};}
  {const k=cotaEm(S(m),12);if(k)return{t:'cota',id:k.id};}
  for(const a of A.cubas){const z=cubaRet(a);if(z&&dentro(z.q))return{t:'cuba',id:a.id};}
  {const l=A.itens.map(o=>({o,b:itCaixa(o)})).filter(x=>x.b).map(x=>({...x,q:itRet(x.o),m:itMeio(x.b)})).filter(x=>dentro(x.q)||dist(x.m,m)<14/V.s).sort((a,b)=>a.b.w*a.b.p-b.b.w*b.b.p)[0];if(l)return{t:'it',id:l.o.id};}
  const s=segPerto(m,26/V.s);if(s)return{t:'seg',id:s.sid};
  const rot=segs().map(o=>{const f=face(o.s.id),q=pt(f,f.L/2,-espS(o.s)-17/V.s);return{o,d:Math.hypot(q[0]-m[0],q[1]-m[1])};}).sort((a,b)=>a.d-b.d)[0];if(rot&&rot.d<24/V.s)return{t:'seg',id:rot.o.s.id};
  for(const e of[...A.els].sort((a,b)=>a.c*a.p-b.c*b.p))if(dentro(elC(e)))return{t:'el',id:e.id};return null;}
/* ---- mover o que está escolhido, em planta ou de frente ---- */
const gruda=m=>{const f=face(elev),pd=A.pd||2600,l=14/V.s,q=[Math.max(0,Math.min(f.L,m[0])),Math.max(0,Math.min(pd,m[1]))];if(q[0]<l)q[0]=0;if(q[0]>f.L-l)q[0]=f.L;if(q[1]<l)q[1]=0;if(q[1]>pd-l)q[1]=pd;return q.map(x=>Math.round(x/10)*10===0?0:Math.abs(x-f.L)<1||Math.abs(x-pd)<1?x:Math.round(x/10)*10);};
function preparaMover(m){const o=obj(sel);if(elev){const x=naParede(elev).find(x=>x.t===sel.t&&x.o.id===sel.id);return x?{o,t:sel.t,m,b:x.b,fez:false,ex:[0,0]}:null;}
  const f=o.seg&&face(o.seg);if(!f)return null;let b;if(sel.t==='pt'){const t=tPt(o,f);b={t0:t,t1:t,k0:o.piso?vd(o,'af',0):0,k1:0};}else if(sel.t==='it')b=itCaixa(o);else if(sel.t==='ab'){const w=vd(o,'larg',800),t=tAb(o,f,w);b={t0:t,t1:t+w,k0:0,k1:0};}else if(sel.t==='el'){const t=daEsq(f,o.canto,o.de||0,o.c);b={t0:t,t1:t+o.c,k0:0,k1:o.p};}else return null;
  return{o,t:sel.t,m,b,sid:o.seg,ex:[0,0]};}
/* só perde a medida o eixo que andou de verdade */
function moveObj(q,m){const{o,t,b}=q;if(!q.fez){guardaBuf();marca();q.fez=true;q.o=obj(sel);}const x=q.o,f=face(x.seg);let dt,dk;
  if(elev){dt=m[0]-q.m[0];dk=m[1]-q.m[1];}
  else{let g_=face(q.sid),s=t==='el'?null:segPerto(m,90/V.s);const L=p=>[(p[0]-g_.a[0])*g_.u[0]+(p[1]-g_.a[1])*g_.u[1],(p[0]-g_.a[0])*g_.n[0]+(p[1]-g_.a[1])*g_.n[1]];
    /* arrastou para perto de outra parede: passa a pertencer a ela */
    if(s&&s.sid!==x.seg&&(t==='pt'&&!x.piso||t==='ab'||t==='it'&&!ct(x).c)&&s.k<120/V.s){const antes=t==='it'?itCaixa(x):null;x.seg=s.sid;x.dist=null;if(t==='ab')x.dist2=null;delete x.naCuba;const w=antes?antes.w:0,tt=Math.max(w/2,Math.min(s.f.L-w/2,s.t));if(t==='it')(x.d??={}).t=tt;else x.t=tt;q.sid=s.sid;q.m=m;const f2=s.f;q.b=t==='it'?itCaixa(x):t==='ab'?{t0:tt-vd(x,'larg',800)/2,t1:tt+vd(x,'larg',800)/2,k0:0,k1:0}:{t0:tt,t1:tt,k0:0,k1:0};x.canto=tt<=f2.L/2?'E':'D';return;}
    const a=L(q.m),c=L(m);dt=c[0]-a[0];dk=c[1]-a[1];}
  if(Math.abs(dt)*V.s>9)q.ex[0]=1;if(Math.abs(dk)*V.s>9)q.ex[1]=1;const w=b.t1-b.t0,gr=n=>Math.round(n/10)*10,lim=12/V.s;
  if(q.ex[0]){let n=gr(b.t0+dt);if(t!=='pt'){if(Math.abs(n)<lim)n=0;else if(Math.abs(n+w-f.L)<lim)n=f.L-w;}n=Math.max(0,Math.min(Math.max(0,f.L-w),n));const cen=n+w/2;
    if(t==='el'){x.de=x.canto==='D'?f.L-n-w:n;(x.ok??={}).de=x.de===0;}else{x.dist=null;if(t==='ab')x.dist2=null;if(t==='it')delete x.naCuba;if(t==='it')(x.d??={}).t=cen;else x.t=cen;}}
  if(q.ex[1]){if(elev){const pd=A.pd||2600,h=b.z1-b.z0;if(t==='pt'){(x.d??={}).alt=Math.max(0,gr((x.piso?b.z1:(b.z0+b.z1)/2)+dk));x.alt=null;}else{let z=Math.max(0,Math.min(Math.max(0,pd-h),gr(b.z0+dk)));if(z<lim)z=0;if(Math.abs(z+h-pd)<lim)z=pd-h;if(t==='it'){(x.d??={}).base=z;x.base=null;}else if(t==='ab'&&x.tipo.startsWith('Janela')){(x.d??={}).peit=z;x.peit=null;}else if(t==='el'&&noTeto(x)){(x.d??={}).alt=x.tipo==='gesso'?x.ref==='t'?pd-z:z:A.vigaRef==='pedra'?z-topoRef():z;x.alt=null;}}}
    else if(t==='it'){const c=ct(x),k=Math.max(0,gr((c.c?(b.k0+b.k1)/2:b.k0)+dk));(x.d??={}).af=!c.c&&k<100?0:k;x.af=null;}else if(t==='pt'&&x.piso){(x.d??={}).af=Math.max(0,gr(b.k0+dk));x.af=null;}}}
/* na vista de frente, arrastar um retângulo já dá o tamanho aproximado */
function criaNoRetangulo(t){const f=face(elev),x0=Math.min(t.a[0],t.b[0]),x1=Math.max(t.a[0],t.b[0]),z0=Math.min(t.a[1],t.b[1]),z1=Math.max(t.a[1],t.b[1]),m=(x0+x1)/2;marca();
  if(tool==='abertura'){const porta=z0<80,o={id:id(),tipo:porta?'Porta de Giro':'Janela Deslizante',seg:elev,canto:m<f.L/2?'E':'D',dist:null,larg:null,alt:null,peit:null,t:m,d:{larg:x1-x0,alt:z1-(porta?0:z0),peit:porta?0:z0}};A.abs.push(o);escolhe({t:'ab',id:o.id});}
  else{const o=novoItem(armado,elev,m);Object.assign(o.d,{larg:x1-x0,alt:z1-z0,base:z0});if(ct(o).c)o.d.larg=x1-x0;escolhe({t:'it',id:o.id});}tool='sel';}
/* o tipo escolhido no catálogo vira item, ponto ou cuba onde a pessoa tocou */
function poeArmado(m){const c=IT[armado],veio=colocando&&A.itens.find(o=>o.id===colocando);colocando=null;
  if(c.cuba){if(elev)return avisa('Marque a cuba e o recorte na planta.');const v=armado==='rasgo'?A.els.filter(e=>e.tipo==='viga'&&face(e.seg)&&dentroPoli(elRet(e),m)).pop():null;if(armado==='rasgo'){if(!v)return avisa('Toque em cima da viga onde fica o rasgo.');marca();const f=face(v.seg),t=(m[0]-f.a[0])*f.u[0]+(m[1]-f.a[1])*f.u[1],k=(m[0]-f.a[0])*f.n[0]+(m[1]-f.a[1])*f.n[1],o=novoFuro(v,t,k);escolhe({t:'cuba',id:o.id});return tudo();}
    const s=pedraSob(m);if(!s)return avisa('Toque em cima da pedra.');marca();const o={id:id(),tipo:c.cuba,seg:s.e.seg,pedra:s.e.id,canto:s.t<s.f.L/2?'E':'D',dist:null,larg:null,prof:null,frente:null,t:s.t,k:s.k};if(ehFuro(o)){if(s.e.forma)o.par=true;else delete o.k;}A.cubas.push(o);escolhe({t:'cuba',id:o.id});return tudo();}
  let sid=elev,t,k=0,z=null;if(elev){if(m[0]<-150||m[0]>face(elev).L+150)return avisa('Toque dentro da parede.');t=Math.max(0,Math.min(face(elev).L,m[0]));z=Math.max(0,Math.round(m[1]/10)*10);}
  else{const s=segPerto(m,1e9);if(!s)return avisa('Desenhe as paredes primeiro.');sid=s.sid;t=s.t;k=Math.max(0,s.k);}
  t=Math.round(t/10)*10;marca();const f=face(sid);
  if(c.pt){const o={id:id(),tipo:c.pt,seg:sid,canto:t<f.L/2?'E':'D',dist:null,alt:null,piso:!!c.piso,af:null,t,d:{}};if(c.piso)o.d.af=elev?200:Math.round(k/10)*10;A.pts.push(o);escolhe({t:'pt',id:o.id});return tudo();}
  const o=novoItem(armado,sid,t);if(veio){for(const k of['larg','alt','prof','base','dest','marca','obs','nome'])o[k]=veio[k];A.itens=A.itens.filter(x=>x!==veio);}const p=c.red?c.l:c.p;if(!elev&&(c.c&&c.k!=='bacia'&&c.k!=='bide'&&c.k!=='chuveiro'&&c.k!=='lavatorio'||k>p+350))o.d.af=c.c?Math.round(k/10)*10:Math.max(0,Math.round((k-p/2)/10)*10);
  if(!c.c){const w=c.l;o.d.t=Math.max(w/2,Math.min(Math.max(w/2,f.L-w/2),t));}
  if(elev&&z!=null&&c.v!=='teto'&&c.b!==0){o.d.base=Math.max(0,Math.round((z-(c.a||0)/2)/10)*10);}escolhe({t:'it',id:o.id});tudo();}
function toque(m){guardaBuf();const n=toca(m);
  if(tool==='itens'&&!foto){if(armado)return poeArmado(m);if(n)return escolhe(n),tudo();return avisa('Escolha na lista o que você quer colocar.');}
  if(tool==='ponto'){if(n?.t==='pt')return escolhe(n),tudo();const u=A.pts[A.pts.length-1];
    if(foto){if(m[0]<0||m[1]<0||m[0]>foto.w||m[1]>foto.h)return;marca();const o={id:id(),tipo:u?.tipo||TPT[0],ori:u?.ori,seg:foto.seg||null,canto:u?.foto===foto.id?u.canto:m[0]<foto.w/2?'E':'D',dist:null,alt:null,piso:false,af:null,foto:foto.id,fx:m[0]/foto.w,fy:m[1]/foto.h};A.pts.push(o);escolhe({t:'pt',id:o.id});return tudo();}
    if(elev){const f=face(elev);if(m[0]<0||m[0]>f.L)return avisa('Toque dentro da parede.');marca();const o={id:id(),tipo:u?.tipo||TPT[0],ori:u?.ori,seg:elev,canto:m[0]<f.L/2?'E':'D',dist:null,alt:null,piso:false,af:null,t:Math.round(m[0]/10)*10,d:{alt:Math.max(0,Math.round(m[1]/10)*10)}};A.pts.push(o);escolhe({t:'pt',id:o.id});return tudo();}
    const s=segPerto(m);if(!s)return avisa('Toque em cima de uma parede para pôr o ponto.');marca();const o={id:id(),tipo:u?.tipo||TPT[0],ori:u?.ori,seg:s.sid,canto:s.t<s.f.L/2?'E':'D',dist:null,alt:null,piso:false,af:null,t:s.t};A.pts.push(o);escolhe({t:'pt',id:o.id});return tudo();}
  if(foto)return escolhe(n),tudo();
  if(tool==='abertura'){if(n?.t==='ab')return escolhe(n),tudo();const s=elev?{f:face(elev),t:m[0],sid:elev}:segPerto(m);if(!s)return avisa('Toque na parede onde fica a janela ou a porta.');marca();const o={id:id(),tipo:'Janela Deslizante',seg:s.sid,canto:s.t<s.f.L/2?'E':'D',dist:null,larg:null,alt:null,peit:null,t:s.t};A.abs.push(o);escolhe({t:'ab',id:o.id});return tudo();}
  if(tool==='cuba'&&!elev){if(n?.t==='cuba')return escolhe(n),tudo();const s=pedraSob(m);if(!s)return avisa('Toque em cima da pedra onde fica a cuba.');marca();const o={id:id(),tipo:'Cuba Retagular',seg:s.e.seg,pedra:s.e.id,canto:s.t<s.f.L/2?'E':'D',dist:null,larg:null,prof:null,frente:null,t:s.t,k:s.k};A.cubas.push(o);escolhe({t:'cuba',id:o.id});return tudo();}
  escolhe(n);tudo();}

