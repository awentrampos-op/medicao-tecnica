/* ---------------- contorno livre: ângulos, dentes e recortes ----------------
   Parede e pedra usam o mesmo desenho: uma sequência de trechos {ang, len, med}. A pedra guarda o contorno dela em `forma`,
   com x ao longo da parede e y saindo dela. `med` = medida da pessoa; `calc` = conta feita a partir das medidas dela. */
"use strict";
const dirv=a=>[Math.cos(a*R),Math.sin(a*R)], soma=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k], dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const seg_=(ang,len,x={})=>({id:id(),ang:norm(ang),len,med:false,...x}), parede_=(ang,len)=>seg_(ang,len,{tipo:'parede',alt:null,esp:null});
const dentroPoli=(q,m)=>{let d=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>m[1])!==(b[1]>m[1])&&m[0]<(b[0]-a[0])*(m[1]-a[1])/(b[1]-a[1])+a[0])d=!d;}return d;};
const letra=i=>String.fromCharCode(65+i%26)+(i>25?Math.floor(i/26):'');

/* Faz a conta do que falta: os trechos `l` precisam somar `vec`. Só completa quando sobra uma única dúvida; medida digitada nunca muda. */
function resolve(l,vec,a0,conta=true,inclina=false){
  const u=[dirv(a0),dirv(a0+90)],al=u.map(d=>vec[0]*d[0]+vec[1]*d[1]),comp=(s,k)=>s.len*Math.cos((s.ang-a0-90*k)*R),par=(s,k)=>Math.abs(Math.cos((s.ang-a0-90*k)*R))>.99995;
  const res=(k,fora=[])=>al[k]-l.filter(s=>!fora.includes(s)).reduce((t,s)=>t+comp(s,k),0),vira=(s,r)=>{s.ang=norm(a0+Math.atan2(r[1],r[0])/R);s.angOk=s.angCalc=true;};
  for(const s of l){if(s.calc)s.med=s.calc=false;if(s.angCalc)s.angOk=s.angCalc=false;}
  const obl=l.filter(s=>!par(s,0)&&!par(s,1)),liv=l.filter(s=>!s.med);
  if(conta){
    if(liv.length===1&&obl.includes(liv[0])&&obl.every(s=>s===liv[0]||s.angOk)){const r=[res(0,liv),res(1,liv)],L=Math.hypot(...r);if(L>5){vira(liv[0],r);liv[0].len=L;liv[0].med=liv[0].calc=true;}return;}
    const q=obl.filter(s=>s.med&&!s.angOk);
    if(q.length===1&&!obl.some(s=>!s.med)){const s=q[0];if(!liv.length)vira(s,[res(0,q),res(1,q)]);
      else for(const k of[0,1]){const lk=liv.filter(z=>par(z,k)),lo=liv.filter(z=>par(z,1-k));if(!lk.length&&lo.length===1){const b=res(k,q);if(Math.abs(b)<s.len){const a=Math.sqrt(s.len**2-b*b)*(Math.sign(comp(s,1-k))||1);vira(s,k?[a,b]:[b,a]);}}}}}
  /* medidas de lados opostos diferentes: a peça não está no esquadro, então o lado livre mais comprido se inclina */
  if(conta&&inclina&&obl.length<2)for(const k of[0,1]){if(liv.some(s=>par(s,k)))continue;const z=obl[0]||(Math.abs(res(k))>2?l.filter(s=>par(s,1-k)&&!s.naParede).sort((a,b)=>b.len-a.len)[0]:null);if(!z||z.angOk)continue;
      const b=res(k,[z]),lo=liv.filter(s=>s!==z&&par(s,1-k));if(!lo.length){const r=[res(0,[z]),res(1,[z])];if(z.med)vira(z,r);else{z.len=Math.hypot(...r);vira(z,r);z.med=z.calc=true;}}
      else{const a=z.med?Math.sqrt(Math.max(0,z.len**2-b*b))*(Math.sign(comp(z,1-k))||1):comp(z,1-k);if(!z.med)z.len=Math.hypot(a,b);vira(z,k?[a,b]:[b,a]);}
      if(!obl.length)obl.push(z);break;}
  const duvida=obl.some(s=>!s.angOk||!s.med);
  for(const k of[0,1]){const p=liv.filter(s=>par(s,k)).sort((a,b)=>b.len-a.len),r=res(k),sg=s=>Math.sign(Math.cos((s.ang-a0-90*k)*R));
    if(conta&&p.length===1&&!duvida){const n=p[0].len+r*sg(p[0]);if(n>=3){p[0].len=n;p[0].med=p[0].calc=true;}}
    else if(Math.abs(r)>.5)for(const s of p){const n=s.len+r*sg(s);if(n>=30){s.len=n;break;}}}}
