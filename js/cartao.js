"use strict";
/* ---------------- cartão de medidas ---------------- */
let msg=null,tm=0;function avisa(t){msg=t;clearTimeout(tm);tm=setTimeout(()=>{msg=null;dica();},3200);dica();}
const DICA={pedra:'Arraste a partir da parede para pedra reta. Se ela tiver ângulo ou recorte, contorne o formato.',viga:'Arraste a partir da parede para marcar a viga ou o shaft.',base:'Arraste a partir da parede para marcar a base de alvenaria.',gesso:'Contorne o rebaixo com o dedo ou a caneta, no formato que ele tem. Não precisa acompanhar as paredes.',ponto:'Toque na parede onde está o ponto.',abertura:'Toque na parede onde fica a janela ou a porta.',cota:'Risque de um ponto ao outro do que você quer cotar e escreva a medida.'};
function dica(){const s=$('dica').firstElementChild;let t=msg;if(!t&&!verFotos&&!verLista)t=tri?'':armado?(IT[armado].cuba?`Toque na ${armado==='rasgo'?'viga':'pedra'} para colocar.`:elev?`Toque ou arraste um retângulo para colocar: ${IT[armado].n}.`:`Toque na planta para colocar: ${IT[armado].n}.`):foto?(tool==='ponto'&&!A.pts.some(p=>p.foto===foto.id)?'Toque em cada tomada ou cano que aparece na foto.':''):!A.chains.length?'':(NEL[tool]&&!A.els.some(e=>e.tipo===tool)||tool==='ponto'&&!A.pts.length||tool==='abertura'&&!A.abs.length||tool==='cota'&&!cotasDaqui().length)?DICA[tool]:'';s.textContent=t||'';s.style.display=t?'':'none';}
const ic=(d,x='')=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${x}>${d}</svg>`;
const op=(ac,l,v,c='')=>`<div class="op ${c}">${l.map(([k,n])=>`<button data-ac="${ac}" data-v="${esc(k)}" class="${k===v?'on':''}" aria-pressed="${k===v}">${esc(n)}</button>`).join('')}</div>`;
const chips=v=>op('seg',segs().map((o,i)=>[o.s.id,`${i+1}: ${o.s.med?Math.round(o.s.len):'medir'}`]),v,'solta');
const CANTO=[['E','← Da esquerda'],['D','Da direita →']];
/* tudo o que pode estar num ponto da parede; '=' troca o ponto pelo item de mesmo nome */
const TIC=[['Tomada','Tomada','<rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M10 8v2M14 8v2M10 14.5v2M14 14.5v2"/>'],
 ['Interruptor','Interruptor','<rect x="5" y="3.500" width="14" height="17" rx="3"/><path d="M9.500 8h5v8h-5zM9.500 12h5"/>'],
 ['Ponto de Rede','Rede','<path d="M4 5h16v14h-5v-3H9v3H4zM8 5v4M12 5v4M16 5v4"/>'],
 ['Saída p/ Cabo de Televisão','TV','<rect x="3" y="6.500" width="18" height="12" rx="2"/><path d="m8.500 3 3.500 3.500L15.500 3"/>'],
 ['Espelho Cego','Cego','<rect x="5" y="3.500" width="14" height="17" rx="3"/><path d="M12 7.500v.1M12 16.500v.1"/>'],
 ['=quadro','Quadro','<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12.800 7 9.500 12.500h5L11.200 17.500"/>'],
 ['Espera p/ Água Fria','Fria','<path d="M12 3.5c3.4 4 5.4 6.900 5.400 10a5.400 5.400 0 0 1-10.800 0c0-3.100 2-6 5.400-10z"/>'],
 ['Espera p/ Água Quente','Quente','<path d="M12 9c2.300 2.700 3.700 4.700 3.700 6.900a3.700 3.700 0 0 1-7.400 0C8.300 13.700 9.700 11.700 12 9zM8 3.200c1.200 1.300-1.200 2 0 3.400M12 2.600c1.200 1.300-1.200 2 0 3.400M16 3.200c1.200 1.300-1.200 2 0 3.400"/>'],
 ['Espera p/ Registro de Água','Registro','<circle cx="12" cy="9" r="5.500"/><path d="M12 14.500V21M8.500 21h7M6.500 9h11"/>'],
 ['Espera p/ Esgoto','Esgoto','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.600"/>'],
 ['=ralo','Ralo','<circle cx="12" cy="12" r="8"/><path d="M8 9.500h8M7 12h10M8 14.500h8"/>'],
 ['Espera p/ Gás','Gás','<path d="M12 3c.8 3.600 5 5.600 5 10.300A5 5 0 0 1 12 20.500a5 5 0 0 1-5-7.200c.7 1 1.500 1.500 2.300 1.600C9 10.500 10 6 12 3z"/>']];

/* vista de frente da parede: mostra o que já está nela e a medida que está sendo pedida */
function frente(sid,at){const f=face(sid);if(!f||elev||tri)return'';const pd=A.pd||2600,WW=316,HH=150,mx=34,k=Math.min((WW-2*mx)/f.L,(HH-34)/pd),w=f.L*k,h=pd*k,x0=(WW-w)/2,y0=HH-20,X=d=>+(x0+d*k).toFixed(1),Y=z=>+(y0-z*k).toFixed(1),o=sel&&obj(sel);let s='',m='';
  const R_=(d,l,z,a,fill,st,x='')=>{const y=Math.max(0,Math.min(pd,z+a)),b=Math.max(0,z);return`<rect x="${X(d)}" y="${Y(y)}" width="${Math.max(1,l*k).toFixed(1)}" height="${Math.max(1.5,(y-b)*k).toFixed(1)}" fill="${fill}" stroke="${st}" stroke-width="1.3" ${x}/>`;};
  const T=(t,x,y,on,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${on?14:12}" font-weight="${on?700:550}" fill="${on?COR.sel:'#5f5e59'}" paint-order="stroke" stroke="#f5f4f0" stroke-width="4">${esc(t)}</text>`;
  const L=(x1,y1,x2,y2,on)=>`<path d="M${x1} ${y1}L${x2} ${y2}M${x1-3} ${y1+3}l6 -6M${x2-3} ${y2+3}l6 -6" fill="none" stroke="${on?COR.sel:'#a3a29c'}" stroke-width="${on?2.2:1.1}"/>`;
  const V_=(q,v)=>{const u=at===q&&buf!==null?buf||'…':v==null?'medir':Math.round(v*10)/10;return String(u).replace('.',',');};
  s+=`<rect x="${x0}" y="${Y(pd)}" width="${w}" height="${h}" fill="#fff" stroke="#87867f" stroke-width="1.400"/><path d="M8 ${y0}H${WW-8}" stroke="#141413" stroke-width="2"/>`;
  for(const[a,b]of trechosRod(sid))s+=R_(a,b-a,0,altRod(achaSeg(sid).s),at==='rodH'?'#5f5e59':'#e3e1da','#87867f');
  for(const e of A.els)if(e.seg===sid){const d=daEsq(f,e.canto,e.de||0,e.c||0),on=o===e;if(e.tipo==='pedra'){const z0=baixoP(e),S_=topoP(e)-z0,F_=hsf(e,'F');s+=R_(d,e.c,z0,S_,on?COR.sel:'#d9d6cb','#a33');for(const z of frontoes(e)){const x=z.q.map(p=>p[0]);s+=R_(d+Math.min(...x),Math.max(...x)-Math.min(...x),z0+S_,F_,'#e6e2d6','#a33');}
    if(on){const xm=X(d+e.c*.3),xs=X(d+e.c*.7);if(['H','hE','hD','hT'].includes(at)){const xx={H:xm,hE:X(d)+8,hD:X(d+e.c)-8,hT:X(d+e.c*.5)}[at];m+=L(xx,Y(0),xx,Y(z0),true)+T(V_(at,at==='H'?hsf(e,'H'):e[at]),Math.max(30,Math.min(WW-60,xx+6)),Y(z0/2)+4,true,'start');}if(at==='S')m+=T('S '+V_('S',hsf(e,'S')),xs,Y(z0)+15,true);if(at==='F'||at==='Fe')m+=T((at==='F'?'F ':'')+V_(at,at==='F'?F_:e.Fe),xs,Y(z0+S_+(F_||0))-6,true);}}else if(noTeto(e)){const z=zViga(e);s+=R_(d,e.c,z,pd-z,on?'#14141326':COR[e.tipo]+'1c',COR[e.tipo],'stroke-dasharray="4 3"');}else s+=R_(d,e.c,0,e.alt||150,on?'#8f8d85':'#e3e1da',COR.base);}
  for(const a of A.abs)if(a.seg===sid){const l=vd(a,'larg',800),d=tAb(a,f,l),jan=a.tipo.startsWith('Janela'),z=jan?vd(a,'peit',1000):0,al=vd(a,'alt',jan?1000:2100),on=o===a;s+=R_(d,l,z,al,on?'#e3e1da':'#f3f2ee',on?COR.sel:'#87867f');if(ehGiro(a)){const[h,q]=dobraD(a)?[d+l,d]:[d,d+l];s+=`<path d="M${X(q)} ${Y(z)}L${X(h)} ${Y(z+al/2)}L${X(q)} ${Y(z+al)}" fill="none" stroke="#a3a29c" ${abreFora(a)?'stroke-dasharray="3 3"':''}/>`;}
    if(on){const E=a.canto!=='D';m+=E?L(X(0),Y(z+al/2),X(d),Y(z+al/2),at==='dist'):L(X(d+l),Y(z+al/2),X(f.L),Y(z+al/2),at==='dist');if(a.dist2!=null||at==='dist2')m+=E?L(X(d+l),Y(z+al/2),X(f.L),Y(z+al/2),at==='dist2'):L(X(0),Y(z+al/2),X(d),Y(z+al/2),at==='dist2');m+=L(X(d),Y(z+al)+0,X(d+l),Y(z+al),at==='larg')+L(X(d+l*.5),Y(z),X(d+l*.5),Y(z+al),at==='alt');if(jan&&z)m+=L(X(d+l*.5),Y(0),X(d+l*.5),Y(z),at==='peit');
      const p={dist:[E?X(d/2):X((d+l+f.L)/2),Y(z+al/2)-6],dist2:[E?X((d+l+f.L)/2):X(d/2),Y(z+al/2)-6],larg:[X(d+l/2),Y(z+al)-6],alt:[X(d+l*.5)+6,Y(z+al/2)+4,'start'],peit:[X(d+l*.5)+6,Y(z/2)+4,'start']}[at];if(p)m+=T(V_(at,a[at]),p[0],p[1],true,p[2]);}}
  for(const i of[...A.itens].filter(i=>i.seg===sid&&i.dest!=='sai').sort((a,b)=>(a===o)-(b===o))){const b=itCaixa(i),on=o===i;s+=R_(b.t0,b.w,b.z0,b.h,on?'#d3d1c9':'#ebe9e2',on?COR.sel:'#87867f');
    if(on){const E=i.canto!=='D',m_=(b.t0+b.t1)/2,xe=X(b.c.c?m_:b.t0),xd=X(b.c.c?m_:b.t1),ym=Y((b.z0+b.z1)/2);m+=(E?L(X(0),ym,xe,ym,at==='dist'):L(xd,ym,X(f.L),ym,at==='dist'))+L(X(b.t0),Y(b.z1),X(b.t1),Y(b.z1),at==='larg')+L(X(b.t1),Y(b.z0),X(b.t1),Y(b.z1),at==='alt')+(b.z0>1?L(X(m_),Y(0),X(m_),Y(b.z0),at==='base'):'');const p={dist:[E?(X(0)+xe)/2:(xd+X(f.L))/2,ym-6],larg:[X(m_),Y(b.z1)-6],alt:[X(b.t1)+6,ym+4,'start'],base:[X(m_)+6,Y(b.z0/2)+4,'start']}[at];if(p)m+=T(V_(at,i[at]),p[0],p[1],true,p[2]);}}
  let ps=A.pts.map((p,i)=>({p,i})).filter(q=>q.p.seg===sid);for(const{p,i}of ps){const d=p.dist==null?p.t??f.L/2:daEsq(f,p.canto,p.dist),z=vd(p,'alt',1100),x=X(d),y=Y(Math.min(z,pd)),on=o===p,c=CPT(p.tipo);
    if(on){const E=p.canto!=='D';m+=(E?L(X(0),y,x,y,at==='dist'):L(x,y,X(f.L),y,at==='dist'))+L(x,Y(0),x,y,at==='alt');if(at==='dist')m+=T(V_('dist',p.dist),E?(X(0)+x)/2:(x+X(f.L))/2,y-7,true);if(at==='alt')m+=T(V_('alt',p.alt),x+9,(y+Y(0))/2+4,true,'start');m+=`<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#fff" stroke-width="2"/>`;}
    else s+=`<circle cx="${x}" cy="${y}" r="4.500" fill="${c}" stroke="#fff" stroke-width="1.200"/>`;}
  const ls=sel?.t==='seg'&&at==='len';m+=T(ls?V_('len',o.med?o.len:null):achaSeg(sid).s.med?Math.round(f.L):'medir',WW/2,HH-4,ls);
  if(sel?.t==='seg'&&at==='alt')m+=T(V_('alt',o.alt),WW/2,Y((o.alt||900)/2),true);
  return`<svg class="frente${sel?.t==='pt'||sel?.t==='ab'||sel?.t==='it'?'':' baixo'}" viewBox="0 0 ${WW} ${HH}" role="img" aria-label="Parede ${nSeg(sid)} vista de frente">${s}${m}</svg>`;}

