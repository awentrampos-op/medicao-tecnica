"use strict";
const $=i=>document.getElementById(i), R=Math.PI/180;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let nid=Date.now(); const id=()=>'i'+(nid++).toString(36);
const COR={parede:'#141413',pedra:'#c22a21',viga:'#1f6fd0',base:'#6b6a64',gesso:'#7b4fa3',cota:'#1f6fd0',sel:'#141413'};

/* ---------------- dados ---------------- */
const novoAmb=nome=>({id:id(),nome,pd:null,esp:150,S:null,H:null,F:null,vigaRef:'piso',chains:[],els:[],pts:[],abs:[],cubas:[],inks:[],fotos:[],itens:[],cotas:[],obs:'',porBaixo:true});
/* medição guardada por uma versão antiga ganha o que ela ainda não tinha */
const arruma=a=>{for(const k of['chains','els','pts','abs','cubas','inks','fotos','itens','cotas'])a[k]??=[];a.obs??='';
  /* H e saia próprios de uma pedra; a marca faz a medição já entregue pedir nova entrega, com a pedra na altura certa */
  for(const e of a.els)if(e.tipo==='pedra'){if(e.so==null&&(e.H!=null||e.S!=null))e.so=true;}a.porBaixo=true;return a;};
let M={cliente:'',ambs:[novoAmb('Cozinha')]}, iA=0, imgs={};
let A=M.ambs[0], sel=null, fi=0, buf=null, tool='parede', elev=null, tri=false, armado=null, cor='#1f6fd0', foto=null, verFotos=false;
let V={x:-600,y:3600,s:.16}, VF={x:0,y:0,s:1}, passado=[], futuro=[];
const marca=()=>{passado.push(JSON.stringify(A));if(passado.length>80)passado.shift();futuro=[];};
/* desfazer nunca leva uma foto embora */
const trocaA=j=>{const fs=A.fotos;A=M.ambs[iA]=arruma(JSON.parse(j));for(const f of fs)if(!A.fotos.some(x=>x.id===f.id))A.fotos.push(f);if(elev&&!achaSeg(elev))elev=segs()[0]?.s.id||null;if(foto)foto=A.fotos.find(f=>f.id===foto.id)||null;if(sel&&!obj(sel))sel=null;buf=null;};

/* ---------------- geometria ---------------- */
const segs=()=>A.chains.flatMap(c=>c.segs.map((s,i)=>({s,c,i})));
const achaSeg=i=>segs().find(o=>o.s.id===i);
const nSeg=i=>segs().findIndex(o=>o.s.id===i)+1;
const verts=c=>{let x=c.x,y=c.y,v=[[x,y]];for(const s of c.segs){x+=s.len*Math.cos(s.ang*R);y+=s.len*Math.sin(s.ang*R);v.push([x,y]);}return v;};
const area=v=>{let a=0;v.forEach((p,i)=>{const q=v[(i+1)%v.length];a+=p[0]*q[1]-q[0]*p[1];});return a/2;};
/* o ambiente fica à direita de quem anda no sentido do desenho? */
function direita(c){
  const v=verts(c);let a=area(v),r;
  if(Math.abs(a)>2e4)r=a<0;
  else{const o=A.chains.filter(k=>k!==c).flatMap(verts);r=true;
    if(o.length){const m=o.reduce((t,p)=>[t[0]+p[0]/o.length,t[1]+p[1]/o.length],[0,0]),p=v[0],q=v[v.length-1];
      r=(q[0]-p[0])*(m[1]-p[1])-(q[1]-p[1])*(m[0]-p[0])<0;}}
  return c.flip?!r:r;}
/* parede vista de dentro: E = canto esquerdo, D = canto direito */
function face(sid){const o=achaSeg(sid);if(!o)return null;const v=verts(o.c),dir=direita(o.c);
  const a=dir?v[o.i]:v[o.i+1],b=dir?v[o.i+1]:v[o.i],L=o.s.len,u=[(b[0]-a[0])/L,(b[1]-a[1])/L];
  return{a,b,u,n:[u[1],-u[0]],L,o};}
