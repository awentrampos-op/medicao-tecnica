"use strict";
/* ---------------- cotas livres ----------------
   Risca-se de um ponto a outro e escreve-se a medida. As pontas grudam em cantos, pontos e bordas, e andam junto se o desenho mudar.
   v: 'planta', 'foto' ou o id da parede vista de frente. */
const vistaAgora=()=>foto?'foto':elev||'planta';
const retZ=(f,b)=>[[b.t0,b.z0],[b.t1,b.z0],[b.t1,b.z1],[b.t0,b.z1]];
function ancoras(v){const l=[],ad=(r,p)=>p&&l.push({r,p});if(v==='foto')return l;
  if(v==='planta'){for(const o of segs()){const w=verts(o.c);ad('ini:'+o.s.id,w[o.i]);ad('fim:'+o.s.id,w[o.i+1]);}
    for(const e of A.els)if(face(e.seg))elRet(e).forEach((p,i)=>ad(`el:${e.id}:${i}`,p));
    for(const a of A.abs){const f=face(a.seg);if(!f)continue;const w=vd(a,'larg',800),t=a.dist==null?a.t-w/2:daEsq(f,a.canto,a.dist,w);ad(`ab:${a.id}:0`,pt(f,t));ad(`ab:${a.id}:1`,pt(f,t+w));}
    for(const p of A.pts){const f=p.seg&&face(p.seg);if(f)ad('pt:'+p.id,pt(f,tPt(p,f),p.piso?vd(p,'af',0):0));}
    for(const o of A.itens){const b=itCaixa(o);if(!b)continue;itRet(o).forEach((p,i)=>ad(`it:${o.id}:${i}`,p));if(b.c.c)ad(`it:${o.id}:c`,pt(b.f,(b.t0+b.t1)/2,(b.k0+b.k1)/2));}
    for(const c of A.cubas){const z=cubaRet(c);if(z)z.q.forEach((p,i)=>ad(`cuba:${c.id}:${i}`,p));}return l;}
  const f=face(v);if(!f)return l;const pd=A.pd||2600;[[0,0],[f.L,0],[f.L,pd],[0,pd]].forEach((p,i)=>ad(`q:${v}:${i}`,p));
  for(const x of naParede(v)){if(x.t==='pt')ad('pt:'+x.o.id,[(x.b.t0+x.b.t1)/2,(x.b.z0+x.b.z1)/2]);else{retZ(f,x.b).forEach((p,i)=>ad(`${x.t}:${x.o.id}:${i}`,p));if(x.t==='it'&&x.b.c.c)ad(`it:${x.o.id}:c`,[(x.b.t0+x.b.t1)/2,(x.b.z0+x.b.z1)/2]);}}
  return l;}
const tPt=(p,f)=>p.dist==null?p.t??f.L/2:daEsq(f,p.canto,p.dist);
function resolveRef(r,v,dado){if(!r)return dado;if(r.startsWith('lin:')){const[,s,t]=r.split(':'),f=face(s);return f?pt(f,Math.min(+t,f.L)):dado;}return ancoras(v).find(a=>a.r===r)?.p||dado;}
const pontasCota=k=>k.v==='foto'?[k.a,k.b]:[resolveRef(k.ra,k.v,k.a),resolveRef(k.rb,k.v,k.b)];
const cotaDesenho=k=>{if(k.v==='foto')return null;const[a,b]=pontasCota(k);return dist(a,b);};
/* gruda a ponta no que estiver perto; sem nada perto, endireita na horizontal ou na vertical */
function ima(m,de=null){if(foto)return{p:m,r:null};const v=vistaAgora(),lim=20/V.s;let b=null,md=lim;for(const a of ancoras(v)){const d=dist(a.p,m);if(d<md&&(!de||dist(a.p,de)>12/V.s)){md=d;b=a;}}if(b)return{p:b.p,r:b.r};
  let p=[...m];if(de){const dx=Math.abs(m[0]-de[0]),dy=Math.abs(m[1]-de[1]);if(dy<dx*.12)p[1]=de[1];else if(dx<dy*.12)p[0]=de[0];}
  if(v==='planta'){const s=segPerto(p,16/V.s);if(s)return{p:pt(s.f,s.t),r:`lin:${s.sid}:${Math.round(s.t)}`};}
  else{const f=face(v),pd=A.pd||2600;for(const[i,x]of[[0,0],[0,f.L],[1,0],[1,pd]])if(Math.abs(p[i]-x)<14/V.s)p[i]=x;for(const x of naParede(v))for(const[i,e]of[[0,x.b.t0],[0,x.b.t1],[1,x.b.z0],[1,x.b.z1]])if(x.t!=='pt'&&Math.abs(p[i]-e)<10/V.s&&(i?p[0]>=x.b.t0-1&&p[0]<=x.b.t1+1:p[1]>=x.b.z0-1&&p[1]<=x.b.z1+1))p[i]=e;}
  return{p,r:null};}
function criaCota(a,b){marca();const n=p=>foto?[p[0]/foto.w,p[1]/foto.h]:p.map(x=>+x.toFixed(1)),k={id:id(),v:vistaAgora(),a:n(a.p),b:n(b.p),ra:a.r,rb:b.r,val:null,nome:'',...(foto?{foto:foto.id}:{})};A.cotas.push(k);escolhe({t:'cota',id:k.id});}
const cotasDaqui=()=>A.cotas.filter(k=>foto?k.foto===foto.id:k.v===vistaAgora());
const pontasTela=k=>foto?[k.a,k.b].map(p=>SF([p[0]*foto.w,p[1]*foto.h])):pontasCota(k).map(S);
function desenhaCotas(){for(const k of cotasDaqui()){const[a,b]=pontasTela(k),on=ehSel('cota',k.id),t=on&&buf!==null?buf||'…':k.val?pf(k.val):'medir';if(foto){g.strokeStyle='#ffffffd9';g.lineWidth=5;poli([a,b],false);g.stroke();}cotaT(a,b,t,on?COR.sel:COR.cota,{on,falta:!k.val&&!(on&&buf),ordem:on?-2:.5});}}
function cotaEm(p,lim=16){let b=null,md=lim;for(const k of cotasDaqui()){const[a,c]=pontasTela(k),L=dist(a,c)||1,u=[(c[0]-a[0])/L,(c[1]-a[1])/L],t=Math.max(0,Math.min(L,(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1])),d=dist(p,soma(a,u,t));if(d<md){md=d;b=k;}}return b;}
