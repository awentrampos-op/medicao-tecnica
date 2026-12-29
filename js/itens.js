"use strict";
/* ---------------- itens que já estão no local ----------------
   Cada tipo tem um tamanho de rascunho (l, a, p, b = largura, altura, profundidade, altura do piso), usado só para o desenho
   aparecer: enquanto a pessoa não digitar, a medida fica "medir" e nunca sai como medida.
   c: medido pelo centro · red: redondo · v: 'teto' fica pendurado, 'pedra' apoia na pedra · t: usa tomada · q: medidas que importam
   d: destino de partida ('novo' = vai entrar no móvel novo, 'fica' = continua onde está) · pt: vira ponto hidráulico ou elétrico */
const GRUPOS=[
 ['Água e gás',[
  ['ralo','Ralo no chão',{l:100,a:5,p:100,b:0,c:1,af:300,d:'fica',q:'larg prof af'}],
  ['ralo-linear','Ralo linear no chão',{l:700,a:5,p:70,b:0,c:1,af:300,d:'fica',q:'larg prof af',gira:1}],
  ['aquecedor','Aquecedor a gás',{l:400,a:600,p:200,b:1300,t:1,d:'fica',q:'larg alt prof base'}],
  ['duto','Saída do duto do aquecedor',{l:100,a:100,p:40,b:2200,c:1,red:1,d:'fica',q:'larg base'}],
  ['torneira','Torneira',{l:35,a:250,p:120,b:'pedra',c:1,red:1,af:80,d:'fica',q:'larg alt af'}],
  ['torneira-parede','Torneira de parede',{l:50,a:50,p:120,b:1100,c:1,d:'fica',q:'base'}],
  ['caneco','Caneco (sifão rígido)',{l:50,a:400,p:50,b:0,c:1,red:1,af:200,d:'fica',q:'larg alt af'}],
  ['agua-piso','Água que sai do piso',{pt:'Espera p/ Água Fria',piso:1}],
  ['quente-piso','Água quente que sai do piso',{pt:'Espera p/ Água Quente',piso:1}],
  ['esgoto-piso','Esgoto que sai do piso',{pt:'Espera p/ Esgoto',piso:1}],
  ['gas-piso','Gás que sai do piso',{pt:'Espera p/ Gás',piso:1}],
  ['cuba','Cuba na pedra',{cuba:'Cuba Retagular'}],['tanque-cuba','Tanque na pedra',{cuba:'Tanque'}],
  ['recorte','Recorte na pedra (cooktop)',{cuba:'Recorte'}],['rasgo','Rasgo do duto na viga',{cuba:'Furo redondo'}],
  ['purificador','Purificador de água',{l:300,a:400,p:300,b:1000,t:1,d:'fica',q:'larg alt prof'}],
  ['filtro','Filtro',{l:120,a:300,p:120,b:1200,d:'fica'}],
  ['pressurizador','Pressurizador',{l:250,a:250,p:250,b:300,t:1,d:'fica'}],
  ['medidor-gas','Registro ou medidor de gás',{l:200,a:300,p:150,b:900,d:'fica'}]]],
 ['Luz e elétrica',[
  ['quadro','Quadro de luz',{l:300,a:400,p:80,b:1500,d:'fica',q:'larg alt base'}],
  ['lum-linear','Luminária linear',{l:1200,a:40,p:50,v:'teto',c:1,af:1000,d:'fica',q:'larg prof af',gira:1}],
  ['lum-circular','Luminária circular',{l:200,a:40,p:200,v:'teto',c:1,red:1,af:1000,d:'fica',q:'larg af'}],
  ['lum-quadrada','Luminária quadrada',{l:300,a:40,p:300,v:'teto',c:1,af:1000,d:'fica',q:'larg prof af'}],
  ['luminaria','Pendente ou lustre',{l:300,a:300,p:300,v:'teto',c:1,red:1,af:1000,d:'fica',q:'af'}],
  ['tomada-pt','Tomada',{pt:'Tomada Dupla (4x2)'}],['interruptor-pt','Interruptor',{pt:'Interruptor Único Vertical (4x2)'}],['rede-pt','Ponto de rede (dados)',{pt:'Ponto de Rede Único (4x2)'}],
  ['interfone','Interfone',{l:90,a:210,p:60,b:1400,d:'fica',q:'base'}]]],
 ['Eletros',[
  ['geladeira','Geladeira',{l:700,a:1800,p:700,b:0,t:1,d:'novo',q:'larg alt prof'}],
  ['side','Geladeira duas portas (side by side)',{l:910,a:1790,p:750,b:0,t:1,d:'novo',q:'larg alt prof'}],
  ['freezer','Freezer',{l:600,a:1500,p:650,b:0,t:1,d:'novo',q:'larg alt prof'}],
  ['fogao','Fogão',{l:600,a:900,p:600,b:0,t:1,g:1,d:'novo',q:'larg alt prof'}],
  ['cooktop','Cooktop',{l:600,a:60,p:510,b:'pedra',t:1,g:1,af:60,d:'novo',q:'larg prof'}],
  ['forno','Forno de embutir',{l:600,a:600,p:560,b:700,t:1,d:'novo',q:'larg alt prof'}],
  ['micro','Micro-ondas',{l:480,a:290,p:370,b:1300,t:1,d:'novo',q:'larg alt prof'}],
  ['coifa','Coifa',{l:600,a:900,p:500,b:1600,t:1,d:'novo',q:'larg alt prof'}],
  ['depurador','Depurador',{l:600,a:140,p:480,b:1550,t:1,d:'novo',q:'larg alt prof'}],
  ['lava-loucas','Lava-louças',{l:600,a:850,p:600,b:0,t:1,h:1,d:'novo',q:'larg alt prof'}],
  ['airfryer','Airfryer',{l:320,a:330,p:380,b:'pedra',t:1,d:'novo',q:'larg alt prof'}],
  ['cafeteira','Cafeteira',{l:220,a:350,p:350,b:'pedra',t:1,d:'novo'}],
  ['adega','Adega',{l:350,a:820,p:520,b:0,t:1,d:'novo',q:'larg alt prof'}],
  ['liquidificador','Liquidificador ou batedeira',{l:220,a:420,p:220,b:'pedra',t:1,d:'novo'}],
  ['lava-roupas','Lava-roupas',{l:650,a:1050,p:680,b:0,t:1,h:1,d:'novo',q:'larg alt prof'}],
  ['secadora','Secadora ou lava e seca',{l:600,a:850,p:620,b:0,t:1,h:1,d:'novo',q:'larg alt prof'}],
  ['eletro','Outro eletro',{l:400,a:400,p:400,b:900,t:1,d:'novo',q:'larg alt prof'}]]],
 ['Móveis e quarto',[
  ['modulo','Módulo existente',{l:800,a:2100,p:500,b:0,d:'fica',q:'larg alt prof base'}],
  ['aereo','Armário aéreo existente',{l:800,a:700,p:350,b:1500,d:'fica',q:'larg alt prof base'}],
  ['guarda-roupa','Guarda-roupa existente',{l:1800,a:2300,p:600,b:0,d:'fica',q:'larg alt prof'}],
  ['prateleira','Prateleira ou nicho existente',{l:800,a:30,p:250,b:1500,d:'fica',q:'larg alt prof base'}],
  ['cama-solteiro','Cama de solteiro',{l:880,a:550,p:1880,b:0,d:'fica',q:'larg alt prof'}],
  ['cama-casal','Cama de casal',{l:1380,a:550,p:1880,b:0,d:'fica',q:'larg alt prof'}],
  ['cama-queen','Cama queen',{l:1580,a:550,p:1980,b:0,d:'fica',q:'larg alt prof'}],
  ['cama-king','Cama king',{l:1930,a:550,p:2030,b:0,d:'fica',q:'larg alt prof'}],
  ['berco','Berço',{l:700,a:950,p:1300,b:0,d:'fica',q:'larg alt prof'}],
  ['criado','Criado-mudo',{l:450,a:550,p:400,b:0,d:'fica',q:'larg alt prof'}],
  ['comoda','Cômoda',{l:1000,a:900,p:450,b:0,d:'fica',q:'larg alt prof'}],
  ['cortineiro'],
  ['mesa','Mesa ou escrivaninha',{l:1200,a:750,p:600,b:0,d:'fica',q:'larg alt prof'}],
  ['sofa','Sofá',{l:2000,a:850,p:900,b:0,d:'fica',q:'larg alt prof'}],
  ['movel','Outro móvel',{l:600,a:800,p:450,b:0,d:'fica',q:'larg alt prof'}]]],
 ['Eletrônicos',[
  ['tv','Televisão',{l:1230,a:710,p:60,b:1100,t:1,d:'novo',q:'larg alt prof'}],
  ['computador','Computador (gabinete)',{l:210,a:460,p:450,b:0,t:1,d:'novo',q:'larg alt prof'}],
  ['monitor','Monitor',{l:620,a:450,p:200,b:750,t:1,d:'novo',q:'larg alt'}],
  ['notebook','Notebook',{l:360,a:250,p:250,b:750,t:1,d:'novo'}],
  ['video-game','Video game',{l:400,a:110,p:260,b:600,t:1,d:'novo',q:'larg alt prof'}],
  ['som','Soundbar ou caixa de som',{l:900,a:80,p:100,b:950,t:1,d:'novo',q:'larg alt prof'}],
  ['roteador','Roteador ou modem',{l:250,a:180,p:150,b:1500,t:1,d:'novo'}],
  ['impressora','Impressora',{l:420,a:200,p:350,b:750,t:1,d:'novo',q:'larg alt prof'}]]],
 ['Banheiro',[
  ['bacia','Bacia sanitária',{l:380,a:780,p:660,b:0,c:1,d:'fica',q:'larg alt prof'}],
  ['bide','Bidê',{l:360,a:400,p:560,b:0,c:1,d:'fica'}],
  ['box','Box',{l:900,a:1900,p:900,b:0,d:'fica',q:'larg alt prof'}],
  ['ralo'],['ralo-linear'],
  ['espelho','Espelho',{l:800,a:900,p:10,b:1000,d:'fica',q:'larg alt base'}],
  ['chuveiro','Chuveiro',{l:200,a:100,p:350,b:2100,c:1,t:1,d:'fica',q:'base'}],
  ['ducha','Ducha higiênica',{l:80,a:200,p:80,b:600,c:1,d:'fica',q:'base'}],
  ['gabinete','Gabinete existente',{l:800,a:600,p:450,b:250,d:'fica',q:'larg alt prof base'}],
  ['lavatorio','Lavatório',{l:500,a:200,p:420,b:700,c:1,d:'fica',q:'larg prof base'}],
  ['banheira','Banheira',{l:1700,a:550,p:750,b:0,d:'fica',q:'larg alt prof'}],
  ['toalheiro','Toalheiro',{l:600,a:60,p:80,b:1200,d:'fica'}]]],
 ['Teto e ar',[
  ['ventilador','Ventilador de teto',{l:1100,a:400,p:1100,v:'teto',c:1,red:1,af:1500,d:'fica',q:'larg alt af'}],
  ['ar','Ar-condicionado',{l:800,a:290,p:210,b:2150,t:1,d:'fica',q:'larg alt prof base'}],
  ['ar-janela','Ar-condicionado de janela',{l:560,a:380,p:300,b:1800,t:1,d:'fica',q:'larg alt prof base'}],
  ['condensadora','Condensadora',{l:800,a:550,p:300,b:0,d:'fica',q:'larg alt prof'}],
  ['gesso','Rebaixo de gesso ou sanca',{fer:'gesso'}],
  /* vão da cortina no forro: corre a parede inteira, a não ser que se diga o comprimento; a medida que importa é a da parede até o gesso */
  ['cortineiro','Cortineiro',{l:3000,a:60,p:150,v:'teto',cort:1,d:'fica',q:'prof'}],
  ['sanca','Sanca ou forro rebaixado',{velho:1,l:1500,a:150,p:500,v:'teto',d:'fica',q:'larg alt prof'}],
  ['exaustor','Exaustor',{l:200,a:200,p:120,b:2000,c:1,t:1,d:'fica',q:'larg base'}],
  ['cortina','Cortina ou persiana',{l:1500,a:2300,p:150,b:100,d:'fica',q:'larg alt prof'}]]],
 ['Obra',[
  ['pilar','Pilar ou shaft vertical',{l:300,a:0,p:300,b:0,d:'fica',q:'larg prof'}],
  ['degrau','Degrau ou desnível no piso',{l:800,a:150,p:300,b:0,d:'fica',q:'larg alt prof'}],
  ['guarnicao','Guarnição da porta (por onde o móvel entra)',{l:820,a:2100,p:20,b:0,d:'fica',q:'larg alt'}],
  ['obra','Outro item',{l:400,a:400,p:300,b:0,d:'fica',q:'larg alt prof'}]]]];
