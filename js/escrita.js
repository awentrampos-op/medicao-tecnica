/* ---------------- a escrita vira número, sem internet ----------------
   Rede pequena (REDE, em rede.js) treinada com números escritos à mão. Cada número da medida é separado dos vizinhos e lido sozinho. */
"use strict";
const PESO={};for(const[k,v]of Object.entries(REDE)){const b=atob(v.d),a=new Float32Array(b.length);for(let i=0;i<b.length;i++)a[i]=((b.charCodeAt(i)<<24)>>24)*v.e;PESO[k]=a;}
const LADO=36;
function rede(x){let n=LADO,ch=1;
  for(const c of[1,2,3]){const w=PESO['c'+c],b=PESO['b'+c],sa=b.length,o=new Float32Array(n*n*sa);
    for(let y=0;y<n;y++)for(let z=0;z<n;z++)for(let dy=0;dy<3;dy++){const yy=y+dy-1;if(yy<0||yy>=n)continue;for(let dx=0;dx<3;dx++){const xx=z+dx-1;if(xx<0||xx>=n)continue;for(let e=0;e<ch;e++){const v=x[(yy*n+xx)*ch+e];if(!v)continue;const p=((dy*3+dx)*ch+e)*sa,q=(y*n+z)*sa;for(let s=0;s<sa;s++)o[q+s]+=v*w[p+s];}}}
    const m=n>>1,r=new Float32Array(m*m*sa);for(let y=0;y<m;y++)for(let z=0;z<m;z++)for(let s=0;s<sa;s++){const q=(y*2*n+z*2)*sa+s;r[(y*m+z)*sa+s]=Math.max(0,b[s]+Math.max(o[q],o[q+sa],o[q+n*sa],o[q+n*sa+sa]));}
    x=r;n=m;ch=sa;}
  const d=(x,w,b,at)=>{const r=Float32Array.from(b);for(let i=0;i<x.length;i++)if(x[i])for(let j=0;j<r.length;j++)r[j]+=x[i]*w[i*r.length+j];return at?r.map(v=>Math.max(0,v)):r;};
  const f=d(x,PESO.d1,PESO.e1,true),l=d(f,PESO.d2,PESO.e2),mx=Math.max(...l),e=[...l].map(v=>Math.exp(v-mx)),t=e.reduce((a,b)=>a+b,0),nf=Math.hypot(...f)||1;return{p:e.map(v=>v/t),f:f.map(v=>v/nf)};}
const telaN=document.createElement('canvas');telaN.width=telaN.height=LADO;const g28=telaN.getContext('2d',{willReadFrequently:true});
const caixa=l=>{const p=l.flat(),x=p.map(q=>q[0]),y=p.map(q=>q[1]);return{x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)};};
function imagem(l){const c=caixa(l),N=LADO,k=24/Math.max(c.x1-c.x0,c.y1-c.y0,1),m=(N-1)/2;let ox=6,oy=6,d;
  for(let v=0;v<2;v++){g28.clearRect(0,0,N,N);g28.lineWidth=2;g28.lineCap=g28.lineJoin='round';g28.strokeStyle='#fff';for(const s of l){g28.beginPath();s.forEach((p,i)=>g28[i?'lineTo':'moveTo']((p[0]-c.x0)*k+ox,(p[1]-c.y0)*k+oy));if(s.length===1)g28.lineTo((s[0][0]-c.x0)*k+ox+.1,(s[0][1]-c.y0)*k+oy);g28.stroke();}
    d=g28.getImageData(0,0,N,N).data;if(v)break;let w=0,mx=0,my=0;for(let i=0;i<N*N;i++){const a=d[i*4+3];w+=a;mx+=a*(i%N);my+=a*(i/N|0);}ox+=m-mx/w;oy+=m-my/w;}
  const x=new Float32Array(N*N);for(let i=0;i<N*N;i++)x[i]=d[i*4+3]/255;return x;}

