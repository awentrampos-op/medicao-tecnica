"use strict";
/* ---------------- parede vista de frente ----------------
   Folha própria para cada parede: x corre da esquerda para a direita de quem olha, y é a altura a partir do piso. */
const zViga=e=>{const a=vd(e,'alt',null);return a==null?(A.pd||2600)-300:A.vigaRef==='pedra'?(A.H||0)+a:a;};
/* tudo o que está preso a uma parede, como caixas {t0,t1,z0,z1,k0,k1} */
function naParede(v){const f=face(v),pd=A.pd||2600,l=[];if(!f)return l;
  for(const e of A.els)if(e.seg===v){const d=daEsq(f,e.canto,e.de||0,e.c),H=e.H||A.H||900,S_=e.S||A.S||40,z=e.tipo==='pedra'?[H-S_,H]:e.tipo==='viga'?[zViga(e),pd]:[0,vd(e,'alt',150)];l.push({t:'el',o:e,b:{f,t0:d,t1:d+e.c,z0:z[0],z1:Math.max(z[0]+5,z[1]),k0:e.k0||0,k1:e.p}});}
  for(const o of A.itens)if(o.seg===v)l.push({t:'it',o,b:itCaixa(o)});
  for(const a of A.abs)if(a.seg===v){const w=vd(a,'larg',800),jan=a.tipo.startsWith('Janela'),z=jan?vd(a,'peit',1000):0,t=a.dist==null?a.t-w/2:daEsq(f,a.canto,a.dist,w);l.push({t:'ab',o:a,b:{f,t0:t,t1:t+w,z0:z,z1:z+vd(a,'alt',jan?1000:2100),k0:-(A.esp||150),k1:0}});}
  A.pts.forEach((p,i)=>{if(p.seg!==v)return;const t=tPt(p,f),z=vd(p,'alt',p.piso?300:1100),gd=/4x4|Televis/.test(p.tipo),r=p.piso?25:gd?60:temCaixa(p.tipo)?deitada(p)?60:38:25,h=p.piso?z:gd?60:temCaixa(p.tipo)?deitada(p)?38:60:r;l.push({t:'pt',o:p,i,b:p.piso?{f,t0:t-r,t1:t+r,z0:0,z1:z,k0:vd(p,'af',0),k1:vd(p,'af',0)+50}:{f,t0:t-r,t1:t+r,z0:z-h,z1:z+h,k0:0,k1:10}});});
  return l;}
/* o que vem das outras paredes e encosta nesta aparece em corte */
function vizinhos(v){const f=face(v),l=[],pd=A.pd||2600;for(const o of[...A.els.map(e=>({t:'el',o:e})),...A.itens.map(e=>({t:'it',o:e}))]){if(!o.o.seg||o.o.seg===v||!face(o.o.seg)||o.o.dest==='sai')continue;const q=(o.t==='el'?elRet(o.o):itRet(o.o)).map(p=>[(p[0]-f.a[0])*f.u[0]+(p[1]-f.a[1])*f.u[1],(p[0]-f.a[0])*f.n[0]+(p[1]-f.a[1])*f.n[1]]),k=Math.min(...q.map(p=>p[1])),t0=Math.max(0,Math.min(...q.map(p=>p[0]))),t1=Math.min(f.L,Math.max(...q.map(p=>p[0])));if(k<-40||k>60||t1-t0<20)continue;
    if(o.t==='it'){const b=itCaixa(o.o);l.push({...o,t0,t1,z0:b.z0,z1:b.z1});}else{const e=o.o,H=e.H||A.H||900;l.push({...o,t0,t1,...(e.tipo==='pedra'?{z0:H-(e.S||A.S||40),z1:H}:e.tipo==='viga'?{z0:zViga(e),z1:pd}:{z0:0,z1:vd(e,'alt',150)})});}}return l;}
