"use strict";
/* ---------------- ligação com o Sistema Bonetto ----------------
   O aparelho entra uma vez com um código criado no sistema (endereço + chave deste aparelho). A chave fica só aqui, no IndexedDB.
   Concluir a medição prepara o PDF e os dados na hora e põe na fila; a fila sobe quando houver sinal e nunca se perde ao fechar. */
let sis=null,agenda=[],agendaEm=0,escolhe4=null,colando=false,erroSis='',subindo=false,tSis=0;
const temSis=!noClaude,SERVICO={medicao:'PDF no card do cliente',medicao_paredes:'PDF e paredes no card do cliente',completo:'PDF e paredes no card, depois o seu ajuste'};
async function carregaSis(){if(!temSis)return;sis=await le('sistema')||null;const a=await le('agenda');if(a){agenda=a.l;agendaEm=a.em;}mostraSis();if(sis){buscaAgenda();sobe();}}
/* o código é o endereço da função e a chave, separados por # */
function leCodigo(t){t=(t||'').trim().replace(/\s+/g,'');const m=/^(https:\/\/[a-z0-9.-]+(?:\/[\w./-]*)?|http:\/\/(?:localhost|127\.0\.0\.1):\d+\/[\w./-]*)#([a-f0-9]{40,100})$/i.exec(t);return m&&{url:m[1].replace(/\/+$/,''),codigo:m[2]};}
async function pede(acao,op={},q=sis,ms=30000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);let r,j;try{r=await fetch(`${q.url}/${acao}`,{...op,signal:c.signal,headers:{Authorization:'Bearer '+q.codigo},credentials:'omit',cache:'no-store'});j=await r.json().catch(()=>null);}finally{clearTimeout(t);}
  if(!r.ok||!j?.ok){const e=new Error(j?.erro||`o sistema respondeu ${r.status}`);e.status=r.status;throw e;}return j;}
const motivo=e=>e.status===401?'Este aparelho foi desligado no sistema. Crie um código novo em Prazos.':e.status?`O sistema não aceitou: ${e.message}.`:navigator.onLine?'Não consegui falar com o sistema agora. Tento de novo sozinho.':'';
async function ligaSis(t){const q=leCodigo(t);if(!q){erroSis='Este código não é do Sistema Bonetto. Copie inteiro e cole de novo.';return mostraSis();}erroSis='';avisa('Ligando ao sistema.');
  try{const j=await pede('agenda',{},q);sis=q;colando=false;agenda=j.projetos;agendaEm=Date.now();await guarda('sistema',q);await guarda('agenda',{l:agenda,em:agendaEm});avisa('Aparelho ligado ao sistema.');}catch(e){erroSis=e.status===401?'Código não aceito. Crie outro no sistema, em Prazos.':motivo(e)||'Para ligar, é preciso ter sinal.';}mostraSis();mostraNuvem();}
async function buscaAgenda(){if(!sis||!navigator.onLine)return;try{agenda=(await pede('agenda')).projetos;agendaEm=Date.now();erroSis='';await guarda('agenda',{l:agenda,em:agendaEm});}catch(e){erroSis=motivo(e);}mostraSis();}

/* ---- escolher o cliente ---- */
const ambsDe=p=>p.ambientes?.length?p.ambientes:['Cozinha'],doProj=p=>({id:p.projeto_id,codigo:p.codigo||'',cliente:p.cliente||'',loja:p.loja||'',servico:p.servico||'medicao'});
async function medeProjeto(p){if(escolhe4!==null){/* a medição já feita ganha o dono */const i=escolhe4;escolhe4=null;if(i!==mid)await abreMedicao(i);M.projeto=doProj(p);M.cliente=p.cliente;if(p.loja)M.loja=p.loja;await gravaLocal();tudo();return conclui();}
  const it=lista.find(m=>!m.apagar&&m.projeto===p.projeto_id);if(it)return abreMedicao(it.mid);
  await gravaLocal();usa({cliente:p.cliente||'',loja:p.loja||'',projeto:doProj(p),ambs:ambsDe(p).map(novoAmb)},'m'+novaVersao());ultimo='';await gravaLocal();verLista=false;enquadra();tudo();}