/* ---- a letra de quem usa ----
   Cada número corrigido ou ensinado fica guardado neste aparelho e pesa nas próximas leituras. */
let letra_={};const LMAX=12;const enxuga=l=>{const c=caixa(l),k=100/Math.max(c.x1-c.x0,c.y1-c.y0,1);return l.map(s=>{const n=Math.max(1,Math.ceil(s.length/28));return s.filter((_,i)=>i%n===0||i===s.length-1).map(p=>[Math.round((p[0]-c.x0)*k),Math.round((p[1]-c.y0)*k)]);});};
const lembra=(d,t)=>({t,f:rede(imagem(t)).f});
function aprende(d,l){if(!/^\d$/.test(d)||!l?.length)return;const t=enxuga(l);(letra_[d]??=[]).push(lembra(d,t));if(letra_[d].length>LMAX)letra_[d].shift();guarda('letra',Object.fromEntries(Object.entries(letra_).map(([k,v])=>[k,v.map(x=>x.t)])));}
async function carregaLetra(){const v=await le('letra');if(v)letra_=Object.fromEntries(Object.entries(v).map(([k,l])=>[k,l.map(t=>lembra(k,t))]));}
const quantos=()=>Object.values(letra_).reduce((n,l)=>n+l.length,0);
let vistos=new Map();
function olha(l){if(l.length>1)return olha_(l);let r=vistos.get(l[0]);if(!r)vistos.set(l[0],r=olha_(l));return[...r];}
function olha_(l){const r=rede(imagem(l));let m=0;const s=Array(10).fill(0);for(const d in letra_)for(const x of letra_[d]){let v=0;for(let i=0;i<x.f.length;i++)v+=x.f[i]*r.f[i];if(v>s[d])s[d]=v;if(v>m)m=v;}
  /* só pesa quando o traço é mesmo parecido com algum que já foi ensinado */
  const w=Math.max(0,Math.min(.75,(m-.8)*5));if(!w)return r.p;const e=s.map(v=>Math.exp((v-m)*22)),t=e.reduce((a,b)=>a+b,0);return r.p.map((p,d)=>d<10?p*(1-w)+w*(1-r.p[10])*e[d]/t:p);}
const ordena=p=>p.slice(0,10).map((v,d)=>({v,d})).sort((a,b)=>b.v-a.v);

/* separa os traços em peças: vírgula, números e, quando dois números saíram emendados, o ponto de corte */
const toca_=(a,b,r)=>a.some(p=>b.some(q=>Math.abs(p[0]-q[0])<r&&Math.abs(p[1]-q[1])<r));
function pecas(tr){tr=tr.filter(s=>s.length);if(!tr.length)return null;
  const T=caixa(tr),h=Math.max(T.y1-T.y0,30),it=tr.map(s=>({s,...caixa([s])})),virg=it.filter(i=>i.x1-i.x0<h*.22&&i.y1-i.y0<h*.32&&(i.y0+i.y1)/2>T.y0+h*.62&&it.some(j=>j!==i&&j.x1<i.x0+h*.06)&&!it.some(j=>j!==i&&j.x0<i.x1&&j.x1>i.x0+h*.06)&&(i.x1-i.x0<h*.1||i.y1-i.y0>(i.x1-i.x0)*1.1)&&!it.some(j=>j!==i&&toca_(i.s,j.s,h*.06)));
  let l=it.filter(i=>!virg.includes(i)&&(i.x1-i.x0>h*.12||i.y1-i.y0>h*.12));
  l=l.flatMap(o=>{if(o.x1-o.x0<h*.8||o.y1-o.y0<h*.5)return[o];const p=olha([o.s]);if(p[10]<.4&&ordena(p)[0].v>.6)return[o];const n=o.s.length;let b=null;for(let q=3;q<=13;q++){const c=Math.round(n*q/16);if(c<3||n-c<3)continue;const a=o.s.slice(0,c+1),z=o.s.slice(c),ca=caixa([a]),cz=caixa([z]);if(cz.y1-cz.y0<h*.45||ca.y1-ca.y0<h*.45||Math.min(ca.x1,cz.x1)-Math.max(ca.x0,cz.x0)>h*.3)continue;const v=ordena(olha([a]))[0].v*ordena(olha([z]))[0].v;if(!b||v>b.v)b={v,a,z};}
    return b&&b.v>.35?[b.a,b.z].map(s=>({s,...caixa([s])})):[o];});
  l=l.map(i=>({...i,m:(i.x0+i.x1)/2})).sort((a,b)=>a.m-b.m);return l.length&&l.length<=20?{l,h,virg}:null;}
