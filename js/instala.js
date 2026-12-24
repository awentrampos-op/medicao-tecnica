"use strict";
/* ---------------- aplicativo instalado ----------------
   Fora do Claude, a página se guarda no aparelho e abre sem sinal. Dentro do Claude nada disto roda. */
const noClaude=!!window.claude||self!==top, instalado=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const ehIpad=/iPad|iPhone/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let guardado=false,novaPronta=null;
function mostraInstala(){const e=$('instala');if(noClaude||!('serviceWorker'in navigator)){e.hidden=true;return;}
  e.hidden=false;if(novaPronta){e.innerHTML='<span>Há uma versão nova do aplicativo. Suas medições continuam como estão.</span><button class="acao" data-in="troca">Atualizar</button>';return;}
  if(instalado()){e.hidden=true;return;}
  e.innerHTML=guardado?`<span><b>Para abrir sem sinal, instale no ${ehIpad?'iPad':'aparelho'}.</b> ${ehIpad?'No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Depois abra sempre pelo ícone Medição.':'No menu do navegador, escolha Instalar ou Adicionar à tela inicial.'}</span>`:'<span>Guardando o aplicativo neste aparelho. Espere terminar antes de sair do sinal.</span>';}
$('instala').addEventListener('click',async e=>{if(!e.target.closest('[data-in]')||!novaPronta)return;guardaBuf();await gravaLocal();navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});novaPronta.postMessage('trocar');});
if(!noClaude&&'serviceWorker'in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',async()=>{try{
  const r=await navigator.serviceWorker.register('sw.js'),espera=()=>{if(r.waiting&&navigator.serviceWorker.controller){novaPronta=r.waiting;mostraInstala();$('abreLista').classList.add('pende');}};
  espera();r.addEventListener('updatefound',()=>{const n=r.installing;n?.addEventListener('statechange',()=>{if(n.state==='installed')espera();});});
  await navigator.serviceWorker.ready;guardado=true;mostraInstala();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)r.update().catch(()=>{});});
}catch{const e=$('instala');e.hidden=false;e.innerHTML='<span>Este navegador não guardou o aplicativo para uso sem sinal. No iPad, abra pelo Safari.</span>';}});
mostraInstala();
/* o iPad às vezes deixa a página deslocada quando o teclado fecha, e amplia com dois dedos fora da folha */
addEventListener('focusout',()=>setTimeout(()=>{if(!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))scrollTo(0,0);},60));
for(const t of['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault());
