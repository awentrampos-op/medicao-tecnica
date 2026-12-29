"use strict";
/* ---------------- esquadro, prumo e nível ----------------
   As medidas digitadas nunca mudam. Quando os lados medidos não fecham com todos os cantos em 90 graus, quem se ajusta é o ângulo,
   com a menor abertura possível; diagonais e cantos medidos mandam mais que a suposição. */
const nomDe=s=>s.nom??s.ang, pf=(n,c=1)=>String(Math.round(n*10**c)/10**c).replace('.',',');
const interno=(c,i,ang=s=>s.ang)=>{const n=c.segs.length,g=norm(ang(c.segs[i%n])-ang(c.segs[(i-1+n)%n]));return direita(c)?180+g:180-g;};
/* diagonais: cotas livres cujas duas pontas estão em cantos da mesma parede */
function diagonais(c){const n=c.segs.length,ix=r=>{if(!r)return null;const[t,s]=r.split(':'),i=c.segs.findIndex(z=>z.id===s);return i<0||t!=='ini'&&t!=='fim'?null:t==='ini'?i:c.closed?(i+1)%n:i+1;};
  return A.cotas.filter(k=>k.v==='planta'&&k.val>0).map(k=>({i:ix(k.ra),j:ix(k.rb),val:k.val,k})).filter(d=>d.i!=null&&d.j!=null&&Math.abs(d.i-d.j)>1&&!(c.closed&&Math.abs(d.i-d.j)===n-1));}
function esquadra(c){
  const n=c.segs.length;if(n<2)return;for(const s of c.segs)if(s.nom!=null){s.ang=s.nom;delete s.nom;}delete c.fora;delete c.incerto;
  const diag=diagonais(c),medidos=c.segs.map((s,i)=>s.esq!=null&&(c.closed||i>0)?i:-1).filter(i=>i>=0),lados=c.segs.every(s=>s.med||!s.len);
  if(!(c.closed&&lados)&&!(diag.length&&lados)&&!medidos.length)return;
  if(c.closed&&!lados&&!diag.length)return void(c.incerto=medidos.length>0);
  const nom=c.segs.map(s=>s.ang),L=c.segs.map(s=>s.len),d=Array(n).fill(0),px=(a)=>{let x=0,y=0;const v=[[0,0]];for(let i=0;i<n;i++){x+=L[i]*Math.cos(a[i]*R);y+=L[i]*Math.sin(a[i]*R);v.push([x,y]);}return v;};
  if(c.closed&&!diag.length&&!medidos.length&&dist(px(nom)[n],[0,0])<=.5)return;
  const dir=direita(c)?1:-1,res=q=>{const a=nom.map((v,i)=>v+(i?q[i-1]:0)),v=px(a),r=[];for(let i=1;i<n;i++)r.push(norm(a[i]-a[i-1]-nom[i]+nom[i-1]));
      if(c.closed){r.push(norm(a[0]-a[n-1]-nom[0]+nom[n-1]));r.push((v[n][0])*20,(v[n][1])*20);}
      for(const g of diag)r.push((dist(v[g.i],v[g.j])-g.val)*20);
      for(const i of medidos){const t=dir>0?c.segs[i].esq-180:180-c.segs[i].esq;r.push(norm(a[i]-a[(i-1+n)%n]-t)*400);}
      return r;};
  let q=Array(n-1).fill(0),r=res(q);
  for(let it=0;it<25;it++){const m=q.length,Jt=q.map((_,j)=>{const p=[...q];p[j]+=1e-4;return res(p).map((v,k)=>(v-r[k])/1e-4);}),M_=Jt.map((a,i)=>[...Jt.map((b,j)=>a.reduce((t,v,k)=>t+v*b[k],0)+(i===j?1e-6:0)),-a.reduce((t,v,k)=>t+v*r[k],0)]);
    for(let i=0;i<m;i++){let p=i;for(let k=i+1;k<m;k++)if(Math.abs(M_[k][i])>Math.abs(M_[p][i]))p=k;[M_[i],M_[p]]=[M_[p],M_[i]];if(Math.abs(M_[i][i])<1e-12)return;for(let k=0;k<m;k++)if(k!==i){const w=M_[k][i]/M_[i][i];for(let j=i;j<=m;j++)M_[k][j]-=w*M_[i][j];}}
    const dq=M_.map((l,i)=>Math.max(-3,Math.min(3,l[m]/l[i])));q=q.map((v,i)=>v+dq[i]);r=res(q);if(Math.max(...dq.map(Math.abs))<1e-7)break;}
  const a=nom.map((v,i)=>v+(i?q[i-1]:0)),v=px(a),erro=Math.max(c.closed?dist(v[n],[0,0]):0,...diag.map(g=>Math.abs(dist(v[g.i],v[g.j])-g.val)),...medidos.map(i=>Math.abs(norm(a[i]-a[(i-1+n)%n]-(dir>0?c.segs[i].esq-180:180-c.segs[i].esq)))*10));
  const maior=Math.max(...a.map((x,i)=>i||c.closed?Math.abs(norm(x-a[(i-1+n)%n]-nom[i]+nom[(i-1+n)%n])):0));
  /* abertura grande demais ou medidas que se contradizem: é medida errada, não parede torta */
  if(!a.every(isFinite)||erro>1.5||maior>(medidos.length?25:diag.length?6:3)){c.fora=true;return;}
  c.segs.forEach((s,i)=>{if(Math.abs(norm(a[i]-nom[i]))>1e-6){s.nom=nom[i];s.ang=norm(a[i]);}});
  c.incerto=c.closed&&n>3&&diag.length+medidos.length<n-3;}
