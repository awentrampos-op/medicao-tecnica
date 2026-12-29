"use strict";
/* ---------------- ficha para o gerador de paredes ---------------- */
/* Um ambiente no formato que o gerador de paredes lê, com os itens do local, os desvios e as cotas livres.
   O Promob trabalha com paredes no esquadro: abertura pequena (até 2 graus) vai anotada em `vira_medido` e em `desvios`, e as
   paredes saem retas, cada uma com a medida digitada. Abertura maior é forma do ambiente e vai como está. */
function ficha(){
  const D=desvios(),girou=[];
  for(const c of A.chains){const n=c.segs.length,m=Math.max(0,...c.segs.map((s,i)=>i||c.closed?Math.abs(norm(s.ang-c.segs[(i-1+n)%n].ang-nomDe(s)+nomDe(c.segs[(i-1+n)%n]))):0));if(m>0&&m<=2)for(const s of c.segs)if(s.nom!=null){girou.push([s,s.ang,s.nom]);}}
  passaCubas();alinhaTorneiras();const real=new Map(girou.map(([s,a])=>[s.id,a]));for(const[s,,n]of girou){s.ang=n;delete s.nom;}
  try{return montaFicha(D,real);}finally{for(const[s,a,n]of girou){s.ang=a;s.nom=n;}}}
