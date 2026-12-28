"use strict";
/* ---------------- ferramentas e topo ---------------- */
const FER=[['sel','Escolher','<path d="m5.500 4 13 7.500-5.600 1.700-2.900 5.300z"/>'],0,['parede','Parede','<path d="M4 20V5h16v15M8 20V9h8v11"/>'],['pedra','Pedra','<path d="M3 8.500h18v4H3zM6 12.500V20M18 12.500V20"/>'],['viga','Viga','<path d="M3 5h18v6H3z" stroke-dasharray="3 2.600"/><path d="M12 14v6M9.500 17.500 12 20l2.500-2.500"/>'],['gesso','Gesso','<path d="M3 4h18M3 4v4h5v4h8V8h5V4"/><path d="M8 16v4M12 15v5M16 16v4" stroke-dasharray="2 2"/>'],['base','Base','<path d="M3 15h18v5H3zM6 15V6h12v9"/>'],0,['ponto','Ponto','<rect x="5" y="3.500" width="14" height="17" rx="3"/><path d="M10 11v2.500M14 11v2.500"/>'],['abertura','Abertura','<path d="M4 4h16v16H4zM12 4v16M4 12h16"/>'],['itens','Itens','<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><path d="M16.500 13.500v6M13.500 16.500h6"/>'],0,['cota','Cota','<path d="M4 12h16M4 7v10M20 7v10M7.500 9 4.500 12l3 3M16.500 9l3 3-3 3"/>'],['caneta','Caneta','<path d="m4 20 1-4.500L15.500 5 19 8.500 8.500 19zM13.500 7l3.500 3.500"/>'],['borracha','Borracha','<path d="m4 14.500 9-9 7 6.500-8 8H8zM8.500 10l7 6.500M4 20h16"/>']];
const CORES=[['#141413','Preto'],['#d5281f','Vermelho'],['#1f6fd0','Azul'],['#1c8a3e','Verde'],['#ffffff','Branco']];
function barra(){const l=foto?FER.filter(f=>f&&['sel','ponto','cota','caneta','borracha'].includes(f[0])).concat([0,['planta','Planta','<path d="M20 12H5M11 6l-6 6 6 6"/>']]):elev?FER.filter((f,i)=>f?!NEL[f[0]]&&f[0]!=='parede':i===1||i===11):FER;
  $('ferr').innerHTML=l.map(f=>{if(!f)return'<hr>';const[k,n,d]=f,on=k===tool;return`<button data-f="${k}" class="${on?'on':''}" aria-pressed="${on}">${ic(d)}${n}</button>`;}).join('');$('ferr').hidden=verFotos||verLista||tri;vistas();
  const c=$('cores');c.hidden=verFotos||verLista||tri||tool!=='caneta';if(!c.hidden){c.innerHTML=CORES.map(([k,n])=>`<button data-c="${k}" class="${k===cor?'on':''}" aria-label="${n}" aria-pressed="${k===cor}"><i style="background:${k}"></i></button>`).join('');if(innerWidth>900){const b=$('ferr').querySelector('.on').getBoundingClientRect();c.style.top=b.top-2+'px';}}}