/* melhor jeito de juntar as peças em números; com `alvo`, só aceita aquele texto (serve para aprender) */
const PZ={a:1.5,b:3};
function monta(P,alvo=null){const{l,h}=P,n=l.length,N=alvo?alvo.length:0,vis={};
  const ve=(i,k)=>vis[i*9+k]??=(()=>{const gr=l.slice(i,i+k),c=caixa(gr.map(o=>o.s)),p=olha(gr.map(o=>o.s));let v=0;if(c.y1-c.y0<h*.42)v-=5;else v-=Math.max(0,.78-(c.y1-c.y0)/h)*PZ.b;
    /* medida não começa com zero */if(!i&&l.length>k&&p[0]>.1&&!P.virg.some(z=>z.x0<l[i+k].x0))p[0]*=.15;for(let q=1;q<k;q++){const vao=gr[q].x0-Math.max(...gr.slice(0,q).map(z=>z.x1));if(vao>h*.025)v-=1.2+vao/h*18;}return{gr,c,p,o:ordena(p),v};})();
  const best=new Map([['0:0',{v:0,d:[]}]]),K=(i,j)=>i+':'+(alvo?j:0);
  for(let i=0;i<n;i++)for(let j=0;j<=(alvo?N-1:0);j++){const B=best.get(K(i,j));if(!B)continue;for(let k=1;k<=4&&i+k<=n;k++){if(k>1&&l[i+k-1].x0-Math.max(...l.slice(i,i+k-1).map(z=>z.x1))>h*.3)break;const e=ve(i,k),pv=alvo?e.p[+alvo[j]]:e.o[0].v;let v=e.v+Math.log(pv+1e-6)*(1+.35*(k-1));
      if(B.d.length){const a=B.d[B.d.length-1],ov=Math.min(a.c.x1,e.c.x1)-e.c.x0,mn=Math.max(4,Math.min(a.c.x1-a.c.x0,e.c.x1-e.c.x0));if(ov>mn*.4)v-=3*ov/mn;/* traços que se tocam costumam ser do mesmo número */if(e.gr.some(o=>a.tr.some(z=>toca_(z,o.s,h*.035))))v-=PZ.a;}
      const t=B.v+v-.05,q=K(i+k,j+1),z=best.get(q);if(!z||t>z.v)best.set(q,{v:t,d:[...B.d,{c:e.c,i,k,tr:e.gr.map(o=>o.s),p:pv,a:alvo?+alvo[j]:e.o[0].d,o:e.o}]});}}
  return best.get(K(n,N))||null;}
