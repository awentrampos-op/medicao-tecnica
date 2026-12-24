/* ---------------- a escrita vira número, sem internet ----------------
   Rede pequena (REDE, em rede.js) treinada com números escritos à mão. Cada número da medida é separado dos vizinhos e lido sozinho. */
"use strict";
const PESO={};for(const[k,v]of Object.entries(REDE)){const b=atob(v.d),a=new Float32Array(b.length);for(let i=0;i<b.length;i++)a[i]=((b.charCodeAt(i)<<24)>>24)*v.e;PESO[k]=a;}
function rede(x){let n=28,ch=1;
  for(const c of[1,2,3]){const w=PESO['c'+c],b=PESO['b'+c],sa=b.length,o=new Float32Array(n*n*sa);
    for(let y=0;y<n;y++)for(let z=0;z<n;z++)for(let dy=0;dy<3;dy++){const yy=y+dy-1;if(yy<0||yy>=n)continue;for(let dx=0;dx<3;dx++){const xx=z+dx-1;if(xx<0||xx>=n)continue;for(let e=0;e<ch;e++){const v=x[(yy*n+xx)*ch+e];if(!v)continue;const p=((dy*3+dx)*ch+e)*sa,q=(y*n+z)*sa;for(let s=0;s<sa;s++)o[q+s]+=v*w[p+s];}}}
    const m=n>>1,r=new Float32Array(m*m*sa);for(let y=0;y<m;y++)for(let z=0;z<m;z++)for(let s=0;s<sa;s++){const q=(y*2*n+z*2)*sa+s;r[(y*m+z)*sa+s]=Math.max(0,b[s]+Math.max(o[q],o[q+sa],o[q+n*sa],o[q+n*sa+sa]));}
    x=r;n=m;ch=sa;}
  const d=(x,w,b,at)=>{const r=Float32Array.from(b);for(let i=0;i<x.length;i++)if(x[i])for(let j=0;j<r.length;j++)r[j]+=x[i]*w[i*r.length+j];return at?r.map(v=>Math.max(0,v)):r;};
  const l=d(d(x,PESO.d1,PESO.e1,true),PESO.d2,PESO.e2),mx=Math.max(...l),e=[...l].map(v=>Math.exp(v-mx)),t=e.reduce((a,b)=>a+b,0);return e.map(v=>v/t);}
const tela28=document.createElement('canvas');tela28.width=tela28.height=28;const g28=tela28.getContext('2d',{willReadFrequently:true});
const caixa=l=>{const p=l.flat(),x=p.map(q=>q[0]),y=p.map(q=>q[1]);return{x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)};};
function imagem(l){const c=caixa(l),k=17/Math.max(c.x1-c.x0,c.y1-c.y0,1);let ox=6,oy=6,d;
  for(let v=0;v<2;v++){g28.clearRect(0,0,28,28);g28.lineWidth=2.3;g28.lineCap=g28.lineJoin='round';g28.strokeStyle='#fff';for(const s of l){g28.beginPath();s.forEach((p,i)=>g28[i?'lineTo':'moveTo']((p[0]-c.x0)*k+ox,(p[1]-c.y0)*k+oy));if(s.length===1)g28.lineTo((s[0][0]-c.x0)*k+ox+.1,(s[0][1]-c.y0)*k+oy);g28.stroke();}
    d=g28.getImageData(0,0,28,28).data;if(v)break;let w=0,mx=0,my=0;for(let i=0;i<784;i++){const a=d[i*4+3];w+=a;mx+=a*(i%28);my+=a*(i/28|0);}ox+=13.5-mx/w;oy+=13.5-my/w;}
  const x=new Float32Array(784);for(let i=0;i<784;i++)x[i]=d[i*4+3]/255;return x;}