const pt=(f,d,p=0)=>[f.a[0]+f.u[0]*d+f.n[0]*p,f.a[1]+f.u[1]*d+f.n[1]*p];
const daEsq=(f,k,d,larg=0)=>k==='D'?f.L-d-larg:d;
const ret=(f,d,c,p0,p1)=>[pt(f,d,p0),pt(f,d+c,p0),pt(f,d+c,p1),pt(f,d,p1)];
const elRet=e=>{const f=face(e.seg);if(f&&e.forma){const d=daEsq(f,e.canto,e.de||0,e.c);return verts(e.forma).slice(0,-1).map(q=>pt(f,d+q[0],q[1]));}return f&&ret(f,daEsq(f,e.canto,e.de||0,e.c||0),e.c||0,0,e.p||0);};
const norm=a=>{a=((a+180)%360+360)%360-180;return a===-180?180:a;};
const orto=a=>Math.abs(norm(a*2)/2)%90<.01||Math.abs(Math.abs(norm(a*2)/2)-90)<.01;

/* trechos ainda não medidos se ajeitam para o desenho fechado continuar fechado; medida digitada nunca muda */
function ajeita(c){ if(!c.closed)return;
  for(const eixo of[0,1]){const v=verts(c),d=v[0][eixo]-v[v.length-1][eixo];if(Math.abs(d)<1)continue;
    const l=c.segs.filter(s=>!s.med&&Math.abs(eixo?Math.sin(s.ang*R):Math.cos(s.ang*R))>.99).sort((a,b)=>b.len-a.len);
    for(const s of l){const sg=Math.sign(eixo?Math.sin(s.ang*R):Math.cos(s.ang*R)),n=s.len+d*sg;if(n>=50){s.len=n;break;}}}}
const fresta=c=>{if(!c.closed)return 0;const v=verts(c),q=v[v.length-1];return Math.hypot(q[0]-c.x,q[1]-c.y);};

function rdp(p,e){if(p.length<3)return p;const a=p[0],b=p[p.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9;let m=0,k=0;
  p.forEach((q,i)=>{const d=L<1e-6?Math.hypot(q[0]-a[0],q[1]-a[1]):Math.abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1]))/L;if(d>m){m=d;k=i;}});
  return m>e?[...rdp(p.slice(0,k+1),e).slice(0,-1),...rdp(p.slice(k),e)]:[a,b];}
