"use strict";
/* ---------------- desenho ---------------- */
const cv=$('cv');let g=cv.getContext('2d'),impr=null,W=0,H=0,traco=null,ped=false,geral=false;
const S=p=>[(p[0]-V.x)*V.s,(V.y-p[1])*V.s], U=(x,y)=>[x/V.s+V.x,V.y-y/V.s];
const SF=p=>[(p[0]-VF.x)*VF.s,(p[1]-VF.y)*VF.s], UF=(x,y)=>[x/VF.s+VF.x,y/VF.s+VF.y];
const redesenha=()=>{if(!ped){ped=true;requestAnimationFrame(()=>{ped=false;desenha();});}};
const poli=(q,fecha=true)=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));if(fecha)g.closePath();};
const PAPEL='#ffffff',FONTE='"Instrument Sans",system-ui,sans-serif',FALTA={c:'#7a4a05',f:'#fbe9c8'};
/* parte da tela que não fica debaixo das ferramentas nem do cartão */
const util=()=>impr?{l:0,r:0,t:0,b:0}:innerWidth>900?{l:104,r:Math.min(440,Math.max(380,innerWidth*.37))+24,t:76,b:72}:{l:14,r:14,t:innerWidth>600?130:184,b:$('painel').hidden?84:Math.min(H*.7,$('painel').offsetHeight+18)};
function texto(t,x,y,c,tam=16,ang=0,fundo=PAPEL,peso=650){g.save();g.translate(x,y);if(ang>90.5||ang<=-89.5)ang+=180;g.rotate(ang*R);g.font=`${peso} ${tam}px ${FONTE}`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width;if(fundo){g.fillStyle=fundo;g.beginPath();g.roundRect(-w/2-5,-tam/2-3,w+10,tam+6,5);g.fill();}g.fillStyle=c;g.fillText(t,0,1);g.restore();return w;}

/* rótulos: cada um procura um lugar livre, para medida nenhuma cair em cima de outra */
let postos=[],linhas=[],fila=[];
const cruza=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
function rotulo(o){fila.push(o);}
function poeRotulos(){
  fila.sort((a,b)=>a.ordem-b.ordem);
  for(const o of fila){g.font=`650 ${o.tam}px ${FONTE}`;const w=(o.bola?Math.max(22,g.measureText(o.t).width+12):g.measureText(o.t).width+8)/2,h=(o.bola?22:o.tam+4)/2;
    let bom=null,pior=1e9;for(const q of o.cand){const an=Math.abs((q[2]||0)%180),dx=an>45&&an<135?h:w,dy=an>45&&an<135?w:h,b=[q[0]-dx,q[1]-dy,q[0]+dx,q[1]+dy];
      const n=3*postos.filter(p=>cruza(b,p)).length+linhas.filter(l=>l.d!==o.d&&cruza(b,l.b)).length+(o.livre?o.livre.filter(l=>cruza(b,l)).length:0);if(n<pior){pior=n;bom={q,b};if(!n)break;}}
    if(!bom||o.some&&pior)continue;postos.push(bom.b);const[x,y,a]=bom.q;
    if(o.bola){if(o.de&&Math.hypot(x-o.de[0],y-o.de[1])>14){g.strokeStyle=o.c;g.lineWidth=1.4;poli([o.de,[x,y]],false);g.stroke();}
      g.beginPath();g.roundRect(x-w,y-11,w*2,22,11);g.fillStyle=o.falta?FALTA.f:o.c;g.fill();g.lineWidth=o.on?3:1.5;g.strokeStyle=o.on?COR.sel:o.falta?o.c:'#fff';g.stroke();texto(o.t,x,y,o.falta?FALTA.c:'#fff',13,0,null,700);}
    else texto(o.t,x,y,o.c,o.tam,a||0,o.f===undefined?PAPEL:o.f,o.peso);}
  fila=[];}
/* linha inclinada ocupa só o caminho dela, não o retângulo inteiro */
const guardaLinha=(a,b,d)=>{const n=Math.min(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))<14?1:Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/18);for(let i=0;i<n;i++){const p=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];guardaTrecho(p(i),p(i+1),d);}};
const guardaTrecho=(a,b,d)=>linhas.push({d,b:[Math.min(a[0],b[0])-2,Math.min(a[1],b[1])-2,Math.max(a[0],b[0])+2,Math.max(a[1],b[1])+2]});
/* linha de cota com tiques a 45 graus entre dois pontos da tela */
function cotaT(a,b,t,c,{on=false,falta=false,ordem=1,d=null,n=[0,0]}={}){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<3)return;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],ang=Math.atan2(u[1],u[0])/R;
  g.strokeStyle=c;g.lineWidth=on?2.2:1;g.lineCap='butt';poli([a,b],false);g.stroke();g.lineWidth=on?2.4:1.6;
  for(const p of[a,b]){const v=[(u[0]-u[1])*4.5,(u[1]+u[0])*4.5];poli([[p[0]-v[0],p[1]-v[1]],[p[0]+v[0],p[1]+v[1]]],false);g.stroke();}
  d=d||{};guardaLinha(a,b,d);const tam=on?18:15;g.font=`650 ${tam}px ${FONTE}`;const w=g.measureText(t).width+14,m=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,ang];
  const fora=k=>[(a[0]+b[0])/2+n[0]*k,(a[1]+b[1])/2+n[1]*k,L<w?ang:ang];
  const cand=L>w+8?[m(.5),m(.35),m(.65),fora(14)]:[16,-16,30,-30,44].map(k=>{const q=fora(k),r=Math.abs(k);return[q[0]+(r>30?u[0]*20:0),q[1]+(r>30?u[1]*20:0),0];});
  rotulo({t,cand,c:falta?FALTA.c:c,f:falta?FALTA.f:undefined,tam,ordem,d});}