/* o desenho mudou de lugar: só perde a medida o trecho que mudou de tamanho */
function porVerts(c,v){[c.x,c.y]=v[0];c.segs.forEach((s,i)=>{const d=[v[i+1][0]-v[i][0],v[i+1][1]-v[i][1]],L=Math.hypot(...d);if(L>.01){const a=Math.atan2(d[1],d[0])/R;if(Math.abs(norm(a-s.ang))>.03){s.ang=norm(a);s.angOk=s.angCalc=false;delete s.comp;delete s.nom;delete s.esq;delete s.ed;}}
  if(Math.abs(L-s.len)>.6)s.med=s.calc=false;s.len=L;});}
function gira(c,k){if(!k)return;const v=verts(c);[c.x,c.y]=v[k];c.segs=[...c.segs.slice(k),...c.segs.slice(0,k)];}

/* traço à mão -> trechos retos; perto do esquadro vira esquadro, o resto guarda a inclinação desenhada */
function retas(ps,a0,px,fino=false){
  const e=(fino?8:12)*px,mn=(fino?9:15)*px,laco=dist(ps[0],ps[ps.length-1])<34*px;let k=0,mx=0;ps.forEach((q,i)=>{const d=dist(q,ps[0]);if(d>mx){mx=d;k=i;}});
  if(mx<(fino?14:24)*px)return{l:[],laco:false};
  const s0=laco?[...rdp(ps.slice(0,k+1),e).slice(0,-1),...rdp(ps.slice(k),e)]:rdp(ps,e),l=[];
  for(let i=1;i<s0.length;i++){const dx=s0[i][0]-s0[i-1][0],dy=s0[i][1]-s0[i-1][1],d=Math.hypot(dx,dy);if(d<mn&&s0.length>2)continue;
    const r=norm(Math.atan2(dy,dx)/R-a0),o=Math.round(r/90)*90,z=Math.round(r/45)*45,a=Math.abs(norm(r-o))<=(d<70*px?22:fino&&d>130*px?6:15)?o:Math.abs(norm(r-z))<=9?z:Math.round(r),an=norm(a+a0),w=Math.max(10,Math.round(d*Math.cos((r-a)*R)/10)*10),u=l[l.length-1];
    if(u&&Math.abs(norm(u.ang-an))<4)u.len+=w;else l.push({ang:an,len:w});}
  return{l,laco};}
/* encaixa os trechos entre dois pontos fixos */
function encaixa(l,P0,P1,a0){const vec=[P1[0]-P0[0],P1[1]-P0[1]];if(l.length<2)return[{ang:norm(Math.atan2(vec[1],vec[0])/R),len:Math.hypot(...vec)}];
  resolve(l,vec,a0,false);const f=l.slice(0,-1).reduce((p,s)=>soma(p,dirv(s.ang),s.len),P0),d=[P1[0]-f[0],P1[1]-f[1]],L=Math.hypot(...d),u=l[l.length-1];
  if(L<3)l.pop();else if(Math.abs(L-u.len)>.5||Math.abs(norm(Math.atan2(d[1],d[0])/R-u.ang))>.1){u.len=L;u.ang=norm(Math.atan2(d[1],d[0])/R);}
  return l.map(s=>({ang:s.ang,len:s.len}));}
function naCadeia(c,p,lim){const v=verts(c);let b=null;c.segs.forEach((s,i)=>{const u=dirv(s.ang),t=Math.max(0,Math.min(s.len,(p[0]-v[i][0])*u[0]+(p[1]-v[i][1])*u[1])),d=dist(p,soma(v[i],u,t));if(d<lim&&(!b||d<b.d))b={i,t,d};});return b;}

