/* ---------------- medições guardadas ----------------
   Tudo é gravado primeiro neste aparelho (IndexedDB). A nuvem recebe uma cópia quando há sinal; nada depende dela para medir. */
"use strict";
let lista=[],mid=null,verLista=false,nuvem=null,arqs=null,enviando=false,tEnvio=0,erroNuvem='',remotas=[];
const novaVersao=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const itemDe=i=>lista.find(m=>m.mid===i),vazia=m=>!m.cliente&&!m.ambs.some(a=>a.chains.length||a.inks.length||a.fotos.length||a.pts.length);
/* dia em que a medição começou: vem do próprio código dela */
const dataMed=()=>{let t=parseInt((mid||'').slice(1,9),36);if(!(t>1.7e12&&t<=Date.now()+864e5))t=Date.now();const d=new Date(t),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`;};
let ultimo='';
async function gravaLocal(){const j=JSON.stringify(M);if(j===ultimo)return true;if(vazia(M)&&!itemDe(mid))return true;let it=itemDe(mid);if(!it){it={mid};lista.unshift(it);}
  Object.assign(it,{cliente:M.cliente,projeto:M.projeto?.id||null,loja:M.loja||'',ambs:M.ambs.map(a=>a.nome),fotos:M.ambs.reduce((t,a)=>t+a.fotos.length,0),falta:faltaTudo(M),quando:Date.now(),versao:novaVersao()});
  const r=await guardaVarios([['med:'+mid,j],['lista',lista],['aberta',mid]]);if(r){ultimo=j;agendaEnvio(6000);}return r;}
const guardaVarios=l=>new Promise(r=>{if(!bd)return r(false);try{const t=bd.transaction('k','readwrite'),o=t.objectStore('k');for(const[k,v]of l)v===undefined?o.delete(k):o.put(v,k);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false);}catch{r(false);}});
function faltaTudo(m){const a=A,s=sel;let n=0;try{sel=null;for(const x of m.ambs){A=x;n+=pend().length;}}finally{A=a;sel=s;}return n;}
async function abreMedicao(i){await gravaLocal();const d=await le('med:'+i);if(!d)return avisa('Não encontrei essa medição neste aparelho.');usa(JSON.parse(d),i);await guarda('aberta',i);await carregaFotos();verLista=false;enquadra();tudo();}
function usa(m,i){const velha=m.ambs.some(a=>!a.porBaixo&&(a.els||[]).some(e=>e.tipo==='pedra'));M=m;M.ambs.forEach(arruma);elev=null;tri=false;armado=null;VPl=null;mid=i;iA=0;A=M.ambs[0];ultimo=velha?'':JSON.stringify(M);sel=null;foto=null;verFotos=false;geral=false;buf=null;passado=[];futuro=[];fi=0;imgs={};tool=A.chains.length?'sel':'parede';}
async function carregaFotos(){for(const f of M.ambs.flatMap(a=>a.fotos)){const s=await le('foto:'+f.id);if(s)poeImg(f.id,s);else if(f.nuvem)poeImg(f.id,'/_blob/'+encodeURIComponent(f.nuvem));}}
async function novaMedicao(){await gravaLocal();usa({cliente:'',ambs:[novoAmb('Cozinha')]},'m'+novaVersao());verLista=false;enquadra();tudo();$('cliente').focus();}
/* primeira abertura desta versão: a medição que já existia entra na lista */
async function iniciaLista(h){lista=await le('lista')||[];const ab=h?.mid||await le('aberta');let d=ab&&await le('med:'+ab),i=ab;if(!d&&!lista.length){d=await le('medicao');i='m'+novaVersao();}
  if(h?.M){usa(h.M,h.mid||i||'m'+novaVersao());iA=Math.min(h.iA||0,M.ambs.length-1);A=M.ambs[iA];ultimo='';}else if(d){usa(JSON.parse(d),i);if(!itemDe(i))ultimo='';}else mid='m'+novaVersao();
  await carregaFotos();enquadra();try{navigator.storage?.persist?.();}catch{}}

/* ---- nuvem ---- */
const limite=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error('sem resposta')),ms))]);
const pendentes=()=>lista.filter(m=>m.versao!==m.enviada||m.apagar);
function agendaEnvio(ms){if(tEnvio)clearTimeout(tEnvio);tEnvio=setTimeout(()=>{tEnvio=0;envia();},ms);}
async function envia(){if(enviando||!nuvem||!navigator.onLine||!pendentes().length)return mostraNuvem();enviando=true;erroNuvem='';mostraNuvem();
  try{for(const it of[...pendentes()])await(it.apagar?apagaNuvem(it):enviaUma(it));}catch(e){erroNuvem=e?.code==='quota_exceeded'?'A nuvem está cheia. As medições continuam neste aparelho.':'';}
  enviando=false;mostraNuvem();if(pendentes().length&&!erroNuvem)agendaEnvio(45000);}
async function enviaUma(it){const versao=it.versao,j=await le('med:'+it.mid);if(!j)return;const m=JSON.parse(j),doc=nuvem.doc('medicoes/'+it.mid),antes=await limite(doc.get(),20000);if(antes.metadata.fromCache&&!antes.exists)throw new Error('sem resposta');
  /* mudou em outro aparelho desde o último envio: guarda as duas */
  if(antes.exists&&antes.data().versao!==it.enviada&&antes.data().versao!==versao)await baixa(it.mid,antes.data(),true);
  let mudou=false;if(arqs)for(const f of m.ambs.flatMap(a=>a.fotos))if(!f.nuvem){const d=await le('foto:'+f.id);if(!d)continue;const b=atob(d.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const r=await limite(arqs.upload(new Blob([u],{type:'image/jpeg'})),90000);f.nuvem=r.id;mudou=true;
      if(it.mid===mid){const z=M.ambs.flatMap(a=>a.fotos).find(k=>k.id===f.id);if(z){z.nuvem=r.id;for(const h of[passado,futuro])h.forEach((s,i)=>{const a=JSON.parse(s),k=a.fotos.find(q=>q.id===f.id);if(k){k.nuvem=r.id;h[i]=JSON.stringify(a);}});}}}
  if(mudou&&it.versao===versao){await guarda('med:'+it.mid,JSON.stringify(m));if(it.mid===mid)ultimo=JSON.stringify(M)===JSON.stringify(m)?JSON.stringify(M):ultimo;}
  const t=JSON.stringify(m),P=60000,n=Math.ceil(t.length/P);for(let k=0;k<n;k++)await limite(nuvem.doc(`medicoes/${it.mid}/partes/${versao}-${k}`).set({t:t.slice(k*P,(k+1)*P)}),30000);
  await limite(doc.set({cliente:it.cliente,ambs:it.ambs,fotos:it.fotos,falta:it.falta,quando:it.quando,versao,partes:n}),30000);it.enviada=versao;it.semFotos=m.ambs.some(a=>a.fotos.some(f=>!f.nuvem));await guarda('lista',lista);
  if(antes.exists)for(let k=0;k<(antes.data().partes||0);k++)if(antes.data().versao!==versao)nuvem.doc(`medicoes/${it.mid}/partes/${antes.data().versao}-${k}`).delete().catch(()=>{});}
async function baixa(i,r,copia=false){let t='';for(let k=0;k<r.partes;k++){const p=await limite(nuvem.doc(`medicoes/${i}/partes/${r.versao}-${k}`).get(),20000);if(!p.exists)throw new Error('incompleta');t+=p.data().t;}
  const m=JSON.parse(t),n=copia?'m'+novaVersao():i;if(copia)m.cliente=`${m.cliente||'Sem nome'} (outro aparelho)`;const it={mid:n,cliente:m.cliente,ambs:r.ambs,fotos:r.fotos,falta:r.falta,quando:r.quando,versao:r.versao,enviada:copia?null:r.versao},k=lista.findIndex(x=>x.mid===n);if(k>=0)lista[k]=it;else lista.push(it);await guardaVarios([['med:'+n,JSON.stringify(m)],['lista',lista]]);return n;}
async function apagaNuvem(it){const d=nuvem.doc('medicoes/'+it.mid),s=await limite(d.get(),20000);if(s.exists){for(let k=0;k<(s.data().partes||0);k++)await limite(nuvem.doc(`medicoes/${it.mid}/partes/${s.data().versao}-${k}`).delete(),20000);await limite(d.delete(),20000);}
  if(arqs)for(const a of it.apagar)await limite(arqs.delete(a),20000).catch(()=>{});lista=lista.filter(x=>x!==it);await guarda('lista',lista);}
async function buscaNuvem(){if(!nuvem||!navigator.onLine)return;try{const s=await limite(nuvem.collection('medicoes').get(),20000);remotas=s.docs.map(d=>({mid:d.id,...d.data()}));
    for(const r of remotas){const it=itemDe(r.mid);if(it&&!it.apagar&&it.versao===it.enviada&&r.versao!==it.enviada&&!(s.metadata.fromCache)&&r.mid!==mid)await baixa(r.mid,r);}}catch{}if(verLista)desenhaLista();}
async function apagaMedicao(i){const it=itemDe(i),d=await le('med:'+i),m=d&&JSON.parse(d),fs=m?m.ambs.flatMap(a=>a.fotos):[];await guardaVarios([['med:'+i,undefined],...fs.map(f=>['foto:'+f.id,undefined])]);
  if(it?.enviada){it.apagar=fs.map(f=>f.nuvem).filter(Boolean);}else lista=lista.filter(x=>x.mid!==i);await guarda('lista',lista);remotas=remotas.filter(r=>r.mid!==i);if(i===mid){usa({cliente:'',ambs:[novoAmb('Cozinha')]},'m'+novaVersao());enquadra();}envia();tudo();}
const situacao=m=>sis&&!nuvem?situacaoSis(m):m.versao===m.enviada?(m.semFotos?'Na nuvem, menos as fotos':'Na nuvem'):enviando&&navigator.onLine?'Enviando':!navigator.onLine?'Neste aparelho, esperando sinal':nuvem?'Neste aparelho, vai subir em instantes':m.arquivo===m.versao?'Neste aparelho, arquivo já enviado':'Só neste aparelho, falta enviar o arquivo';
function mostraNuvem(){const it=itemDe(mid);estado=!it?'':situacao(it)+'.';const e=$('estado');if(e)e.textContent=estado;const p=lista.filter(m=>!m.apagar&&m.versao!==(nuvem?m.enviada:sis?m.entregue:m.arquivo)).length,b=$('abreLista');b.classList.toggle('pende',!!p||!!novaPronta);b.setAttribute('aria-label',p?`Medições, ${p} ${nuvem?'ainda não subiram':sis?'sem entregar':'sem arquivo salvo'}`:'Medições');if(verLista)desenhaLista();}

/* ---- tela das medições ---- */
let apagando=null;const dia=t=>new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'short'})+', '+new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
function desenhaLista(){mostraSis();const l=lista.filter(m=>!m.apagar).sort((a,b)=>b.quando-a.quando),fora=remotas.filter(r=>!itemDe(r.mid)).sort((a,b)=>b.quando-a.quando),linha=(m,longe)=>{const ok=longe||m.versao===m.enviada||entregueEm(m);return`<li class="${m.mid===mid?'aberta':''}"><button class="abre" data-${longe?'baixa':'abre'}="${esc(m.mid)}"><b>${esc(m.cliente||'Sem nome')}</b><span>${esc((m.ambs||[]).join(', '))}${m.fotos?`, ${Number(m.fotos)} ${m.fotos===1?'foto':'fotos'}`:''}</span><span>${esc(dia(+m.quando))}${m.falta?`, falta medir ${Number(m.falta)}`:''}</span></button><span class="onde ${ok?'ok':''}">${longe?'Na nuvem, toque para baixar':situacao(m)}</span>${longe?'':apagando===m.mid?`<span class="linha"><button class="sec perigo" data-apaga="${esc(m.mid)}">Apagar de vez</button><button class="sec" data-nao>Manter</button></span>`:`<button class="lixo" data-pergunta="${esc(m.mid)}" aria-label="Apagar a medição ${esc(m.cliente||'sem nome')}">${ic('<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>')}</button>`}</li>`;};
  $('listaM').innerHTML=l.map(m=>linha(m)).join('')+fora.map(m=>linha(m,true)).join('')||'<li class="nada">Nenhuma medição guardada ainda.</li>';
  $('avisoNuvem').textContent=erroNuvem||(!navigator.onLine?'Sem sinal agora. Tudo o que você medir fica neste aparelho e sobe quando o sinal voltar.':nuvem?'Tudo fica neste aparelho primeiro e uma cópia sobe para a nuvem quando há sinal.':sis?'Tudo fica neste aparelho. Ao concluir, a medição vai para o card do cliente quando houver sinal.':'As medições ficam guardadas neste aparelho, com ou sem sinal. Para levar uma delas ao Drive ou ao computador, abra, toque no botão do alto à direita e escolha PDF ou Arquivo da medição.');}
$('abreLista').onclick=async()=>{guardaBuf();verLista=!verLista;verFotos=false;apagando=null;sel=null;geral=false;tudo();if(!verLista)escolhe4=null;await gravaLocal();desenhaLista();buscaNuvem();envia();buscaAgenda();};
$('fechaLista').onclick=()=>{verLista=false;escolhe4=null;tudo();};$('novaM').onclick=()=>novaMedicao();
/* abre um arquivo salvo por este aplicativo, em qualquer aparelho */
$('abreArq').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const p=JSON.parse(await f.text());if(p?.formato!==FORMATO||!Array.isArray(p.app?.ambs)||!p.app.ambs.length)throw 0;await gravaLocal();for(const[i,d]of Object.entries(p.fotos||{}))if(/^i[a-z0-9]+$/.test(i)&&/^data:image\/(jpeg|png|webp);base64,/.test(d))await guarda('foto:'+i,d);usa(p.app,'m'+novaVersao());ultimo='';await gravaLocal();await carregaFotos();verLista=false;enquadra();tudo();avisa('Medição aberta.');}catch{avisa('Este arquivo não é uma medição salva por este aplicativo.');}});
$('listaM').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.abre)return abreMedicao(d.abre);if(d.pergunta){apagando=d.pergunta;return desenhaLista();}if('nao'in d){apagando=null;return desenhaLista();}if(d.apaga){apagando=null;await apagaMedicao(d.apaga);return desenhaLista();}
  if(d.baixa){const r=remotas.find(x=>x.mid===d.baixa);b.closest('li').querySelector('.onde').textContent='Baixando';try{await baixa(r.mid,r);await abreMedicao(r.mid);}catch{avisa('Não consegui baixar. Confira o sinal e tente de novo.');desenhaLista();}}});
addEventListener('online',()=>{agendaEnvio(1500);mostraNuvem();});addEventListener('offline',mostraNuvem);
(async()=>{try{[nuvem,arqs]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('assets')]);}catch{}mostraNuvem();if(nuvem){agendaEnvio(3000);}})();