const cotaF=(f,t0,t1,k,t,c,x)=>cotaT(S(pt(f,t0,k)),S(pt(f,t1,k)),t,c,{n:[f.n[0],-f.n[1]],...x});
const ehSel=(t,i)=>sel?.t===t&&sel.id===i;
const nomeSeg=s=>Math.round(s.len)+(curvo(s)?' corda':s.tipo==='guarda'?' guarda-corpo':s.tipo==='vão'?' vão':s.tipo==='mureta'?' mureta':'');

/* granito claro da pedra: mesmo desenho do caderno, preso à folha */
const granito=(()=>{const c=document.createElement('canvas');c.width=c.height=120;const k=c.getContext('2d');k.fillStyle='#eceee8';k.fillRect(0,0,120,120);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<330;i++){k.fillStyle=['#d9d6cb','#c3c1b7','#f8f9f5','#a7a59c'][i%4];k.globalAlpha=.75;k.beginPath();k.ellipse(r()*120,r()*120,.5+r()*1.7,.5+r()*1.1,r()*3,0,7);k.fill();}return g.createPattern(c,'repeat');})();
/* faixa da parede com os cantos emendados */
function faixa(c){const v=verts(c),dir=direita(c)?1:-1,n=c.segs.length,off=c.segs.map((s,i)=>{const u=[Math.cos(s.ang*R),Math.sin(s.ang*R)],e=espS(s),o=[-u[1]*dir*e,u[0]*dir*e];return{u,a:[v[i][0]+o[0],v[i][1]+o[1]],b:[v[i+1][0]+o[0],v[i+1][1]+o[1]]};});
  const canto=(p,q,z)=>{const d=p.u[0]*q.u[1]-p.u[1]*q.u[0];if(Math.abs(d)<.02)return null;const t=((q.a[0]-p.a[0])*q.u[1]-(q.a[1]-p.a[1])*q.u[0])/d,k=[p.a[0]+p.u[0]*t,p.a[1]+p.u[1]*t];return Math.hypot(k[0]-z[0],k[1]-z[1])<900?k:null;};
  return c.segs.map((s,i)=>{const o=off[i],a=i||c.closed?off[(i-1+n)%n]:null,b=i<n-1||c.closed?off[(i+1)%n]:null,ok=(p,j)=>p&&c.segs[(j+n)%n].tipo!=='vão';
    return[v[i],v[i+1],ok(b,i+1)&&canto(o,b,v[i+1])||o.b,ok(a,i-1)&&canto(a,o,v[i])||o.a];});}
/* medidas do mesmo lado do ambiente ficam numa linha só */
function linhasDeCota(){const l=segs().map(o=>{const f=face(o.s.id),e=espS(o.s)+(curvo(o.s)&&o.s.cur==='f'?flecha(o.s):0);return{o,f,k:-(f.a[0]*f.n[0]+f.a[1]*f.n[1])+e,n:f.n.map(x=>Math.round(x*50)).join()};});
  for(const a of l)a.fora=Math.max(...l.filter(b=>b.n===a.n&&Math.abs(b.k-a.k)<420).map(b=>b.k))+(a.f.a[0]*a.f.n[0]+a.f.a[1]*a.f.n[1]);return l;}