/* troca o pedaço do contorno entre `a` e `b` pelo traço; devolve os trechos que entraram no lugar */
function trocaPedaco(c,a,b,ps,px,novo_=seg_,pronto=null){
  const at=q=>c.segs.slice(0,q.i).reduce((t,s)=>t+s.len,0)+q.t,total=c.segs.reduce((t,s)=>t+s.len,0);
  if(at(a)>at(b)){[a,b]=[b,a];ps=[...ps].reverse();}
  if(c.closed&&at(b)-at(a)>total/2&&a.i!==b.i){const k=b.i,n=c.segs.length;gira(c,k);[a,b]=[{i:0,t:b.t},{i:a.i+n-k,t:a.t}];ps=[...ps].reverse();}
  const im=13*px,S_=c.segs;if(a.t<im)a={i:a.i,t:0};else if(S_[a.i].len-a.t<im&&a.i<b.i)a={i:a.i+1,t:0};
  if(S_[b.i].len-b.t<im)b={i:b.i,t:S_[b.i].len};else if(b.t<im&&b.i>a.i)b={i:b.i-1,t:S_[b.i-1].len};
  const v=verts(c),sa=S_[a.i],sb=S_[b.i],P0=soma(v[a.i],dirv(sa.ang),a.t),P1=soma(v[b.i],dirv(sb.ang),b.t),a0=sa.ang;if(dist(P0,P1)<5)return null;
  const l=(pronto?pronto(P0,P1,a0):encaixa(retas(ps,a0,px,true).l,P0,P1,a0)).map(s=>Object.assign(novo_(s.ang,s.len),s.x)),velho=S_.slice(a.i,b.i+1),ids=velho.map(s=>s.id),medido=velho.every(s=>s.med),vec=[v[b.i+1][0]-v[a.i][0],v[b.i+1][1]-v[a.i][1]];
  const A_=a.t>1?soltaCurva({...sa,len:a.t,med:false,calc:false}):null,B_=sb.len-b.t>1?soltaCurva({...sb,len:sb.len-b.t,med:false,calc:false}):null;if(A_&&B_&&a.i===b.i)B_.id=id();
  const novos=[A_,...l,B_].filter(Boolean);S_.splice(a.i,b.i-a.i+1,...novos);
  let achou=false;for(const g of c.ligs||[])if(ids.every(i=>g.ids.includes(i))){const k=g.ids.indexOf(ids[0]);g.ids=g.ids.filter(i=>!ids.includes(i));g.ids.splice(k,0,...novos.map(s=>s.id));achou=true;}
  if(!achou&&medido&&!c.dePeca)(c.ligs??=[]).push({ids:novos.map(s=>s.id),vec,a0});
  return{a,b,sa,sb,A_,B_,novos,ids};}
const ligaVale=(c,g)=>{const l=g.ids.map(i=>c.segs.find(s=>s.id===i));return l.every(Boolean)?l:null;};
const folga=(l,vec)=>{const r=l.reduce((p,s)=>soma(p,dirv(s.ang),-s.len),vec);return Math.hypot(...r);};
function contas(c){for(const g of c.ligs||[]){const l=ligaVale(c,g);if(l)resolve(l,g.vec,g.a0);}}

/* pontos, janelas e pedras presos a uma parede que foi redesenhada: quem ainda tem o mesmo canto fica igual, o resto pede a medida de novo */
function guardaPresos(c){const r=[],d=direita(c);for(const[t,k]of[['el','els'],['pt','pts'],['ab','abs'],['it','itens']])for(const o of A[k]){const i=c.segs.findIndex(s=>s.id===o.seg);if(i<0)continue;const f=face(o.seg),bx=t==='it'?itCaixa(o):null,w=t==='el'?o.c:t==='ab'?vd(o,'larg',800):bx?bx.w:0,e=t==='el'?daEsq(f,o.canto,o.de||0,w):bx?bx.t0:t==='ab'?tAb(o,f,w):o.dist==null?(o.t??f.L/2)-w/2:daEsq(f,o.canto,o.dist,w),q=d?e:f.L-e-w;
    r.push({t,o,sid:o.seg,ini:(o.canto!=='D')===d,t0:q,t1:q+w,p:pt(f,e+w/2),semMed:t!=='el'&&!(t==='ab'?temAb(o):o.dist!=null)});}return r;}
function devolvePresos(c,presos,x){for(const q of presos){const o=q.o;if(!x.ids.includes(q.sid))continue;let s=null;
    if(!q.semMed){if(q.ini&&q.sid===x.sa.id&&x.A_&&(q.t==='el'||q.t1<=x.a.t+1))s=x.A_;if(!q.ini&&q.sid===x.sb.id&&x.B_&&(q.t==='el'||q.t0>=x.b.t-1))s=x.B_;}
    if(!s){let m=1e12;for(const z of c.segs){const f=face(z.id),t=Math.max(0,Math.min(f.L,(q.p[0]-f.a[0])*f.u[0]+(q.p[1]-f.a[1])*f.u[1])),d=dist(q.p,pt(f,t));if(d<m){m=d;s=z;if(q.t==='it')(o.d??={}).t=t;else o.t=t;}}
      if(q.t==='el'){o.canto='E';o.de=Math.max(0,o.t-o.c/2);(o.ok??={}).de=false;}else{o.dist=null;if(q.t==='ab')o.dist2=null;}}
    o.seg=s.id;if(q.t==='el')for(const k of A.cubas)if(k.pedra===o.id)k.seg=s.id;}
  for(const o of A.itens)if(o.seg&&!achaSeg(o.seg)){o.seg=null;}
  for(const f of A.fotos)if(f.seg&&!achaSeg(f.seg))f.seg=c.segs.includes(x.A_)?x.A_.id:x.novos[0].id;}