/* traços -> texto; `certeza` de 0 a 1 e a segunda leitura mais provável */
function leNumero(tr){tr=tr.filter(s=>s.length);if(!tr.length)return null;
  const T=caixa(tr),h=Math.max(T.y1-T.y0,30),it=tr.map(s=>({s,...caixa([s])})),virg=it.filter(i=>i.x1-i.x0<h*.22&&i.y1-i.y0<h*.32&&(i.y0+i.y1)/2>T.y0+h*.62&&it.some(j=>j!==i&&j.x1<i.x0+h*.06)&&!it.some(j=>j!==i&&j.x0<i.x1&&j.x1>i.x0+h*.06)&&(i.x1-i.x0<h*.1||i.y1-i.y0>(i.x1-i.x0)*1.1)),l=it.filter(i=>!virg.includes(i)&&(i.x1-i.x0>h*.12||i.y1-i.y0>h*.12)).map(i=>({...i,m:(i.x0+i.x1)/2})).sort((a,b)=>a.m-b.m),n=l.length;if(!n||n>16)return null;
  /* cada traço lido sozinho: dois traços que já são números completos quase nunca formam um só */
  const so=l.map(o=>{const p=rede(imagem([o.s])),d=p.slice(0,10).map((v,d)=>({v,d})).sort((a,b)=>b.v-a.v)[0],alto=(o.y1-o.y0)/h;return{p:alto>.5?d.v:alto>.4?d.v*.5:0,d:d.d};});
  const best=Array(n+1).fill(null);best[0]={v:0,d:[]};
  for(let i=0;i<n;i++){if(!best[i])continue;for(let k=1;k<=4&&i+k<=n;k++){const gr=l.slice(i,i+k),c=caixa(gr.map(o=>o.s)),p=rede(imagem(gr.map(o=>o.s))),o=p.slice(0,10).map((v,d)=>({v,d})).sort((a,b)=>b.v-a.v);let v=Math.log(o[0].v+1e-9);
      if(c.y1-c.y0<h*.42)v-=5;for(let q=1;q<k;q++){const vao=gr[q].x0-Math.max(...gr.slice(0,q).map(z=>z.x1));if(vao>h*.025)v-=1.5+vao/h*18;}
      if(i){const a=best[i].d[best[i].d.length-1],ov=Math.min(a.c.x1,c.x1)-c.x0,mn=Math.max(4,Math.min(a.c.x1-a.c.x0,c.x1-c.x0));if(ov>mn*.4)v-=3*ov/mn;}
      const t=best[i].v+v-.05;if(!best[i+k]||t>best[i+k].v)best[i+k]={v:t,d:[...best[i].d,{c,i,k,p:o[0].v,a:o[0].d,b:o[1]}]};}}
  const d=best[n]?.d;if(!d)return null;const seq=[...d.map(o=>({x:(o.c.x0+o.c.x1)/2,t:String(o.a),o})),...virg.slice(0,1).map(i=>({x:(i.x0+i.x1)/2,t:','}))].sort((a,b)=>a.x-b.x),junta=f=>seq.map(q=>q.o&&q.o===f?String(f.b.d):q.t).join('').replace(/,$/,''),fraco=d.reduce((a,b)=>b.p<a.p?b:a);
  /* se um número de vários traços também pode ser dois números, pergunta em vez de escolher calado */
  const vaoDe=o=>{let m=-1e9;for(let q=o.i+1;q<o.i+o.k;q++)m=Math.max(m,l[q].x0-Math.max(...l.slice(o.i,q).map(z=>z.x1)));return m;},dv=d.find(o=>o.k>1&&vaoDe(o)>-h*.03&&so.slice(o.i,o.i+o.k).filter(z=>z.p>.5).length>1);if(dv)return{texto:junta(null),certeza:Math.min(.6,fraco.p),outra:seq.map(q=>q.o===dv?so.slice(dv.i,dv.i+dv.k).filter(z=>z.p>.5).map(z=>z.d).join(''):q.t).join('')};
  return{texto:junta(null),certeza:fraco.p,outra:fraco.b.v>.04?junta(fraco):null};}

