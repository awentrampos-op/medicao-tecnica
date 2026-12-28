"use strict";
/* ---------------- pedra, frontão, cuba e torneira ----------------
   H é sempre a altura do piso até EMBAIXO da pedra, e o nível também é tirado por baixo: é onde o móvel encosta.
   O topo da pedra é H mais a saia. O frontão (rodabanca) nasce em cima do topo. */
const hsf=(e,k)=>(e.so?e[k]:null)??A[k];
const baixoP=e=>hsf(e,'H')||850, topoP=e=>baixoP(e)+(hsf(e,'S')||40);
/* altura da pedra que passa por aquele lugar da parede; sem pedra ali, a do ambiente */
const topoEm=(sid,t)=>{const e=sid&&pedraEm(sid,t);return e?topoP(e):A.H?A.H+(A.S||0):900;};
const topoRef=()=>{const e=A.els.find(e=>e.tipo==='pedra');return e?topoP(e):(A.H||0)+(A.S||0);};

/* ---- frontão: um pedaço por lado escolhido da pedra ---- */
const formaDe=e=>e.forma||{x:0,y:0,segs:[['e',90,e.p],['f',0,e.c],['d',-90,e.p],['a',180,e.c]].map(([id,ang,len])=>({id,ang,len}))};
function ladosFr(e){const F=formaDe(e),v=verts(F);return F.segs.map((s,i)=>{const par=Math.abs(v[i][1])<1&&Math.abs(v[i+1][1])<1;return{id:s.id,i,a:v[i],b:v[i+1],par,on:e.fr?e.fr.includes(s.id):par};});}
function frontoes(e){const F_=hsf(e,'F'),t=e.Fe||20;if(e.tipo!=='pedra'||!F_)return[];const l=ladosFr(e),q=l.map(z=>z.a);return l.filter(z=>z.on&&dist(z.a,z.b)>5).map(z=>{const L=dist(z.a,z.b),u=[(z.b[0]-z.a[0])/L,(z.b[1]-z.a[1])/L];let n=[-u[1],u[0]];if(!dentroPoli(q,soma(soma([0,0],soma(z.a,z.b),.5),n,3)))n=[-n[0],-n[1]];return{...z,q:[z.a,z.b,soma(z.b,n,t),soma(z.a,n,t)]};});}
const noMundo=(e,q)=>{const f=face(e.seg),d=daEsq(f,e.canto,e.de||0,e.c||0);return q.map(p=>pt(f,d+p[0],p[1]));};
/* o frontão de trás acompanha a parede curva */
function frMundo(e,z){const f=face(e.seg);if(!z.par||!curvo(f.o.s))return noMundo(e,z.q);const d=daEsq(f,e.canto,e.de||0,e.c||0),t=e.Fe||20,a=Math.min(z.a[0],z.b[0]),L=Math.abs(z.b[0]-z.a[0]),l=Array.from({length:15},(_,i)=>d+a+L*i/14),p=k=>l.map(x=>pt(f,x,k+hc(f,Math.max(0,Math.min(f.L,x)))));return[...p(0),...p(t).reverse()];}
const NFR={a:'Atrás',e:'Esquerda',d:'Direita',f:'Frente'};
const cartaoFr=e=>`<p class="rot">Frontão em quais lados</p><div class="op">${ladosFr(e).filter(z=>e.forma||z.id!=='f').sort((a,b)=>'aed'.indexOf(a.id)-'aed'.indexOf(b.id)).map(z=>`<button data-ac="fr" data-v="${esc(z.id)}" class="${z.on?'on':''}" aria-pressed="${z.on}">${e.forma?letra(z.i)+(z.par?', na parede':''):NFR[z.id]}</button>`).join('')}</div>`;
function trocaFr(e,v){const l=ladosFr(e).filter(z=>z.on).map(z=>z.id);e.fr=l.includes(v)?l.filter(x=>x!==v):[...l,v];}

/* ---- cubas ----
   Distâncias a partir da borda da pedra: dE, dD e dT por cima; dF, da frente, por baixo. */
const MODC=[['retangular','Retangular','Cuba retangular'],['quadrada','Quadrada','Cuba quadrada'],['redonda','Redonda','Cuba redonda'],['oval','Oval','Cuba oval'],['semi','Semi-encaixe','Cuba de semi-encaixe'],['apoio','De apoio','Cuba de apoio'],['farm','Farm sink','Cuba farm sink'],['dupla','Dupla','Cuba dupla'],['tanque','Tanque','Tanque']];
const modC=a=>a.mod||({'Cuba Dupla':'dupla',Tanque:'tanque'}[a.tipo]||'retangular'), nomeCuba=a=>ehFuro(a)?a.tipo:MODC.find(m=>m[0]===modC(a))[2];
const passaC=a=>['semi','farm'].includes(modC(a)), umaMed=a=>['redonda','quadrada'].includes(modC(a));
function poeMod(a,v){const era=passaC(a);a.mod=v;a.tipo=v==='dupla'?'Cuba Dupla':v==='tanque'?'Tanque':'Cuba Retagular';if(era!==passaC(a))a.dF=null;if(umaMed(a))a.prof=null;}
/* bordas da pedra na altura da cuba */
function bordas(e,x,y){if(e.forma){const v=verts(e.forma).slice(0,-1),cr=(k,c)=>{const o=1-k,r=[];v.forEach((p,i)=>{const q=v[(i+1)%v.length];if((p[k]>c)!==(q[k]>c))r.push(p[o]+(q[o]-p[o])*(c-p[k])/(q[k]-p[k]));});return r.sort((a,b)=>a-b);},pega=(l,m)=>[l.filter(n=>n<=m).pop(),l.find(n=>n>m)],[x0,x1]=pega(cr(1,y),x),[y0,y1]=pega(cr(0,x),y);if([x0,x1,y0,y1].every(n=>n!=null))return{x0,x1,y0,y1};return{x0:0,x1:e.c,y0:e.k0||0,y1:e.p};}
  return{x0:0,x1:e.c,y0:0,y1:e.p};}