/* antes de mexer no desenho, os ângulos voltam ao que foi desenhado; o ajuste de esquadro é refeito depois */
const aoNominal=c=>{for(const s of c.segs)if(s.nom!=null){s.ang=s.nom;delete s.nom;}};
function redesenhaParede(c,a,b,ps,px,pronto){aoNominal(c);const presos=guardaPresos(c),x=trocaPedaco(c,a,b,ps,px,parede_,pronto);if(!x)return false;devolvePresos(c,presos,x);esquadra(c);const s=x.novos.find(z=>!z.med)||x.novos[0];sel={t:'seg',id:s.id};fi=0;buf=null;return true;}

/* ---- peças (pedra, viga, base) com contorno próprio ---- */
function daForma(e){if(e.forma)return e.forma;const k=e.ok||{};e.forma={x:0,y:0,closed:true,dePeca:true,segs:[seg_(90,e.p,{med:!!k.p}),seg_(0,e.c,{med:!!k.c}),seg_(-90,e.p),seg_(180,e.c)]};if(e.fr)e.fr=e.fr.map(k=>({e:0,f:1,d:2,a:3}[k])).filter(i=>i!=null).map(i=>e.forma.segs[i].id);resolve(e.forma.segs,[0,0],0);e.ok={...k,c:true,p:true};return e.forma;}
function acerta(e,puxou=false){const F=e.forma,f=face(e.seg);if(!F)return;const v0=verts(F);F.segs.forEach((s,i)=>{s.naParede=Math.abs(v0[i][1])<1&&Math.abs(v0[i+1][1])<1;});resolve(F.segs,[0,0],0,true,true);const v=verts(F),x=v.map(p=>p[0]),y=v.map(p=>p[1]),m=Math.min(...x),esq=daEsq(f,e.canto,e.de||0,e.c)+m;F.x-=m;e.c=Math.max(...x)-m;e.p=Math.max(...y);e.k0=Math.min(...y);
  if(puxou){const d=Math.round((e.canto==='D'?f.L-esq-e.c:esq)*10)/10;if(Math.abs(d-(e.de||0))>.5){e.de=d;(e.ok??={}).de=Math.abs(d)<.5;}}}
