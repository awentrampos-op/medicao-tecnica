"use strict";
/* ---------------- medição em PDF ----------------
   Folhas A4 deitadas: planta, paredes de frente com a tabela do que há em cada uma, conferência e fotos. O que falta sai escrito "medir". */
const PA={w:842,h:595,m:34};
/* desenha uma vista da medição num papel de w x h unidades, sem mexer no que está na tela */
function imprime(ctx,w,h,x={}){const e={g,W,H,V,VF,sel,foto,elev,tri,tool,traco,geral,buf,armado,postos,linhas,fila};
  try{g=ctx;W=w;H=h;V={...V};VF={...VF};sel=null;foto=x.foto||null;elev=x.elev||null;tri=false;tool='sel';traco=null;geral=false;buf=null;armado=null;impr=true;const a=alvoDaVista();if(a)Object.assign(foto?VF:V,a);desenha();}
  finally{impr=null;({g,W,H,V,VF,sel,foto,elev,tri,tool,traco,geral,buf,armado,postos,linhas,fila}=e);}}
const mm=v=>v==null?'a medir':pf(v),de_=(v,x)=>v==null?'posição a medir':`${pf(v)} ${x}`,lado_=o=>`da ${o.canto==='D'?'direita':'esquerda'}`;
/* o que há em cada parede, com as medidas escritas */
function linhasDaParede(v){const l=[],ad=(n,t,x,c='#3d3d3a')=>l.push({n,t,x,c});
  A.pts.forEach((p,i)=>{if(p.seg===v)ad(String(i+1),nomePt(p.tipo),[de_(p.dist,lado_(p)),`altura ${mm(p.alt)}`,...(caixaPt(p)?[caixaPt(p)]:[]),...(p.piso?[`sai do piso, a ${mm(p.af)} da parede`]:[])],CPT(p.tipo));});
  for(const a of A.abs)if(a.seg===v)ad('',{'Janela Deslizante':'Janela de correr','Janela Basculante':'Janela basculante','Porta de Giro':'Porta'}[a.tipo]||'Porta de correr',[de_(a.dist,lado_(a)),`${mm(a.larg)} × ${mm(a.alt)}`,...(a.tipo.startsWith('Janela')?[`peitoril ${mm(a.peit)}`]:[]),...(ehGiro(a)?[textoPorta(a)]:[])]);
  for(const e of A.els)if(e.seg===v){const k=q=>mm(e.ok?.[q]?e[q]:null);ad('',NEL[e.tipo],[e.forma?`lados ${lados(e).map(z=>`${letra(z.i)} ${mm(z.s.med?z.s.len:null)}`).join(', ')}`:`${k('c')} × ${k('p')}`,...(e.ok?.de&&!e.de?['encostada no canto '+(e.canto==='D'?'direito':'esquerdo')]:[de_(e.ok?.de?e.de:null,lado_(e))]),e.tipo==='pedra'?`altura ${mm(e.H||A.H)}, saia ${mm(e.S||A.S)}`:e.tipo==='viga'?`${A.vigaRef==='pedra'?'vão até a pedra':'altura do piso'} ${mm(e.alt)}`:`altura ${mm(e.alt)}`]);
    for(const c of A.cubas)if(c.pedra===e.id)ad('',ehFuro(c)?c.tipo:c.tipo==='Tanque'?'Tanque':c.tipo==='Cuba Dupla'?'Cuba dupla':'Cuba',[c.tipo==='Furo redondo'?`Ø ${mm(c.larg)}`:`${mm(c.larg)} × ${mm(c.prof)}`,de_(c.dist,lado_(c)),`${mm(c.frente)} ${c.par||c.tipo==='Furo redondo'?'da parede':'da frente'}`]);}
  for(const o of A.itens)if(o.seg===v)ad('',nomeIt(o),[tamIt(o),...(o.dist==null?[]:[de_(o.dist,lado_(o))]),...(o.base>0?[`a ${mm(o.base)} do piso`]:[]),...(o.dest==='sai'?['vai sair']:o.dest==='novo'?['vai no móvel']:[])]);
  return l;}
/* ---- marca ----
   Refeita em traço a partir da capa das medições da Bonetto Operações. Marca nova: troque só esta parte. */