/* traço à mão -> paredes retas */
function tracoParede(ps){
  const px=1/V.s; if(ps.length<2)return;
  /* começou e terminou numa parede que já existe: é um dente, um chanfro ou uma correção */
  for(const c of A.chains){const v=verts(c),z=v[v.length-1],p0=ps[0],p1=ps[ps.length-1],ponta=q=>!c.closed&&(dist(q,v[0])<22*px||dist(q,z)<22*px),a=naCadeia(c,p0,20*px),b=naCadeia(c,p1,20*px);
    if(a&&b&&!(ponta(p0)&&ponta(p1))&&!(ponta(p0)&&c.segs.length<2)&&dist(p0,p1)>12*px&&Math.max(...ps.map(q=>naCadeia(c,q,1e9).d))>10*px){marca();const ar=arcoDoTraco(ps,px);
      if(ar){const f=face(c.segs[a.i].id),k=(ar.meio[0]-f.a[0])*f.n[0]+(ar.meio[1]-f.a[1])*f.n[1];if(redesenhaParede(c,a,b,ps,px,(P,Q)=>[{ang:norm(Math.atan2(Q[1]-P[1],Q[0]-P[0])/R),len:dist(P,Q),x:{cur:k>0?'d':'f',flD:ar.fl}}])){const s=c.segs.find(s=>s.cur&&s.flD===ar.fl&&!s.med)||c.segs.find(s=>s.cur&&s.flD===ar.fl);if(s)sel={t:'seg',id:s.id};return;}}
      else if(redesenhaParede(c,a,b,ps,px))return;}}
  const arco=arcoDoTraco(ps,px),rt=arco?{laco:false}:retas(ps,0,px),laco=rt.laco,l=arco?[{...parede_(arco.ang,arco.len),flD:arco.fl}]:rt.l.map(s=>parede_(s.ang,Math.max(50,s.len)));
  if(!l.length)return; marca();
  const perto=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<28*px, ini=ps[0],fim=ps[ps.length-1];
  let c=null;
  for(const k of A.chains){if(k.closed)continue;const v=verts(k),z=v[v.length-1];
    if(perto(ini,z)){k.segs.push(...l);c=k;break;}
    if(perto(ini,v[0])){const r=l.map(s=>({...s,ang:norm(s.ang+180)})).reverse();k.segs=[...r,...k.segs];k.x=v[0][0]-r.reduce((t,s)=>t+s.len*Math.cos(s.ang*R),0);k.y=v[0][1]-r.reduce((t,s)=>t+s.len*Math.sin(s.ang*R),0);c=k;break;}}
  if(!c){c={id:id(),x:Math.round(ini[0]/50)*50,y:Math.round(ini[1]/50)*50,closed:false,segs:l};
    /* começa encostado numa parede existente */
    let m=22*px;for(const o of segs()){const f=face(o.s.id),t=(ini[0]-f.a[0])*f.u[0]+(ini[1]-f.a[1])*f.u[1],d=Math.abs((ini[0]-f.a[0])*f.n[0]+(ini[1]-f.a[1])*f.n[1]);if(t>0&&t<f.L&&d<m){m=d;[c.x,c.y]=pt(f,t);}}
    A.chains.push(c);}
  /* o lado para onde a curva foi desenhada, visto de dentro do ambiente */
  if(arco){const s=l[0],cc=c.segs.find(z=>z.id===s.id),dir=c.dir??direita(c),vira=Math.abs(norm(cc.ang-arco.ang))>90,naEsq=vira?!arco.esq:arco.esq;cc.cur=naEsq===!dir?'d':'f';}
  if(c.segs.length>2){const v=verts(c),z=v[v.length-1];if(perto(fim,v[0])||perto(z,v[0])||laco&&c.segs===l){c.closed=true;
    /* a mão raramente fecha no ponto exato: o risquinho que sobra no canto não é parede */
    const maior=Math.max(...c.segs.map(s=>s.len)),sobra=s=>!s.med&&l.includes(s)&&c.segs.length>3&&s.len<Math.min(60*px,maior*.14);while(sobra(c.segs[c.segs.length-1]))c.segs.pop();while(sobra(c.segs[0])){const s=c.segs.shift();c.x+=s.len*Math.cos(s.ang*R);c.y+=s.len*Math.sin(s.ang*R);}
    const p=c.segs[0],u=c.segs[c.segs.length-1];if(p!==u&&Math.abs(norm(p.ang-u.ang))<1&&!p.med&&!u.med){c.x-=u.len*Math.cos(u.ang*R);c.y-=u.len*Math.sin(u.ang*R);p.len+=u.len;c.segs.pop();}
    ajeita(c);}}
  sel={t:'seg',id:(l.find(s=>c.segs.includes(s))||c.segs[0]).id};fi=0;buf=null;}

function segPerto(p,lim=60/V.s,dentro=false){let m=lim,r=null;for(const o of segs()){const f=face(o.s.id),t=(p[0]-f.a[0])*f.u[0]+(p[1]-f.a[1])*f.u[1],k=(p[0]-f.a[0])*f.n[0]+(p[1]-f.a[1])*f.n[1]-hc(f,t);
  const d=t<0?Math.hypot(t,k):t>f.L?Math.hypot(t-f.L,k):Math.abs(k);if(d<m){m=d;r={f,t:Math.max(0,Math.min(f.L,t)),k,sid:o.s.id};}}return r;}
const pedraEm=(sid,t)=>A.els.find(e=>{if(e.tipo!=='pedra'||e.seg!==sid)return false;const f=face(sid),d=daEsq(f,e.canto,e.de||0,e.c||0);return t>=d-1&&t<=d+(e.c||0)+1;});
const pedraSob=p=>{for(const e of A.els)if(e.tipo==='pedra'){const f=face(e.seg);if(!f)continue;if(e.forma&&!dentroPoli(elRet(e),p))continue;const t=(p[0]-f.a[0])*f.u[0]+(p[1]-f.a[1])*f.u[1],k=(p[0]-f.a[0])*f.n[0]+(p[1]-f.a[1])*f.n[1],d=daEsq(f,e.canto,e.de||0,e.c||0);if(t>=d&&t<=d+e.c&&(e.forma||k>=0&&k<=e.p))return{e,f,t,k};}return null;};