let VPl=null;
function vaiFrente(v){guardaBuf();if(!v)return;if(!elev)VPl={...V,mexeu};elev=v;tri=false;foto=null;verFotos=verLista=false;armado=null;if(!['sel','ponto','abertura','itens','cota','caneta','borracha'].includes(tool))tool='sel';if(sel&&!daqui(sel))sel=null;enquadra();}
function vaiPlanta(){guardaBuf();if(elev&&VPl){const{mexeu:m,...v}=VPl;Object.assign(V,v);mexeu=m;}const era=elev;elev=null;tri=false;armado=null;if(sel?.t==='cota'&&!cotasDaqui().some(k=>k.id===sel.id))sel=null;if(!era||!VPl)enquadra();}
const daqui=s=>s.t==='seg'?s.id===elev:s.t==='canto'?false:s.t==='cota'?obj(s)?.v===elev:obj(s)?.seg===elev;
const ret2=b=>[[b.t0,b.z0],[b.t1,b.z0],[b.t1,b.z1],[b.t0,b.z1]].map(S);
function desenhaElev(){const f=face(elev);if(!f){elev=null;return desenha();}const pd=A.pd||2600,s=achaSeg(elev).s,L=f.L,alt=s.tipo==='mureta'?s.alt||900:s.tipo==='vão'?0:pd,at=sel&&campos()[fi]?.k,Z=(t0,t1,z0,z1)=>ret2({t0,t1,z0,z1});
  /* lajes e paredes vizinhas em corte */
  g.fillStyle='#dedcd5';for(const q of[Z(-180,L+180,-90,0),Z(-180,L+180,pd,pd+90)]){poli(q);g.fill();}const viz=achaSeg(elev),cs=viz.c.segs,nn=cs.length,ladoTem=j=>viz.c.closed||j>=0&&j<nn,dir=direita(viz.c);
  for(const[tem,x0,x1]of[[ladoTem(dir?viz.i-1:viz.i+1),-120,0],[ladoTem(dir?viz.i+1:viz.i-1),L,L+120]])if(tem){poli(Z(x0,x1,0,pd));g.fill();}
  if(alt){poli(Z(0,L,0,alt));g.fillStyle='#fff';g.fill();g.strokeStyle='#141413';g.lineWidth=2;g.stroke();}else{g.setLineDash([4,7]);poli(Z(0,L,0,pd));g.strokeStyle='#a3a29c';g.lineWidth=1.5;g.stroke();g.setLineDash([]);}
  /* desaprumo desenhado de leve, exagerado, só para dar o lado */
  g.strokeStyle='#141413';g.lineWidth=2.5;poli([S([-180,0]),S([L+180,0])],false);g.stroke();
  for(const[a,b]of trechosRod(elev)){poli(Z(a,b,0,altRod(s)));g.fillStyle='#efeeea';g.fill();g.strokeStyle='#73726c';g.lineWidth=1.2;g.stroke();}
  if(s.rod&&alt){const on=at==='rodH',y=S([0,altRod(s)])[1]-12,t=on&&buf!==null?buf||'…':s.rodH?pf(s.rodH):'medir';rotulo({t:'rodapé '+t,cand:[.5,.3,.7,.15,.85].map(k=>[S([L*k,0])[0],y,0]),c:on?COR.sel:s.rodH?'#5f5e59':FALTA.c,f:s.rodH||on?'#ffffffd9':FALTA.f,tam:on?16:12,ordem:on?-2:3.8,some:!!s.rodH&&!on});}
  if(alt&&!impr){const t=[s.mat,s.rev==null?'':s.rev?'com revestimento':'sem revestimento'].filter(Boolean).join(', ');if(t)rotulo({t,cand:[.5,.25,.75].map(k=>[...S([L*k,alt]).map((v,i)=>v+(i?16:0)),0]),c:'#73726c',f:'#ffffffd9',tam:12,ordem:6,some:true,peso:550});}
  for(const x of vizinhos(elev)){poli(Z(x.t0,x.t1,x.z0,x.z1));g.fillStyle='#efeeea';g.fill();g.strokeStyle='#a3a29c';g.lineWidth=1;g.setLineDash([3,4]);g.stroke();g.setLineDash([]);}
  const l=naParede(elev),ordem={ab:0,el:1,it:2,cuba:3,pt:4};l.sort((a,b)=>ordem[a.t]-ordem[b.t]||(b.b.k1-a.b.k1)*(a.t==='it'?-1:0));
  for(const{t,o,b,i}of l){const q=ret2(b),on=ehSel(t,o.id),w=(b.t1-b.t0)*V.s,h=(b.z1-b.z0)*V.s,m=S([(b.t0+b.t1)/2,(b.z0+b.z1)/2]);
    if(t==='ab'){poli(q);g.fillStyle='#f3f2ee';g.fill();g.strokeStyle=on?COR.sel:'#5f5e59';g.lineWidth=on?3:1.6;g.stroke();g.lineWidth=1;const c=(b.t0+b.t1)/2;if(o.tipo.startsWith('Janela')||/Correr/.test(o.tipo)){poli([S([c,b.z0]),S([c,b.z1])],false);g.stroke();}else{const x0=dobraD(o)?b.t0:b.t1,x1=dobraD(o)?b.t1:b.t0;if(abreFora(o))g.setLineDash([5,5]);poli([S([x0,b.z0]),S([x1,(b.z0+b.z1)/2]),S([x0,b.z1])],false);g.stroke();g.setLineDash([]);}
      if(!on&&w>70&&h>30)rotulo({t:o.larg&&o.alt?`${o.larg} × ${o.alt}`:'medir',cand:[[m[0],m[1]+16,0],[m[0],m[1],0],[m[0],m[1]-20,0]],c:o.larg&&o.alt?'#5f5e59':FALTA.c,f:o.larg&&o.alt?'#f3f2ee':FALTA.f,tam:13,ordem:3,some:!!(o.larg&&o.alt)});}
    else if(t==='el'){poli(q);if(o.tipo==='pedra'){const z=S([0,0]);granito.setTransform(new DOMMatrix([1,0,0,1,z[0],z[1]]));g.fillStyle=granito;}else g.fillStyle=o.tipo==='viga'?'#1f6fd014':'#d3d1c9';g.fill();if(on){g.fillStyle='#14141326';g.fill();}g.strokeStyle=on?COR.sel:COR[o.tipo];g.lineWidth=on?3:1.8;if(o.tipo==='viga')g.setLineDash([8,5]);g.stroke();g.setLineDash([]);
      if(o.tipo==='pedra'&&A.F){poli(Z(b.t0,b.t1,b.z1,b.z1+A.F));g.strokeStyle='#c22a2199';g.lineWidth=1;g.stroke();}}
    else if(t==='it'){glifo(o,b,q,on,true);if(!on&&w>30)rotulo({t:nomeIt(o),cand:[...(/^lum/.test(o.tipo)?[[m[0],q[0][1]+13,0],[m[0],q[0][1]+30,0]]:[]),[...m,0],[m[0],m[1]-20,0],[m[0],m[1]+20,0],[m[0],q[3][1]-12,0],[m[0],q[0][1]+12,0]],c:'#3d3d3a',f:w>g.measureText(nomeIt(o)).width?null:'#ffffffd9',tam:13,ordem:3.5,some:true});}
    else{const c=CPT(o.tipo),falta=faltaPt(o);if(o.piso){poli(q);g.fillStyle=c+'33';g.fill();g.strokeStyle=c;g.lineWidth=1.6;g.stroke();}else{const mn=Math.max(1,7/Math.max(.1,Math.min(w/2,h/2))),rw=w/2*mn,rh=h/2*mn;g.beginPath();if(temCaixa(o.tipo))g.roundRect(m[0]-rw,m[1]-rh,rw*2,rh*2,3);else g.arc(...m,rw,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle=on?COR.sel:c;g.lineWidth=on?3:2;g.stroke();}
      const topo=S([(b.t0+b.t1)/2,o.piso?b.z1:(b.z0+b.z1)/2]);rotulo({t:String(i+1),bola:1,de:topo,cand:[[topo[0],topo[1]-26],[topo[0]+24,topo[1]-14],[topo[0]-24,topo[1]-14],[topo[0]+30,topo[1]],[topo[0]-30,topo[1]],[topo[0],topo[1]+28]],c,falta,on,tam:13,ordem:on?-1:1.5});if(!on&&o.alt!=null)rotulo({t:pf(o.alt),cand:o.piso?[[topo[0]+26,topo[1]+8,0],[topo[0]-26,topo[1]+8,0]]:[[topo[0],topo[1]+Math.max(9,h/2)+11,0],[topo[0]+34,topo[1]+8,0]],c:'#5f5e59',f:'#ffffffd9',tam:12,ordem:5,some:true});}}
  /* medidas do que está escolhido */
  const x=sel&&l.find(x=>ehSel(x.t,x.o.id));if(x)medidasFrente(x,at,L,pd);
  const lt=sel?.t==='seg'&&at==='len'&&buf!==null?buf||'…':s.med?String(Math.round(L*10)/10).replace('.',','):'medir';cotaT(S([0,-90-22/V.s]),S([L,-90-22/V.s]),lt,sel?.t==='seg'&&at==='len'?COR.sel:'#3d3d3a',{on:sel?.t==='seg'&&at==='len',falta:!s.med,ordem:0});
  const ex=(k,xx,z0,z1,v,on)=>cotaT(S([xx,z0]),S([xx,z1]),on&&buf!==null?buf||'…':v==null?'medir':pf(v),on?COR.sel:'#3d3d3a',{on,falta:v==null&&!(on&&buf),ordem:.2});
  if(s.pdE!=null||at==='pdE')ex('pdE',-120-24/V.s,0,pd,s.pdE??null,at==='pdE');else ex('pd',-120-24/V.s,0,pd,A.pd,!sel&&geral&&at==='pd');if(s.pdD!=null||at==='pdD')ex('pdD',L+120+24/V.s,0,pd,s.pdD??null,at==='pdD');
  if(s.lenT!=null||at==='lenT')cotaT(S([0,pd-60]),S([L,pd-60]),at==='lenT'&&buf!==null?buf||'…':s.lenT==null?'medir':pf(s.lenT),at==='lenT'?COR.sel:COR.cota,{on:at==='lenT',falta:s.lenT==null&&!buf});if(s.lenB!=null||at==='lenB')cotaT(S([0,60]),S([L,60]),at==='lenB'&&buf!==null?buf||'…':s.lenB==null?'medir':pf(s.lenB),at==='lenB'?COR.sel:COR.cota,{on:at==='lenB',falta:s.lenB==null&&!buf});
  if(s.prumo>0){const d=Math.min(26,6+s.prumo)*(s.prumoP==='f'?-1:1),a=S([L,0]),b=S([L,pd]);g.strokeStyle='#c22a21';g.lineWidth=1.6;g.setLineDash([6,4]);poli([a,[b[0]-d,b[1]]],false);g.stroke();g.setLineDash([]);rotulo({t:`prumo ${pf(s.prumo)}`,cand:[[b[0]-d-44,b[1]+26,0],[b[0]-d-44,b[1]+50,0]],c:'#c22a21',tam:13,ordem:1});}
  desenhaCotas();poeRotulos();tintas(s.inks||[],S);
  if(traco?.rz){const q=Z(Math.min(traco.a[0],traco.b[0]),Math.max(traco.a[0],traco.b[0]),Math.min(traco.a[1],traco.b[1]),Math.max(traco.a[1],traco.b[1]));poli(q);g.fillStyle='#14141314';g.fill();g.strokeStyle=COR.sel;g.lineWidth=2.5;g.stroke();}}
function medidasFrente({t,o,b},at,L,pd){const c=COR.sel,E=o.canto!=='D',cen=t==='pt'||t==='it'&&b.c.c,m=(b.t0+b.t1)/2,zm=(b.z0+b.z1)/2,ex=(k,p,q,v,n=[0,0])=>{const on=at===k,tx=on&&buf!==null?buf||'…':v==null?'medir':pf(v);if(dist(S(p),S(q))<6&&!on)return;cotaT(S(p),S(q),tx,on?c:'#5f5e59',{on,falta:v==null&&!(on&&buf),ordem:on?-3:-1,n});};
  if(t==='el'){if(o.ok&&!o.forma)ex('c',[b.t0,b.z0-60],[b.t1,b.z0-60],o.ok.c?o.c:null);if(o.tipo==='viga')ex('alt',[m,A.vigaRef==='pedra'?A.H||0:0],[m,b.z0],o.alt);else if(o.hE!=null||at==='hE'||o.hD!=null||at==='hD'){ex('hE',[b.t0+40,0],[b.t0+40,b.z1],o.hE);ex('hD',[b.t1-40,0],[b.t1-40,b.z1],o.hD);}else ex('H',[m,0],[m,b.z1],o.H||A.H);if((o.de||0)>0)ex('de',E?[0,zm]:[b.t1,zm],E?[b.t0,zm]:[L,zm],o.ok?.de?o.de:null);return;}
  const xe=cen?m:b.t0,xd=cen?m:b.t1,zl=t==='pt'?o.piso?b.z1:zm:zm;ex('dist',E?[0,zl]:[xd,zl],E?[xe,zl]:[L,zl],o.dist,[0,1]);
  if(t==='pt')return ex('alt',[m,0],[m,o.piso?b.z1:zm],o.alt);
  ex('larg',[b.t0,b.z1+16/V.s],[b.t1,b.z1+16/V.s],o.larg);if(!(t==='it'&&b.c.red&&!b.c.v))ex('alt',[b.t1+16/V.s,b.z0],[b.t1+16/V.s,b.z1],o.alt);const kz=t==='ab'?'peit':'base';if(b.z0>1&&(t==='it'||o.tipo.startsWith('Janela')))ex(kz,[m,0],[m,b.z0],o[kz]);}
/* desenho simples de cada item, em planta e de frente */
function glifo(o,b,q,on,frente){const c=ct(o),sai=o.dest==='sai',novo=o.dest==='novo',x=q.map(p=>p[0]),y=q.map(p=>p[1]),cx=(Math.min(...x)+Math.max(...x))/2,cy=(Math.min(...y)+Math.max(...y))/2,rx=dist(q[0],q[1])/2,ry=dist(q[1],q[2])/2,k=o.tipo;
  g.save();g.lineJoin='round';g.strokeStyle=on?COR.sel:sai?'#a3a29c':'#3d3d3a';g.lineWidth=on?3:1.7;g.fillStyle=on?'#e3e1da':novo?'#f5f4f0':sai?'#ffffff99':'#ebe9e2';if(frente&&b.k0>700){g.globalAlpha=.6;g.setLineDash([4,4]);}else if(sai||frente&&c.v!=='teto'&&novo)g.setLineDash(sai?[3,5]:[10,4]);else if(!frente&&c.v==='teto')g.setLineDash([6,5]);
  if(c.red&&(!frente||c.b!==0&&!c.v&&k!=='torneira')){g.beginPath();g.arc(cx,cy,Math.max(5,rx),0,7);}else{poli(q);}g.fill();g.stroke();g.setLineDash([]);g.lineWidth=1.1;g.strokeStyle='#73726c';
  if(/^lum/.test(k)&&!on&&!sai){g.fillStyle='#fdf1c7';if(c.red&&!frente){g.beginPath();g.arc(cx,cy,Math.max(5,rx),0,7);}else poli(q);g.fill();g.strokeStyle='#8a6a10';g.lineWidth=1.6;g.stroke();g.lineWidth=1.1;}
  if(rx>7&&(ry>4||k==='lum-linear'&&ry>1.5)&&!sai){const P=(u,v)=>[q[0][0]+(q[1][0]-q[0][0])*u+(q[3][0]-q[0][0])*v,q[0][1]+(q[1][1]-q[0][1])*u+(q[3][1]-q[0][1])*v],li=(...p)=>{poli(p.map(z=>P(...z)),false);g.stroke();},ci=(u,v,r)=>{g.beginPath();g.arc(...P(u,v),r,0,7);g.stroke();};
    if(!frente){if(k.startsWith('cama')||k==='berco'){li([.08,.04],[.92,.04],[.92,.22],[.08,.22],[.08,.04]);li([0,.32],[1,.32]);}
      else if(k==='fogao'||k==='cooktop')for(const[u,v]of[[.27,.3],[.73,.3],[.27,.72],[.73,.72]])ci(u,v,Math.min(rx,ry)*.24);
      else if(k==='ventilador')for(let i=0;i<3;i++){const a=i*2.094+.4;poli([[cx,cy],[cx+Math.cos(a)*rx*.92,cy+Math.sin(a)*rx*.92]],false);g.lineWidth=5;g.strokeStyle='#c9c7bf';g.stroke();}
      else if(k==='bacia'||k==='bide'){li([0,.28],[1,.28]);g.beginPath();const p=P(.5,.62),w=Math.abs(q[1][1]-q[0][1])>Math.abs(q[1][0]-q[0][0]);g.ellipse(...p,w?ry*.62:rx*.72,w?rx*.72:ry*.62,0,0,7);g.stroke();}
      else if(k==='lum-linear')rx>ry?li([.03,.5],[.97,.5]):li([.5,.03],[.5,.97]);
      else if(k==='ralo'||k==='duto'||/^lum/.test(k)){li([.15,.15],[.85,.85]);li([.85,.15],[.15,.85]);}
      else if(k==='lava-roupas'||k==='secadora')ci(.5,.55,Math.min(rx,ry)*.6);else if(k==='pilar'){li([0,0],[1,1]);li([1,0],[0,1]);}else if(k==='box'){g.lineWidth=2;g.strokeStyle='#7fa3c4';li([1,0],[1,1],[0,1]);}}
    else{if(k==='geladeira'||k==='freezer')li([0,.7],[1,.7]);else if(k==='side'||k==='guarda-roupa'||k==='modulo'||k==='aereo'||k==='gabinete')li([.5,0],[.5,1]);else if(k==='lava-roupas'||k==='secadora')ci(.5,.45,Math.min(rx,ry)*.6);else if(k==='forno'||k==='micro')li([.08,.12],[.92,.12],[.92,.75],[.08,.75],[.08,.12]);else if(k==='quadro'){li([.08,.08],[.92,.08],[.92,.92],[.08,.92],[.08,.08]);li([0,0],[1,1]);}else if(k==='espelho')li([.15,.5],[.5,.85]);else if(k==='pilar'){li([0,0],[1,1]);li([1,0],[0,1]);}else if(k==='fogao'||k==='lava-loucas')li([0,.84],[1,.84]);}}
  g.restore();}