const MARCA={nome:'BONETTO OPERAÇÕES',linha:['APOIO TÉCNICO PARA LOJAS DE','MÓVEIS PLANEJADOS'],fundo:'#ebebeb',faixa:'#a6a6a6'};
/* o "B.", com h de altura; x é a haste */
function simbolo(c,x,y,h,cor_='#000'){const k=h/313;c.strokeStyle=c.fillStyle=cor_;c.lineCap='butt';c.setLineDash([]);const a=(r,cy,e)=>{c.lineWidth=e*k;c.beginPath();c.arc(x,y+cy*k,r*k,-Math.PI/2,Math.PI/2);c.stroke();};a(76,80,8);a(104,203.5,12);c.lineWidth=7*k;c.beginPath();c.moveTo(x,y+30*k);c.lineTo(x,y+313*k);c.stroke();c.beginPath();c.arc(x+122*k,y+300*k,11.5*k,0,7);c.fill();}
const escreveM=(c,s,x,y,z,vao=0,cor_='#000',al='left',f='marca')=>{c.font=`700 ${z}px ${f}`;c.vao=vao;c.fillStyle=cor_;c.textAlign=al;c.textBaseline='alphabetic';c.fillText(s,x,y);c.vao=0;},largM=(c,s,z,vao=0)=>{c.font=`700 ${z}px marca`;c.vao=vao;const w=c.measureText(s).width;c.vao=0;return w;};
/* capa em pé, nas proporções da folha original (1415 x 2000) */
function capa(pdf,ambs){const p=pdf.pagina(595,842),c=new Papel(pdf,p,0,0,595/1415);c.fillStyle=MARCA.fundo;c.fillRect(0,0,1415,2003);c.fillStyle=MARCA.faixa;c.beginPath();c.roundRect(142,137,1130,259,66);c.fill();escreveM(c,'MEDIÇÃO TÉCNICA',707,286,51,5.5,MARCA.fundo,'center');
  c.fillStyle='#000';c.fillRect(141,598,1132,3.6);escreveM(c,'CLIENTE',707,674,36,4,'#000','center');
  let q=(M.cliente||'').trim(),z=54;while(z>30&&largM(c,q,z)>1110)z-=2;while(q&&largM(c,q+'…',z)>1110)q=q.slice(0,-1);if(q!==(M.cliente||'').trim())q+='…';escreveM(c,q,707,570,z,0,'#000','center');
  let y=855;const campo=(r,v)=>{escreveM(c,r+':',144,y,36,4);const x=144+largM(c,r+':',36,4)+24;c.font='400 38px leve';const l=[];let a='';for(const w of String(v||'').split(' ')){const n=a?a+' '+w:w;if(a&&c.measureText(n).width>1270-x){l.push(a);a=w;}else a=n;}l.push(a);l.slice(0,3).forEach((s,i)=>escreveM(c,s,x,y+i*52,38,0,'#1f1f1f','left','leve'));y+=122+(Math.min(3,l.length)-1)*52;};
  const d=/^(\d{4})-(\d\d)-(\d\d)$/.exec(M.data||dataMed());campo('DATA',d?`${d[3]}/${d[2]}/${d[1]}`:'');campo('LOJA',(M.loja||'').trim());campo(ambs.length>1?'AMBIENTES':'AMBIENTE',ambs.map(a=>a.nome).join(', '));
  simbolo(c,678.5,1569,156.5);escreveM(c,MARCA.nome,707,1790,32,3.4,'#000','center');MARCA.linha.forEach((s,i)=>escreveM(c,s,707,1825+i*29,28,2.6,'#4a4a4a','center','leve'));}