function simplifica(e){const F=e.forma;if(!F||F.segs.length!==4||Math.abs(e.k0||0)>.5||F.segs.some(s=>!orto(s.ang)))return;const h=F.segs.filter(s=>Math.abs(Math.cos(s.ang*R))>.5),w=F.segs.filter(s=>!h.includes(s));if(h.length!==2)return;e.c=h[0].len;e.p=w[0].len;e.ok={...e.ok,c:h.some(s=>s.med),p:w.some(s=>s.med)};if(e.fr){const v=verts(F);e.fr=F.segs.map((s,i)=>{const[a,b]=[v[i],v[i+1]];return!e.fr.includes(s.id)?null:Math.abs(a[1]-b[1])<1?a[1]<1?'a':'f':a[0]<e.c/2?'e':'d';}).filter(Boolean);}delete e.forma;delete e.k0;}
const lados=e=>{const F=daForma(e),v=verts(F);return F.segs.map((s,i)=>({s,i,par:Math.abs(v[i][1])<1&&Math.abs(v[i+1][1])<1}));};
const paraLocal=(e,m)=>{const f=face(e.seg),d=daEsq(f,e.canto,e.de||0,e.c),q=[m[0]-f.a[0],m[1]-f.a[1]];return[q[0]*f.u[0]+q[1]*f.u[1]-d,q[0]*f.n[0]+q[1]*f.n[1]];};
function redesenhaPeca(e,a,b,ps,px,pronto){const F=daForma(e);F.segs.forEach(s=>{if(s.calc)s.calc=false;});const x=trocaPedaco(F,a,b,ps,px,seg_,pronto);if(!x)return false;acerta(e,true);escolhe({t:'el',id:e.id});return true;}
/* contorno desenhado à mão a partir da parede (ou solto, no meio do ambiente) */
function pecaLivre(tipo,ps,px){
  const laco=dist(ps[0],ps[ps.length-1])<34*px,meio=ps.reduce((t,p)=>soma(t,p,1/ps.length),[0,0]);
  if(laco){const e=pecaEm(meio,tipo);if(e&&ps.every(p=>dentroPoli(elRet(e),p)))return furoLivre(e,ps);}
  const ini_=segPerto(ps[0],40*px)||(laco?segPerto(meio,1e9):null);if(!ini_)return avisa('Comece o contorno encostado numa parede.');
  const f=ini_.f,L=p=>[(p[0]-f.a[0])*f.u[0]+(p[1]-f.a[1])*f.u[1],(p[0]-f.a[0])*f.n[0]+(p[1]-f.a[1])*f.n[1]],im=x=>x<120?0:x>f.L-120?f.L:Math.round(x/10)*10,q=ps.map(L);let v,cheios=[];
  if(laco){const{l}=retas(q,0,px);if(l.length<3)return avisa('Não entendi o contorno. Desenhe um pouco maior.');v=[q[0]];for(const s of l)v.push(soma(v[v.length-1],dirv(s.ang),s.len));v.pop();v=v.map(p=>[Math.round(p[0]/10)*10,Math.abs(p[1])<30*px?0:Math.round(p[1]/10)*10]);}
  else{const P0=[im(q[0][0]),0],z=q[q.length-1],fim=segPerto(ps[ps.length-1],40*px),volta=[];let P1;
    if(fim&&fim.sid!==ini_.sid&&fim.f.o.c===f.o.c&&Math.abs(z[1])>25*px){const c=f.o.c,g=fim.f,t=fim.t<120?0:fim.t>g.L-120?g.L:Math.round(fim.t/10)*10;P1=L(pt(g,t));const w=verts(c),n=c.segs.length,i0=f.o.i,i1=g.o.i,sobe=[],desce=[];
      for(let i=i1+1,k=0;k<n;k++,i++){if(i>n){if(!c.closed)break;i=1;}if((i-1)%n===i0&&k)break;sobe.push(w[i]);if(i%n===i0)break;}
      for(let i=i1,k=0;k<n;k++,i--){if(i<0){if(!c.closed)break;i=n-1;}desce.push(w[i]);if((i-1+n)%n===i0)break;}
      const usa=!c.closed?(i1<i0?sobe:desce):sobe.length<=desce.length?sobe:desce;volta.push(...usa.map(L));}
    else P1=[im(z[0]),0];
    const l=retas(q,0,px).l;if(!l.length||dist(P0,P1)<30)return avisa('Não entendi o contorno. Desenhe um pouco maior.');
    if(!volta.length&&Math.abs(z[1])>25*px)l.push({ang:-90,len:z[1]});
    v=[P0];for(const s of encaixa(l,P0,P1,0))v.push(soma(v[v.length-1],dirv(s.ang),s.len));v.push(...volta);}
  v=v.filter((p,i)=>dist(p,v[(i+1)%v.length])>5);v=v.filter((p,i)=>{const a=v[(i-1+v.length)%v.length],b=v[(i+1)%v.length];return Math.abs(norm((Math.atan2(p[1]-a[1],p[0]-a[0])-Math.atan2(b[1]-p[1],b[0]-p[0]))/R))>1;});
  if(v.length<3)return avisa('Não entendi o contorno. Desenhe um pouco maior.');marca();
  const F={x:v[0][0],y:v[0][1],closed:true,dePeca:true,segs:v.map((p,i)=>{const w=v[(i+1)%v.length];return seg_(Math.atan2(w[1]-p[1],w[0]-p[0])/R,dist(p,w));})};
  /* lado que ocupa a parede inteira já tem a medida dela */
  const mundo_=p=>pt(f,p[0],p[1]);v.forEach((p,i)=>{const a=mundo_(p),b=mundo_(v[(i+1)%v.length]);for(const o of segs()){const g=face(o.s.id);if(o.s.med&&(dist(a,g.a)<2&&dist(b,g.b)<2||dist(a,g.b)<2&&dist(b,g.a)<2))F.segs[i].med=true;}});
  const x=v.map(p=>p[0]),m=Math.min(...x),M_=Math.max(...x),canto=m>f.L-M_&&m>0?'D':'E',o={id:id(),tipo,seg:ini_.sid,canto,de:canto==='D'?f.L-M_:m,c:M_-m,p:0,alt:noTeto({tipo})?A.els.find(z=>z.tipo===tipo)?.alt??null:null,...(tipo==='gesso'?{ref:A.els.find(z=>z.tipo===tipo)?.ref||'p'}:{}),ok:{c:true,p:true},forma:F};F.x-=m;o.ok.de=Math.abs(o.de)<.5;A.els.push(o);acerta(o);escolhe({t:'el',id:o.id});}