const X_=`<button data-ac="fecha" aria-label="Fechar">${ic('<path d="m6 6 12 12M18 6 6 18"/>')}</button>`;
const cab=(t,b='',c='')=>`<div class="cab">${b?`<span class="bola" style="background:${c}">${b}</span>`:''}<h2>${esc(t)}</h2>${X_}</div>`;
function painel(){
  const o=sel&&obj(sel),l=campos(),I=$('info'),at=l[fi]?.k;let h='',dep='';
  const aberto=!verFotos&&!verLista&&(!!o||geral||!foto&&!tri&&tool==='itens'||!!foto&&!['caneta','borracha','cota'].includes(tool)),era=$('painel').hidden;$('painel').hidden=!aberto;
  if(!aberto){$('tec').classList.remove('on');return;}
  if(foto&&!o)h=cab('Foto').replace(X_,'')+`<p class="rot">Qual parede aparece aqui?</p>${segs().length?chips(foto.seg):'<p>Desenhe as paredes primeiro para ligar a foto a uma delas.</p>'}<p style="margin-top:12px">Esquerda e direita são de quem olha de frente para a parede.</p><button class="sec" data-ac="delfoto">Apagar a foto</button>`;
  else if(!sel&&!geral&&tool==='itens')h=catalogo();
  else if(!sel){h=`<div class="cab"><h2>${esc(A.nome)}</h2><button data-ac="renomeia" aria-label="Mudar o nome do ambiente" style="margin:0">${ic('<path d="m4 20 1-4.500L15.500 5 19 8.500 8.500 19z"/>')}</button>${X_}</div>`;}
  else if(sel.t==='canto'){const d=donoCanto(),n=d.c.segs.length,a=anguloCanto();h=cab(d.e?`Canto ${d.e.tipo==='gesso'?'do':'da'} ${NEL[d.e.tipo].toLowerCase()}`:'Canto da parede')+`<p>${d.e?'Entre os lados '+letra((sel.i-1+n)%n)+' e '+letra(sel.i%n)+'. ':''}${d.e||a==null?'Arraste o canto no desenho para mudar o formato.':'Para conferir o esquadro, marque 600 mm numa parede e 800 mm na outra e meça a diagonal entre as marcas. Em 90 graus ela dá 1000.'}${a!=null&&!campos().length?` O ângulo está em ${String(Math.round(a*10)/10).replace('.',',')} graus.`:''}</p>`;}
  else if(sel.t==='it')h=cartaoItem(o,at);
  else if(sel.t==='cota')h=cab(o.nome||'Cota')+`<label class="tx"><span>O que está sendo medido</span><input data-tx="nome" value="${esc(o.nome)}" placeholder="Ex.: vão da geladeira" autocomplete="off"></label>`;
  else if(sel.t==='seg')h=cab(`Parede ${nSeg(sel.id)}`)+op('tipo',[['parede','Parede'],['mureta','Mureta'],['guarda','Guarda-corpo'],['vão','Vão livre']],o.tipo)+(o.tipo==='guarda'?op('gc',GCS,o.gc||'vidro'):'')+(o.tipo==='vão'?'':op('curva',[['r','Reta'],['f','Curva para fora'],['d','Curva para dentro']],curvo(o)?o.cur:'r')+(curvo(o)&&(o.fl!=null||o.raio)?`<p style="margin-top:8px">Raio ${pf(raioDe(o),0)}, desenvolvimento ${pf(desenvolve(o),0)}. O que fica nesta parede é medido em linha reta, pela corda.</p>`:''))+frente(sel.id,at),dep=obraParede(o)+(maisMed&&o.prumo>0?op('prumop',[['d','Pende para dentro'],['f','Pende para fora']],o.prumoP||'d'):'');
  else if(sel.t==='el'){h=cab(`${NEL[o.tipo]} na parede ${nSeg(o.seg)}`)+frente(o.seg,at);dep=op('canto',CANTO,o.canto)+(o.tipo==='pedra'||o.tipo==='base'?`<div class="obra">${obraPedra(achaSeg(o.seg).s)}</div>`:'')+(o.tipo==='viga'?op('vigaref',[['piso','Medi do piso'],['pedra','Medi da pedra']],A.vigaRef):'')+(o.tipo==='gesso'?op('ref',[['p','Medi do piso'],['t','Medi do teto']],o.ref||'p'):'')+(noTeto(o)?op('vira',[['viga','É viga'],['gesso','É gesso']],o.tipo):'')+(o.tipo==='pedra'?(hsf(o,'F')?cartaoFr(o):'')+(A.els.filter(e=>e.tipo==='pedra').length>1?op('so',[['n','H, S e F de todas as pedras'],['s','Só desta']],o.so?'s':'n'):''):'');}
  else if(sel.t==='pt'){const e=lePt(o.tipo),fam=e?e.f:o.tipo;h=cab(nomePt(o.tipo),A.pts.indexOf(o)+1,CPT(o.tipo)).replace('</h2>',`</h2><button data-ac="trocap" class="ondep">Parede ${o.seg?nSeg(o.seg):'?'}</button>`)
    +`<div class="tipos">${TIC.map(([t,n,d])=>`<button data-ac="${t[0]==='='?'viraitem':'tipo'}" data-v="${esc(t.replace('=',''))}" class="${t===fam?'on':''}" aria-pressed="${t===fam}" style="${t===fam?'background':'color'}:${CPT(t)}">${ic(d)}<span>${n}</span></button>`).join('')}</div>`
    +(e?`<div class="caixas">${op('cx',[['4x2','4x2'],['4x4','4x4']],e.cx)}${op('qt',(e.cx==='4x2'?[1,2,3]:[1,2,3,4]).map(q=>[String(q),String(q)]),String(e.q)).replace('<div',`<div aria-label="Quantos na mesma caixa"`)}${e.cx==='4x2'?op('ori',[['v','Vertical'],['h','Horizontal']],o.ori==='h'?'h':'v'):''}</div>`:o.tipo==='Espelho Cego'?op('ori',[['v','Vertical'],['h','Horizontal']],o.ori==='h'?'h':'v'):'')
    +(!o.seg||trocaP?`<p class="rot">Em qual parede?</p>${chips(o.seg)}`:frente(o.seg,at));dep=op('canto',CANTO,o.canto)+op('piso',[['n','Sai da parede'],['s','Sai do piso']],o.piso?'s':'n');}
  else if(sel.t==='ab')h=cab(o.tipo.startsWith('Janela')?'Janela':'Porta')+op('tipo',[['Janela Deslizante','De correr'],['Janela Basculante','Basculante'],['Porta de Giro','Porta'],['Porta Correr Alum 2P','P. correr']],o.tipo)+(ehGiro(o)?op('dobra',[['E','Dobradiça à esquerda'],['D','Dobradiça à direita']],dobraD(o)?'D':'E')+op('abre',[['d','Abre para dentro'],['f','Abre para fora']],abreFora(o)?'f':'d'):'')+frente(o.seg,at),dep=op('canto',CANTO,o.canto);
  else if(!ehFuro(o)){const p=cubaPos(o),tr=A.itens.some(i=>i.naCuba===o.id);h=cab(nomeCuba(o))+op('mod',MODC.map(m=>[m[0],m[1]]),modC(o),'solta');dep=(p&&o.larg&&(o.dE!=null||o.dD!=null)?`<p style="margin-top:10px">O centro da cuba fica a ${pf(p.x+p.l/2-p.B.x0)} do lado esquerdo e a ${pf(p.B.x1-p.x-p.l/2)} do lado direito da pedra.</p>`:'')+`<div class="linha pe">${tr?'':'<button class="sec" data-ac="poetor">Pôr torneira no centro</button>'}</div>`;}
  else h=cab(o.tipo)+op('tipo',[['Recorte','Recorte'],['Furo redondo','Furo']],o.tipo),dep=op('canto',CANTO,o.canto);
  const mostra=!(foto&&!o)&&l.length>0&&!(!sel&&!geral&&tool==='itens');
  if(mostra)h+=`<div class="campos">${l.map((f,i)=>{const v=valor(f.k),n=v==null?null:String(Math.round(v*10)/10).replace('.',',');return i===fi&&(sel||tocouCampo||A.pd==null)?`<label class="campo on"><span>${f.l}</span><input id="val" inputmode="none" autocomplete="off" placeholder="medir" aria-label="${esc(f.l)}, em milímetros" value="${esc(buf!==null?buf:n??'')}"></label>`:`<button class="campo" data-campo="${i}"><span>${f.l}</span><b class="${n===null?f.o?'opc':'nada':''}">${n===null?f.o?'opcional':'medir':(deConta(f.k)?'<i>pela conta</i> ':'')+esc(n)}</b></button>`;}).join('')}</div>`;h+=dep;if(mostra&&!sel&&A.chains.length)h+=obraAmb();if(sel?.t==='it')h+=(o.seg?op('canto',CANTO,o.canto):'')+textosItem(o);
  const bt=(ac,d,n,on='')=>`<button class="sec ${on}" data-ac="${ac}">${ic(d)}${n}</button>`,FR='<path d="M4 4h16v16H4zM4 15h16M9 15v5M15 15v5"/>';
  if(o&&o.seg&&!elev&&!foto&&['pt','ab','it'].includes(sel.t))h+=`<div class="linha pe forma">${bt('frente',FR,'Ver de frente')}</div>`;
  if(o&&!foto&&['seg','el'].includes(sel.t))h+=`<div class="linha pe forma">${elev||o.tipo==='vão'?'':bt('frente',FR,'Ver de frente')}${o.tipo==='viga'||o.tipo==='gesso'||o.tipo==='vão'?'':bt('maismed','<path d="M5 4v16h15M5 14h6v6"/>',sel.t==='seg'?'Esquadro e prumo':o.tipo==='pedra'?'Nível, por baixo':'Nível',maisMed?'on':'')}${elev?'':(tool!=='sel'?`<button class="sec" data-ac="mexe">${ic('<path d="M5 19 19 5M5 19v-5M5 19h5M19 5v5M19 5h-5"/>')}Puxar os cantos</button>`:'')+`${sel.t==='seg'&&curvo(o)?'':`<button class="sec" data-ac="dente">${ic('<path d="M3 8h6v8h6V8h6"/>')}${sel.t==='seg'?'Dente':'Recorte'}</button><button class="sec" data-ac="quebra">${ic('<path d="M3 17 12 7l9 10"/><circle cx="12" cy="7" r="2.200"/>')}Novo canto</button>`}${sel.t==='el'&&!o.forma?`<button class="sec" data-ac="lados">${ic('<path d="M4 6l16-2v15L4 18z"/>')}Medir cada lado</button>`:''}${sel.t==='el'&&o.tipo!=='base'&&o.tipo!=='gesso'?`<button class="sec" data-ac="furo">${ic('<path d="M3 5h18v14H3z"/><circle cx="12" cy="12" r="3.200"/>')}${o.tipo==='viga'?'Rasgo do duto':'Furo'}</button>`:''}`}</div>`;
  if(sel?.t==='canto')h+='<div class="linha pe"><button class="sec" data-ac="tira">Tirar este canto</button></div>';
  else if(o)h+=`<div class="linha pe">${sel.t==='pt'||sel.t==='it'&&o.seg?'<button class="sec" data-ac="outro">Outro ao lado</button>':''}${sel.t==='it'&&o.tipo==='torneira'&&o.seg&&!o.naCuba&&cubaDa(o)?'<button class="sec" data-ac="cencuba">Centralizar na cuba</button>':''}${sel.t==='it'&&o.seg&&ct(o).gira?'<button class="sec" data-ac="gira">Girar</button>':''}${sel.t==='seg'&&achaSeg(sel.id).c.segs.length===1?'<button class="sec" data-ac="flip">Inverter o lado</button>':''}<button class="sec" data-ac="del">Apagar</button></div>`;
  if(mostra&&!sel&&(geral||tool!=='itens')){const p=pend(),d=desvios();h+=A.chains.length?`<h2 style="margin:20px 0 4px">${p.length?`Falta medir ${p.length}`:'Tudo medido'}</h2>${p.map((x,i)=>`<button class="pend" data-pend="${i}">${esc(x.txt)}</button>`).join('')||'<p>Nenhuma medida ficou para trás neste ambiente.</p>'}${d.length?`<h2 style="margin:20px 0 4px">Vale conferir</h2>${d.map((x,i)=>`<button class="pend ${x.grave?'grave':'leve'}" data-desvio="${i}">${esc(x.txt)}</button>`).join('')}`:''}`:'';
    h+=`<label class="tx"><span>Observações do ambiente</span><textarea data-tx="obs" rows="3" placeholder="O que não cabe em medida">${esc(A.obs)}</textarea></label>
    ${sis?`<button class="acao conclui" data-ac="conclui">${entregueEm(itemDe(mid))?'No card do cliente':naFila(itemDe(mid))?'Concluída, na fila':'Concluir medição'}</button><p style="margin:6px 0 0">${esc(M.projeto?`${M.projeto.cliente}${M.projeto.codigo?`, ${M.projeto.codigo}`:''}. ${SERVICO[M.projeto.servico]||SERVICO.medicao}.`:'Você escolhe o cliente na próxima tela.')}</p>`:''}<h2 style="margin:22px 0 2px">Salvar</h2>${M.ambs.length>1?op('soeste',[['n','Todos no PDF'],['s','Só '+A.nome]],soEste?'s':'n'):''}
    <div class="capa"><label class="tx"><span>Loja, na capa do PDF</span><input data-med="loja" list="lojas" value="${esc(M.loja||'')}" autocomplete="off"></label><label class="tx"><span>Data da medição</span><input data-med="data" type="date" value="${esc(M.data||dataMed())}"></label></div><datalist id="lojas">${[...new Set(lista.map(m=>m.loja).filter(Boolean))].map(l=>`<option value="${esc(l)}"></option>`).join('')}</datalist>
    <button class="salva" data-ac="pdf">${ic('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12.500h6M9 16h6"/>')}<span><b>PDF</b>Para o lojista, o cliente ou quem vai continuar o trabalho</span></button>
    <button class="salva" data-ac="baixa">${ic('<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>')}<span><b>Arquivo da medição</b>Para os geradores de paredes e de cadernos</span></button><p id="estado" style="margin:10px 0 0">${esc(estado)}</p>`;}
  const rola=I.scrollTop;I.innerHTML=h;I.scrollTop=era?0:rola;/* no cartão do ambiente a lista do que falta vem primeiro: o quadro só abre quando se toca numa medida */
  const dig=mostra&&(!!sel||tocouCampo||at==='pd'&&A.pd==null);$('tec').classList.toggle('on',dig);if(dig)poeQuadro();{const c=I.querySelector(rola_||'.campo.on'),qual=JSON.stringify([sel?.t,sel?.id,at,campoVisto_()]);/* só corre até a medida quando ela muda: quem rolou o cartão continua onde estava */if(c&&(rola_||qual!==campoVisto)){campoVisto=qual;const a=c.getBoundingClientRect(),b=I.getBoundingClientRect();if(a.bottom>b.bottom-6)I.scrollTop+=a.bottom-b.bottom+10;else if(a.top<b.top+44)I.scrollTop-=b.top-a.top+50;}rola_='';}
}
let trocaP=false,maisTipos=false,rola_='',campoVisto='';const campoVisto_=()=>$('tec').classList.contains('on');
let estado='',grupoIt=0,buscaIt='',soEste=false,tocouCampo=false;
/* ---- itens do local ---- */
const semAcento=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tamIt=o=>{const c=ct(o),v=/^ralo/.test(o.tipo)&&o.alt==null?[o.larg,o.prof]:[o.larg,o.alt,o.prof];return v.every(x=>x==null)?'sem medida':c.red&&(o.prof==null||c.k==='torneira')?[...(o.larg!=null?['Ø '+pf(o.larg)]:[]),...(o.alt!=null?['altura '+pf(o.alt)]:[]),...(o.prof!=null?['bico '+pf(o.prof)]:[])].join(', '):v.map(x=>x==null?'?':pf(x)).join(' × ');};
const chipsIt=()=>{const q=semAcento(buscaIt.trim()),l=q?GRUPOS.flatMap(g=>g[1]).filter((i,n,t)=>semAcento(i[1]).includes(q)&&t.findIndex(z=>z[0]===i[0])===n):GRUPOS[grupoIt][1];return l.map(([k,n])=>`<button data-arma="${k}" class="${armado===k?'on':''}" aria-pressed="${armado===k}">${esc(n)}</button>`).join('')||'<p>Nada com esse nome. Use "Outro eletro", "Outro móvel" ou "Outro item" e escreva o nome.</p>';};
function catalogo(){const c=armado&&IT[armado],l=A.itens;return`<div class="cab"><h2>O que tem no local</h2>${X_}</div><input id="buscait" type="search" value="${esc(buscaIt)}" placeholder="Procurar: geladeira, ralo, TV" aria-label="Procurar item" autocomplete="off">
  <div class="op solta grupos" id="grupos">${GRUPOS.map(([n],i)=>`<button data-gr="${i}" class="${i===grupoIt&&!buscaIt?'on':''}">${esc(n)}</button>`).join('')}</div><div class="op solta" id="chipsit">${chipsIt()}</div>
  ${c&&!c.pt&&!c.cuba?`<div class="linha pe"><button class="sec" data-ac="solist">Só listar, sem posição</button></div>`:''}
  ${l.length?`<h2 style="margin:20px 0 4px">Neste ambiente: ${l.length}</h2>${l.map(o=>`<button class="pend item ${faltaIt(o).length?'':'leve'}" data-item="${o.id}"><span>${esc(nomeIt(o))}<small>${esc(tamIt(o))}${o.seg?`, parede ${nSeg(o.seg)}`:', só na lista'}</small></span></button>`).join('')}`:'<p style="margin-top:14px">Escolha um item e toque na planta. O que o cliente só tem, sem lugar definido, pode ficar só na lista.</p>'}`;}
