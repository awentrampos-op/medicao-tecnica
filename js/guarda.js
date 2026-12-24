"use strict";
/* ---------------- guardar no aparelho ---------------- */
let bd=null;const abre=new Promise(r=>{try{const q=indexedDB.open('medicao-tecnica',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>{bd=q.result;r();};q.onerror=()=>r();setTimeout(r,2500);}catch{r();}});
const guarda=(k,v)=>new Promise(r=>{if(!bd)return r(false);try{const t=bd.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false);}catch{r(false);}});
const le=k=>new Promise(r=>{if(!bd)return r();try{const q=bd.transaction('k').objectStore('k').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r();}catch{r();}});
let ts=0,pronto=false;const jaSalva=()=>{if(pronto)gravaLocal();};addEventListener('pagehide',jaSalva);document.addEventListener('visibilitychange',()=>document.hidden&&jaSalva());
function salva(){if(!pronto||ts)return;M.data||=dataMed();ts=setTimeout(async()=>{ts=0;if(!await gravaLocal()){estado='Atenção: este navegador não está guardando a medição.';const e=$('estado');if(e)e.textContent=estado;}else mostraNuvem();},400);}
let down=null;try{window.claude?.use?.('downloads').then(d=>{down=d;});}catch{}
/* ---- arquivo da medição ----
   Um arquivo só: os geradores leem a parte `ambientes`; este aplicativo abre de novo a partir de `app`. */
const nomeArq=t=>(t||'').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim();
let arqPronto=null;
const semPD=()=>{const l=M.ambs.filter(a=>a.chains.length&&!a.pd).map(a=>a.nome);return l.length?`Arquivo salvo, mas falta o pé-direito em ${l.join(', ')}. Sem ele o gerador não monta as paredes.`:'';};
/* entrega um arquivo do jeito que o aparelho tem: Claude, folha de compartilhar do iPad ou download */
async function entrega(nome,dado,tipo,certo){
  try{if(down){await down.save({filename:nome,data:dado});avisa(certo);return true;}
    const f=new File([dado],nome,{type:tipo});
    if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[f],title:nome});avisa(certo);return true;}
    const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);avisa(certo);return true;
  }catch(e){avisa(e?.name==='AbortError'||e?.code==='declined'?'Envio cancelado. A medição continua guardada aqui.':e?.name==='NotAllowedError'?'Arquivo pronto. Toque de novo para enviar.':'O arquivo não foi salvo. Tente de novo.');return false;}}
async function exporta(){guardaBuf();await gravaLocal();const versao=itemDe(mid)?.versao;
  if(!arqPronto||arqPronto.versao!==versao||arqPronto.mid!==mid){avisa('Preparando o arquivo.');arqPronto={mid,versao,nome:(nomeArq(M.cliente)||'Sem nome')+' - medição.json',texto:JSON.stringify(await pacote())};}
  if(!await entrega(arqPronto.nome,arqPronto.texto,'application/json',semPD()||'Arquivo salvo. É ele que os geradores de paredes e de cadernos leem.'))return;
  const it=itemDe(mid);if(it){it.arquivo=versao;await guarda('lista',lista);}arqPronto=null;mostraNuvem();}
/* o PDF fica pronto na memória: se o iPad pedir um segundo toque para compartilhar, ele sai na hora */
let pdfPronto=null,fazendoPdf=false;
async function exportaPdf(){if(fazendoPdf)return;guardaBuf();await gravaLocal();const k=[itemDe(mid)?.versao,mid,soEste&&A.id].join();fazendoPdf=true;
  try{if(pdfPronto?.k!==k){avisa('Preparando o PDF.');await new Promise(r=>setTimeout(r,30));const b=await montaPdf(soEste);if(!b)return avisa('Ainda não há desenho para pôr no PDF.');pdfPronto={k,b,nome:`${nomeArq(M.cliente)||'Sem nome'} - ${soEste?nomeArq(A.nome)+' - ':''}medição.pdf`};}
    const n=pend().length;if(await entrega(pdfPronto.nome,pdfPronto.b,'application/pdf',n?`PDF salvo. Falta medir ${n}, e isso aparece escrito nele.`:'PDF salvo.'))pdfPronto=null;
  }catch(e){console.error(e);avisa('Não consegui montar o PDF. O arquivo da medição continua disponível.');}finally{fazendoPdf=false;}}