/* ---- quadro de escrita dentro do cartão ---- */
let escreve=true;try{escreve=localStorage.getItem('medicao-escreve')!=='0';}catch{}
const quadro=$('quadro'),gq=quadro.getContext('2d');let trq=[],tq=0,ativoQ=null,campoQ='';
function poeQuadro(){$('tec').classList.toggle('escreve',escreve);const c=JSON.stringify([sel,campos()[fi]?.k]);if(c!==campoQ){campoQ=c;limpaQuadro();}if(escreve)riscaQuadro();}
function limpaQuadro(){trq=[];clearTimeout(tq);leitura(null);riscaQuadro();}
function riscaQuadro(){const b=quadro.getBoundingClientRect(),r=devicePixelRatio||1;if(!b.width)return;if(quadro.width!==Math.round(b.width*r)){quadro.width=b.width*r;quadro.height=b.height*r;}gq.setTransform(r,0,0,r,0,0);gq.clearRect(0,0,b.width,b.height);
  gq.strokeStyle='#d9d7cf';gq.lineWidth=1.5;gq.setLineDash([5,6]);gq.beginPath();gq.moveTo(16,b.height*.8);gq.lineTo(b.width-16,b.height*.8);gq.stroke();gq.setLineDash([]);
  if(!trq.length){gq.fillStyle='#87867f';gq.font=`550 16px ${FONTE}`;gq.textAlign='center';gq.fillText('Escreva a medida aqui',b.width/2,b.height*.5);}
  gq.strokeStyle='#141413';gq.lineWidth=3.2;gq.lineCap=gq.lineJoin='round';for(const s of trq){gq.beginPath();s.forEach((p,i)=>gq[i?'lineTo':'moveTo'](...p));if(s.length===1)gq.lineTo(s[0][0]+.1,s[0][1]);gq.stroke();}}
function leitura(r){const e=$('leitura');e.className=r&&r.certeza<.8?'duvida':'';e.innerHTML=!r?'':r.certeza<.45?'<span>Não entendi bem. Confira o número ou escreva de novo.</span>':r.certeza<.8&&r.outra?`<span>Li ${esc(r.texto)}. É isso?</span><button data-troca="${esc(r.outra)}">É ${esc(r.outra)}</button>`:'';}
function poeLido(t){buf=t;const c=$('val');if(c)c.value=t;redesenha();}
function leQuadro(){clearTimeout(tq);tq=0;const r=leNumero(trq);if(!r)return;poeLido(r.texto.slice(0,7));leitura(r);}
const posQ=e=>{const b=quadro.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];};
quadro.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType==='pen')caneta=true;if(e.pointerType==='touch'&&caneta||ativoQ!==null)return;quadro.setPointerCapture(e.pointerId);ativoQ=e.pointerId;clearTimeout(tq);trq.push([posQ(e)]);riscaQuadro();});
quadro.addEventListener('pointermove',e=>{if(e.pointerId!==ativoQ)return;for(const k of(e.getCoalescedEvents?.()||[e]))trq[trq.length-1].push(posQ(k));riscaQuadro();});
const soltaQ=e=>{if(e.pointerId!==ativoQ)return;ativoQ=null;clearTimeout(tq);tq=setTimeout(leQuadro,350);};quadro.addEventListener('pointerup',soltaQ);quadro.addEventListener('pointercancel',soltaQ);
$('leitura').addEventListener('click',e=>{const b=e.target.closest('button');if(b){poeLido(b.dataset.troca);leitura(null);}});
$('modoq').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;escreve=b.dataset.m==='1';try{localStorage.setItem('medicao-escreve',escreve?'1':'0');}catch{}limpaQuadro();painel();});
$('limpaq').onclick=()=>{limpaQuadro();buf='';painel();redesenha();};
$('okq').onclick=()=>{if(tq)leQuadro();limpaQuadro();ok();};