function desenha(){
  const r=devicePixelRatio||1;g.setTransform(r,0,0,r,0,0);postos=[];linhas=[];fila=[];
  if(!impr)$('inicio').hidden=!!(A.chains.length||traco||foto||verFotos||verLista||A.inks.length);
  if(foto)return desenhaFoto();
  if(tri)return desenhaTri();
  g.fillStyle=PAPEL;g.fillRect(0,0,W,H);
  if(!(V.s>.004))V.s=.05;let q=100;if(!impr){while(q*V.s<13)q*=5;for(const[p,c]of[[q,'#f1f0ec'],[q*5,'#e4e2dc']]){g.strokeStyle=c;g.lineWidth=1;g.beginPath();for(let x=Math.ceil(V.x/p)*p;(x-V.x)*V.s<W;x+=p){const X=Math.round((x-V.x)*V.s)+.5;g.moveTo(X,0);g.lineTo(X,H);}for(let y=Math.floor(V.y/p)*p;(V.y-y)*V.s<H;y-=p){const Y=Math.round((V.y-y)*V.s)+.5;g.moveTo(0,Y);g.lineTo(W,Y);}g.stroke();}}
  if(elev)return desenhaElev();
  /* piso do ambiente */
  for(const c of A.chains)if(c.closed){poli(contornoC(c).map(S));g.fillStyle='#ffffffcc';g.fill();}
  const at=sel&&campos()[fi]?.k;
  /* pedra e base: contorno embaixo e preenchimento por cima, para as emendas sumirem */
  for(const tp of['base','pedra']){const l=A.els.filter(e=>e.tipo===tp&&face(e.seg)).map(e=>({e,z:elC(e).map(S)}));
    g.lineJoin='miter';for(const{e,z}of l){poli(z);g.strokeStyle=COR[tp];g.lineWidth=ehSel('el',e.id)?6:3.4;g.stroke();}
    const o=S([0,0]);granito.setTransform(new DOMMatrix([1,0,0,1,o[0],o[1]]));
    for(const{e,z}of l){poli(z);g.fillStyle=tp==='pedra'?granito:'#e3e1da';g.fill();if(ehSel('el',e.id)){g.fillStyle='#14141326';g.fill();}}}
  /* frontão: a faixa de pedra em pé nos lados escolhidos */
  for(const e of A.els)if(face(e.seg))for(const z of frontoes(e)){poli(frMundo(e,z).map(S));g.fillStyle='#b9b4a4';g.fill();g.strokeStyle=COR.pedra;g.lineWidth=1;g.stroke();}
  /* a base continua visível embaixo da pedra */
  for(const e of A.els)if(e.tipo==='base'&&face(e.seg)&&!ehSel('el',e.id)&&A.els.some(p=>p.tipo==='pedra'&&face(p.seg)&&elRet(e).some(q=>dentroPoli(elRet(p),q)))){poli(elRet(e).map(S));g.setLineDash([4,5]);g.strokeStyle='#6b6a64';g.lineWidth=1.3;g.stroke();g.setLineDash([]);}
  /* itens do piso, embaixo dos rótulos; os de teto vêm por último */
  const its=A.itens.map(o=>({o,b:itCaixa(o)})).filter(x=>x.b).sort((a,b)=>(a.b.c.v==='teto')-(b.b.c.v==='teto')||a.b.z1-b.b.z1);for(const{o,b}of its){const q=itRet(o).map(S),on=ehSel('it',o.id),x=q.map(p=>p[0]),y=q.map(p=>p[1]),m=[(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2],w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y);glifo(o,b,q,on,false);if(on)continue;const falta=faltaIt(o).length;
    rotulo({t:rotIt(o),cand:[...(/^lum/.test(o.tipo)?[[m[0],m[1]+h/2+13,0],[m[0],m[1]-h/2-13,0]]:[]),[...m,0],[m[0],m[1]+h*.28,0],[m[0],m[1]-h*.28,0],[m[0],m[1]+h/2+12,0],[m[0],m[1]-h/2-12,0],[...m,90]],c:falta?FALTA.c:'#3d3d3a',f:falta?FALTA.f:'#ffffffd9',tam:12,ordem:3.6,some:true,peso:600});}
  for(const e of A.els)if(noTeto(e)&&face(e.seg)){const on=ehSel('el',e.id);poli(elC(e).map(S));g.fillStyle=COR[e.tipo]+(on?'2e':'12');g.fill();g.setLineDash([8,5]);g.strokeStyle=COR[e.tipo];g.lineWidth=on?3:1.6;g.stroke();g.setLineDash([]);}
  for(const e of A.els){const f=face(e.seg);if(!f)continue;if(e.forma||arr?.e===e){rotulosForma(e,at);continue;}const on=ehSel('el',e.id),d=daEsq(f,e.canto,e.de||0,e.c||0),ang=-Math.atan2(f.u[1],f.u[0])/R,med=e.ok?.c&&e.ok?.p,p=(k,z)=>[...S(pt(f,d+e.c*k,Math.max(8/V.s,e.p+z/V.s))),ang];
    if(on&&['c','p','de'].includes(at)||e.c*V.s<84)continue;
    rotulo({t:med?`${e.tipo==='viga'?'viga ':e.tipo==='gesso'?'gesso ':''}${Math.round(e.c)} × ${Math.round(e.p)}`:'medir',cand:[p(.5,-14),p(.32,-14),p(.68,-14),p(.5,-34),p(.25,-34),p(.75,-34),p(.5,14)],c:med?COR[e.tipo]:FALTA.c,f:med?'#ffffffe0':FALTA.f,tam:13,ordem:4,some:med});}
  for(const a of A.cubas)if(ehFuro(a)){const z=cubaRet(a);if(!z)continue;const s=z.q.map(S),on=ehSel('cuba',a.id),c=on?COR.sel:COR[z.e.tipo];g.beginPath();if(a.tipo==='Recorte')poli(s);else g.arc((s[0][0]+s[2][0])/2,(s[0][1]+s[2][1])/2,dist(s[0],s[1])/2,0,7);g.fillStyle=PAPEL;g.fill();g.strokeStyle=c;g.lineWidth=on?3:1.8;g.stroke();const m=[(s[0][0]+s[2][0])/2,(s[0][1]+s[2][1])/2];if(!on)rotulo({t:faltaCuba(a)?'medir':a.tipo==='Recorte'?`${a.larg} × ${a.prof}`:`Ø ${a.larg}`,cand:[[...m,0],[m[0],m[1]+24,0]],c:faltaCuba(a)?FALTA.c:c,f:faltaCuba(a)?FALTA.f:null,tam:13,ordem:2,some:!faltaCuba(a)});}
  for(const a of A.cubas)if(!ehFuro(a)){const z=cubaRet(a);if(!z)continue;const s=z.q.map(S),on=ehSel('cuba',a.id),xs=s.map(p=>p[0]),ys=s.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,re=['redonda','oval'].includes(modC(a)),reto=orto(Math.atan2(z.f.u[1],z.f.u[0])/R);if(re||!reto)poli(contornoCuba(a,z).map(S));else{g.beginPath();g.roundRect(x,y,w,h,Math.min(7,w/5));}g.fillStyle='#fff';g.fill();g.strokeStyle=on?COR.sel:'#5f5e59';g.lineWidth=on?3:1.6;g.stroke();
    const tm_=!faltaCuba(a)?umaMed(a)?`${modC(a)==='redonda'?'Ø ':''}${pf(a.larg)}`:`${pf(a.larg)} × ${pf(a.prof)}`:null;if(!on&&w>54)rotulo({t:tm_||'medir',cand:[[x+w/2,y+h/2,0],[x+w/2,y+h-9,0],[x+w/2,y+9,0]],some:!!tm_,c:tm_?'#3d3d3a':FALTA.c,f:tm_?null:FALTA.f,tam:13,ordem:2});else{g.beginPath();g.arc(x+w/2,y+h/2,3,0,7);g.stroke();}}
  /* paredes */
  for(const c of A.chains){const fx=faixa(c);
    fx.forEach((z,i)=>{const s=c.segs[i];if(s.tipo==='vão')return;poli((curvo(s)?poliC(c,i,z):z).map(S));if(s.tipo==='guarda'){g.fillStyle=ehSel('seg',s.id)?COR.sel:'#dcebf7';g.fill();g.strokeStyle='#5b8fb9';g.lineWidth=1.4;g.stroke();return;}g.fillStyle=ehSel('seg',s.id)?COR.sel:s.tipo==='mureta'?'#d3d1c9':s.mat==='drywall'?'#ffffff':'#a3a29c';g.fill();g.strokeStyle=s.mat==='drywall'&&!ehSel('seg',s.id)?'#5f5e59':g.fillStyle;g.lineWidth=s.mat==='drywall'?1.3:.8;g.stroke();});
    c.segs.forEach((s,i)=>{const on=ehSel('seg',s.id),l=[S(fx[i][0]),S(fx[i][1])];if(s.tipo==='vão'){g.setLineDash([3,7]);g.strokeStyle=on?COR.sel:'#a3a29c';g.lineWidth=2;poli(l,false);g.stroke();g.setLineDash([]);}
      else{g.strokeStyle=s.tipo==='guarda'?'#2f6690':'#141413';g.lineWidth=on?4:2.2;g.lineCap='square';poli(curvo(s)?arcoC(s.id).map(S):l,false);g.stroke();
      /* corda tracejada e flecha: as duas medidas que dão a curva */
      if(curvo(s)){const f=face(s.id),m=f.L/2,k=on&&(at==='fl'||at==='raio')&&buf!==null?buf||'…':at==='raio'&&on?s.raio?'R '+pf(s.raio):'medir':s.fl!=null||s.raio?pf(flecha(s)):'medir';g.setLineDash([6,5]);g.strokeStyle='#87867f';g.lineWidth=1.2;poli(l,false);g.stroke();g.setLineDash([]);cotaT(S(pt(f,m)),S(pw(f,m)),k,on&&(at==='fl'||at==='raio')?COR.sel:'#3d3d3a',{on:on&&(at==='fl'||at==='raio'),falta:s.fl==null&&!s.raio&&!(on&&buf),ordem:on?-1:1.1,n:[f.u[0],-f.u[1]]});}}});}
  for(const{o,f,fora}of linhasDeCota()){const on=ehSel('seg',o.s.id),s=o.s,t=on&&buf!==null?buf||'…':s.med?nomeSeg(s):arr?'≈ '+Math.round(s.len):'medir';cotaF(f,0,f.L,-fora-22/V.s,t,on?COR.sel:'#3d3d3a',{on,falta:!s.med&&!(on&&buf),ordem:on?0:1,n:[-f.n[0],f.n[1]]});}
  for(const{s}of segs()){const l=faltaFazer(s);if(!l.length)continue;const f=face(s.id),an=-Math.atan2(f.u[1],f.u[0])/R,q=(k,z)=>[...S(pt(f,f.L*k,z/V.s)),an];rotulo({t:`falta fazer: ${l.map(x=>x.split(' ')[0]).join(' e ')}`,cand:[q(.5,40),q(.5,64),q(.3,40),q(.7,40),q(.5,90)],c:FALTA.c,f:FALTA.f,tam:13,ordem:1.2,peso:600});}
  for(const c of A.chains){const v=verts(c);if(fresta(c)>2){g.strokeStyle='#d5281f';g.lineWidth=3;poli([S(v[0]),S(v[v.length-1])],false);g.stroke();}
    if(!c.closed&&tool==='parede')for(const p of[v[0],v[v.length-1]]){g.beginPath();g.arc(...S(p),7,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle=COR.sel;g.lineWidth=2.5;g.stroke();}}
  for(const a of A.abs){const f=face(a.seg);if(!f)continue;const l=vd(a,'larg',800),tb=tAb(a,f,l),t=tb,e=espS(f.o.s)||A.esp||150,on=ehSel('ab',a.id),c=on?COR.sel:'#141413',hh=hc(f,Math.max(0,Math.min(f.L,t+l/2))),pt=(f,d,p=0)=>pw(f,d,p+hh-hc(f,d));poli([pt(f,t),pt(f,t+l),pt(f,t+l,-e),pt(f,t,-e)].map(S));g.fillStyle='#fff';g.fill();g.strokeStyle=c;g.lineWidth=on?3:1.6;g.stroke();
    if(a.tipo.startsWith('Janela')){for(const k of[.36,.64]){poli([S(pt(f,t,-e*k)),S(pt(f,t+l,-e*k))],false);g.lineWidth=on?2:1.1;g.stroke();}}
    else if(/Correr/.test(a.tipo)){poli([S(pt(f,t,-e*.36)),S(pt(f,t+l*.55,-e*.36))],false);g.lineWidth=2.4;g.stroke();poli([S(pt(f,t+l*.45,-e*.64)),S(pt(f,t+l,-e*.64))],false);g.stroke();}
    else{const D=dobraD(a),fo=abreFora(a),h=t+(D?l:0),k0=fo?-e:0,p=S(pt(f,h,k0)),q=S(pt(f,h,k0+(fo?-l:l))),b=S(pt(f,D?t:t+l,k0)),an=Math.atan2(q[1]-p[1],q[0]-p[0]),bn=Math.atan2(b[1]-p[1],b[0]-p[0]);poli([p,q],false);g.lineWidth=2.4;g.stroke();g.lineWidth=1;g.strokeStyle=on?COR.sel:'#a3a29c';g.beginPath();g.arc(...p,l*V.s,an,bn,norm((bn-an)/R)<0);g.stroke();}}
  A.pts.forEach((p,i)=>{const f=p.seg&&face(p.seg);if(!f)return;const t=p.dist==null?p.t??f.L/2:daEsq(f,p.canto,p.dist),pt=pw,s=S(pt(f,t,p.piso?vd(p,'af',0):0)),on=ehSel('pt',p.id),c=CPT(p.tipo),b=k=>{const z=pt(f,t,(p.piso?vd(p,'af',0):0)+k/V.s);return S(z);},falta=faltaPt(p);
    g.fillStyle=c;if(p.piso){g.beginPath();g.arc(...s,5,0,7);g.fill();}else{poli([S(pt(f,t-6/V.s,0)),S(pt(f,t+6/V.s,0)),S(pt(f,t+6/V.s,5/V.s)),S(pt(f,t-6/V.s,5/V.s))]);g.fill();}
    const l=k=>{const z=b(20);return[z[0]+f.u[0]*k,z[1]-f.u[1]*k];};rotulo({t:String(i+1),bola:1,de:s,cand:[b(20),l(16),l(-16),b(44),b(68),b(92)],c,falta,on,tam:13,ordem:on?-1:1.5});});
  /* no papel, cada parede leva o número que a liga à vista de frente, do lado de fora da cota */
  if(impr)for(const{o,f,fora}of linhasDeCota())if(o.s.tipo!=='vão'){const z=(k,d)=>S(pt(f,f.L*k,-fora-d/V.s));rotulo({t:'P'+nSeg(o.s.id),bola:1,cand:[z(.5,46),z(.3,46),z(.7,46)],c:'#3d3d3a',tam:13,ordem:1.4,some:f.L<200});}
  medidaAtiva(at);cantosTortos();desenhaCotas();
  /* nome do ambiente no meio, como na planta do caderno */
  if(A.chains.length&&!traco){const p=A.chains.flatMap(verts).map(S),x0=Math.min(...p.map(q=>q[0])),x1=Math.max(...p.map(q=>q[0])),y0=Math.min(...p.map(q=>q[1])),y1=Math.max(...p.map(q=>q[1])),c=[.5,.35,.65,.25].flatMap(k=>[.62,.5,.75,.38,.86].map(j=>[x0+(x1-x0)*k,y0+(y1-y0)*j,0]));
    const cx=q=>[Math.min(...q.map(a=>a[0])),Math.min(...q.map(a=>a[1])),Math.max(...q.map(a=>a[0])),Math.max(...q.map(a=>a[1]))],livre=[...A.itens.filter(o=>o.seg&&face(o.seg)).map(o=>cx(itRet(o).map(S))),...A.els.filter(e=>face(e.seg)).map(e=>cx(elRet(e).map(S))),...A.chains.flatMap(faixa).map(q=>cx(q.map(S)))];
    if(x1-x0>150)rotulo({livre,t:A.nome+(A.pd?`   PD ${A.pd}`:''),cand:c,c:'#87867f',f:null,tam:15,ordem:9,some:1,peso:550});}
  if(traco?.cota)previaCota();poeRotulos();
  tintas(A.inks,S);if(impr)return;desenhaAlcas();
  if(traco?.cota)return;
  if(traco){g.lineCap=g.lineJoin='round';if(traco.livre){g.strokeStyle=COR[tool];g.lineWidth=3;poli(traco.ps.map(S),false);g.stroke();}
    else if(traco.ret){poli(traco.ret.map(S));g.fillStyle=COR[tool]+'22';g.fill();g.strokeStyle=COR[tool];g.lineWidth=2.5;g.stroke();const v=traco.v,f=traco.seg.f;if(v.b-v.a>60){cotaF(f,v.a,v.b,v.p+16/V.s,String(v.b-v.a),COR[tool],{on:true});cotaT(S(pt(f,v.b,0)),S(pt(f,v.b,v.p)),String(v.p),COR[tool],{on:true});poeRotulos();}}
    else if(traco.ps){g.strokeStyle=tool==='caneta'?cor:COR.sel;g.lineWidth=tool==='caneta'?2.6:4;poli(traco.ps.map(S),false);g.stroke();}}
}
function previaCota(){const T=foto?SF:S,a=T(traco.a.p),b=T(traco.b.p);if(dist(a,b)<4)return;cotaT(a,b,foto?'medir':'≈ '+Math.round(dist(traco.a.p,traco.b.p)),COR.sel,{on:true,ordem:-4});for(const q of[traco.a,traco.b])if(q.r){g.beginPath();g.arc(...T(q.p),7,0,7);g.strokeStyle=COR.sel;g.lineWidth=2;g.stroke();}}
/* canto fora de esquadro ganha o ângulo escrito, para saltar aos olhos na planta */
function cantosTortos(){for(const c of A.chains){const v=verts(c),n=c.segs.length;for(let i=c.closed?0:1;i<n;i++){const a=c.segs[(i-1+n)%n],s=c.segs[i],q=s.nom!=null||a.nom!=null?norm(s.ang-a.ang-nomDe(s)+nomDe(a)):s.esq!=null?1:0;if(Math.abs(Math.tan(q*R))*600<1.5)continue;const p=S(v[i]),u=dirv(s.ang),w=dirv(a.ang+180),m=[u[0]+w[0],u[1]+w[1]],L=Math.hypot(...m)||1,sg=interno(c,i)>180?-1:1,x=k=>[p[0]+m[0]/L*k*sg,p[1]-m[1]/L*k*sg,0];rotulo({t:pf(interno(c,i))+'°',cand:[x(34),x(50),x(66)],c:'#c22a21',f:'#ffffffe6',tam:13,ordem:1.2,some:true});}}}
/* pedra com contorno livre: cada lado tem letra e medida */
function rotulosForma(e,at){const F=e.forma,q=elRet(e).map(S),on=ehSel('el',e.id)||arr?.e===e||sel?.t==='canto'&&sel.id===e.id,L=lados(e),cx=q.reduce((t,p)=>soma(t,p,1/q.length),[0,0]);
  L.forEach(({s,i,par})=>{const a=q[i],b=q[(i+1)%q.length],l=dist(a,b),ativo=on&&at==='l'+i;if(l<4||!on&&(par||l<46))return;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-u[1],u[0]];if(dentroPoli(q,soma(m,n,3)))n=[-n[0],-n[1]];const v=ativo&&buf!==null?buf||'…':s.med?String(Math.round(s.len)):arr?'≈ '+Math.round(s.len):'medir',ang=Math.atan2(u[1],u[0])/R;
    if(ativo){const k=par?-16:16;cotaT(soma(a,n,k),soma(b,n,k),`${letra(i)}: ${v}`,COR.sel,{on:true,ordem:-2,falta:!s.med&&!buf&&!arr,n});return;}
    const lado=k=>[...soma(m,n,k),l>60?ang:0];rotulo({t:on?`${letra(i)} ${v}`:v,cand:on?[lado(-13),lado(13),lado(-30),lado(30)]:[lado(-12),lado(12),lado(-28)],c:s.med||arr?COR[e.tipo]:FALTA.c,f:s.med||arr?'#ffffffe0':FALTA.f,tam:13,ordem:on?-.5:4,some:!on&&s.med});});}