const pecaEm=(m,tipo)=>A.els.filter(e=>e.tipo===tipo&&face(e.seg)&&dentroPoli(elRet(e),m)).pop();
function furoLivre(e,ps){marca();const l=ps.map(p=>paraLocal(e,p)),x=l.map(p=>p[0]),y=l.map(p=>p[1]),d=daEsq(face(e.seg),e.canto,e.de||0,e.c),o=novoFuro(e,d+(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2);escolhe({t:'cuba',id:o.id});}
function novoFuro(e,t,k){const f=face(e.seg),o={id:id(),tipo:e.tipo==='pedra'?'Recorte':'Furo redondo',seg:e.seg,pedra:e.id,canto:t<f.L/2?'E':'D',dist:null,larg:null,prof:null,frente:null,t,k,...(e.forma?{par:true}:{})};A.cubas.push(o);return o;}
const ehFuro=a=>a.tipo==='Recorte'||a.tipo==='Furo redondo';

/* ---- botões do cartão ---- */
function dente(){const o=obj(sel),px=1/V.s,f=(s,sinal)=>(P0,P1,a0)=>{const L=dist(P0,P1),d=Math.min(100,s.len/3);return[{ang:a0+90*sinal,len:d},{ang:a0,len:L},{ang:a0-90*sinal,len:d}];};
  if(sel.t==='seg'){const{s,c,i}=achaSeg(sel.id),dentro=direita(c)?-1:1;redesenhaParede(c,{i,t:s.len/3},{i,t:s.len*2/3},[],px,f(s,dentro));queueMicrotask(()=>{fi=0;});}
  else{const i=ladoAtivo(),F=daForma(o),s=F.segs[i],dentro=area(verts(F).slice(0,-1))>0?1:-1;redesenhaPeca(o,{i,t:s.len/3},{i,t:s.len*2/3},[],px,f(s,dentro));}}
function quebra(){const o=obj(sel);if(sel.t==='seg'){const{s,c,i}=achaSeg(sel.id);aoNominal(c);soltaCurva(s);const n={...s,id:id(),len:s.len/2,med:false,calc:false},presos=guardaPresos(c),v=verts(c),vec=[v[i+1][0]-v[i][0],v[i+1][1]-v[i][1]],med=s.med,sa={...s};s.len/=2;s.med=s.calc=false;c.segs.splice(i+1,0,n);
    const g=(c.ligs||[]).find(z=>z.ids.includes(s.id));if(g)g.ids.splice(g.ids.indexOf(s.id)+1,0,n.id);else if(med)(c.ligs??=[]).push({ids:[s.id,n.id],vec,a0:s.ang});
    devolvePresos(c,presos,{ids:[s.id],sa,sb:sa,A_:s,B_:n,a:{t:s.len},b:{t:s.len},novos:[s,n]});sel={t:'canto',de:'c',id:c.id,i:i+1};}
  else{const i=ladoAtivo(),F=daForma(o);F.segs.forEach(s=>{s.calc=false;});const s=F.segs[i],n=seg_(s.ang,s.len/2);s.len/=2;s.med=false;F.segs.splice(i+1,0,n);acerta(o);sel={t:'canto',de:'e',id:o.id,i:i+1};}
  tool='sel';fi=0;}
const ladoAtivo=()=>{const k=campos()[fi]?.k||'';if(/^l\d/.test(k))return+k.slice(1);const F=daForma(obj(sel));return k==='p'?0:F.segs.length>1?1:0;};
/* contorno do canto escolhido: parede ou peça */
function donoCanto(s=sel){if(s.de==='c'){const c=A.chains.find(k=>k.id===s.id);return c&&s.i<=c.segs.length?{c}:null;}const e=A.els.find(k=>k.id===s.id);return e&&s.i<(e.forma?.segs.length||4)?{c:daForma(e),e}:null;}
function anguloCanto(s=sel){const d=donoCanto(s);if(!d)return null;const c=d.c,n=c.segs.length;if(!c.closed&&(s.i<1||s.i>=n))return null;const a=c.segs[(s.i-1+n)%n],b=c.segs[s.i%n],g=norm(b.ang-a.ang),dir=d.e?area(verts(c).slice(0,-1))<0:direita(c);return dir?180+g:180-g;}
const segCanto=(s=sel)=>{const d=donoCanto(s);return d&&!d.e?d.c.segs[s.i%d.c.segs.length]:null;};
/* canto medido na obra: parede aberta gira o que vem depois; ambiente fechado redistribui os ângulos */
function medeCanto(a){const{c}=donoCanto(),s=segCanto();aoNominal(c);
  /* diferença grande é forma da parede, não falta de esquadro: o desenho gira de verdade */
  if(!c.closed&&Math.abs(norm(a-interno(c,sel.i)))>8){delete s.esq;poeAngulo(a);}else s.esq=a;esquadraTudo();}
function poeAngulo(a){const{c}=donoCanto(),i=sel.i,g=direita(c)?a-180:180-a,d=g-norm(c.segs[i].ang-c.segs[i-1].ang);for(let k=i;k<c.segs.length;k++){c.segs[k].ang=norm(c.segs[k].ang+d);if(c.segs[k].nom!=null)c.segs[k].nom=norm(c.segs[k].nom+d);}c.segs[i].angOk=true;delete c.segs[i].comp;c.ligs=(c.ligs||[]).filter(l=>{const z=ligaVale(c,l);return z&&folga(z,l.vec)<1;});}
function tiraCanto(){const d=donoCanto();let{c,e}=d,i=sel.i,n=c.segs.length;if(e)c.segs.forEach(s=>{s.calc=false;});if(e&&n<4)return avisa('Uma peça precisa de pelo menos três cantos.');
  if(!c.closed&&(i===0||i===n)){sel={t:'seg',id:c.segs[i?n-1:0].id};return del();}
  if(!e)aoNominal(c);if(c.closed&&i%n===0){gira(c,1);i=n-1;}
  const v=verts(c),a=c.segs[i-1],b=c.segs[i],reto=Math.abs(norm(a.ang-b.ang))<1,presos=e?[]:guardaPresos(c),sa={...a},sb={...b};a.med=reto&&a.med&&b.med;a.calc=false;soltaCurva(a);a.angOk=reto&&a.angOk;delete a.comp;const w=[v[i+1][0]-v[i-1][0],v[i+1][1]-v[i-1][1]];a.len=Math.hypot(...w);a.ang=norm(Math.atan2(w[1],w[0])/R);c.segs.splice(i,1);
  for(const g of c.ligs||[])g.ids=g.ids.filter(z=>z!==b.id);
  if(e){acerta(e,true);sel=null;simplifica(e);escolhe({t:'el',id:e.id});}
  else{contas(c);devolvePresos(c,presos,{ids:[a.id,b.id],sa,sb,A_:a,B_:a,a:{t:sa.len},b:{t:0},novos:[a]});sel={t:'seg',id:a.id};}fi=0;}

/* ---- puxar cantos e lados ---- */
let arr=null;
function alcas(){if(tool!=='sel'||foto||!sel||!['seg','el','canto'].includes(sel.t))return[];
  let e=null,c=null,q;if(sel.t==='seg')c=achaSeg(sel.id)?.c;else if(sel.t==='el')e=obj(sel);else{const d=donoCanto();if(!d)return[];e=d.e;if(!e)c=d.c;}
  if(e){if(!face(e.seg))return[];q=elRet(e).map(S);}else if(c){q=verts(c).map(S);if(c.closed)q.pop();}else return[];
  const l=q.map((p,i)=>({t:'canto',i,p})),n=e||c.closed?q.length:q.length-1;for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%q.length];if(dist(a,b)>(e?84:64)&&(e||c.segs[i].id===sel.id))l.push({t:'lado',i,p:[(a[0]+b[0])/2,(a[1]+b[1])/2],a:Math.atan2(b[1]-a[1],b[0]-a[0])});}
  return l.map(h=>({...h,e,c}));}