/* ---------------- objetos e campos ---------------- */
const LST={el:'els',pt:'pts',ab:'abs',cuba:'cubas',it:'itens',cota:'cotas'};
let maisMed=false; /* esquadro, prumo e nível abertos no cartão */
const obj=s=>!s?null:s.t==='seg'?achaSeg(s.id)?.s:s.t==='canto'?donoCanto(s)&&{id:s.id}:A[LST[s.t]].find(o=>o.id===s.id);
const c_=(k,l,x={})=>({k,l,...x});
const seta=o=>o.canto==='D'?'até o canto direito':'até o canto esquerdo';
function campos(){
  if(!sel)return[c_('pd','Pé-direito'),...(A.els.some(e=>e.tipo==='pedra')?[c_('H','H, do piso até embaixo da pedra'),c_('S','S, altura da saia'),c_('F','F, altura do frontão',{o:1})]:[]),c_('esp','Espessura das paredes')];
  const o=obj(sel);if(!o)return[];
  if(sel.t==='seg'){const l=[c_('len',curvo(o)?'Corda, em linha reta de ponta a ponta':'Comprimento')];if(curvo(o))l.push(c_('fl','Flecha, da corda até o meio da curva',o.raio?{o:1}:{}),c_('raio','Raio, se for mais fácil que a flecha',{o:1}));if(o.tipo==='guarda'){if(o.gc!=='so')l.push(c_('alt','Altura do guarda-corpo'));if(o.gc==='vetro'||o.gc==='so')l.push(c_('altT','Do piso até o trilho de cima',{o:1}));l.push(c_('esp','Espessura',{o:1}));}if(!orto(nomDe(o)))l.push(c_('h','Na horizontal',{o:1}),c_('v','Na vertical',{o:1}));if(o.tipo==='mureta')l.push(c_('alt','Altura da mureta'),c_('esp','Espessura',{o:1}));if(o.rod&&o.tipo!=='vão')l.push(c_('rodH','Altura do rodapé'),c_('rodE','Espessura do rodapé',{o:1}));if(maisMed&&o.tipo!=='vão')l.push(c_('lenB','Comprimento rente ao piso',{o:1}),c_('lenT','Comprimento rente ao teto',{o:1}),c_('prumo','Fora de prumo, do piso ao teto',{o:1}),c_('barr','Barriga da parede',{o:1}),c_('pdE','Pé-direito na ponta esquerda',{o:1}),c_('pdD','Pé-direito na ponta direita',{o:1}));return l;}
  if(sel.t==='canto'){const d=donoCanto();return d&&!d.e&&(d.c.closed||sel.i>0&&sel.i<d.c.segs.length)?[c_('ed','Diagonal entre as duas marcas',{o:1}),c_('ea',`Marca na parede ${nSeg(d.c.segs[(sel.i-1+d.c.segs.length)%d.c.segs.length].id)}`,{o:1}),c_('eb',`Marca na parede ${nSeg(d.c.segs[sel.i%d.c.segs.length].id)}`,{o:1}),c_('ang','Ângulo, em graus',{o:1})]:[];}
  if(sel.t==='it')return camposIt(o);
  if(sel.t==='cota')return[c_('val','Medida')];
  if(sel.t==='el'){const l=o.forma?[...lados(o).sort((a,b)=>a.par-b.par||a.i-b.i).map(({i,par})=>c_('l'+i,`Lado ${letra(i)}${par?', na parede':''}`)),...(o.k0>1?[c_('k0','Distância até a parede')]:[]),c_('de','Distância '+seta(o))]:[c_('c','Comprimento'),c_('p','Profundidade'),c_('de','Distância '+seta(o))];if(o.tipo==='viga')l.push(c_('alt',A.vigaRef==='pedra'?'Vão entre pedra e viga':'Altura do piso até a viga'));if(o.tipo==='gesso')l.push(c_('alt',o.ref==='t'?'Quanto o rebaixo desce do teto':'Do piso até embaixo do rebaixo'));if(o.tipo==='pedra'){l.push(c_('H','H, do piso até embaixo da pedra'),c_('S','S, altura da saia'),c_('F','F, altura do frontão',{o:1}));if(hsf(o,'F'))l.push(c_('Fe','Espessura do frontão',{o:1}));}if(o.tipo==='base')l.push(c_('alt','Altura da base'));if(maisMed&&!noTeto(o)){const b=o.tipo==='pedra'?'por baixo da pedra':'';l.push(c_('hE',`Do piso${b&&' até embaixo'}, na ponta esquerda`,{o:1}),c_('hD',`Do piso${b&&' até embaixo'}, na ponta direita`,{o:1}),c_('hT',`Do piso${b&&' até embaixo'}, no fundo, junto à parede`,{o:1}));}return l;}
  if(sel.t==='pt'){const l=[c_('dist','Distância '+seta(o)),c_('alt',o.piso?'Altura da espera, a partir do piso':'Altura do piso')];if(o.piso)l.push(c_('af','Da parede até o centro'));return l;}
  if(sel.t==='ab')return[c_('dist','Distância '+seta(o),o.dist2!=null&&o.larg?{o:1}:{}),c_('larg','Largura'),c_('alt','Altura'),...(o.tipo.startsWith('Janela')?[c_('peit','Peitoril')]:[]),c_('dist2','Distância '+seta({canto:o.canto==='D'?'E':'D'}),{o:1}),...(ehGiro(o)?[c_('livre','Da porta aberta até a parede da frente',{o:1})]:[])];
  if(!ehFuro(o))return camposCuba(o);
  if(o.tipo==='Furo redondo')return[c_('larg','Diâmetro do furo'),c_('dist',`Do centro ${seta(o)}`),c_('frente','Do centro até a parede')];
  return[c_('larg','Largura do recorte'),c_('prof','Profundidade do recorte'),c_('dist','Distância '+seta(o)),c_('frente',`Da ${o.par?'parede':'borda da frente'} até ${o.tipo==='Recorte'?'o recorte':'a cuba'}`)];}