const cartaoItem=(o,at)=>cab(nomeIt(o))+op('dest',DESTINO,o.dest)+(o.seg?frente(o.seg,at):'<div class="linha" style="margin-top:10px"><button class="acao" data-ac="coloca">Colocar na planta</button></div>');
const textosItem=o=>`<label class="tx"><span>Nome</span><input data-tx="nome" value="${esc(o.nome||'')}" placeholder="${esc(ct(o).n)}" autocomplete="off"></label><label class="tx"><span>Marca e modelo</span><input data-tx="marca" value="${esc(o.marca||'')}" autocomplete="off"></label><label class="tx"><span>Observação</span><input data-tx="obs" value="${esc(o.obs||'')}" autocomplete="off"></label>`;
/* a caneta do iPad também pode escrever o número direto no campo */
$('info').addEventListener('input',e=>{if(e.target.id!=='val')return;const t=e.target.value.replace('.',',').replace(/[^0-9,]/g,'').slice(0,7);buf=t;if(t!==e.target.value)e.target.value=t;redesenha();});
$('info').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const o=sel&&obj(sel),v=b.dataset.v;
  if(b.dataset.arma){guardaBuf();const k=b.dataset.arma;if(IT[k].fer){armado=null;sel=null;elev=null;tool=IT[k].fer;return tudo();}armado=armado===k?null:k;colocando=null;return tudo();}
  if(b.dataset.gr){grupoIt=+b.dataset.gr;buscaIt='';return painel();}
  if(b.dataset.item){escolhe({t:'it',id:b.dataset.item});return tudo();}
  if(b.dataset.desvio){const d=desvios()[+b.dataset.desvio];if(d.s){if(d.g==='esquadro'||d.g==='prumo'||d.g==='nivel')maisMed=true;rola_=d.s.rola||'';escolhe(d.s);}return tudo();}
  if(b.dataset.campo){tocouCampo=true;guardaBuf();fi=+b.dataset.campo;return tudo();}
  if(b.dataset.pend){const p=pend()[+b.dataset.pend];rola_=p.rola||p.s?.rola||'';if(p.s){escolhe({t:p.s.t,id:p.s.id});if(p.s.campo)fi=Math.max(0,campos().findIndex(f=>f.k===p.s.campo));const q=p.s.t==='pt'&&obj(p.s);if(q&&!q.seg&&q.foto)abreFoto(q.foto,p.s);}else{guardaBuf();sel=null;geral=true;fi=0;}return tudo();}
  const a=b.dataset.ac;if(!a)return;
  if(a==='frente'){const s=sel,v=s.t==='seg'?s.id:o.seg;vaiFrente(v);sel=s;return tudo();}
  if(a==='maismed'){guardaBuf();maisMed=!maisMed;const l=campos();fi=maisMed?Math.max(0,l.findIndex(f=>['lenB','hE'].includes(f.k))):0;return tudo();}
  if(a==='soeste'){soEste=v==='s';return painel();}
  if(a==='pdf')return exportaPdf();
  if(a==='conclui')return conclui();
  if(a==='solist'){marca();const n=novoItem(armado);escolhe({t:'it',id:n.id});return tudo();}
  if(a==='coloca'){colocando=o.id;armado=o.tipo;tool='itens';sel=null;elev=null;return tudo();}
  if(a==='fecha'){tocouCampo=false;if(tool==='itens'&&!sel){tool='sel';armado=null;}guardaBuf();sel=null;geral=false;queueMicrotask(mostraSel);return tudo();}
  if(a==='trocap'){trocaP=!trocaP;return painel();}
  if(a==='renomeia')return abreMenu();
  if(a==='baixa'||a==='copia')return exporta(a);
  if(a==='mexe'){guardaBuf();tool='sel';return tudo();}
  guardaBuf();marca();
  const pe_=sel?.t==='pt'&&lePt(o.tipo);
  if(a==='tipo'&&sel.t==='pt'&&/^(Tomada|Interruptor|Ponto de Rede)$/.test(v)){if(!pe_||pe_.f!==v)o.tipo=fazPt(v,v==='Tomada'?2:1,pe_?pe_.cx:'4x2');}
  else if(a==='cx')o.tipo=fazPt(pe_.f,pe_.q,v);else if(a==='qt')o.tipo=fazPt(pe_.f,+v,pe_.cx);else if(['ori','dobra','abre','gc','ref'].includes(a))o[a]=v;
  else if(a==='curva'){if(v==='r')soltaCurva(o);else o.cur=v;fi=Math.max(0,campos().findIndex(f=>f.k===(o.med?'fl':'len')));if(v==='r')fi=0;}
  else if(a==='fr')trocaFr(o,v);else if(a==='so'){if(v==='s')Object.assign(o,{so:true,H:A.H,S:A.S,F:A.F});else{for(const k of['so','H','S','F'])delete o[k];}}
  else if(a==='vira'){o.tipo=v;if(v==='gesso')o.ref??='p';}
  else if(a==='mod'){poeMod(o,v);const l=campos();fi=Math.max(0,l.findIndex(f=>!f.o&&valor(f.k)==null));}
  else if(a==='cencuba')o.naCuba=cubaDa(o).a.id;
  else if(a==='poetor'){const z=cubaPos(o),n=novoItem('torneira',o.seg,z.d+z.x+z.l/2,{naCuba:o.id});n.d.af=Math.max(40,Math.round((z.B.y0+z.y0)/20)*10);escolhe({t:'it',id:n.id});}
  else if(a==='poe')poeObra(/^f[pb]$/.test(b.dataset.k)&&sel?.t==='el'?achaSeg(o.seg).s:o||A,b.dataset.k,v);else if(a==='todas')emTodas(o);else if(a==='viraitem')viraItem(o,v);
  else if(a==='gira'){const c=ct(o),l=vd(o,'larg',c.l),p=vd(o,'prof',c.p);[o.larg,o.prof]=[o.prof,o.larg];Object.assign(o.d??={},{larg:p,prof:l});o.gira=!o.gira;}
  else if(a==='outro'&&sel.t==='it'){const q=itCaixa(o),n=JSON.parse(JSON.stringify(o));n.id=id();n.dist=null;(n.d??={}).t=Math.max(q.w/2,Math.min(q.f.L-q.w/2,(q.t0+q.t1)/2+q.w+100));A.itens.push(n);escolhe({t:'it',id:n.id});}
  else if(a==='tipo'){o.tipo=v;if(/Esgoto/.test(v)&&sel.t==='pt'&&o.dist==null&&o.alt==null)o.piso=true;}else if(a==='canto'){if(sel.t==='ab'&&v!==o.canto)[o.dist,o.dist2]=[o.dist2??null,o.dist??null];o.canto=v;}else if(a==='dest')o.dest=v;else if(a==='prumop')o.prumoP=v;else if(a==='caip')o.caiP=v;
  else if(a==='lados'){daForma(o);acerta(o);const l=campos();fi=Math.max(0,l.findIndex(f=>valor(f.k)==null||deConta(f.k)));}else if(a==='piso')o.piso=v==='s';else if(a==='vigaref')A.vigaRef=v;
  else if(a==='seg'){trocaP=false;if(o){o.seg=v;if(foto&&!foto.seg)foto.seg=v;}else{foto.seg=v;A.pts.forEach(p=>{if(p.foto===foto.id&&!p.seg)p.seg=v;});}}
  else if(a==='flip'){const c=achaSeg(sel.id).c;c.flip=!c.flip;}
  else if(a==='outro'){const n={...o,id:id(),dist:null,t:o.t};if(o.foto)n.fx=Math.min(.97,o.fx+.07);if(o.t!=null||o.dist!=null){const f=o.seg&&face(o.seg);n.t=f?Math.min(f.L,(o.dist==null?o.t??0:daEsq(f,o.canto,o.dist))+150):0;}A.pts.push(n);escolhe({t:'pt',id:n.id});}
  else if(a==='dente')dente();else if(a==='quebra')quebra();else if(a==='tira')tiraCanto();
  else if(a==='furo'){const f=face(o.seg),n=novoFuro(o,daEsq(f,o.canto,o.de||0,o.c)+o.c/2,o.p/2);escolhe({t:'cuba',id:n.id});}
  else if(a==='del')del();
  else if(a==='delfoto'){A.fotos=A.fotos.filter(f=>f.id!==foto.id);A.pts.forEach(p=>{if(p.foto===foto.id)delete p.foto;});A.cotas=A.cotas.filter(k=>k.foto!==foto.id);foto=null;verFotos=true;}
  tudo();});