function alcaEm(p){let b=null,m=24;for(const h of alcas()){const d=dist(p,h.p)+(h.t==='lado'?3:0);if(d<m){m=d;b=h;}}return b;}
function pegaAlca(h){guardaBuf();marca();const e=h.e,c=e?daForma(e):h.c;let i=h.i;if(!e)aoNominal(c);
  if(h.t==='lado'){ /* vizinho em linha reta: nasce um dente entre os dois */
    const novo_=e?seg_:parede_,par=(a,b)=>a&&b&&a!==b&&Math.abs(norm(a.ang-b.ang))<1,n=c.segs.length,s=c.segs[i],dp=c.closed?c.segs[(i+1)%n]:c.segs[i+1],an=c.closed?c.segs[(i-1+n)%n]:c.segs[i-1];
    if(par(s,dp))c.segs.splice(i+1,0,novo_(s.ang+90,0));if(par(an,s)){c.segs.splice(i,0,novo_(s.ang+90,0));i++;}
    for(const g of c.ligs||[]){const k=g.ids.indexOf(s.id);if(k>=0){const z=c.segs.map(x=>x.id),a=z.indexOf(g.ids[0]),b=z.indexOf(g.ids[g.ids.length-1]);if(b>=a)g.ids=z.slice(a,b+1);}}}
  arr={t:h.t,e,c,i,v:verts(c),segs:JSON.stringify(c.segs)};}