function cubaPos(a){const f=face(a.seg),e=A.els.find(x=>x.id===a.pedra);if(!f||!e)return null;const d=daEsq(f,e.canto,e.de||0,e.c||0),sx=(a.t??d+e.c/2)-d,sy=a.k??e.p/2,B=bordas(e,sx,sy),l=a.larg||(umaMed(a)?380:450),p=umaMed(a)?l:a.prof||350;
  const x=a.dE!=null?B.x0+a.dE:a.dD!=null?B.x1-a.dD-l:Math.max(B.x0,Math.min(B.x1-l,sx-l/2)),y=a.dF!=null?(passaC(a)?B.y1+a.dF:B.y1-a.dF):a.dT!=null?B.y0+a.dT+p:passaC(a)?B.y1+(modC(a)==='semi'?120:20):a.k!=null?Math.min(B.y1,sy+p/2):B.y1-Math.max(0,(B.y1-B.y0-p)/2);
  return{f,e,d,B,l,p,x,y1:y,y0:y-p};}
/* recorte visto de cima: elipse para as redondas, retângulo para o resto */
function contornoCuba(a,z=cubaRet(a)){if(!z)return null;if(!['redonda','oval'].includes(modC(a)))return z.q;const c=soma(soma([0,0],z.q[0],.5),z.q[2],.5),u=soma(z.q[1],z.q[0],-1),v=soma(z.q[3],z.q[0],-1);return Array.from({length:32},(_,i)=>soma(soma(c,u,Math.cos(i*Math.PI/16)/2),v,Math.sin(i*Math.PI/16)/2));}
const camposCuba=a=>{const m=modC(a);return[c_('larg',m==='redonda'?'Diâmetro da cuba':m==='quadrada'?'Lado da cuba':'Largura da cuba'),...(umaMed(a)?[]:[c_('prof','Profundidade da cuba, da frente ao fundo')]),
  c_('dF',passaC(a)?'Quanto passa da frente da pedra':'Até a frente da pedra, por baixo',a.dT!=null?{o:1}:{}),c_('dT','Até o fundo da pedra, por cima',{o:1}),c_('dE','Até o lado esquerdo da pedra, por cima',a.dD!=null?{o:1}:{}),c_('dD','Até o lado direito da pedra, por cima',a.dE!=null?{o:1}:{}),c_('alt',m==='apoio'?'Altura da cuba em cima da pedra':'Altura da cuba, de cima a baixo',{o:1})];};
/* medição feita quando a cuba era medida pelo canto da parede: as mesmas medidas passam a contar da borda da pedra */
function passaCubas(){const r=n=>Math.round(n*10)/10;for(const a of A.cubas){if(ehFuro(a)||a.dist==null&&a.frente==null&&!a.par)continue;const f=face(a.seg),e=A.els.find(x=>x.id===a.pedra);if(!f||!e)continue;const d=daEsq(f,e.canto,e.de||0,e.c||0),l=a.larg||450,t=a.dist==null?null:daEsq(f,a.canto,a.dist,l),k=a.k??e.p/2,B=bordas(e,(t==null?a.t??d+e.c/2:t+l/2)-d,k);
    if(t!=null){a.t=t+l/2;if(a.canto==='D')a.dD=r(B.x1-(t+l-d));else a.dE=r(t-d-B.x0);}if(a.frente!=null){if(a.par)a.dT=r(a.frente-B.y0);else a.dF=a.frente;}a.dist=a.frente=null;delete a.par;}}

/* ---- torneira que acompanha o centro da cuba ---- */
const cubaDa=o=>{const b=itCaixa(o);if(!b)return null;const m=(b.t0+b.t1)/2;return A.cubas.filter(a=>!ehFuro(a)&&a.seg===o.seg).map(a=>({a,z:cubaPos(a)})).filter(x=>x.z).map(x=>({...x,c:x.z.d+x.z.x+x.z.l/2})).sort((p,q)=>Math.abs(p.c-m)-Math.abs(q.c-m))[0]||null;};
const cubaPronta=a=>a.larg!=null&&(a.dE!=null||a.dD!=null);
function alinhaTorneiras(){for(const o of A.itens)if(o.naCuba){const a=A.cubas.find(c=>c.id===o.naCuba),z=a&&o.seg===a.seg&&cubaPos(a);if(!z){delete o.naCuba;continue;}const m=z.d+z.x+z.l/2;(o.d??={}).t=m;o.dist=cubaPronta(a)?Math.round((o.canto==='D'?z.f.L-m:m)*10)/10:null;}}