let colocando=null;
$('info').addEventListener('focusin',e=>{if(e.target.dataset.tx)marca();});
$('info').addEventListener('input',e=>{const m=e.target.dataset.med;if(m){M[m]=e.target.value;return salva();}const k=e.target.dataset.tx;if(k){(sel?obj(sel):A)[k]=e.target.value;redesenha();salva();}else if(e.target.id==='buscait'){buscaIt=e.target.value;$('chipsit').innerHTML=chipsIt();$('grupos').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===grupoIt&&!buscaIt));}});
$('info').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.tx&&e.target.tagName==='INPUT')e.target.blur();});
function del(){if(sel.t!=='seg'){A[LST[sel.t]]=A[LST[sel.t]].filter(o=>o.id!==sel.id);if(sel.t==='el')A.cubas=A.cubas.filter(c=>c.pedra!==sel.id);if(sel.t==='cota')esquadraTudo();sel=null;return;}
  const{c,i}=achaSeg(sel.id);aoNominal(c);for(const s of c.segs)delete s.esq;const v=verts(c),sid=sel.id;if(elev===sid)vaiPlanta();A.itens.forEach(o=>{if(o.seg===sid){o.seg=null;o.dist=o.af=null;}});A.cotas=A.cotas.filter(k=>k.v!==sid);c.ligs=(c.ligs||[]).filter(g=>!g.ids.includes(sid));
  if(c.closed){c.x=v[i+1][0];c.y=v[i+1][1];c.segs=[...c.segs.slice(i+1),...c.segs.slice(0,i)];c.closed=false;}
  else{const d=c.segs.slice(i+1);c.segs=c.segs.slice(0,i);if(d.length)A.chains.push({id:id(),x:v[i+1][0],y:v[i+1][1],closed:false,segs:d});if(!c.segs.length)A.chains=A.chains.filter(k=>k!==c);}
  const x=A.els.filter(e=>e.seg===sid).map(e=>e.id);A.els=A.els.filter(e=>e.seg!==sid);A.abs=A.abs.filter(e=>e.seg!==sid);A.cubas=A.cubas.filter(e=>e.seg!==sid&&!x.includes(e.pedra));A.pts=A.pts.filter(p=>p.seg!==sid||p.foto).map(p=>p.seg===sid?{...p,seg:null}:p);A.fotos.forEach(f=>{if(f.seg===sid)f.seg=null;});sel=null;}

