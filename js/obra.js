"use strict";
/* ---------------- como está a obra ----------------
   Pontos elétricos (família, módulos e caixa), sentido da porta, rodapé, e o que a parede e o ambiente já têm. */

/* o tipo do ponto elétrico guarda família, quantidade e caixa: "Tomada Dupla (4x2)", "Ponto de Rede Único (4x4)" */
const LETQ=['Ú','D','T','Q'],QTP=['Únic','Dupl','Tripl','Quádrupl'];
const lePt=t=>{const m=/^(Tomada|Interruptor|Ponto de Rede) (Únic|Dupl|Tripl|Quádrupl)[ao](?: Vertical| Horizontal)? \((4x[24])\)$/.exec(t||'');return m&&{f:m[1],q:LETQ.indexOf(m[2][0])+1,cx:m[3]};};
const fazPt=(f,q,cx)=>{q=Math.max(1,Math.min(q,cx==='4x2'?3:4));return`${f} ${QTP[q-1]}${f==='Tomada'?'a':'o'}${f==='Interruptor'&&q===1&&cx==='4x2'?' Vertical':''} (${cx})`;};
const nomePt=t=>{const e=lePt(t);if(!e)return NPT[t]||t;const n=e.f==='Ponto de Rede'?'Ponto de rede':e.f;return e.q===1&&e.f!=='Tomada'?n:`${n} ${(QTP[e.q-1]+(e.f==='Tomada'?'a':'o')).toLowerCase()}`;};
const temCaixa=t=>/4x[24]|Espelho|Televis/.test(t),deitada=p=>p.ori==='h'&&/4x2|Espelho/.test(p.tipo);
const caixaPt=p=>{const e=lePt(p.tipo);return e?`caixa ${e.cx}${e.cx==='4x2'?deitada(p)?' na horizontal':' na vertical':''}`:'';};
/* bloco do catálogo de paredes que mais se parece: assim o gerador que ainda não conhece o tipo monta do mesmo jeito */
const blocoPt=t=>{const e=lePt(t);if(!e)return t;if(e.f==='Ponto de Rede')return e.cx==='4x2'?'Espelho Cego':'Saída p/ Cabo de Televisão';if(e.cx==='4x4')return e.f==='Tomada'?'Tomada Dupla (4x4)':e.q>2?'Interruptor Triplo (4x4)':'Interruptor Duplo (4x4)';return t;};

/* porta de giro: lado da dobradiça e para onde a folha abre, vistos de dentro do ambiente */
const ehGiro=a=>/Giro/.test(a.tipo),dobraD=a=>a.dobra==='D',abreFora=a=>a.abre==='f';
const textoPorta=a=>`dobradiça à ${dobraD(a)?'direita':'esquerda'}, abre para ${abreFora(a)?'fora':'dentro'}`;

/* ---- piso, forro, parede e rodapé ---- */
const paredesDe=()=>segs().filter(o=>o.s.tipo!=='vão'&&o.s.tipo!=='guarda'),altRod=s=>s.rodH||100;
/* pedaços da parede com rodapé: ele para na porta */
function trechosRod(sid){const s=achaSeg(sid)?.s,f=face(sid);if(!s||!s.rod||s.tipo==='vão'||s.tipo==='guarda')return[];let t=0;const l=[];for(const b of naParede(sid).filter(x=>x.t==='ab'&&x.b.z0<altRod(s)).map(x=>x.b).sort((a,b)=>a.t0-b.t0)){if(b.t0-t>2)l.push([t,Math.min(f.L,b.t0)]);t=Math.max(t,b.t1);}if(f.L-t>2)l.push([t,f.L]);return l;}
const textoRod=s=>s.rod?`rodapé ${s.rodH?pf(s.rodH):'a medir'}${s.rodE?` × ${pf(s.rodE)}`:''}`:'';
const textoParede=s=>[s.mat,s.rev==null?'':s.rev?'com revestimento':'sem revestimento',s.rod===false?'sem rodapé':textoRod(s),...faltaFazer(s).map(x=>x+' falta fazer')].filter(Boolean).join(', ');
const nums=l=>{const n=l.map(o=>nSeg(o.s.id));return`${n.length>1?'paredes':'parede'} ${n.join(', ').replace(/, (\d+)$/,' e $1')}`;};
/* a mesma lista serve ao PDF e aos geradores */
function linhasObra(){const l=[],W=paredesDe(),ad=(t,q)=>{const p=W.filter(o=>q(o.s));if(p.length)l.push(`${t}: ${p.length===W.length&&W.length>1?'todas as paredes':nums(p)}`);};
  if(A.piso!=null)l.push(A.piso?'Piso já colocado':'Ainda não tem piso');if(A.forro!=null)l.push(A.forro?'Tem forro':'Não tem forro');
  ad('Alvenaria',s=>s.mat==='alvenaria');ad('Drywall',s=>s.mat==='drywall');ad('Com revestimento',s=>s.rev===true);ad('Sem revestimento',s=>s.rev===false);
  for(const t of new Set(W.filter(o=>o.s.rod).map(o=>textoRod(o.s))))ad(t[0].toUpperCase()+t.slice(1),s=>textoRod(s)===t);ad('Sem rodapé',s=>s.rod===false);ad('Pedra ainda não feita',s=>s.fp==='f');ad('Base de alvenaria ainda não feita',s=>s.fb==='f');return l;}