$('cores').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cor=b.dataset.c;barra();}});
$('ferr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset.f;guardaBuf();geral=false;armado=null;if(f==='planta'){foto=null;tool='sel';sel=null;}else{tool=f;if(f!=='sel')sel=null;fi=0;}tudo();});
/* planta, parede de frente e perspectiva são três jeitos de ver a mesma medição */
function vistas(){const n=segs(),b=$('vistas');b.hidden=!n.length||verFotos||verLista||!!foto;if(b.hidden)return;const i=elev?n.findIndex(o=>o.s.id===elev):-1,v=tri?'tri':elev?'frente':'planta';
  b.innerHTML=[['planta','Planta'],['frente','Frente'],['tri','3D']].map(([k,t])=>`<button data-vi="${k}" class="${k===v?'on':''}" aria-pressed="${k===v}">${t}</button>`).join('')+(elev?`<hr><button data-vi="-1" aria-label="Parede anterior">${ic('<path d="m14 6-6 6 6 6"/>')}</button><span>Parede ${i+1} de ${n.length}</span><button data-vi="1" aria-label="Próxima parede">${ic('<path d="m10 6 6 6-6 6"/>')}</button>`:'');$('tri').hidden=!tri;}
$('vistas').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.vi,n=segs();guardaBuf();if(v==='planta')vaiPlanta();else if(v==='tri'){vaiPlanta();tri=true;cam.pronta=false;marca3='';}else if(v==='frente'){if(!elev)vaiFrente(sel?.t==='seg'?sel.id:sel&&obj(sel)?.seg||n[0].s.id);}else{const i=n.findIndex(o=>o.s.id===elev);sel=null;vaiFrente(n[(i+ +v+n.length)%n.length].s.id);}tudo();});
function topo(){$('ambs').innerHTML=M.ambs.map((a,i)=>`<button data-i="${i}" class="${i===iA?'on':''}" ${i===iA?`aria-haspopup="dialog" aria-expanded="${menuA}" aria-label="${esc(a.nome)}, renomear ou excluir"`:''}>${esc(a.nome)}${i===iA?'<svg class="seta" viewBox="0 0 12 12" aria-hidden="true"><path d="m2.500 4.500 3.500 3.500 3.500-3.500"/></svg>':''}</button>`).join('')+`<button data-i="+" class="mais" aria-label="Novo ambiente">${ic('<path d="M12 5v14M5 12h14"/>')}</button>`;
  $('desfaz').disabled=!passado.length;$('refaz').disabled=!futuro.length;$('fotos').hidden=!verFotos;$('abreFotos').lastElementChild.textContent=A.fotos.length||'Fotos';$('abreFotos').setAttribute('aria-label','Fotos da obra');
  const n=pend().length,b=$('falta');b.hidden=!A.chains.length;b.className=n?'':'ok';b.innerHTML=n?`<i></i>Falta medir ${n}`:ic('<path d="m5 12.500 4.500 4.500L19 7.500"/>')+'Tudo medido';
  if($('cliente')!==document.activeElement)$('cliente').value=M.cliente;}
$('falta').onclick=()=>{guardaBuf();verFotos=verLista=false;foto=null;geral=!(geral&&!sel);sel=null;armado=null;tocouCampo=false;fi=0;tudo();};
$('abreFotos').onclick=()=>{guardaBuf();foto=null;sel=null;geral=false;verLista=false;verFotos=true;tudo();};
$('fechaFotos').onclick=()=>{verFotos=false;tool='sel';tudo();};
$('verExemplo').onclick=()=>exemplo();
function vaiAmb(i){iA=i;A=M.ambs[iA];sel=null;foto=null;elev=null;tri=false;armado=null;verFotos=verLista=false;passado=[];futuro=[];fi=0;enquadra();tudo();$('ambs').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'nearest'});}
/* ---- tocar no nome do ambiente aberto: renomear, duplicar, excluir ---- */
let menuA=false,excluiA=false;const NOMES=['Cozinha','Lavanderia','Banheiro','Quarto','Sala','Closet','Escritório','Área gourmet'];
const conteudo=a=>{const n=a.chains.reduce((t,c)=>t+c.segs.length,0),p=(q,s,l)=>q?[`${q} ${q===1?s:l}`]:[];return[...p(n,'parede','paredes'),...p(a.pts.length,'ponto','pontos'),...p(a.itens.length,'item','itens'),...p(a.fotos.length,'foto','fotos')];};
function abreMenu(){if(menuA)return fechaMenu();guardaBuf();menuA=true;excluiA=false;sel=null;geral=false;tudo();desenhaMenu();const n=$('nomeamb');if(/^Ambiente \d+$/.test(A.nome)){n.focus();n.select();}}
function desenhaMenu(){const e=$('menuamb'),b=$('ambs').querySelector('.on')?.getBoundingClientRect(),l=conteudo(A);e.hidden=false;
  e.innerHTML=excluiA?`<h2>Excluir ${esc(A.nome)}?</h2><p>${l.length?`${esc(l.join(', ').replace(/, ([^,]*)$/,' e $1'))} saem da medição. Não dá para desfazer.`:'O ambiente está vazio.'}</p><div class="linha"><button class="sec perigo" data-am="exclui2">Excluir de vez</button><button class="sec" data-am="mantem">Manter</button></div>`
    :`<label class="tx"><span>Nome do ambiente</span><input id="nomeamb" value="${esc(A.nome)}" autocomplete="off" enterkeyhint="done"></label><div class="op solta">${NOMES.map(n=>`<button data-am="nome" data-v="${n}" class="${n===A.nome?'on':''}">${n}</button>`).join('')}</div>
    <div class="linha"><button class="sec" data-am="dup">Duplicar</button><button class="sec perigo" data-am="exclui">Excluir</button></div>`;
  e.style.left=Math.max(10,Math.min((b?.left||12)-6,innerWidth-e.offsetWidth-10))+'px';e.style.top=(b?.bottom||60)+12+'px';}