function puxa(m){const{e,c,i,t}=arr,p=e?paraLocal(e,m):m,v=arr.v.map(q=>[...q]),n=c.segs.length,tol=10/V.s;c.segs=JSON.parse(arr.segs);
  if(t==='canto'){const o=arr.v[i],q=[o[0]+Math.round((p[0]-o[0])/10)*10,o[1]+Math.round((p[1]-o[1])/10)*10],viz=[c.closed?arr.v[(i-1+n)%n]:arr.v[i-1],c.closed?arr.v[(i+1)%n]:arr.v[i+1]].filter(Boolean);
    let pegou=false;for(const k of[0,1]){const z=viz.map(w=>w[k]).sort((a,b)=>Math.abs(a-q[k])-Math.abs(b-q[k]))[0];if(z!==undefined&&Math.abs(z-q[k])<tol){q[k]=z;pegou=true;}}
    if(!pegou)for(const w of viz){const d=dist(w,o),u=[(o[0]-w[0])/d,(o[1]-w[1])/d],s=(q[0]-w[0])*u[0]+(q[1]-w[1])*u[1],z=soma(w,u,s);if(dist(z,q)<tol&&s>0){q[0]=z[0];q[1]=z[1];break;}}
    if(e&&Math.abs(q[1])<tol)q[1]=0;v[i]=q;if(c.closed&&i===0)v[n]=q;}
  else{const s=c.segs[i],u=dirv(s.ang),w=[-u[1],u[0]],o=arr.v[i];let d=Math.round(((p[0]-o[0])*w[0]+(p[1]-o[1])*w[1])/10)*10;if(Math.abs(d)<tol*.6)d=0;const j=c.closed?(i+1)%n:i+1;v[i]=soma(o,w,d);v[j]=soma(arr.v[j],w,d);if(c.closed){if(i===0)v[n]=v[0];if(j===0)v[n]=v[0];}}
  porVerts(c,v);}
function soltaAlca(){const{e,c}=arr;arr=null;
  if(c.segs.some(s=>s.len<3)&&c.segs.filter(s=>s.len>=3).length>(e?2:0)){const z=c.segs.filter(s=>s.len<3).map(s=>s.id);c.segs=c.segs.filter(s=>!z.includes(s.id));for(const g of c.ligs||[])g.ids=g.ids.filter(i=>!z.includes(i));for(let i=c.segs.length-1;i>0;i--){const a=c.segs[i-1],b=c.segs[i];if(Math.abs(norm(a.ang-b.ang))<.05&&!e&&z.length>1&&!a.med&&!b.med&&a.id!==sel.id&&b.id!==sel.id){a.len+=b.len;c.segs.splice(i,1);for(const g of c.ligs||[])g.ids=g.ids.filter(k=>k!==b.id);}}}
  if(e){acerta(e,true);if(sel.t==='el')simplifica(e);}
  else{c.ligs=(c.ligs||[]).filter(g=>{const l=ligaVale(c,g);return l&&folga(l,g.vec)<1;});contas(c);esquadra(c);}
  if(sel.t==='canto'&&!donoCanto())sel=null;fi=0;if(sel){const l=campos(),k=l.findIndex(f=>valor(f.k)==null);fi=Math.max(0,k);}}
function desenhaAlcas(){for(const h of alcas()){const[x,y]=h.p,on=sel.t==='canto'&&h.t==='canto'&&sel.i===h.i;g.lineWidth=2.5;g.strokeStyle=COR.sel;g.fillStyle=on?COR.sel:'#fff';if(h.t==='canto'){g.beginPath();g.arc(x,y,on?10:8,0,7);g.fill();g.stroke();}
    else{g.save();g.translate(x,y);g.rotate(h.a);g.beginPath();g.roundRect(-13,-5,26,10,5);g.fill();g.stroke();g.restore();}}}