/* ---- concluir ---- */
const entregueEm=it=>it?.entregue===it?.versao&&!!it?.entregue,naFila=it=>it?.concluida===it?.versao&&!!it?.concluida&&!entregueEm(it);
let concluindo=false;
async function conclui(){if(!sis||concluindo)return;guardaBuf();M.data||=dataMed();await gravaLocal();if(!M.projeto){escolhe4=mid;verLista=true;sel=null;geral=false;tudo();desenhaLista();avisa('De qual cliente é esta medição?');return;}
  const it=itemDe(mid);if(!it)return avisa('Desenhe o ambiente antes de concluir.');if(entregueEm(it))return avisa('Esta medição já está no card do cliente.');concluindo=true;
  try{avisa('Preparando a medição.');await new Promise(r=>setTimeout(r,30));const pdf=await montaPdf(false);if(!pdf){avisa('Ainda não há desenho para entregar.');return;}
    const nome=nomeArq(M.cliente)||'Medição';if(!await guarda('envio:'+mid,{mid,versao:it.versao,projeto:M.projeto.id,nome,pdf:await pdf.arrayBuffer(),dados:JSON.stringify(await pacote(false))}))return avisa('Este aparelho não guardou a entrega. Libere espaço e tente de novo.');
    it.concluida=it.versao;it.erro='';await guarda('lista',lista);const n=pend().length;avisa((navigator.onLine?'Enviando ao card do cliente.':'Concluída. Sobe sozinha quando houver sinal.')+(n?` Falta medir ${n}.`:''));sobe();}
  catch(e){console.error(e);avisa('Não consegui preparar a entrega. O PDF e o arquivo continuam disponíveis.');}finally{concluindo=false;mostraNuvem();painel();}}
function agendaSobe(ms){clearTimeout(tSis);tSis=setTimeout(sobe,ms);}
async function sobe(){if(subindo||!sis||!navigator.onLine)return mostraNuvem();const l=lista.filter(m=>m.concluida&&m.concluida!==m.entregue&&!m.recusada);if(!l.length)return;subindo=true;mostraNuvem();let volta=false;
  for(const it of l){const e=await le('envio:'+it.mid);if(!e){it.concluida='';continue;}
    const f=new FormData();f.append('projeto_id',e.projeto);f.append('medicao',e.mid);f.append('versao',e.versao);f.append('pdf',new Blob([e.pdf],{type:'application/pdf'}),`${e.nome} - medição.pdf`);f.append('dados',new Blob([e.dados],{type:'application/json'}),`${e.nome} - medição.json`);
    try{await pede('enviar',{method:'POST',body:f},sis,180000);const z=itemDe(it.mid);if(z){z.entregue=e.versao;z.erro='';}const novo=await le('envio:'+it.mid);if(novo?.versao===e.versao)await guardaVarios([['envio:'+it.mid,undefined]]);else volta=true;if(it.mid===mid||verLista)avisa(`${it.cliente||'Medição'}: entregue no card do cliente.`);}
    catch(x){it.erro=motivo(x);/* recusa definitiva espera a pessoa; queda de sinal tenta de novo */if([400,404,413].includes(x.status))it.recusada=true;else volta=true;if(x.status===401){erroSis=motivo(x);volta=false;break;}}}
  await guarda('lista',lista);subindo=false;mostraNuvem();mostraSis();painel();if(volta)agendaSobe(60000);}
const situacaoSis=m=>entregueEm(m)?'No card do cliente':naFila(m)?m.recusada?m.erro:subindo&&navigator.onLine?'Enviando ao card':m.erro||'Concluída, esperando sinal':m.entregue?'Mudou depois de entregue, conclua de novo':m.concluida?'Mudou depois de concluída, conclua de novo':'Neste aparelho, falta concluir';