function poeNome(){const n=$('nomeamb')?.value.trim();if(n&&n!==A.nome){marca();A.nome=n;}}
function fechaMenu(){if(!menuA)return;poeNome();menuA=excluiA=false;$('menuamb').hidden=true;$('menuamb').innerHTML='';tudo();}
$('menuamb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.am;
  if(k==='nome'){$('nomeamb').value=b.dataset.v;return fechaMenu();}
  if(k==='exclui'){poeNome();excluiA=true;topo();return desenhaMenu();}
  if(k==='mantem'){excluiA=false;return desenhaMenu();}
  if(k==='exclui2'){const n=A.nome;menuA=excluiA=false;$('menuamb').hidden=true;$('menuamb').innerHTML='';M.ambs.splice(iA,1);if(!M.ambs.length)M.ambs.push(novoAmb('Cozinha'));vaiAmb(Math.min(iA,M.ambs.length-1));if(!A.chains.length)tool='parede';tudo();return avisa(`${n} foi excluído da medição.`);}
  if(k==='dup'){fechaMenu();const n=JSON.parse(JSON.stringify(A));n.id=id();n.nome=A.nome+' (cópia)';n.fotos=[];n.cotas=n.cotas.filter(c=>c.v!=='foto');n.pts.forEach(p=>{delete p.foto;});M.ambs.splice(iA+1,0,n);vaiAmb(iA+1);}});
$('menuamb').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nomeamb'){e.preventDefault();fechaMenu();}else if(e.key==='Escape')fechaMenu();});
addEventListener('pointerdown',e=>{if(menuA&&!e.target.closest('#menuamb,#ambs .on')){e.stopPropagation();fechaMenu();}},true);
$('ambs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i===String(iA)&&!verLista&&!verFotos)return abreMenu();guardaBuf();geral=false;if(b.dataset.i==='+'){M.ambs.push(novoAmb('Ambiente '+(M.ambs.length+1)));tool='parede';vaiAmb(M.ambs.length-1);return abreMenu();}vaiAmb(+b.dataset.i);});
$('cliente').addEventListener('input',e=>{M.cliente=e.target.value;salva();});
$('desfaz').onclick=()=>{buf=null;if(passado.length){futuro.push(JSON.stringify(A));trocaA(passado.pop());tudo();}};
$('refaz').onclick=()=>{buf=null;if(futuro.length){passado.push(JSON.stringify(A));trocaA(futuro.pop());tudo();}};
$('enquadra').onclick=()=>{if(tri){cam.pronta=false;marca3='';return redesenha();}enquadra(true);};