/* traços -> número; `digs` traz cada algarismo com as outras leituras possíveis, `outra` é outro jeito de separar os traços */
function leNumero(tr){vistos=new Map();const P=pecas(tr);if(!P)return null;const b=monta(P);if(!b)return null;const d=b.d,vg=P.virg.slice(0,1).map(i=>({x:(i.x0+i.x1)/2,t:','}));
  const texto=l=>[...l.map(o=>({x:(o.c.x0+o.c.x1)/2,t:String(o.a)})),...vg].sort((a,b)=>a.x-b.x).map(q=>q.t).join('').replace(/,$/,'');
  const so=P.l.map(o=>{const q=ordena(olha([o.s]))[0],alto=(o.y1-o.y0)/P.h;return{p:alto>.5?q.v:0,d:q.d};}),vaoDe=o=>{let m=-1e9;for(let q=o.i+1;q<o.i+o.k;q++)m=Math.max(m,P.l[q].x0-Math.max(...P.l.slice(o.i,q).map(z=>z.x1)));return m;};
  let outra=null;const dv=d.find(o=>o.k>1&&vaoDe(o)>-P.h*.03&&so.slice(o.i,o.i+o.k).filter(z=>z.p>.6).length>1);
  if(dv){const p=so.slice(dv.i,dv.i+dv.k).map((z,q)=>({...z,c:P.l[dv.i+q]})).filter(z=>z.p>.6).map(z=>({c:z.c,a:z.d}));outra=texto(d.flatMap(o=>o===dv?p:[o]));}
  const t=texto(d);if(outra===t)outra=null;let ds=d.map(o=>({a:String(o.a),p:o===dv?Math.min(o.p,.6):o.p,tr:o.tr,o:o.o.slice(1,4).filter(z=>z.v>.03).map(z=>String(z.d))}));
  return{texto:t,certeza:Math.min(...ds.map(o=>o.p)),digs:ds,outra:outra||(()=>{const f=d.reduce((a,b)=>b.p<a.p?b:a);return f.o[1].v>.04?texto(d.map(o=>o===f?{...o,a:f.o[1].d}:o)):null;})(),junto:!!dv};}
/* a pessoa disse qual era o número: aprende os algarismos que o leitor errou ou leu em dúvida */
function ensinaTexto(tr,t,tudo_=false){vistos=new Map();const P=pecas(tr),alvo=t.replace(/\D/g,'');if(!P||!alvo)return false;const b=monta(P,alvo);if(!b||b.v/alvo.length<(tudo_?-9:-7))return false;for(const o of b.d)if(tudo_||o.p<.9)aprende(String(o.a),o.tr);return true;}

/* ---- quadro de escrita ----
   A função do iPad que escreve em campos de texto engole traços da caneta quando a página não segura o toque: por isso o touchmove. */
const segura=c=>{for(const t of['touchstart','touchmove'])c.addEventListener(t,e=>e.preventDefault(),{passive:false});};
function criaQuadro(cv,{aviso,escreveu,comeca}){const c=cv.getContext('2d'),Q={tr:[],aviso};let at=null,tp='';
  Q.risca=()=>{const b=cv.getBoundingClientRect(),r=devicePixelRatio||1;if(!b.width)return;if(cv.width!==Math.round(b.width*r)||cv.height!==Math.round(b.height*r)){cv.width=Math.round(b.width*r);cv.height=Math.round(b.height*r);}c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,b.width,b.height);
    c.strokeStyle='#d9d7cf';c.lineWidth=1.5;c.setLineDash([5,6]);c.beginPath();c.moveTo(16,b.height*.82);c.lineTo(b.width-16,b.height*.82);c.stroke();c.setLineDash([]);
    if(!Q.tr.length&&Q.aviso){c.fillStyle='#87867f';c.font=`550 17px ${FONTE}`;c.textAlign='center';c.fillText(Q.aviso,b.width/2,b.height*.5);}
    c.strokeStyle='#141413';c.lineWidth=3.6;c.lineCap=c.lineJoin='round';for(const s of Q.tr){c.beginPath();s.forEach((p,i)=>{if(!i)return c.moveTo(...p);const n=s[i+1];n?c.quadraticCurveTo(...p,(p[0]+n[0])/2,(p[1]+n[1])/2):c.lineTo(...p);});if(s.length===1)c.lineTo(s[0][0]+.1,s[0][1]);c.stroke();}};
  Q.limpa=()=>{Q.tr=[];at=null;Q.risca();};Q.volta=()=>{Q.tr.pop();Q.risca();};
  const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];};segura(cv);
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType==='pen'){usaCaneta();
      /* a mão encostou antes da ponta: o risco da mão sai e a caneta assume */
      if(at!==null&&tp!=='pen'){Q.tr.pop();at=null;}}
    if(e.pointerType==='touch'&&(palma(e)||canetaHa(1500))||at!==null&&!e.isPrimary)return;try{cv.setPointerCapture(e.pointerId);}catch{}at=e.pointerId;tp=e.pointerType;comeca?.();Q.tr.push([pos(e)]);Q.risca();});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='pen')usaCaneta();if(e.pointerId!==at)return;const s=Q.tr[Q.tr.length-1];for(const k of juntos(e)){const p=pos(k),u=s[s.length-1];if(Math.abs(p[0]-u[0])+Math.abs(p[1]-u[1])>.6)s.push(p);}Q.risca();});
  const solta=e=>{if(e.pointerType==='pen')usaCaneta();if(e.pointerId!==at)return;at=null;escreveu?.();};for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,solta);return Q;}