/* a medida que está sendo digitada aparece destacada no desenho */
function medidaAtiva(k){if(sel?.t==='canto'||/^l\d/.test(k||''))return;if(!sel||sel.t==='seg'||!k)return;const o=obj(sel),f=o&&o.seg&&face(o.seg);if(!f)return;
  const v=valor(k),t=buf!==null?buf||'…':v==null?'medir':String(Math.round(v*10)/10).replace('.',','),x={on:true,ordem:-2,falta:v==null&&!buf},c=COR.sel,E=o.canto!=='D';
  const h=(a,b,p)=>cotaF(f,a,b,p,t,c,x),vz=(q,a,b)=>cotaT(S(pt(f,q,a)),S(pt(f,q,b)),t,c,x);
  if(sel.t==='el'){const d=daEsq(f,o.canto,o.de||0,o.c||0);if(k==='c')h(d,d+o.c,o.p+20/V.s);else if(k==='p')vz(d+o.c*.5,0,o.p);else if(k==='de'&&o.de>0)E?h(0,d,o.p*.5):h(d+o.c,f.L,o.p*.5);}
  else if(sel.t==='pt'){const q=o.dist==null?o.t??f.L/2:daEsq(f,o.canto,o.dist);if(k==='dist')E?h(0,q,44/V.s+(o.piso?vd(o,'af',0):0)):h(q,f.L,44/V.s+(o.piso?vd(o,'af',0):0));else if(k==='af'&&vd(o,'af',0))vz(q,0,vd(o,'af',0));}
  else if(sel.t==='ab'){const l=vd(o,'larg',800),q=tAb(o,f,l),p_=30/V.s,cz=(a,b,k_)=>{const on=k===k_;if(!on&&o[k_]==null)return;cotaF(f,a,b,p_,on?t:pf(o[k_]),on?c:'#5f5e59',on?x:{ordem:-1});};cz(0,q,E?'dist':'dist2');cz(q+l,f.L,E?'dist2':'dist');cz(q,q+l,'larg');
    if(k==='livre'){const z=folhaAberta(o);if(z){const fim=soma(z.q,z.d,z.L!=null?Math.max(1,z.L):o.livre||600);cotaT(S(z.q),S(fim),buf!==null||v!=null?t:z.L!=null?'≈ '+Math.round(z.L):t,c,x);}}}
  else if(sel.t==='it'){const b=itCaixa(o);if(!b)return;const m=(b.t0+b.t1)/2,c_c=b.c.c;if(k==='larg')h(b.t0,b.t1,b.k1+18/V.s);else if(k==='prof')vz(b.c.cort?m:b.t1+14/V.s,b.k0,b.k1);else if(k==='dist')E?h(0,c_c?m:b.t0,(b.k0+b.k1)/2):h(c_c?m:b.t1,f.L,(b.k0+b.k1)/2);else if(k==='af')vz(m,0,c_c?(b.k0+b.k1)/2:b.k0);}
  else if(o.tipo==='Furo redondo'){const z=cubaRet(o);if(!z)return;const m=soma(soma([0,0],z.q[0],.5),z.q[2],.5),q=(m[0]-f.a[0])*f.u[0]+(m[1]-f.a[1])*f.u[1],p=(m[0]-f.a[0])*f.n[0]+(m[1]-f.a[1])*f.n[1],d=o.larg||100;if(k==='larg')h(q-d/2,q+d/2,p);else if(k==='dist')E?h(0,q,p):h(q,f.L,p);else vz(q,0,p);}
  else if(!ehFuro(o)){const z=cubaPos(o);if(!z)return;const P_=(a,b)=>S(pt(f,z.d+a,b)),mx=z.x+z.l/2,my=(z.y0+z.y1)/2,cz=(k_,a,b)=>{const on=k===k_;if(!on&&o[k_]==null)return;cotaT(a,b,on?t:pf(o[k_]),on?c:'#5f5e59',on?x:{ordem:-1});};
    const yl=passaC(o)?z.y0+z.p*.25:z.y1-z.p*.2;cz('larg',P_(z.x,yl),P_(z.x+z.l,yl));cz('prof',P_(z.x+z.l*.78,z.y0),P_(z.x+z.l*.78,z.y1));cz('dE',P_(z.B.x0,my),P_(z.x,my));cz('dD',P_(z.x+z.l,my),P_(z.B.x1,my));{const xf=passaC(o)?z.x+z.l*.2:mx;cz('dF',P_(xf,z.y1),P_(xf,z.B.y1));};cz('dT',P_(mx,z.B.y0),P_(mx,z.y0));}
  else{const z=cubaRet(o);if(!z)return;const l=dist(z.q[0],z.q[1]),q=o.dist==null?o.t-l/2:daEsq(f,o.canto,o.dist,l),p0=(z.q[0][0]-f.a[0])*f.n[0]+(z.q[0][1]-f.a[1])*f.n[1],p1=(z.q[2][0]-f.a[0])*f.n[0]+(z.q[2][1]-f.a[1])*f.n[1];
    if(k==='larg')h(q,q+l,(p0+p1)/2);else if(k==='prof')vz(q+l/2,p0,p1);else if(k==='dist')E?h(0,q,(p0+p1)/2):h(q+l,f.L,(p0+p1)/2);else o.par?vz(q+l/2,0,p0):vz(q+l/2,p1,z.e.p);}}