$('teclas').innerHTML=['1','2','3','⌫','4','5','6','Limpar','7','8','9','OK',',','0','000'].map(k=>`<button data-k="${k}" class="${k==='OK'?'ok':k.length>1&&k!=='000'?'t2':''}" ${k==='⌫'?'aria-label="Apagar um número"':''}>${k}</button>`).join('');
function tecla(k){if(k==='OK')return ok();if(k==='⌫'){if(buf===null){const v=valor(campos()[fi]?.k);buf=v==null?'':String(Math.round(v*10)/10).replace('.',',');}buf=buf.slice(0,-1);}else if(k==='Limpar')buf='';else{buf=buf??'';if(buf.length<7&&!(k===','&&buf.includes(',')))buf+=k;}const c=$('val');if(c){c.value=buf;}painel();redesenha();}
$('teclas').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();tecla(b.dataset.k);}});
$('teclas').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('button');if(b)tecla(b.dataset.k);}});
addEventListener('keydown',e=>{if(e.target.id==='val'){if(e.key==='Enter'){e.preventDefault();ok();}else if(e.key==='Escape'){escolhe(null);tudo();}return;}if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();return(e.shiftKey?$('refaz'):$('desfaz')).click();}if(!$('tec').classList.contains('on'))return;
  if(/^[0-9,]$/.test(e.key))tecla(e.key);else if(e.key==='Backspace')tecla('⌫');else if(e.key==='Enter'&&e.target===document.body)ok();else if(e.key==='Escape'){escolhe(null);tudo();}});

