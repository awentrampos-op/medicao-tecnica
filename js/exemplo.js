"use strict";
/* ---------------- exemplo ---------------- */
/* o exemplo abre como uma medição separada: nunca mexe no que a pessoa já mediu */
async function exemplo(){await gravaLocal();const a=novoAmb('Cozinha');Object.assign(a,{pd:2355,S:35,H:873,F:80,vigaRef:'pedra'});
  const sg=[[90,1715],[0,1395],[-90,950],[0,55],[-90,1650],[0,65],[-90,1670]].map(([ang,len])=>({id:id(),ang,len,med:true,tipo:'parede',alt:null,esp:null}));a.chains=[{id:id(),x:0,y:-1715,closed:false,segs:sg}];const ok={c:1,p:1,de:1};
  const el=(tipo,i,canto,de,c,p,alt=null)=>{const o={id:id(),tipo,seg:sg[i].id,canto,de,c,p,alt,ok};a.els.push(o);return o;};
  const p1=el('pedra',1,'E',0,1395,600),p2=el('pedra',4,'E',0,1650,625);el('pedra',2,'E',0,950,570);el('viga',1,'E',0,1395,450,1340);el('viga',4,'E',0,1650,200,1340);
  const p=(tipo,i,canto,dist,alt,x={})=>a.pts.push({id:id(),tipo,seg:sg[i].id,canto,dist,alt,piso:false,af:null,...x});
  p(TPT[0],2,'E',140,1073);p(TPT[0],2,'E',280,1073);p('Espera p/ Água Fria',2,'E',770,1043);p('Espera p/ Gás',4,'E',110,600);p(TPT[0],4,'E',400,1753);p(TPT[0],6,'E',780,1160);p('Espera p/ Esgoto',1,'E',480,740,{piso:true,af:170});p(TPT[0],0,'E',1555,null);
  a.abs.push({id:id(),tipo:'Janela Deslizante',seg:sg[1].id,canto:'E',dist:37,larg:1320,alt:1050,peit:1040});a.cubas.push({id:id(),tipo:'Tanque',seg:sg[1].id,pedra:p1.id,canto:'E',dist:680,larg:420,prof:360,frente:120});
  const it=(tipo,i,canto,dist,x)=>a.itens.push({id:id(),tipo,seg:i==null?null:sg[i].id,canto,dist,af:null,larg:null,alt:null,prof:null,base:null,dest:IT[tipo].d,obs:'',marca:'',d:{},...x});
  it('geladeira',6,'E',900,{larg:700,alt:1760,prof:690,base:0,dest:'fica'});it('aquecedor',4,'D',150,{larg:360,alt:560,prof:180,base:1380});it('caneco',1,'E',890,{larg:50,af:240,alt:420,base:0});it('micro',null,'E',null,{larg:460,alt:280,prof:370});it('airfryer',null,'E',null,{});
  sg[6].prumo=7;sg[6].prumoP='d';
  usa({cliente:'Exemplo',ambs:[a]},'m'+novaVersao());geral=false;verLista=false;tool='sel';enquadra();tudo();}