/* ---- escrita dentro do cartão ---- */
let escreve=true;try{escreve=localStorage.getItem('medicao-escreve')!=='0';}catch{}
let tq=0,campoQ='',lido=null,trocaD=-1;
const quadro=criaQuadro($('quadro'),{aviso:'Escreva a medida aqui',comeca:()=>{clearTimeout(tq);tq=0;},escreveu:()=>{clearTimeout(tq);tq=setTimeout(leQuadro,450);}});
function poeQuadro(){$('tec').classList.toggle('escreve',escreve);const v=$('val');if(v)v.readOnly=escreve;const c=JSON.stringify([sel,campos()[fi]?.k]);if(c!==campoQ){campoQ=c;limpaQuadro();}if(escreve)quadro.risca();}
function limpaQuadro(){clearTimeout(tq);tq=0;lido=null;trocaD=-1;quadro.limpa();leitura();}
/* a faixa da leitura tem altura fixa: se ela crescesse, o quadro andaria debaixo da caneta */
function leitura(){const e=$('leitura');if(!lido)return e.innerHTML=quantos()<10?'<span>Pode escrever grande.</span><button data-letra>Ensinar a minha letra</button>':'<span>Pode escrever grande.</span>';
  if(lido.nada)return e.innerHTML='<span>Não entendi. Escreva de novo, com os números um pouco separados.</span>';
  if(trocaD>=0)return e.innerHTML=`<div class="algs">${[...'0123456789'].map(d=>`<button data-por="${d}" class="${lido.digs[trocaD].a===d?'on':''}">${d}</button>`).join('')}</div>`;
  let k=-1;e.innerHTML=`<div class="digs">${[...lido.texto].map(c=>c===','?'<i>,</i>':(k++,`<button data-dig="${k}" class="${lido.digs[k]?.p<.8?'duvida':''}" aria-label="Trocar o ${c}">${c}</button>`)).join('')}</div>`+(lido.junto&&lido.outra?`<button data-troca="${esc(lido.outra)}">É ${esc(lido.outra)}</button>`:`<span class="${naoCabe(lido.texto)?'atencao':''}">${naoCabe(lido.texto)||(lido.certeza<.8?'Confira o que está em amarelo.':'Errou? Toque no número.')}</span>`);}