function montaFicha(D,real){
  const nome=`${M.cliente||''}`.trim(),F={cliente:nome,ambiente:A.nome,medicao:'aplicativo de medição',pe_direito:A.pd||0,espessura:A.esp||150,avisos:[]};
  if(!A.chains.length)return F;
  let L=A.chains.map(c=>{const v=verts(c),d=direita(c);return d?{c,v,s:c.segs}:{c,v:[...v].reverse(),s:[...c.segs].reverse()};});
  if(L.length>1){const t=L.flatMap(o=>o.v),m=t.reduce((a,p)=>[a[0]+p[0]/t.length,a[1]+p[1]/t.length],[0,0]);
    const an=o=>{const p=o.v[0],q=o.v[o.v.length-1];return Math.atan2((p[1]+q[1])/2-m[1],(p[0]+q[0])/2-m[0]);},z=an(L[0]);L.sort((a,b)=>((z-an(a)+2*Math.PI)%(2*Math.PI))-((z-an(b)+2*Math.PI)%(2*Math.PI)));}
  const T=[],nt={},sub={},CV=[],anda=(p,q,x)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);T.push({comprimento:+d.toFixed(2),_a:Math.atan2(q[1]-p[1],q[0]-p[0])/R,...x});};
  L.forEach((o,i)=>{o.s.forEach((s,k)=>{const x=s.tipo==='parede'?{}:{tipo:s.tipo==='guarda'?'guarda-corpo':s.tipo};if(s.alt&&s.tipo==='mureta')x.altura=s.alt;if(s.tipo==='guarda'){x.altura=altSeg(s);x.espessura=espS(s);x.modelo=GCS.find(m=>m[0]===(s.gc||'vidro'))[1];if(s.gc!=='so'&&s.alt)x.altura_guarda=s.alt;}else if(s.esp)x.espessura=s.esp;
      /* parede curva vai em pedaços retos; `sub` diz em qual deles cada coisa cai */
      if(curvo(s)){const ds=passosC(s.id),q=arcoC(s.id,0,ds),n0=T.length+1;for(let j=0;j<q.length-1;j++)anda(q[j],q[j+1],x);nt[s.id]=n0;sub[s.id]={n0,ds,q};CV.push({trechos:[n0,T.length],corda:+s.len.toFixed(1),flecha:s.fl!=null||s.raio?+flecha(s).toFixed(1):null,raio:+raioDe(s).toFixed(1),desenvolvimento:+desenvolve(s).toFixed(1),lado:s.cur==='d'?'para dentro':'para fora'});if(s.fl==null&&!s.raio)F.avisos.push(`Parede ${nSeg(s.id)} curva sem a flecha medida: entrou com a curva do desenho.`);return;}
      anda(o.v[k],o.v[k+1],x);nt[s.id]=T.length;if(real.has(s.id))T[T.length-1]._r=norm(real.get(s.id)+(direita(o.c)?0:180));});
    const w=L[(i+1)%L.length],p=o.v[o.v.length-1],q=w.v[0];if(!(L.length===1&&o.c.closed)&&Math.hypot(p[0]-q[0],p[1]-q[1])>2)anda(p,q,{tipo:'vão'});});
  F.inicio=L[0].v[0].map(n=>+n.toFixed(2));F.direcao_inicial=+T[0]._a.toFixed(4);
  T.forEach((t,i)=>{t.vira=i<T.length-1?+(-norm(T[i+1]._a-t._a)).toFixed(4)+0:'fecha';});T.forEach((t,i)=>{const q=T[(i+1)%T.length];if(t._r!=null||q._r!=null)t.vira_medido=+(-norm((q._r??q._a)-(t._r??t._a))).toFixed(3)+0;});T.forEach(t=>{t._d=t._a;delete t._a;delete t._r;});F.volta=T;
  if(CV.length)F.curvas=CV;if(A.els.some(e=>e.tipo==='pedra'))F.pedra_medida='por baixo';
  const noTrecho=(sid,d,l=0)=>{const c=sub[sid];if(!c)return{trecho:nt[sid],distancia:d};const m=Math.max(0,Math.min(c.ds[c.ds.length-1],d+l/2));let j=0;while(j<c.ds.length-2&&c.ds[j+1]<m)j++;const Lj=dist(c.q[j],c.q[j+1]);return{trecho:c.n0+j,distancia:+((m-c.ds[j])/(c.ds[j+1]-c.ds[j])*Lj-l/2).toFixed(1)};};
  /* pedaços de pedra que se encostam são uma peça só */
  const toca4=(a,b)=>{const ov=[];for(const q of[a,b])for(const i of[0,1]){const e=[q[i+1][0]-q[i][0],q[i+1][1]-q[i][1]],l=Math.hypot(...e)||1,u=[e[0]/l,e[1]/l],pr=w=>w.map(p=>p[0]*u[0]+p[1]*u[1]),x=pr(a),y=pr(b);ov.push(Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y)));}
    return ov.every(o=>o>-.5)&&(Math.max(ov[0],ov[2])>1&&Math.max(ov[1],ov[3])>1||ov[0]>1||ov[1]>1);};
  const PC=window.polygonClipping,r1=n=>Math.round(n*10)/10,anel=q=>{const l=q.map(p=>[r1(p[0]),r1(p[1])]).filter((p,i,t)=>dist(p,t[(i+1)%t.length])>.05);return[[...l,l[0]]];},encosta=(a,b)=>{for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){const p=a[i],q=a[(i+1)%a.length],L=dist(p,q);if(L<1)continue;const u=[(q[0]-p[0])/L,(q[1]-p[1])/L],pr=z=>[(z[0]-p[0])*u[0]+(z[1]-p[1])*u[1],Math.abs(-(z[0]-p[0])*u[1]+(z[1]-p[1])*u[0])],c=pr(b[j]),d=pr(b[(j+1)%b.length]);if(c[1]<.6&&d[1]<.6&&Math.min(L,Math.max(c[0],d[0]))-Math.max(0,Math.min(c[0],d[0]))>1)return true;}
    try{return PC.intersection([anel(a)],[anel(b)]).some(o=>Math.abs(area(o[0]))>1);}catch{return false;}};
  const toca=(a,b)=>a.length===4&&b.length===4&&!livre?toca4(a,b):encosta(a,b),livre=A.els.some(e=>e.forma||curvo(achaSeg(e.seg)?.s));
  const E=[],G=[],grupo={};let g=0;const furosDe=ids=>A.cubas.filter(a=>ehFuro(a)&&ids.includes(a.pedra)&&!faltaCuba(a)).map(a=>{const r=cubaRet(a);if(a.tipo==='Recorte')return r.q.map(p=>p.map(n=>+n.toFixed(1)));const m=soma(soma([0,0],r.q[0],.5),r.q[2],.5);return{circulo:[+m[0].toFixed(1),+m[1].toFixed(1),a.larg]};}).concat(A.itens.filter(o=>o.tipo==='torneira'&&o.seg&&o.larg&&o.dist!=null&&o.af!=null).map(o=>({o,m:pt(face(o.seg),daEsq(face(o.seg),o.canto,o.dist),o.af)})).filter(({m})=>ids.some(i=>{const e=A.els.find(z=>z.id===i);return e.tipo==='pedra'&&dentroPoli(elRet(e),m);})).map(({o,m})=>({circulo:[+m[0].toFixed(1),+m[1].toFixed(1),o.larg]})));
  for(const tp of['pedra','base','viga','gesso']){const l=A.els.filter(e=>e.tipo===tp&&nt[e.seg]&&e.c>0&&e.p>0);
    l.forEach(e=>{if(grupo[e.id])return;const n=++g,fila=[e];grupo[e.id]=n;while(fila.length){const a=fila.pop(),ra=elRet(a);for(const b of l)if(!grupo[b.id]&&(b.alt||0)===(a.alt||0)&&(tp!=='pedra'||topoP(a)===topoP(b)&&baixoP(a)===baixoP(b))&&(a.ref||'')===(b.ref||'')&&toca(ra,elRet(b))){grupo[b.id]=n;fila.push(b);}}});
    const sala=[...T.reduce((v,t)=>{const u=dirv(t._d);return[...v,soma(v[v.length-1],u,t.comprimento)];},[L[0].v[0]])],comFuros=new Set();
    for(const e of l){const f=face(e.seg),de=daEsq(f,e.canto,e.de||0,e.c),n=grupo[e.id],do_=l.filter(o=>grupo[o.id]===n),x={trecho:nt[e.seg],de:+de.toFixed(1),comprimento:+e.c.toFixed(1),profundidade:+e.p.toFixed(1),descricao:`${NEL[tp]} peça ${n}`,tipo:tp,...(do_.some(semFazer)?{ainda_nao_feita:true}:{})};
      /* se a conta do contorno falhar num desenho muito torto, a peça vai como foi desenhada e o aviso diz isso */
      const corta=q=>{try{return PC.intersection(PC.union(...q.map(z=>[anel(z)])),[anel(sala)]).filter(q=>Math.abs(area(q[0]))>100);}catch{const t=`${NEL[tp]}: contorno complicado, foi sem descontar as paredes. Confira.`;if(!F.avisos.includes(t))F.avisos.push(t);return q.map(z=>anel(z));}};
      /* peça reta segue como elemento; com contorno livre, ou partida por um dente da parede, vai com o contorno pronto */
      const poe=o=>{const u=corta(do_.map(elC));if(!do_.some(z=>z.forma||sub[z.seg])&&u.length===1){if(!comFuros.has(n)){comFuros.add(n);const fu=furosDe(do_.map(z=>z.id));if(fu.length)o.furos=fu;}E.push({...x,...o});return;}
        if(comFuros.has(n))return;comFuros.add(n);
        /* contorno livre: junta os pedaços que se encostam e tira o que a parede ocupa */
        u.forEach((q,k)=>{const lim=r=>r.slice(0,-1).map(p=>p.map(m=>+m.toFixed(1))),fu=[...q.slice(1).map(lim),...furosDe(do_.map(z=>z.id))].filter(h=>u.length===1||dentroPoli(q[0],h.circulo||h[0]));G.push({tipo:tp,...(x.ainda_nao_feita?{ainda_nao_feita:true}:{}),descricao:x.descricao+(k?` parte ${k+1}`:''),contorno:lim(q[0]),...(fu.length?{furos:fu}:{}),material:'bra_cor_001',...o});});};
      if(tp==='pedra'){const H_=hsf(e,'H'),S_=hsf(e,'S');if(!(S_&&H_)){F.avisos.push('Pedra ficou de fora: falta S ou H.');continue;}poe({z:H_,altura:S_,material:'bra_cor_001'});
        for(const z of frontoes(e)){const a=Math.min(z.a[0],z.b[0]),c=Math.abs(z.b[0]-z.a[0]),t=e.Fe||20;const rb={tipo:'rodabanca',descricao:`Rodabanca parede ${nSeg(e.seg)} (${E.length+G.length})`,z:H_+S_,altura:hsf(e,'F'),material:'bra_cor_001'},u=corta([frMundo(e,z)]);if(z.par&&!sub[e.seg]&&u.length===1)E.push({...x,...rb,de:+(de+a).toFixed(1),comprimento:+c.toFixed(1),profundidade:t});else u.forEach((q,k)=>G.push({...rb,descricao:rb.descricao+(k?` parte ${k+1}`:''),contorno:q[0].slice(0,-1).map(p=>p.map(m=>+m.toFixed(1)))}));}}
      else if(!e.alt)F.avisos.push(`${NEL[tp]} ficou de fora: falta a altura.`);
      else if(tp==='base')poe({z:0,altura:e.alt});
      else{const z=zViga(e);if(A.pd>z)poe({z,altura:A.pd-z});else F.avisos.push(`${NEL[tp]} ficou de fora: falta o pé-direito ou a altura passa dele.`);}}}
  if(G.length)F.geometrias=G;T.forEach(t=>delete t._d);
  if(E.length)F.elementos=E;
  const P=[];A.pts.forEach((q,i)=>{const f=q.seg&&face(q.seg),nm=`Ponto ${i+1} (${nomePt(q.tipo)})`;if(!f||faltaPt(q)||achaSeg(q.seg).s.tipo==='vão'){F.avisos.push(nm+' ficou de fora: falta medida ou parede.');return;}
    P.push({tipo:blocoPt(q.tipo),...(lePt(q.tipo)?{nome:nomePt(q.tipo),caixa:lePt(q.tipo).cx}:{}),...(deitada(q)?{orientacao:'horizontal'}:{}),...noTrecho(q.seg,daEsq(f,q.canto,q.dist)),altura:q.alt,...(q.piso?{piso:true,afastamento:q.af||0}:{})});});if(P.length)F.pontos=P;
  const B=[];A.abs.forEach(a=>{const f=face(a.seg);if(!f||!temAb(a)||!a.larg||!a.alt||achaSeg(a.seg).s.tipo==='vão'){F.avisos.push(a.tipo+' ficou de fora: falta medida ou está num vão.');return;}B.push({tipo:a.tipo,...noTrecho(a.seg,tAb(a,f,a.larg),a.larg),largura:a.larg,altura:a.alt,peitoril:a.peit||0,...(ehGiro(a)?{dobradica:dobraD(a)?'direita':'esquerda',abre:abreFora(a)?'fora':'dentro'}:{}),...(a.dist!=null&&a.dist2!=null?{lados_da_parede:a.canto==='D'?[a.dist2,a.dist]:[a.dist,a.dist2]}:{}),...(a.livre!=null?{livre_aberta:a.livre}:{})});});if(B.length)F.aberturas=B;
  const C=[];A.els.forEach(e=>{if(e.forma&&e.forma.segs.some(s=>!s.med))F.avisos.push(`${NEL[e.tipo]}: lado sem medida, entrou com o tamanho do desenho.`);});
  A.cubas.forEach(a=>{if(ehFuro(a)){if(faltaCuba(a))F.avisos.push(`${a.tipo} ficou de fora: falta medida.`);return;}const r=cubaRet(a),Hp=r&&hsf(r.e,'H')&&hsf(r.e,'S')&&topoP(r.e);if(!r||!Hp||faltaCuba(a)){F.avisos.push(nomeCuba(a)+' ficou de fora: falta medida ou pedra.');return;}
    const xs=r.q.map(p=>p[0]),ys=r.q.map(p=>p[1]);C.push({tipo:a.tipo,recorte:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)].map(n=>+n.toFixed(1)),giro:((Math.round(Math.atan2(r.f.n[1],r.f.n[0])/R)+90)%360+360)%360,pedra:`Pedra peça ${grupo[r.e.id]}`,topo:Hp,modelo:modC(a),nome:nomeCuba(a),...(a.alt?{altura:a.alt}:{}),...Object.fromEntries([['frente_por_baixo','dF'],['fundo','dT'],['esquerda','dE'],['direita','dD']].filter(([,k])=>a[k]!=null).map(([n,k])=>[n,a[k]*(k==='dF'&&passaC(a)?-1:1)]))});});if(C.length)F.cubas=C;
  segs().forEach(o=>{if(!o.s.med)F.avisos.push(`Parede ${nSeg(o.s.id)} não foi medida: entrou com o comprimento do desenho (${Math.round(o.s.len)}).`);});
  if(A.obs)F.avisos.push('Observação da medição: '+A.obs);
  const I=A.itens.map(o=>{const b=itCaixa(o),c=ct(o),m=b&&itMeio(b),n=v=>v==null?null:+(+v).toFixed(1);
    return{nome:nomeIt(o),tipo:o.tipo,grupo:c.gr,destino:o.dest,largura:n(o.larg),altura:n(o.alt),profundidade:c.red?n(o.larg):n(o.prof),base:n(c.k==='torneira'?b?.z0:o.base??(c.b===0&&!c.v?0:null)),...(c.red&&(o.prof==null||c.k==='torneira')?{redondo:true}:c.red?{profundidade:n(o.prof)}:{}),...(c.k==='torneira'&&o.prof?{bico:n(o.prof)}:{}),...(o.naCuba?{centro_da_cuba:true}:{}),...(o.marca?{marca:o.marca}:{}),...(o.obs?{obs:o.obs}:{}),
      ...(b&&nt[o.seg]&&achaSeg(o.seg).s.tipo!=='vão'?{trecho:noTrecho(o.seg,b.t0,b.w).trecho,...(o.dist!=null?{distancia:n(noTrecho(o.seg,b.t0,b.w).distancia)}:{}),afastamento:n(b.k0),centro:m.map(n)}:{}),falta:faltaIt(o)};});if(I.length)F.itens=I;
  /* vão da cortina: o gerador de paredes marca no teto e o de cadernos confere com o vão do projeto */
  const CT=[];for(const o of A.itens)if(ct(o).cort&&o.dest!=='sai'){const b=itCaixa(o),nm='Cortineiro'+(b&&nt[o.seg]?` da parede ${nSeg(o.seg)}`:'');if(!b||!nt[o.seg]||faltaIt(o).length||curvo(achaSeg(o.seg).s)||achaSeg(o.seg).s.tipo==='vão'){F.avisos.push(`${nm} ficou de fora: ${faltaIt(o).length?'falta '+faltaIt(o).join(', '):'não dá para marcar nessa parede'}.`);continue;}CT.push({trecho:nt[o.seg],parede:nSeg(o.seg),medida:o.prof,de:+b.t0.toFixed(1),comprimento:+b.w.toFixed(1),...(o.larg==null?{parede_inteira:true}:{})});}if(CT.length)F.cortineiros=CT;
  if(D.length){F.desvios=D.map(d=>({grupo:d.g,grave:!!d.grave,texto:d.txt}));for(const d of D)if(d.g!=='instalacao')F.avisos.push(d.txt+'.');}
  const RT=segs().filter(o=>faltaFazer(o.s).length&&nt[o.s.id]).map(({s})=>({trecho:nt[s.id],parede:nSeg(s.id),falta:faltaFazer(s)}));if(RT.length)F.retorno=RT;
  const O=fichaObra(nt);if(O)F.obra=O;
  const Q=A.cotas.filter(k=>k.val>0&&k.v!=='foto').map((k,i)=>{const[a,b]=pontasCota(k),e=k.v!=='planta';return{nome:k.nome||`Cota ${i+1}`,medida:k.val,vista:e?`parede ${nSeg(k.v)}`:'planta',de:a.map(n=>+n.toFixed(1)),ate:b.map(n=>+n.toFixed(1))};});if(Q.length)F.cotas=Q;
  const X=segs().filter(o=>['lenB','lenT','prumo','barr','pdE','pdD','esq'].some(k=>o.s[k]!=null)&&!curvo(o.s)).map(({s})=>({trecho:nt[s.id],...(s.lenB?{comprimento_piso:s.lenB}:{}),...(s.lenT?{comprimento_teto:s.lenT}:{}),...(s.prumo?{prumo:s.prumoP==='f'?-s.prumo:s.prumo}:{}),...(s.barr?{barriga:s.barr}:{}),...(s.pdE?{pe_direito_esquerda:s.pdE}:{}),...(s.pdD?{pe_direito_direita:s.pdD}:{})})).filter(x=>Object.keys(x).length>1);if(X.length)F.desaprumos=X;
  return F;}