function tintas(l,T){g.lineCap=g.lineJoin='round';for(const k of l){g.strokeStyle=k.cor;g.lineWidth=2.6;poli(k.ps.map(T),false);g.stroke();}}
function desenhaFoto(){if(!impr){g.fillStyle='#1f1e1d';g.fillRect(0,0,W,H);}const im=imgs[foto.id];if(im?.complete){const o=SF([0,0]);g.drawImage(im,...o,foto.w*VF.s,foto.h*VF.s);}
  desenhaCotas();if(traco?.cota)previaCota();poeRotulos();
  tintas(foto.inks,SF);if(traco?.ps){g.strokeStyle=cor;g.lineWidth=2.6;poli(traco.ps.map(SF),false);g.stroke();}
  A.pts.forEach((p,i)=>{if(p.foto!==foto.id)return;const s=SF([p.fx*foto.w,p.fy*foto.h]),on=ehSel('pt',p.id),c=CPT(p.tipo);g.beginPath();g.arc(...s,on?14:11,0,7);g.strokeStyle='#fff';g.lineWidth=6;g.stroke();g.strokeStyle=on?COR.sel:c;g.lineWidth=3.5;g.stroke();
    /* mesma escrita da medição à mão: distância com seta para o canto, altura embaixo */
    const e=p.canto!=='D',k=on&&campos()[fi]?.k,val=q=>k===q&&buf!==null?buf||'…':p[q]??'medir',t1=impr?`${val('dist')} da ${e?'esq.':'dir.'}`:(e?'← ':'')+val('dist')+(e?'':' →'),t2=String(val('alt')),y=s[1]+34;g.font=`650 18px ${FONTE}`;const w=Math.max(g.measureText(t1).width,g.measureText(t2).width)+24;
    g.fillStyle='#fff';g.shadowColor='#0008';g.shadowBlur=10;g.shadowOffsetY=2;g.beginPath();g.roundRect(s[0]-w/2,y-15,w,54,10);g.fill();g.shadowColor='transparent';if(on){g.strokeStyle=COR.sel;g.lineWidth=3;g.stroke();}
    texto(t1,s[0],y,p.dist==null?FALTA.c:'#141413',18,0,null);g.strokeStyle='#d3d1c9';g.lineWidth=1.2;poli([[s[0]-w/2+9,y+12],[s[0]+w/2-9,y+12]],false);g.stroke();texto(t2,s[0],y+25,p.alt==null?FALTA.c:'#141413',18,0,null);});}