function valor(k){const o=sel?obj(sel):A;if(!o)return null;
  if(sel?.t==='seg'){if(k==='len')return o.med?o.len:null;if(k==='h')return o.med||o.comp?Math.abs(o.len*Math.cos(o.ang*R)):null;if(k==='v')return o.med||o.comp?Math.abs(o.len*Math.sin(o.ang*R)):null;}
  if(sel?.t==='canto'){const s=segCanto();return k==='ang'?anguloCanto():s?s[k]??({ea:600,eb:800}[k]??null):null;}
  if(sel?.t==='el'&&/^l\d/.test(k)){const l=o.forma?.segs[k.slice(1)];return l?.med?l.len:null;}
  if(sel?.t==='el'&&['c','p','de'].includes(k)&&!o.ok?.[k])return null;if(sel?.t==='el'&&o.tipo==='pedra'&&'HSF'.includes(k))return hsf(o,k);
  return o[k];}
/* valor que saiu de conta, não da trena */
const deConta=k=>{const o=sel&&obj(sel);return sel?.t==='seg'?k==='len'&&!!o.calc:sel?.t==='it'?k==='dist'&&!!o.naCuba:sel?.t==='el'&&/^l\d/.test(k)&&!!o.forma?.segs[k.slice(1)]?.calc;};
function grava(k,n){const o=sel?obj(sel):A;if(!o)return;marca();
  if(sel?.t==='canto'){const s=segCanto();if(!s)return;if(k==='ang'){delete s.ed;if(n>5&&n<355&&n!==180)medeCanto(n);else if(n==null){delete s.esq;esquadraTudo();}return;}
    if(!(n>0)){delete s[k];if(k==='ed'){delete s.esq;esquadraTudo();}return;}s[k]=n;const a=s.ea??600,b=s.eb??800,d=s.ed;if(d>0){const c=(a*a+b*b-d*d)/(2*a*b);if(Math.abs(c)>=1)return avisa('Essa diagonal não fecha com as duas marcas. Confira.');const g=Math.acos(c)/R;medeCanto(interno(donoCanto().c,sel.i,nomDe)>180?360-g:g);}return;}
  if(['c','p','larg','prof','alt','pd','S','H','F','Fe','fl','raio','altT','hE','hD','hT','rodH','rodE'].includes(k)&&n!=null&&!(n>0))return avisa('Essa medida precisa ser maior que zero.');
  if(sel?.t==='cota'){o.val=n>0?n:null;esquadraTudo();return;}
  if(sel?.t==='el'&&/^l\d/.test(k)){const l=o.forma.segs[k.slice(1)];if(n>0){l.len=n;l.med=true;l.calc=false;}else l.med=l.calc=false;const era=o.forma.segs.map(s=>orto(s.ang));acerta(o);const i=o.forma.segs.findIndex((s,j)=>era[j]&&!orto(s.ang));if(i>=0)avisa(`O lado ${letra(i)} ficou inclinado para as medidas fecharem. Confira.`);return;}
  if(sel?.t==='el'&&k==='k0'){if(n>=0)o.forma.y+=n-(o.k0||0);return acerta(o);}
  if(sel?.t==='seg'){const c=achaSeg(sel.id).c;
    if(k==='len'){if(n==null){o.med=o.calc=false;contas(c);return esquadra(c);}if(!(n>0))return avisa('Essa medida precisa ser maior que zero.');const novo=!c.segs.some(s=>s.med),r=n/o.len;
      if(o.comp){const cat=o.comp.k==='h'?Math.cos(o.ang*R)*o.len:Math.sin(o.ang*R)*o.len;if(Math.abs(cat)<n)diag(o,n,o.comp.k,Math.abs(cat));}
      const lg=(c.ligs||[]).some(g=>g.ids.includes(o.id));o.len=n;o.med=true;o.calc=false;contas(c);if(novo&&!lg)for(const s of c.segs)if(s!==o)s.len=Math.max(50,s.len*r);
      ajeita(c);esquadra(c);if(novo&&!lg&&(r>1.6||r<.6))enquadra();}
    else if(k==='h'||k==='v'){if(!(n>0))return;
      if(o.med&&n<o.len){diag(o,o.len,k,n);o.comp={k};}
      else if(!o.med){const w=k==='h'?'v':'h';if(o.comp&&o.comp.k===w){const m=Math.abs(o.len*(w==='h'?Math.cos(o.ang*R):Math.sin(o.ang*R)));const L=Math.hypot(n,m);diag(o,L,k,n);o.med=true;}
        else{o.len=n/Math.abs(k==='h'?Math.cos(o.ang*R):Math.sin(o.ang*R));o.comp={k};}}
      ajeita(c);esquadra(c);}
    else{o[k]=n;if(n!=null&&(k==='fl'||k==='raio'))delete o[k==='fl'?'raio':'fl'];if(k==='fl'&&n>o.len/2)avisa('A flecha não passa da metade da corda. Confira.');}
  }else if(sel?.t==='el'&&o.tipo==='pedra'&&'HSF'.includes(k)){(o.so?o:A)[k]=n;
  }else{if(sel?.t==='it'&&k==='dist')delete o.naCuba;o[k]=n;if(sel?.t==='el'&&['c','p','de'].includes(k))(o.ok??={})[k]=true;}}