/* ---- na tela das medições ---- */
const quandoSis=t=>new Date(t).toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'})+', '+new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
function mostraSis(){const e=$('sistema');if(!e)return;e.hidden=!temSis;if(e.hidden||!verLista)return;
  if(!sis){e.innerHTML=colando?`<div class="colar"><label class="tx"><span>Código criado no sistema, em Prazos, Aplicativo de medição</span><input id="codSis" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cole aqui"></label><button class="acao" data-si="liga">Ligar</button><button class="sec" data-si="desiste">Voltar</button></div>${erroSis?`<p class="falha">${esc(erroSis)}</p>`:''}`:`<div class="colar"><span>Ligue este aparelho ao Sistema Bonetto para a medição ir sozinha ao card do cliente.</span><button class="sec" data-si="cola">Ligar ao sistema</button></div>`;return;}
  const h=Date.now()-864e5/2,ag=agenda.filter(p=>p.inicio&&!p.entregue),prox=ag.filter(p=>+new Date(p.inicio)>h),antes=ag.filter(p=>+new Date(p.inicio)<=h).reverse(),sem=agenda.filter(p=>!p.inicio&&!p.entregue),fim=agenda.filter(p=>p.entregue),bt=p=>`<li><button class="abre" data-pj="${esc(p.projeto_id)}"><b>${esc(p.cliente)}</b><span>${esc([p.loja,...(p.ambientes||[])].filter(Boolean).join(', '))}</span><span>${p.inicio?esc(quandoSis(p.inicio))+'. ':''}${esc(SERVICO[p.servico]||SERVICO.medicao)}</span></button></li>`,
    bloco=(t,l)=>l.length?`<h2>${t}</h2><ul class="agenda">${l.map(bt).join('')}</ul>`:'',mais=(t,l)=>l.length?`<details ${escolhe4!==null&&!ag.length?'open':''}><summary>${t} (${l.length})</summary><ul class="agenda">${l.map(bt).join('')}</ul></details>`:'';
  e.innerHTML=(escolhe4!==null?'<div class="colar"><b>De qual cliente é esta medição?</b><button class="sec" data-si="cancela">Agora não</button></div>':'')+(bloco('Medições agendadas',prox)||(agendaEm&&!antes.length?'<h2>Medições agendadas</h2><p>Nenhuma medição agendada no sistema.</p>':''))+bloco('Já passaram, sem medição entregue',antes)+mais('Projetos ainda sem data',sem)+(escolhe4!==null?mais('Com medição entregue',fim):'')
    +`<p class="pesis">${erroSis?`<span class="falha">${esc(erroSis)}</span> `:''}${agendaEm?`Agenda de ${esc(dia(agendaEm))}.`:''} <button data-si="atualiza">Atualizar</button><button data-si="desliga">Desligar do sistema</button></p>`;}
$('sistema').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.si;if(b.dataset.pj){const p=agenda.find(x=>x.projeto_id===b.dataset.pj);if(p)await medeProjeto(p);return;}
  if(k==='cola'){colando=true;erroSis='';mostraSis();$('codSis').focus();}else if(k==='desiste'){colando=false;erroSis='';mostraSis();}else if(k==='liga')ligaSis($('codSis').value);else if(k==='cancela'){escolhe4=null;verLista=false;tudo();}
  else if(k==='atualiza'){avisa(navigator.onLine?'Buscando a agenda.':'Sem sinal agora.');await buscaAgenda();for(const m of lista)delete m.recusada;sobe();}
  else if(k==='desliga'){if(b.dataset.certo){sis=null;agenda=[];agendaEm=0;escolhe4=null;await guardaVarios([['sistema',undefined],['agenda',undefined]]);mostraSis();mostraNuvem();}else{b.dataset.certo=1;b.textContent='Tocar de novo para desligar';}}});
addEventListener('online',()=>{if(sis){buscaAgenda();agendaSobe(1500);}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sis){sobe();if(Date.now()-agendaEm>6e5)buscaAgenda();}});