/* O arquivo da medição inteira: uma ficha por ambiente para os geradores, e a cópia fiel para abrir de novo aqui. */
const FORMATO='medicao-boneto';
async function pacote(comFotos=true){M.data||=dataMed();const a0=A,s0=sel,F=[];try{sel=null;for(const a of M.ambs){A=a;esquadraTudo();let f;try{f=ficha();}catch(e){f={cliente:(M.cliente||'').trim(),ambiente:a.nome,avisos:['Não consegui montar a ficha deste ambiente. O desenho está salvo no arquivo: abra no aplicativo e confira.']};}F.push(f.volta?f:{...f,vazio:true});}}finally{A=a0;sel=s0;}
  const fotos={};if(comFotos)for(const f of M.ambs.flatMap(a=>a.fotos)){const d=await le('foto:'+f.id);if(d)fotos[f.id]=d;}
  return{formato:FORMATO,versao:2,cliente:(M.cliente||'').trim(),loja:(M.loja||'').trim(),data:M.data,quando:new Date().toISOString(),ambientes:F,app:M,...(Object.keys(fotos).length?{fotos}:{})};}
function cubaRet(a){if(!ehFuro(a)){const z=cubaPos(a);return z&&{q:ret(z.f,z.d+z.x,z.l,z.y0,z.y1),f:z.f,e:z.e};}const f=face(a.seg),e=A.els.find(x=>x.id===a.pedra);if(!f||!e)return null;if(a.tipo==='Furo redondo'){const d=a.larg||100,t=a.dist==null?a.t:daEsq(f,a.canto,a.dist),k=a.frente??a.k??e.p/2;return{q:ret(f,t-d/2,d,k-d/2,k+d/2),f,e};}const l=a.larg||(ehFuro(a)?300:450),p=a.prof||(ehFuro(a)?300:350),p1=a.par&&a.frente!=null?a.frente+p:(e.p||0)-((a.par?null:a.frente)??(a.k!=null?e.p-a.k-p/2:Math.max(0,(e.p-p)/2))),t=a.dist==null?a.t-l/2:daEsq(f,a.canto,a.dist,l);return{q:ret(f,t,l,p1-p,p1),f,e};}
/* peça encostada numa parede curva acompanha a curva */
function elC(e){const f=face(e.seg);if(!f||e.forma||!curvo(f.o.s))return elRet(e);const d=daEsq(f,e.canto,e.de||0,e.c||0),n=14;return[...Array.from({length:n+1},(_,i)=>{const t=d+e.c*i/n;return pt(f,t,Math.min(e.p-1,hc(f,Math.max(0,Math.min(f.L,t)))));}),pt(f,d+e.c,e.p),pt(f,d,e.p)];}

