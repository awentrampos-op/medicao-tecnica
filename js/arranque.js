"use strict";
/* ---------------- tudo junto ---------------- */
function tudo(){passaCubas();alinhaTorneiras();if(elev&&!achaSeg(elev))vaiPlanta();$('lista').hidden=!verLista;lados_();topo();barra();painel();reenquadra();dica();if(verFotos)grade();redesenha();salva();}
/* se a parede passa a ser vista pelo outro lado (o ambiente fechou para lá), esquerda e direita trocam junto,
   para a medida continuar contando do mesmo canto da obra */
function lados_(){for(const c of A.chains){const d=direita(c);if(c.dir!==undefined&&c.dir!==d){const ids=new Set(c.segs.map(s=>s.id));for(const l of[A.els,A.pts,A.abs,A.cubas,A.itens])for(const o of l)if(ids.has(o.seg)){const L=achaSeg(o.seg).s.len;o.canto=o.canto==='D'?'E':'D';if(o.dE!=null||o.dD!=null)[o.dE,o.dD]=[o.dD??null,o.dE??null];if(o.tipo==='Porta de Giro')o.dobra=o.dobra==='D'?'E':'D';if(o.t!=null)o.t=L-o.t;if(o.d?.t!=null)o.d.t=L-o.d.t;}for(const s of c.segs){if(s.cur)s.cur=s.cur==='d'?'f':'d';[s.pdE,s.pdD]=[s.pdD,s.pdE];for(const k of s.inks||[])k.ps=k.ps.map(p=>[s.len-p[0],p[1]]);}for(const k of A.cotas)if(ids.has(k.v)){const L=achaSeg(k.v).s.len;k.a=[L-k.a[0],k.a[1]];k.b=[L-k.b[0],k.b[1]];}for(const e of A.els)if(ids.has(e.seg)&&e.fr&&!e.forma)e.fr=e.fr.map(k=>({e:'d',d:'e'}[k]||k));for(const e of A.els)if(ids.has(e.seg)&&!e.forma&&(e.hE!=null||e.hD!=null))[e.hE,e.hD]=[e.hD,e.hE];for(const e of A.els)if(ids.has(e.seg)&&e.forma){[e.hE,e.hD]=[e.hD,e.hE];const v=verts(e.forma).map(p=>[e.c-p[0],p[1]]);porVerts(e.forma,v);}}c.dir=d;}}
const mede=()=>{const b=cv.parentElement.getBoundingClientRect(),n=W===0;if(b.width===W&&b.height===H)return;const c=n?null:U(W/2,H/2);W=b.width;H=b.height;const r=devicePixelRatio||1;cv.width=W*r;cv.height=H*r;if(n)enquadra();else{V.x=c[0]-W/2/V.s;V.y=c[1]+H/2/V.s;if(foto)enquadra();}desenha();};
const ro=new ResizeObserver(mede);addEventListener('load',()=>{ro.observe(cv.parentElement);document.fonts?.ready.then(redesenha);});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({M,iA,mid}));
$('ensinaL').onclick=abreLetra;
addEventListener('load',async()=>{tudo();await abre;try{await carregaLetra();}catch{letra_={};}try{await iniciaLista(hot?.data);}catch{}try{await carregaSis();}catch{}pronto=true;tudo();mostraNuvem();});
window._med={ficha,estado:()=>({M,A,sel,V}),S,tela:()=>[W,H]};