const IT={};for(const[gr,l]of GRUPOS)for(const[k,n,x]of l)if(x)IT[k]={k,n,gr,q:'',...x};
/* o mesmo item pode aparecer em dois grupos; o que saiu da lista continua valendo nas medições antigas */
for(const g of GRUPOS){g[1]=g[1].map(i=>i[2]?i:[i[0],IT[i[0]].n]).filter(i=>!IT[i[0]].velho);}
const ct=o=>IT[o.tipo]||IT.obra, nomeIt=o=>o.nome||ct(o).n;
const rotIt=o=>nomeIt(o)+(ct(o).cort&&o.prof!=null?' '+pf(o.prof):'');
const DESTINO=[['fica','Fica no lugar'],['novo','Vai no móvel'],['sai','Vai sair']];
/* medida digitada, ou o rascunho do desenho, ou o tamanho de partida */
const vd=(o,k,p)=>o[k]??o.d?.[k]??p;
/* caixa do item presa à parede: t ao longo dela, k saindo dela, z a partir do piso */
function itCaixa(o){const f=o.seg&&face(o.seg);if(!f)return null;const c=ct(o),pd=A.pd||2600;
  if(c.cort){const w=o.larg??f.L,p=vd(o,'prof',c.p),t0=o.larg==null?0:o.dist==null?Math.max(0,Math.min(f.L-w,(o.d?.t??f.L/2)-w/2)):daEsq(f,o.canto,o.dist,w);return{f,t0,t1:t0+w,k0:0,k1:p,hc:hc(f,Math.max(0,Math.min(f.L,t0+w/2))),z0:pd-c.a,z1:pd,w,p,h:c.a,c};}
  const w=vd(o,'larg',c.l),p=c.red?c.k==='torneira'?w:vd(o,'prof',w):vd(o,'prof',c.p),h=vd(o,'alt',c.a||pd),
  t0=o.dist==null?(o.d?.t??f.L/2)-w/2:daEsq(f,o.canto,o.dist-(c.c?w/2:0),w),af=vd(o,'af',c.c?c.af??p/2:0),k0=c.c?af-p/2:af,z0=c.v==='teto'&&o.base==null&&o.d?.base==null?pd-h:c.k==='torneira'?topoEm(o.seg,t0+w/2):vd(o,'base',c.b==='pedra'?topoEm(o.seg,t0+w/2):c.b||0);
  return{f,t0,t1:t0+w,k0,k1:k0+p,hc:hc(f,Math.max(0,Math.min(f.L,t0+w/2))),z0,z1:z0+h,w,p,h,c};}