function alvoDaVista(){const z=util(),w=W-z.l-z.r,h=H-z.t-z.b;
  if(foto){const k=Math.max(.02,Math.min(w/foto.w,h/foto.h));return{s:k,x:-(z.l+(w-foto.w*k)/2)/k,y:-(z.t+(h-foto.h*k)/2)/k};}
  if(elev){const f=face(elev);if(!f)return null;const pd=A.pd||2600,m=impr?46:innerWidth>900?70:40,s=Math.max(.02,Math.min(1,(w-2*m)/(f.L+240),(h-2*m+10)/(pd+180)));return{s,x:f.L/2-(z.l+w/2)/s,y:(pd-60)/2+(z.t+h/2)/s};}
  const p=[...A.chains.flatMap(verts)];if(!p.length)return null;const x=p.map(q=>q[0]),y=p.map(q=>q[1]),a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y),m=impr?96:innerWidth>900?74:58,s=Math.min(.6,Math.max(.02,(w-2*m)/Math.max(b-a,300)),Math.max(.02,(h-2*m)/Math.max(d-c,300)));
  return{s,x:(a+b)/2-(z.l+w/2)/s,y:(c+d)/2+(z.t+h/2)/s};}
/* a folha só anda quando o cartão cobre o desenho, e nunca se a pessoa já escolheu onde olhar */
let mexeu=false,espaco='';
function reenquadra(){const u=util(),k=[elev,foto?.id,u.l,u.r,Math.round(u.b/40)].join();if(k===espaco)return;const era=espaco.split(',')[0];espaco=k;if(!mexeu&&!dePerto&&!tri&&!verFotos&&!verLista&&W&&(era!==String(elev??'')||!cabe()))enquadra(era===String(elev??''));}
let voo=0;function enquadra(suave=false){mexeu=false;const v=alvoDaVista();if(v){dePerto=false;voa(v,suave);}}
function voa(v,suave=true){const a=foto?VF:V;cancelAnimationFrame(voo);
  if(!suave||matchMedia('(prefers-reduced-motion:reduce)').matches){Object.assign(a,v);return;}
  const i={...a},t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/280),e=1-(1-k)**4;a.s=i.s*(v.s/i.s)**e;for(const q of['x','y'])a[q]=i[q]+(v[q]-i[q])*e;desenha();if(k<1)voo=requestAnimationFrame(f);};voo=requestAnimationFrame(f);}