async function montaPdf(soEste=false){
  const pdf=new Pdf(),m=PA.m,quem=(M.cliente||'').trim(),dia_=new Date((M.data||dataMed())+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}),a0=A,ambs=(soEste?[A]:M.ambs).filter(a=>a.chains.length||a.itens.length||a.fotos.length||a.inks.length||a.obs),fotos={};
  if(!ambs.length)return null;
  for(const f of ambs.flatMap(a=>a.fotos)){let i=imgs[f.id];if(!i?.complete||!i.naturalWidth)continue;try{const k=Math.min(1,1500/Math.max(f.w,f.h)),c=document.createElement('canvas');c.width=Math.round(f.w*k);c.height=Math.round(f.h*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);fotos[f.id]={complete:true,pdfK:f.id,src:c.toDataURL('image/jpeg',.8),naturalWidth:c.width,naturalHeight:c.height};}catch{}}
  capa(pdf,ambs);let c=null,y=0;
  const t=(s,x,yy,z=9.5,peso=450,cor_='#141413',al='left')=>{c.font=`${peso} ${z}px x`;c.fillStyle=cor_;c.textAlign=al;c.textBaseline='alphabetic';c.fillText(s,x,yy);},larg=(s,z,peso=450)=>{c.font=`${peso} ${z}px x`;return c.measureText(s).width;},
    fio=(x0,yy,x1,cor_='#d3d1c9',e=.6)=>{c.strokeStyle=cor_;c.lineWidth=e;c.setLineDash([]);c.beginPath();c.moveTo(x0,yy);c.lineTo(x1,yy);c.stroke();},
    quebra_=(s,w,z,peso=450)=>{const o=[];for(const par of String(s).split(/\n/)){let l='';for(let p of par.split(/\s+/)){while(larg(p,z,peso)>w&&p.length>1){let k=p.length-1;while(k>1&&larg(p.slice(0,k),z,peso)>w)k--;if(l){o.push(l);l='';}o.push(p.slice(0,k));p=p.slice(k);}const n=l?l+' '+p:p;if(l&&larg(n,z,peso)>w){o.push(l);l=p;}else l=n;}o.push(l);}return o;},
    folha=(titulo)=>{const p=pdf.pagina(PA.w,PA.h);c=new Papel(pdf,p);const ap=(s,w,z)=>{if(larg(s,z,650)<=w)return s;while(s&&larg(s+'…',z,650)>w)s=s.slice(0,-1);return s.trim()+'…';},q=ap(quem,260,10.5);let n=A.nome.toLocaleUpperCase('pt-BR');const lt=larg(titulo,10.5),lim=PA.w-2*m-larg(q,10.5,650)-lt-60;while(n&&largM(c,n,13,1.3)>lim)n=n.slice(0,-1);if(n.length<A.nome.length)n=n.trim()+'…';
      c.fillStyle=MARCA.fundo;c.beginPath();c.roundRect(m,m-6,PA.w-2*m,30,8);c.fill();escreveM(c,n,m+14,m+13.7,13,1.3,'#141413');t(titulo,m+14+largM(c,n,13,1.3)+12,m+13.4,10.5,450,'#5f5e59');if(q)t(q,PA.w-m-14,m+13.4,10.5,650,'#141413','right');y=m+36;return p;};
  try{for(const a of ambs){A=a;esquadraTudo();const n=segs();
    if(n.length||a.inks.length){const p=folha('Planta'),dados=[['Pé-direito',mm(a.pd||null)],['Espessura das paredes',pf(a.esp||150)],...(a.piso!=null?[['Piso',a.piso?'colocado':'não tem']]:[]),...(a.forro!=null?[['Forro',a.forro?'tem':'não tem']]:[]),...(a.els.some(e=>e.tipo==='pedra')?[['Altura da pedra',mm(a.H)],['Saia da pedra',mm(a.S)],...(a.F?[['Rodabanca',pf(a.F)]]:[])]:[])],k=.72,w=PA.w-2*m,h=PA.h-m-24-y-44;
      const q=new Papel(pdf,p,m,y,k);q.save();q.beginPath();q.rect(0,0,w/k,h/k);q.clip();imprime(q,w/k,h/k);q.restore();
      let x=m;const yy=PA.h-m-40;fio(m,yy-8,PA.w-m);for(const[r,v]of dados){t(r,x,yy+4,8.5,450,'#5f5e59');t(v,x,yy+19,13,650,v==='a medir'?'#7a4a05':'#141413');x+=Math.max(larg(r,8.5),larg(v,13,650))+30;}t(a.chains.some(k=>k.segs.some(s=>s.mat==='drywall'&&s.tipo!=='vão'))?'Medidas em milímetros. Parede branca: drywall':'Medidas em milímetros',PA.w-m,yy+19,8.5,450,'#5f5e59','right');}
    /* dente pequeno e vazio já está cotado na planta */
    const ps=n.filter(o=>o.s.tipo!=='vão'&&(o.s.len>=200||linhasDaParede(o.s.id).length)),cw=(PA.w-2*m-24)/2;
    for(let i=0;i<ps.length;i+=2){const p=folha(ps.length>1&&i+1<ps.length?`Paredes ${nSeg(ps[i].s.id)} e ${nSeg(ps[i+1].s.id)}, de frente`:`Parede ${nSeg(ps[i].s.id)}, de frente`),y0=y,fundo=PA.h-m-18;
      ps.slice(i,i+2).forEach((o,j)=>{const x=m+j*(cw+24),v=o.s.id,z=8.6,la=linhasDaParede(v).map(r=>({...r,l:quebra_(r.x.join(', '),cw-132,z)})),extra=o.s.tipo==='mureta'?`mureta, altura ${mm(o.s.alt)}`:'',est=textoParede(o.s);
        const tot=la.reduce((s_,r)=>s_+r.l.length*11+5,0),hd=Math.max(200,Math.min(330,fundo-y0-18-tot-8)),k=.6;
        t(`Parede ${nSeg(v)}`,x,y0+9,11.5,650);t([o.s.med?pf(o.s.len):'sem medida',extra,est].filter(Boolean).join(', '),x+larg(`Parede ${nSeg(v)}`,11.5,650)+8,y0+9,9.5,450,'#5f5e59');
        const q=new Papel(pdf,p,x,y0+16,k);q.save();q.beginPath();q.rect(0,0,cw/k,hd/k);q.clip();imprime(q,cw/k,hd/k,{elev:v});q.restore();
        let yy=y0+16+hd+12,sobra=0;fio(x,yy-9,x+cw);if(!la.length)t('Nada marcado nesta parede.',x,yy+3,z,450,'#5f5e59');
        la.forEach((r,ix)=>{const alt=r.l.length*11+5;if(yy+alt>fundo+4){sobra++;return;}if(r.n){c.fillStyle=r.c;c.beginPath();c.arc(x+6,yy,6,0,7);c.fill();t(r.n,x+6,yy+2.8,8,650,'#fff','center');}t(quebra_(r.t,108,z,650)[0],x+17,yy+3,z,650);r.l.forEach((s,k_)=>t(s,x+132,yy+3+k_*11,z,450,/medir/.test(s)?'#7a4a05':'#3d3d3a'));yy+=alt;fio(x,yy-9.5,x+cw,'#e4e2dc',.4);if(ix===la.length-1)return;});
        if(sobra)(a._resto??=[]).push([v,la.slice(-sobra)]);});}
    /* conferência: o texto corre em duas colunas e abre folha nova quando enche */
    const blocos=[],ad=(h,l)=>l.length&&blocos.push([h,l]),pe=pend().map(x=>x.txt),dv=desvios();
    for(const[v,l]of a._resto||[])ad(`Parede ${nSeg(v)}, continuação`,l.map(r=>`${r.n?r.n+' ':''}${r.t}: ${r.x.join(', ')}`));delete a._resto;
    ad(`Falta medir (${pe.length})`,pe);ad('Como está a obra',linhasObra());ad('Vale conferir na obra',dv.map(d=>[d.txt+'.',d.grave]));
    ad('O que existe no local',a.itens.map(o=>`${nomeIt(o)}: ${tamIt(o)}${o.seg?`, parede ${nSeg(o.seg)}`:', sem posição marcada'}${{sai:', vai sair',novo:', vai no móvel'}[o.dest]||', fica no lugar'}${o.marca?`. ${o.marca}`:''}${o.obs?`. ${o.obs}`:''}`));
    ad('Cotas livres',a.cotas.filter(k=>k.v!=='foto').map((k,i)=>`${k.nome||`Cota ${i+1}`}: ${mm(k.val)}, ${k.v==='planta'?'na planta':`na parede ${nSeg(k.v)}`}`));ad('Observações',a.obs?[a.obs]:[]);
    if(blocos.length){folha('Conferência');let col=0;const y0=y,fundo=PA.h-m-20,prox=()=>{if(++col>1){folha('Conferência, continuação');col=0;}y=y0;};
      for(const[h_,l]of blocos){if(y>fundo-50)prox();let x=m+col*(cw+24);t(h_,x,y+9,11.5,650);y+=24;for(const r of l){const s=Array.isArray(r)?r[0]:r,li=quebra_(s,cw-14,9.5);if(y+li.length*13>fundo)prox();x=m+col*(cw+24);const cr=/^Falta medir/.test(h_)?'#d08a1d':r[1]===1?'#c22a21':'#87867f';c.fillStyle=cr;c.beginPath();c.arc(x+3,y-3,2,0,7);c.fill();for(const q of li){if(y>fundo){prox();x=m+col*(cw+24);}t(q,x+14,y,9.5);y+=13;}y+=4;}y+=10;}}
    const fs=a.fotos.filter(f=>fotos[f.id]);for(let i=0;i<fs.length;i+=2){const p=folha('Fotos'),y0=y;fs.slice(i,i+2).forEach((f,j)=>{const x=m+j*(cw+24),h=PA.h-m-24-y0-18,s=Math.min(cw/f.w,h/f.h),w=f.w*s,al=f.h*s,k=.62;t(f.seg&&nSeg(f.seg)?`Parede ${nSeg(f.seg)}`:'Sem parede marcada',x,y0+9,11.5,650);
        const q=new Papel(pdf,p,x,y0+18,k),im=imgs[f.id];q.save();q.beginPath();q.rect(0,0,w/k,al/k);q.clip();imgs[f.id]=fotos[f.id];try{imprime(q,w/k,al/k,{foto:f});}finally{imgs[f.id]=im;}q.restore();});}
  }}finally{A=a0;}
  /* rodapé com a marca; a capa fica fora da contagem */
  pdf.pg.slice(1).forEach((p,i)=>{c=new Papel(pdf,p);const yy=PA.h-m+7;simbolo(c,m+2,yy-13,15,'#141413');escreveM(c,MARCA.nome,m+16,yy,6.8,.75,'#141413');t(`Medição técnica, ${dia_}`,PA.w/2,yy,8,450,'#5f5e59','center');t(`${i+1} de ${pdf.pg.length-1}`,PA.w-m,yy,8,450,'#5f5e59','right');});
  return pdf.fim({titulo:[quem||'Medição',...(soEste?[A.nome]:[])].join(', ')});}
