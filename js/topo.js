"use strict";
/* ---------------- ferramentas e topo ---------------- */
const FER=[['sel','Escolher','<path d="m5.500 4 13 7.500-5.600 1.700-2.900 5.300z"/>'],0,['parede','Parede','<path d="M4 20V5h16v15M8 20V9h8v11"/>'],['pedra','Pedra','<path d="M3 8.500h18v4H3zM6 12.500V20M18 12.500V20"/>'],['viga','Viga','<path d="M3 5h18v6H3z" stroke-dasharray="3 2.600"/><path d="M12 14v6M9.500 17.500 12 20l2.500-2.500"/>'],['base','Base','<path d="M3 15h18v5H3zM6 15V6h12v9"/>'],0,['ponto','Ponto','<rect x="5" y="3.500" width="14" height="17" rx="3"/><path d="M10 11v2.500M14 11v2.500"/>'],['abertura','Abertura','<path d="M4 4h16v16H4zM12 4v16M4 12h16"/>'],['itens','Itens','<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><path d="M16.500 13.500v6M13.500 16.500h6"/>'],0,['cota','Cota','<path d="M4 12h16M4 7v10M20 7v10M7.500 9 4.500 12l3 3M16.500 9l3 3-3 3"/>'],['caneta','Caneta','<path d="m4 20 1-4.500L15.500 5 19 8.500 8.500 19zM13.500 7l3.500 3.500"/>'],['borracha','Borracha','<path d="m4 14.500 9-9 7 6.500-8 8H8zM8.500 10l7 6.500M4 20h16"/>']];
const CORES=[['#141413','Preto'],['#d5281f','Vermelho'],['#1f6fd0','Azul'],['#1c8a3e','Verde'],['#ffffff','Branco']];
function barra(){const l=foto?FER.filter(f=>f&&['sel','ponto','cota','caneta','borracha'].includes(f[0])).concat([0,['planta','Planta','<path d="M20 12H5M11 6l-6 6 6 6"/>']]):elev?FER.filter((f,i)=>f?!NEL[f[0]]&&f[0]!=='parede':i===1||i===10):FER;
  $('ferr').innerHTML=l.map(f=>{if(!f)return'<hr>';const[k,n,d]=f,on=k===tool;return`<button data-f="${k}" class="${on?'on':''}" aria-pressed="${on}">${ic(d)}${n}</button>`;}).join('');$('ferr').hidden=verFotos||verLista||tri;vistas();
  const c=$('cores');c.hidden=verFotos||verLista||tri||tool!=='caneta';if(!c.hidden){c.innerHTML=CORES.map(([k,n])=>`<button data-c="${k}" class="${k===cor?'on':''}" aria-label="${n}" aria-pressed="${k===cor}"><i style="background:${k}"></i></button>`).join('');if(innerWidth>900){const b=$('ferr').querySelector('.on').getBoundingClientRect();c.style.top=b.top-2+'px';}}}
$('cores').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cor=b.dataset.c;barra();}});
$('ferr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset.f;guardaBuf();geral=false;armado=null;if(f==='planta'){foto=null;tool='sel';sel=null;}else{tool=f;if(f!=='sel')sel=null;fi=0;}tudo();});
/* planta, parede de frente e perspectiva são três jeitos de ver a mesma medição */
function vistas(){const n=segs(),b=$('vistas');b.hidden=!n.length||verFotos||verLista||!!foto;if(b.hidden)return;const i=elev?n.findIndex(o=>o.s.id===elev):-1,v=tri?'tri':elev?'frente':'planta';
  b.innerHTML=[['planta','Planta'],['frente','Frente'],['tri','3D']].map(([k,t])=>`<button data-vi="${k}" class="${k===v?'on':''}" aria-pressed="${k===v}">${t}</button>`).join('')+(elev?`<hr><button data-vi="-1" aria-label="Parede anterior">${ic('<path d="m14 6-6 6 6 6"/>')}</button><span>Parede ${i+1} de ${n.length}</span><button data-vi="1" aria-label="Próxima parede">${ic('<path d="m10 6 6 6-6 6"/>')}</button>`:'');$('tri').hidden=!tri;}
$('vistas').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.vi,n=segs();guardaBuf();if(v==='planta')vaiPlanta();else if(v==='tri'){vaiPlanta();tri=true;cam.pronta=false;marca3='';}else if(v==='frente'){if(!elev)vaiFrente(sel?.t==='seg'?sel.id:sel&&obj(sel)?.seg||n[0].s.id);}else{const i=n.findIndex(o=>o.s.id===elev);sel=null;vaiFrente(n[(i+ +v+n.length)%n.length].s.id);}tudo();});
function topo(){$('ambs').innerHTML=M.ambs.map((a,i)=>`<button data-i="${i}" class="${i===iA?'on':''}">${esc(a.nome)}</button>`).join('')+`<button data-i="+" class="mais" aria-label="Novo ambiente">${ic('<path d="M12 5v14M5 12h14"/>')}</button>`;
  $('desfaz').disabled=!passado.length;$('refaz').disabled=!futuro.length;$('fotos').hidden=!verFotos;$('abreFotos').lastElementChild.textContent=A.fotos.length||'Fotos';$('abreFotos').setAttribute('aria-label','Fotos da obra');
  const n=pend().length,b=$('falta');b.hidden=!A.chains.length;b.className=n?'':'ok';b.innerHTML=n?`<i></i>Falta medir ${n}`:ic('<path d="m5 12.500 4.500 4.500L19 7.500"/>')+'Tudo medido';
  if($('cliente')!==document.activeElement)$('cliente').value=M.cliente;}
$('falta').onclick=()=>{guardaBuf();verFotos=verLista=false;foto=null;geral=!(geral&&!sel);sel=null;armado=null;tocouCampo=false;fi=0;tudo();};
$('abreFotos').onclick=()=>{guardaBuf();foto=null;sel=null;geral=false;verLista=false;verFotos=true;tudo();};
$('fechaFotos').onclick=()=>{verFotos=false;tool='sel';tudo();};
$('verExemplo').onclick=()=>exemplo();
function vaiAmb(i){iA=i;A=M.ambs[iA];sel=null;foto=null;elev=null;tri=false;armado=null;apagaAmb=false;verFotos=verLista=false;passado=[];futuro=[];fi=0;enquadra();tudo();}
$('ambs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;guardaBuf();geral=false;if(b.dataset.i==='+'){M.ambs.push(novoAmb('Ambiente '+(M.ambs.length+1)));iA=M.ambs.length-1;renomeando=geral=true;tool='parede';}else iA=+b.dataset.i;vaiAmb(iA);});
$('cliente').addEventListener('input',e=>{M.cliente=e.target.value;salva();});
$('desfaz').onclick=()=>{buf=null;if(passado.length){futuro.push(JSON.stringify(A));trocaA(passado.pop());tudo();}};
$('refaz').onclick=()=>{buf=null;if(futuro.length){passado.push(JSON.stringify(A));trocaA(futuro.pop());tudo();}};
$('enquadra').onclick=()=>{if(tri){cam.pronta=false;marca3='';return redesenha();}enquadra(true);};