/* ajusta o ângulo do chanfro pelo total e um dos catetos, sem mudar o quadrante */
function diag(o,L,k,n){const sx=Math.sign(Math.cos(o.ang*R)),sy=Math.sign(Math.sin(o.ang*R)),m=Math.sqrt(Math.max(0,L*L-n*n)),[h,v]=k==='h'?[n,m]:[m,n];o.len=L;o.ang=Math.atan2(sy*v,sx*h)/R;}
function guardaBuf(){if(buf===null)return;const f=campos()[fi],n=buf===''?null:+buf.replace(',','.');buf=null;if(f&&(n===null||isFinite(n)))if(n!==valor(f.k))grava(f.k,n);}
function ok(){const f0=fi;guardaBuf();const l=campos();if(sel?.t==='canto'||sel?.t==='cota'){geral=false;return tudo();}
  for(let i=f0+1;i<l.length;i++)if(valor(l[i].k)==null&&(!l[i].o||l[f0]?.o)){fi=i;return tudo();}
  if(sel?.t==='seg'){const t=segs(),i=t.findIndex(o=>o.s.id===sel.id),n=maisMed||elev?null:[...t.slice(i+1),...t.slice(0,i)].find(o=>!o.s.med);if((maisMed||elev)&&t[i])return tudo();sel=n?{t:'seg',id:n.s.id}:null;fi=0;if(!sel)geral=true;queueMicrotask(mostraSel);}
  else if(!sel){if(f0+1<l.length&&valor(l[f0+1].k)==null)fi=f0+1;else tocouCampo=false;}
  tudo();}