function faltaObra(){const l=[],W=paredesDe(),f=(t,q)=>{const p=W.filter(o=>q(o.s));if(p.length)l.push({txt:`${t}: ${p.length===W.length&&W.length>1?'todas as paredes':nums(p)}`,s:{t:'seg',id:p[0].s.id,rola:'.obra'}});};if(!W.length)return l;
  for(const[k,n]of[['piso','piso'],['forro','forro']])if(A[k]==null)l.push({txt:`Marcar se tem ${n}`,s:null,rola:'.obra'});
  f('Marcar se é alvenaria ou drywall',s=>!s.mat);f('Marcar se tem revestimento',s=>s.rev==null);f('Altura do rodapé',s=>s.rod&&!s.rodH);return[...l,...faltaPronta()];}
function fichaObra(nt){const o={},P=paredesDe().map(({s})=>({trecho:nt[s.id],...(s.mat?{construcao:s.mat}:{}),...(s.rev!=null?{revestida:s.rev}:{}),...(s.rod!=null?{rodape:s.rod?{altura:s.rodH||null,espessura:s.rodE||null}:false}:{})})).filter(x=>Object.keys(x).length>1);
  if(A.piso!=null)o.piso=A.piso;if(A.forro!=null)o.forro=A.forro;if(P.length)o.paredes=P;const l=linhasObra();return l.length?{...o,linhas:l}:null;}

/* ---- pedra e base que ainda não existiam no dia da medição: a parede precisa de retorno ----
   fp e fb ficam na parede: 'p' pronta, 'f' falta fazer, 'x' não tem */
const PRONTA=[['p','Pronta'],['f','Falta'],['x','Não tem']],faltaFazer=s=>!s||s.tipo==='vão'||s.tipo==='guarda'?[]:[...(s.fp==='f'?['pedra']:[]),...(s.fb==='f'?['base de alvenaria']:[])];
const segDe=sid=>achaSeg(sid)?.s,semFazer=e=>e.tipo==='pedra'&&segDe(e.seg)?.fp==='f'||e.tipo==='base'&&segDe(e.seg)?.fb==='f';
const textoRetorno=s=>{const l=faltaFazer(s);return`Voltar para medir a parede ${nSeg(s.id)}: ${l.map(x=>'a '+x).join(' e ')} ainda não ${l.length>1?'estavam prontas':'estava pronta'} no dia da medição`;};
const obraPedra=s=>linhaOp('Pedra','fp',PRONTA,s.fp||'')+linhaOp('Base de alvenaria','fb',PRONTA,s.fb||'');
function faltaPronta(){const l=[],W=paredesDe(),ad=(txt,s)=>l.push({txt,s:{t:'seg',id:s.id,rola:'.obra'}});if(!W.length)return l;
  for(const{s}of W){const tem=t=>A.els.some(e=>e.tipo===t&&e.seg===s.id),n=nSeg(s.id);if(tem('pedra')&&!s.fp)ad(`Parede ${n}: marcar se a pedra já está pronta`,s);if((tem('base')||s.fp==='f')&&!s.fb)ad(`Parede ${n}: marcar se a base de alvenaria já está pronta`,s);}
  if(/cozinha|banh|lavab|lavand|servi|gourmet|churras/i.test(A.nome)&&!A.els.some(e=>e.tipo==='pedra')&&!W.some(o=>o.s.fp))ad('Nenhuma pedra marcada: ela ainda não foi feita? Marque na parede dela',W[0].s);return l;}

/* ---- no cartão ---- */
const SN=[['s','Tem'],['n','Não tem']],sn=v=>v==null?'':v?'s':'n';
const linhaOp=(t,k,l,v)=>`<div class="par"><span>${t}</span><div class="op" role="group" aria-label="${t}">${l.map(([q,n])=>`<button data-ac="poe" data-k="${k}" data-v="${q}" class="${q===v?'on':''}" aria-pressed="${q===v}">${n}</button>`).join('')}</div></div>`;
const obraAmb=()=>`<div class="obra">${linhaOp('Piso','piso',SN,sn(A.piso))}${linhaOp('Forro','forro',SN,sn(A.forro))}</div>`;
const obraParede=s=>s.tipo==='vão'||s.tipo==='guarda'?'':`<div class="obra">${linhaOp('Parede de','mat',[['alvenaria','Alvenaria'],['drywall','Drywall']],s.mat||'')}${linhaOp('Revestimento','rev',SN,sn(s.rev))}${linhaOp('Rodapé','rod',SN,sn(s.rod))}${obraPedra(s)}${paredesDe().length>1&&(s.mat||s.rev!=null||s.rod!=null)?'<button class="sec" data-ac="todas">Usar em todas as paredes</button>':''}</div>`;
/* tocar de novo na opção marcada desmarca */
function poeObra(alvo,k,v){const n=v==='s'?true:v==='n'?false:v;alvo[k]=alvo[k]===n?null:n;if(k==='rod'&&alvo.rod)fi=Math.max(0,campos().findIndex(f=>f.k==='rodH'));else fi=Math.min(fi,Math.max(0,campos().length-1));}
function emTodas(s){for(const{s:q}of paredesDe())if(q!==s)for(const k of['mat','rev','rod','rodH','rodE'])q[k]=s[k]??null;avisa('Marcado em todas as paredes.');}
/* ponto que na verdade é um quadro de luz: vira item no mesmo lugar */
function viraItem(p,k){const f=p.seg&&face(p.seg),t=f?tPt(p,f):null;A.pts=A.pts.filter(x=>x!==p);const o=novoItem(k,p.seg||null,t);if(f){if(p.dist!=null){o.dist=Math.max(0,p.dist-IT[k].l/2);o.canto=p.canto;}const z=vd(p,'alt',null);if(k==='ralo'){o.dist=p.dist;if(p.piso&&p.af!=null)o.af=p.af;}else if(z!=null&&!p.piso)o.d.base=Math.max(0,z-IT[k].a/2);}escolhe({t:'it',id:o.id});}