const itRet=o=>{const b=itCaixa(o);return b&&ret(b.f,b.t0,b.w,b.k0+b.hc,b.k1+b.hc);};
const itMeio=b=>pt(b.f,(b.t0+b.t1)/2,(b.k0+b.k1)/2+b.hc);
const camposIt=o=>{if(ct(o).cort)return[c_('prof','Da parede até a borda do gesso'),c_('larg','Comprimento, se não for a parede inteira',{o:1}),...(o.seg&&o.larg!=null?[c_('dist','Distância '+seta(o))]:[])];const c=ct(o),q=c.q.split(' '),x=k=>q.includes(k)?{}:{o:1},l=[c_('larg',c.red?'Diâmetro':c.gira&&!o.gira?'Comprimento':'Largura',x('larg'))];l.push(c_('alt','Altura',x('alt')));l.push(c.red?c_('prof',c.k==='torneira'?'Do furo até a ponta do bico':'Profundidade, se não for redondo',{o:1}):c_('prof',c.gira?o.gira?'Comprimento':'Largura':c.v==='teto'&&c.c?'Largura para dentro do ambiente':'Profundidade',x('prof')));
  if(c.k==='torneira');else if(c.v!=='teto')l.push(c_('base',c.c&&(c.k==='duto'||c.k==='exaustor')?'Altura do piso até embaixo':'Altura do piso até embaixo',x('base')));else l.push(c_('base','Do piso até embaixo dele',{o:1}));
  if(o.seg)l.push(c_('dist',`${c.c?'Do centro ':'Distância '}${seta(o)}`),c_('af',c.c?'Do centro até a parede':'Afastado da parede',x('af')));return l;};
const faltaIt=o=>{if(o.dest==='sai')return[];if(ct(o).cort)return[...(o.prof==null?['medida da parede até o gesso']:[]),...(!o.seg?['parede']:o.larg!=null&&o.dist==null?['posição']:[])];const c=ct(o),n={larg:c.red?'diâmetro':'largura',alt:'altura',prof:'profundidade',base:'altura do piso',af:'distância da parede',dist:'posição'},q=c.q.split(' ').filter(k=>k&&(o.seg||!['base','af'].includes(k)));if(o.seg)q.push('dist');return q.filter(k=>o[k]==null).map(k=>n[k]);};
function novoItem(k,seg=null,t=null,x={}){const c=IT[k],o={id:id(),tipo:k,seg,canto:'E',dist:null,af:null,larg:null,alt:null,prof:null,base:null,dest:c.d,obs:'',marca:'',d:{},...x};if(seg){const f=face(seg);o.d.t=t??f.L/2;o.canto=o.d.t<=f.L/2?'E':'D';}A.itens.push(o);return o;}