function escolhe(s){guardaBuf();trocaP=false;sel=s;const l=campos();const v=l.findIndex(f=>!f.o&&valor(f.k)==null);fi=s?Math.max(0,v):0;if(s)armado=null;buf=null;maisTipos=false;geral=false;queueMicrotask(mostraSel);}

/* ---------------- pendências ---------------- */
const faltaPt=p=>p.dist==null||p.alt==null||!!p.piso&&p.af==null;
function pend(){const p=[],ad=(txt,s)=>p.push({txt,s});
  if(!A.chains.length)return p;
  for(const o of segs()){const n=nSeg(o.s.id);if(!o.s.med)ad(`Parede ${n} sem medida`,{t:'seg',id:o.s.id});if((o.s.tipo==='mureta'||o.s.tipo==='guarda'&&o.s.gc!=='so')&&!o.s.alt)ad(`${o.s.tipo==='guarda'?'Guarda-corpo':'Mureta'} ${n} sem altura`,{t:'seg',id:o.s.id,campo:'alt'});if(curvo(o.s)&&o.s.fl==null&&!o.s.raio)ad(`Parede ${n} curva: falta a flecha`,{t:'seg',id:o.s.id,campo:'fl'});}
  for(const c of A.chains){const g=fresta(c);if(g>2&&c.segs.every(s=>s.med))ad(`As paredes não fecham: sobram ${Math.round(g)} mm. Alguma medida pode estar trocada`,{t:'seg',id:c.segs[c.segs.length-1].id});}
  for(const c of A.chains){for(const g of c.ligs||[]){const l=ligaVale(c,g);if(l&&l.every(s=>s.med&&!s.calc)){const d=folga(l,g.vec);if(d>2)ad(`Paredes ${nSeg(l[0].id)} a ${nSeg(l[l.length-1].id)}: a soma não bate com o total medido (${Math.round(d)} mm)`,{t:'seg',id:l[0].id});}}
    c.segs.forEach((s,i)=>{if(s.med&&!orto(nomDe(s))&&!s.angOk&&!s.comp&&s.esq==null&&!(i&&orto(nomDe(s)-nomDe(c.segs[i-1])))&&!(c.closed&&fresta(c)<=2&&c.segs.every(z=>z.med)))ad(`Parede ${nSeg(s.id)} inclinada: falta a medida no esquadro`,{t:'seg',id:s.id,campo:'h'});});}
  if(!A.pd)ad('Falta o pé-direito',null);
  {const e=A.els.find(e=>e.tipo==='pedra'&&!semFazer(e)&&!(hsf(e,'S')&&hsf(e,'H')));if(e)ad('Pedra sem S ou H',{t:'el',id:e.id,campo:hsf(e,'H')?'S':'H'});}
  A.els.forEach(e=>{if(semFazer(e))return;const s={t:'el',id:e.id},nm=NEL[e.tipo];if(e.forma){const l=lados(e).filter(z=>!z.s.med).map(z=>letra(z.i));if(l.length)ad(`${nm}: falta o lado ${l.join(', ')}`,s);else{const d=folga(e.forma.segs,[0,0]);if(d>2)ad(`${nm}: os lados não fecham (${Math.round(d)} mm)`,s);}}
    if(['c','p','de'].some(k=>!e.ok?.[k]))ad(e.forma?`${nm} sem a distância até o canto`:`${nm} com medida só do desenho`,s);if(e.tipo!=='pedra'&&!e.alt)ad(`${nm} sem altura`,s);});
  A.pts.forEach((q,i)=>{const s={t:'pt',id:q.id},f=q.seg&&face(q.seg);if(!f)ad(`Ponto ${i+1} sem parede`,s);else if(achaSeg(q.seg).s.tipo==='vão')ad(`Ponto ${i+1} está num vão sem parede`,s);else if(faltaPt(q))ad(`Ponto ${i+1} (${nomePt(q.tipo)}) sem medida`,s);else if(q.dist>f.L)ad(`Ponto ${i+1} passa do fim da parede`,s);});
  A.abs.forEach(a=>{const s={t:'ab',id:a.id},f=face(a.seg);if(!temAb(a)||!a.larg||!a.alt)ad(`${a.tipo.split(' ')[0]} sem medida`,s);else if(f&&(tAb(a,f,a.larg)<-.5||tAb(a,f,a.larg)+a.larg>f.L+.5))ad(`${a.tipo.split(' ')[0]} passa do fim da parede`,s);});
  A.cubas.forEach(a=>{const pd_=A.els.find(e=>e.id===a.pedra);if(pd_&&semFazer(pd_))return;if(faltaCuba(a))ad(`${nomeCuba(a)} sem medida`,{t:'cuba',id:a.id});else{const z=cubaRet(a);if(z&&(passaC(a)?z.q.slice(0,2):z.q).some(q=>{const m=soma(soma([0,0],z.q[0],.5),z.q[2],.5);return!dentroPoli(elRet(z.e),soma(soma([0,0],q,.98),m,.02));}))ad(`${nomeCuba(a)} passa da borda da ${NEL[z.e.tipo].toLowerCase()}`,{t:'cuba',id:a.id});}});
  A.itens.forEach(o=>{const f=faltaIt(o);if(f.length)ad(`${nomeIt(o)}: falta ${f.join(', ')}`,{t:'it',id:o.id});});
  A.cotas.forEach((k,i)=>{if(!(k.val>0))ad(`${k.nome||`Cota ${i+1}`} sem a medida`,{t:'cota',id:k.id});});
  p.push(...faltaObra());
  return p;}