/* medida que não cabe na parede ou no pé-direito: avisa na hora, sem mudar o número */
function naoCabe(t){const k=campos()[fi]?.k,o=sel&&obj(sel),n=+t.replace(',','.');if(!o||!(n>0))return'';if(['dist','de','larg','c'].includes(k)&&o.seg){const f=face(o.seg);if(f&&achaSeg(o.seg).s.med&&n>f.L+1)return`A parede tem só ${pf(f.L)}. Confira.`;}if(['alt','base','peit'].includes(k)&&A.pd&&sel.t!=='seg'&&n>A.pd)return`O pé-direito é ${pf(A.pd)}. Confira.`;return'';}
function poeLido(t){buf=t.slice(0,7);const c=$('val');if(c)c.value=buf;redesenha();}
function leQuadro(){clearTimeout(tq);tq=0;if(!quadro.tr.length)return;trocaD=-1;const r=leNumero(quadro.tr);lido=r||{nada:true};if(r)poeLido(r.texto);leitura();}
$('leitura').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('letra'in d)return abreLetra();
  if(d.troca){ensinaTexto(quadro.tr,d.troca);poeLido(d.troca);const v=lido.digs;lido={texto:d.troca,certeza:1,digs:[...d.troca.replace(/\D/g,'')].map((a,i)=>({a,p:1,tr:v[i]?.tr})),certo:true};return leitura();}
  if(d.dig){trocaD=+d.dig;return leitura();}
  if(d.por){const o=lido.digs[trocaD];if(o.a!==d.por){if(o.tr&&!lido.certo)aprende(d.por,o.tr);o.a=d.por;let k=0;lido.texto=[...lido.texto].map(c=>c===','?c:lido.digs[k++].a).join('');}o.p=1;lido.certeza=Math.min(...lido.digs.map(z=>z.p));trocaD=-1;poeLido(lido.texto);leitura();}});
$('modoq').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;escreve=b.dataset.m==='1';try{localStorage.setItem('medicao-escreve',escreve?'1':'0');}catch{}clearTimeout(tq);tq=0;quadro.limpa();lido=null;leitura();painel();});
$('limpaq').onclick=()=>{limpaQuadro();buf='';painel();redesenha();};
$('voltaq').onclick=()=>{clearTimeout(tq);tq=0;quadro.volta();if(quadro.tr.length)leQuadro();else $('limpaq').click();};
$('okq').onclick=()=>{if(tq)leQuadro();/* aceitar uma leitura em dúvida também ensina */if(lido?.digs&&!lido.certo&&buf===lido.texto)for(const o of lido.digs)if(o.p<.8&&o.tr)aprende(o.a,o.tr);limpaQuadro();ok();};

/* ---- ensinar a letra: quatro linhas, menos de um minuto ---- */
const LINHAS=['12345','67890','13579','24680'];let passoL=0;
const quadroL=criaQuadro($('quadroL'),{aviso:'Escreva aqui',comeca:()=>{$('erroL').textContent='';}});
function abreLetra(){passoL=0;$('letra').hidden=false;mostraLetra();}
function mostraLetra(){const fim=passoL>=LINHAS.length;$('pedeL').textContent=fim?'Pronto':LINHAS[passoL];$('passoL').textContent=fim?'O aplicativo já conhece a sua letra. Se outra pessoa também usa este aparelho, repita com ela.':`Escreva este número do seu jeito, ${passoL+1} de ${LINHAS.length}.`;$('quadroL').hidden=$('volL').hidden=fim;$('okL').textContent=fim?'Voltar a medir':'Próximo';$('fechaL').hidden=fim;$('repeteL').hidden=!fim;$('erroL').textContent='';quadroL.limpa();}
$('okL').onclick=()=>{if(passoL>=LINHAS.length)return $('fechaL').click();if(!quadroL.tr.length)return $('erroL').textContent='Escreva o número no quadro primeiro.';if(!ensinaTexto(quadroL.tr,LINHAS[passoL],true)){$('erroL').textContent='Não reconheci os cinco números. Escreva de novo, um pouco mais separados.';return quadroL.limpa();}passoL++;mostraLetra();};
$('volL').onclick=()=>quadroL.volta();$('repeteL').onclick=abreLetra;$('fechaL').onclick=()=>{$('letra').hidden=true;quadroL.limpa();leitura();};