const esquadraTudo=()=>{A.chains.forEach(esquadra);passaCubas();alinhaTorneiras();};

/* o que vale conferir antes de sair da obra. grave: 1 atrapalha o móvel; 0 é aviso */
function desvios(){const l=[],ad=(g,grave,txt,s)=>l.push({g,grave,txt,s});if(!A.chains.length)return l;
  for(const{s}of segs())if(faltaFazer(s).length)ad('retorno',1,textoRetorno(s),{t:'seg',id:s.id,rola:'.obra'});
  for(const c of A.chains){const n=c.segs.length;
    c.segs.forEach((s,i)=>{if(!c.closed&&!i)return;const a=c.segs[(i-1+n)%n],m=norm(s.ang-a.ang-nomDe(s)+nomDe(a)),q=s.nom!=null||a.nom!=null?m:s.esq!=null?norm((direita(c)?s.esq-180:180-s.esq)-norm(Math.round(norm(s.ang-a.ang)/45)*45)):orto(s.ang-a.ang)?0:s.angOk&&!orto(norm(s.ang-a.ang))&&Math.abs(norm(norm(s.ang-a.ang)-Math.round(norm(s.ang-a.ang)/90)*90))<8?norm(norm(s.ang-a.ang)-Math.round(norm(s.ang-a.ang)/90)*90):0;
      const mm=Math.abs(Math.tan(q*R))*600;if(mm<1.5)return;const g=interno(c,i),abre=(direita(c)?q:-q)>0;ad('esquadro',mm>=5?1:0,`Canto das paredes ${nSeg(a.id)} e ${nSeg(s.id)} fora de esquadro: ${pf(g)} graus, ${abre?'abre':'fecha'} ${pf(mm,0)} mm em 600${c.incerto&&s.esq==null?'. É uma estimativa pelos lados; meça uma diagonal para confirmar':''}`,{t:'canto',de:'c',id:c.id,i:c.closed?i:i});});}
  for(const o of segs()){const s=o.s,n=nSeg(s.id),q={t:'seg',id:s.id},v=[['no piso',s.lenB],['no meio',s.med?s.len:null],['no teto',s.lenT]].filter(x=>x[1]!=null);
    if(v.length>1){const mn=v.reduce((a,b)=>b[1]<a[1]?b:a),mx=Math.max(...v.map(x=>x[1]));if(mx-mn[1]>=2)ad('prumo',mx-mn[1]>=5?1:0,`Parede ${n} muda de medida: ${v.map(x=>`${pf(x[1])} ${x[0]}`).join(', ')}. O menor vão é ${pf(mn[1])}`,q);}
    if(s.prumo>0)ad('prumo',s.prumo>=5?1:0,`Parede ${n} fora de prumo: pende ${pf(s.prumo)} mm para ${s.prumoP==='f'?'fora':'dentro'} no alto`,q);
    if(s.barr>0)ad('prumo',s.barr>=5?1:0,`Parede ${n} com barriga de ${pf(s.barr)} mm`,q);
    const p=[s.pdE,s.pdD].filter(x=>x!=null);if(p.length===2&&Math.abs(p[0]-p[1])>=2)ad('nivel',Math.abs(p[0]-p[1])>=5?1:0,`Piso ou teto desnivelado na parede ${n}: ${pf(p[0])} à esquerda e ${pf(p[1])} à direita`,q);else if(p.length&&A.pd&&Math.abs(p[0]-A.pd)>=2)ad('nivel',Math.abs(p[0]-A.pd)>=5?1:0,`Pé-direito na parede ${n} é ${pf(p[0])}, e o do ambiente é ${A.pd}`,q);}
  for(const e of A.els){const q={t:'el',id:e.id},nm=`${NEL[e.tipo]} da parede ${nSeg(e.seg)}`;
    if(e.hE!=null&&e.hD!=null&&Math.abs(e.hE-e.hD)>=2)ad('nivel',Math.abs(e.hE-e.hD)>=4?1:0,`${nm} fora de nível: ${pf(e.hE)} à esquerda e ${pf(e.hD)} à direita${e.tipo==='pedra'?', por baixo':''}`,q);
    /* frente e fundo por baixo dão o caimento; `cai` é o número que as medições antigas traziam pronto */
    const fr=[e.hE,e.hD].filter(x=>x!=null),hf=fr.length?fr.reduce((a,b)=>a+b)/fr.length:e.tipo==='pedra'?hsf(e,'H'):e.alt,cd=e.hT!=null&&hf?e.hT-hf:null;if(cd!=null&&Math.abs(cd)>=2)ad('nivel',Math.abs(cd)>=4?1:0,`${nm} com caimento de ${pf(Math.abs(cd))} mm para ${cd>0?'a frente':'trás'}`,q);
    if(e.tipo==='pedra'&&hsf(e,'H'))for(const[k,w]of[['hE','na ponta esquerda'],['hD','na ponta direita'],['hT','no fundo']])if(e[k]!=null&&Math.abs(e[k]-hsf(e,'H'))>30)ad('medida',1,`${nm}: ${pf(e[k])} ${w} não combina com o H de ${pf(hsf(e,'H'))}. As duas medidas são por baixo da pedra`,q);
    if(e.cai>0&&e.cai<=50&&cd==null)ad('nivel',e.cai>=4?1:0,`${nm} com caimento de ${pf(e.cai)} mm para ${e.caiP==='t'?'trás':'a frente'}`,q);
    if(e.forma&&e.forma.segs.length===4){const x=e.forma.segs,a=Math.abs(x[0].len-x[2].len),b=Math.abs(x[1].len-x[3].len);if(x.every(z=>z.med)&&Math.max(a,b)>=2)ad('esquadro',Math.max(a,b)>=5?1:0,`${nm} fora de esquadro: ${a>=2?`${pf(x[0].len)} de um lado e ${pf(x[2].len)} do outro`:`${pf(x[1].len)} na frente e ${pf(x[3].len)} atrás`}`,q);}}
  /* instalações: o que costuma ser esquecido na obra */
  const P=A.pts.filter(p=>p.seg&&face(p.seg)).map(p=>{const f=face(p.seg),t=p.dist==null?p.t??f.L/2:daEsq(f,p.canto,p.dist);return{p,m:pw(f,t,p.piso?vd(p,'af',0):0)};}),perto=(m,re,d)=>P.some(x=>re.test(x.p.tipo)&&dist(x.m,m)<d),cx=A.itens.filter(o=>o.seg&&o.dest!=='sai').map(o=>({o,b:itCaixa(o)})).filter(x=>x.b);
  for(const{o,b}of cx){const n=nomeIt(o),q={t:'it',id:o.id},m=pt(b.f,(b.t0+b.t1)/2,0);
    if(ct(o).cort&&o.prof!=null&&Math.abs(o.prof-150)>=5)ad('medida',0,`${n} da parede ${nSeg(o.seg)} com ${pf(o.prof)}, e o costume é 150`,q);
    if(ct(o).t&&!perto(m,/Tomada/,b.w/2+900))ad('instalacao',0,`${n} sem tomada marcada por perto`,q);
    if(o.tipo==='aquecedor'){if(!perto(m,/Gás/,1500))ad('instalacao',1,'Aquecedor sem ponto de gás marcado por perto',q);if(!perto(m,/Água Quente/,1500))ad('instalacao',0,'Aquecedor sem saída de água quente marcada',q);if(!A.itens.some(x=>x.tipo==='duto')&&!A.cubas.some(x=>A.els.find(e=>e.id===x.pedra)?.tipo==='viga'))ad('instalacao',1,'Aquecedor sem a saída do duto ou o rasgo na viga',q);}
    if(ct(o).g&&!perto(m,/Gás/,1600))ad('instalacao',0,`${n} sem ponto de gás marcado por perto`,q);
    if(ct(o).h&&!perto(m,/Água/,1600))ad('instalacao',0,`${n} sem ponto de água marcado por perto`,q);
    if(o.dist!=null&&o.larg!=null&&(b.t0<-1||b.t1>b.f.L+1))ad('medida',1,`${n} passa do fim da parede ${nSeg(o.seg)}`,q);
    if(o.alt!=null&&A.pd&&b.z1>A.pd+1)ad('medida',1,`${n} passa do pé-direito`,q);
    for(const y of cx){if(y.o.id<=o.id||y.o.seg!==o.seg||[o,y.o].some(z=>z.dist==null||z.larg==null||z.alt==null))continue;const c=y.b,s=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c);if(s(b.t0,b.t1,c.t0,c.t1)>5&&s(b.z0,b.z1,c.z0,c.z1)>5&&s(b.k0,b.k1,c.k0,c.k1)>5)ad('medida',1,`${n} e ${nomeIt(y.o)} ocupam o mesmo lugar`,q);}}
  for(const a of A.cubas)if(!ehFuro(a)){const z=cubaRet(a);if(!z)continue;const m=soma(soma([0,0],z.q[0],.5),z.q[2],.5);if(!perto(m,/Esgoto/,1000)&&modC(a)!=='tanque'&&!A.itens.some(o=>o.tipo==='caneco'&&o.seg))ad('instalacao',0,'Cuba sem esgoto ou caneco marcado por perto',{t:'cuba',id:a.id});}
  A.pts.forEach((p,i)=>{if(p.piso||p.dist==null||p.alt==null)return;for(const a of A.abs)if(a.seg===p.seg&&temAb(a)&&a.larg&&a.alt){const f=face(a.seg),t=daEsq(f,p.canto,p.dist),t0=tAb(a,f,a.larg),z=a.peit||0;if(t>t0&&t<t0+a.larg&&p.alt>z&&p.alt<z+a.alt)ad('medida',1,`Ponto ${i+1} caiu dentro da ${a.tipo.split(' ')[0].toLowerCase()}`,{t:'pt',id:p.id});}});
  /* medidas tiradas dos dois lados precisam somar o total */
  for(const a of A.abs){const o=achaSeg(a.seg),nm=a.tipo.split(' ')[0];if(!o)continue;const f=face(a.seg),q={t:'ab',id:a.id};if(o.s.med&&a.dist!=null&&a.dist2!=null&&a.larg){const t=a.dist+a.larg+a.dist2;if(Math.abs(t-f.L)>=3)ad('medida',Math.abs(t-f.L)>=8?1:0,`${nm} da parede ${nSeg(a.seg)}: ${pf(a.dist)} + ${pf(a.larg)} + ${pf(a.dist2)} dá ${pf(t)}, e a parede tem ${pf(f.L)}`,q);}
    if(a.livre!=null&&a.larg&&temAb(a)&&!abreFora(a)){const z=folhaAberta(a);if(z&&z.L!=null&&Math.abs(z.L-a.livre)>15)ad('medida',0,`${nm} da parede ${nSeg(a.seg)}: você mediu ${pf(a.livre)} da porta aberta até a parede da frente, e o desenho dá ${pf(z.L,0)}`,q);}}
  for(const a of A.cubas)if(!ehFuro(a)&&a.larg&&a.dE!=null&&a.dD!=null){const z=cubaPos(a);if(!z||!z.e.ok?.c)continue;const w=z.B.x1-z.B.x0,t=a.dE+a.larg+a.dD;if(Math.abs(t-w)>=3)ad('medida',Math.abs(t-w)>=8?1:0,`${nomeCuba(a)}: ${pf(a.dE)} + ${pf(a.larg)} + ${pf(a.dD)} dá ${pf(t)}, e a pedra tem ${pf(w)}`,{t:'cuba',id:a.id});}
  /* cota escrita diferente do que o desenho dá */
  A.cotas.forEach((k,i)=>{const d=cotaDesenho(k);if(k.val>0&&d&&k.v!=='foto'&&k.ra&&k.rb&&Math.abs(d-k.val)>Math.max(8,k.val*.01))ad('medida',0,`${k.nome||`Cota ${i+1}`}: você mediu ${pf(k.val)} e o desenho dá ${pf(d,0)}`,{t:'cota',id:k.id});});
  return l.sort((a,b)=>b.grave-a.grave);}
/* folha da porta aberta a 90 graus: a ponta dela e quanto sobra até a parede da frente, no desenho */
function folhaAberta(a){const f=face(a.seg);if(!f)return null;const w=vd(a,'larg',800),t=tAb(a,f,w)+(dobraD(a)?w:0),fo=abreFora(a),s=fo?-1:1,p=pw(f,t,fo?-espS(f.o.s):0),q=soma(p,f.n,w*s),d=[f.n[0]*s,f.n[1]*s];let L=null;
  for(const c of A.chains){const v=contornoC(c);for(let i=0;i<v.length-(c.closed?0:1);i++){const m=v[i],n=v[(i+1)%v.length],e=[n[0]-m[0],n[1]-m[1]],k=d[0]*e[1]-d[1]*e[0];if(Math.abs(k)<1e-6)continue;const x=((m[0]-q[0])*e[1]-(m[1]-q[1])*e[0])/k,y=((m[0]-q[0])*d[1]-(m[1]-q[1])*d[0])/k;if(x>-w*.5&&y>=0&&y<=1&&(L==null||x<L))L=x;}}
  return{p,q,d,L};}