const NEL={pedra:'Pedra',viga:'Viga',base:'Base',gesso:'Rebaixo de gesso'};
const noTeto=e=>e.tipo==='viga'||e.tipo==='gesso';
/* janela ou porta: onde começa, pela distância de um lado ou do outro da parede */
const temAb=a=>a.dist!=null||a.dist2!=null&&!!a.larg, tAb=(a,f,l)=>a.dist!=null?daEsq(f,a.canto,a.dist,l):a.dist2!=null&&a.larg?daEsq(f,a.canto==='D'?'E':'D',a.dist2,l):a.t-l/2;
const TPT=['Tomada Dupla (4x2)','Tomada Única (4x2)','Tomada Dupla (4x4)','Espera p/ Água Fria','Espera p/ Água Quente','Espera p/ Esgoto','Espera p/ Gás','Interruptor Único Vertical (4x2)','Interruptor Duplo (4x2)','Espera p/ Registro de Água','Saída p/ Cabo de Televisão','Espelho Cego','Ponto de Rede Único (4x2)','Ponto de Rede Duplo (4x4)','Interruptor Quádruplo (4x4)'];
const NPT={'Espera p/ Água Fria':'Água fria','Espera p/ Água Quente':'Água quente','Espera p/ Esgoto':'Esgoto','Espera p/ Gás':'Gás','Espera p/ Registro de Água':'Registro','Saída p/ Cabo de Televisão':'TV','Espelho Cego':'Espelho cego'};
const CPT=t=>/Água Quente/.test(t)?'#cf4a17':/Água|Registro/.test(t)?'#1f6fd0':/Esgoto/.test(t)?'#7a4a1c':/Gás/.test(t)?'#a87400':/Rede/.test(t)?'#1c8a3e':'#c22a21';

const faltaCuba=a=>!ehFuro(a)?a.larg==null||!umaMed(a)&&a.prof==null||a.dE==null&&a.dD==null||a.dF==null&&a.dT==null:['larg','prof','dist','frente'].some(k=>a[k]==null&&!(k==='prof'&&a.tipo==='Furo redondo'));