/* se o que foi escolhido está fora da folha visível, a folha anda até ele */
function cabe(){const z=util(),f=elev&&face(elev);return(f?[[0,0],[f.L,A.pd||2600]]:A.chains.flatMap(verts)).map(S).every(p=>p[0]>z.l+34&&p[0]<W-z.r-34&&p[1]>z.t+30&&p[1]<H-z.b-20);}
/* peça com muitos lados aparece de perto, para as letras e as alças não se cobrirem; ao fechar, a folha volta */
let dePerto=false;
function chegaPerto(e){const q=elRet(e),x=q.map(p=>p[0]),y=q.map(p=>p[1]),a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y),z=util(),w=W-z.l-z.r,h=H-z.t-z.b,s=Math.max(.02,Math.min(1.2,(w-130)/Math.max(b-a,200),(h-110)/Math.max(d-c,200)));if(s<V.s*1.25)return false;dePerto=true;voa({s,x:(a+b)/2-(z.l+w/2)/s,y:(c+d)/2+(z.t+h/2)/s});return true;}
function mostraSel(){if(foto||!W||verFotos||tri)return;if(elev){const o=sel&&obj(sel),v=sel?.t==='seg'?sel.id:sel?.t==='cota'?(o.v===elev?elev:null):o?.seg;if(sel&&v&&v!==elev&&face(v)){const s=sel;vaiFrente(v);sel=s;tudo();}return;}if(sel?.t==='el'&&obj(sel)?.forma&&obj(sel).forma.segs.length>4&&!dePerto&&chegaPerto(obj(sel)))return;if(!sel&&dePerto){dePerto=false;return enquadra(true);}if((!sel&&geral||sel?.t==='seg'&&tool==='parede')&&!cabe())return enquadra(true);if(!sel)return;if(sel.t==='canto')return;const o=obj(sel),f=face(sel.t==='seg'?o.id:o?.seg);if(!f)return;const t=sel.t==='seg'?f.L/2:sel.t==='pt'?(o.dist==null?o.t??f.L/2:daEsq(f,o.canto,o.dist)):f.L/2,p=S(pt(f,t)),z=util();
  if(p[0]<z.l+20||p[0]>W-z.r-10||p[1]<z.t+20||p[1]>H-z.b-20){V.x+=(p[0]-(z.l+(W-z.l-z.r)/2))/V.s;V.y+=(p[1]-(z.t+(H-z.t-z.b)/2))/V.s*-1;redesenha();}}

