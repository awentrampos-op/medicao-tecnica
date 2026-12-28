"""Paredes curvas, guarda-corpo, gesso, ralo, pedra por baixo, frontão, cubas, torneira, portas e janelas.
   python3 testes/obra.py [pasta das imagens] [pasta do gerador]   com o gerador, monta o .promob de cada caso"""
import json,pathlib,sys,tempfile,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent;OUT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp());OUT.mkdir(exist_ok=True);GER=sys.argv[2] if len(sys.argv)>2 else None
fichas={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_context(viewport={'width':1180,'height':820},device_scale_factor=2).new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:400]));pg.goto((RAIZ/'index.html').as_uri());time.sleep(.8);ev=pg.evaluate
    def foto(n): time.sleep(.45);pg.screenshot(path=str(OUT/(n+'.png')))
    def bt(s): x=pg.locator(s).first;x.scroll_into_view_if_needed();x.click();time.sleep(.1)
    def tecla(v): ev("v=>{tecla('Limpar');for(const c of v)tecla(c);}",str(v));ev("guardaBuf();tudo()")
    def campo(k,v): ev("k=>{fi=campos().findIndex(f=>f.k===k);if(fi<0)throw Error('sem o campo '+k);tudo();}",k);tecla(v)
    def risca(*q):
        pg.mouse.move(*q[0]);pg.mouse.down()
        for a in q[1:]: pg.mouse.move(*a,steps=2 if len(q)>8 else 8)
        pg.mouse.up();time.sleep(.15)
    def sala(*l,nome='Teste'): ev("""([l,n])=>{const a=novoAmb(n);a.pd=2600;a.piso=a.forro=true;M={cliente:'Teste',ambs:[a]};iA=0;A=a;let g=90;A.chains=[{id:id(),x:0,y:0,closed:true,segs:l.map(L=>{const s={id:id(),ang:norm(g),len:L,med:true,tipo:'parede',alt:null,esp:null,mat:'alvenaria',rev:true,rod:false};g-=90;return s;})}];sel=null;elev=null;tri=false;passado=[];tool='sel';enquadra();tudo();}""",[list(l),nome]);time.sleep(.35)
    seg=lambda i:ev("i=>{escolhe({t:'seg',id:segs()[i].s.id});tudo();}",i)
    S=lambda x,y:tuple(ev("p=>S(p)",[x,y]))
    # ---- pedra: H por baixo, frontão, cuba, torneira ----
    sala(2400,1680,2400,1680,nome='Banheiro')
    bt('[data-f=pedra]');a=S(20,2395);z=S(1660,1840);risca(a,((a[0]+z[0])/2,(a[1]+z[1])/2),z);assert ev("sel?.t")=='el'
    for k,v in(('c',1680),('p',560),('de',0),('H',770),('S',100),('F',100)): campo(k,v)
    assert ev("[topoP(A.els[0]),frontoes(A.els[0]).length]")==[870,1]
    bt('[data-ac=fr][data-v=e]');assert ev("frontoes(A.els[0]).map(z=>z.id).join()") in('e,a','a,e');campo('Fe',20)
    foto('01-pedra-frontao')
    bt('[data-ac=maismed]')
    for k,v in(('hE',770),('hD',775),('hT',767)): campo(k,v)
    d=ev("desvios().map(d=>d.txt)");assert any('770 à esquerda e 775 à direita, por baixo' in t for t in d) and any('caimento de 5,5 mm para trás' in t for t in d),d
    campo('hD',870);assert any('não combina com o H' in t for t in ev("desvios().map(d=>d.txt)"));campo('hD',775);bt('[data-ac=maismed]')
    ev("tool='itens';armado='cuba';sel=null;tudo()");pg.mouse.click(*S(840,2100));assert ev("sel?.t")=='cuba'
    for k,v in(('larg',410),('prof',280),('dF',120),('dE',635),('dD',635),('dT',160)): campo(k,v)
    assert ev("faltaCuba(A.cubas[0])")==False;assert not any('Cuba' in t and 'dá' in t for t in ev("desvios().map(d=>d.txt)"));foto('02-cuba-quatro-lados')
    campo('dD',650);assert any('dá 1695, e a pedra tem 1680' in t for t in ev("desvios().map(d=>d.txt)"));campo('dD',635)
    bt('[data-ac=poetor]');assert ev("sel?.t")=='it' and ev("obj(sel).dist")==840
    for k,v in(('larg',30),('alt',155),('prof',120),('af',95)): campo(k,v)
    assert ev("faltaIt(obj(sel)).length")==0;foto('03-torneira')
    ev("escolhe({t:'cuba',id:A.cubas[0].id});tudo()");campo('dE',500);assert ev("A.itens[0].dist")==705,'a torneira não acompanhou a cuba';campo('dE',635)
    ev("escolhe({t:'it',id:A.itens[0].id});tudo()");campo('dist',800);assert ev("[A.itens[0].dist,!!A.itens[0].naCuba]")==[800,False];bt('[data-ac=cencuba]');assert ev("A.itens[0].dist")==840
    ev("vaiFrente(A.els[0].seg);escolhe({t:'el',id:A.els[0].id});tudo()");foto('04-pedra-de-frente');ev("vaiPlanta();tudo()")
    f=ev("ficha()");e={x['tipo']:x for x in f['elementos']};assert (e['pedra']['z'],e['pedra']['altura'],e['rodabanca']['z'])==(770,100,870);assert f['cubas'][0]['topo']==870 and f['cubas'][0]['frente_por_baixo']==120 and f['itens'][0]['base']==870 and f['itens'][0]['bico']==120
    fichas['retangular']=f
    for m in['quadrada','redonda','oval','semi','apoio','farm','dupla','tanque']:
        ev("m=>{escolhe({t:'cuba',id:A.cubas[0].id});A.cubas[0].larg=410;A.cubas[0].dD=null;tudo();}",m);bt(f'[data-ac=mod][data-v={m}]')
        if m in('semi','farm'): campo('dF',100 if m=='semi' else 0)
        elif ev("A.cubas[0].dF")is None: campo('dF',90)
        if m not in('redonda','quadrada'): campo('prof',400 if m=='farm' else 300)
        assert not ev("faltaCuba(A.cubas[0])"),m;fichas[m]=ev("ficha()")
        if m in('redonda','semi','farm'): foto('05-cuba-'+m)
        if m in('redonda','semi','apoio'): ev("tri=true;cam.pronta=false;marca3='';sel=null;tudo()");foto('06-3d-'+m);ev("tri=false;tudo()")
    # ---- guarda-corpo, curva, ralo, portas ----
    sala(3000,4000,3000,4000,nome='Varanda');seg(1);bt('[data-ac=tipo][data-v=guarda]');campo('alt',1150);foto('07-guarda-corpo');assert ev("segs()[1].s.tipo")=='guarda';fichas['guarda']=ev("ficha()");assert fichas['guarda']['volta'][1]['altura']==1150
    bt('[data-ac=gc][data-v=vetro]');ev("vaiFrente(segs()[1].s.id);tudo()");foto('08-vetrosystem-de-frente');ev("vaiPlanta();tudo()");fichas['vetro']=ev("ficha()");assert fichas['vetro']['volta'][1]['altura']==2600
    seg(1);bt('[data-ac=curva][data-v=f]');campo('fl',600);assert ev("[Math.round(raioDe(segs()[1].s)),Math.round(desenvolve(segs()[1].s))]")==[3633,4236];foto('09-guarda-curvo')
    seg(2);bt('[data-ac=curva][data-v=d]');campo('fl',250);ev("""()=>{const s=segs()[2].s.id;A.abs.push({id:id(),tipo:'Janela Deslizante',seg:s,canto:'E',dist:900,larg:1200,alt:1100,peit:1000,t:1500});A.pts.push({id:id(),tipo:TPT[0],seg:s,canto:'E',dist:300,alt:1100,piso:false,af:null});A.els.push({id:id(),tipo:'pedra',seg:s,canto:'D',de:0,c:800,p:600,alt:null,ok:{c:true,p:true,de:true}});A.H=850;A.S=40;A.F=80;sel=null;tudo();}""");foto('10-curva-com-janela')
    f=fichas['curva']=ev("ficha()");assert len(f['volta'])>12 and len(f['curvas'])==2 and any(abs(t['comprimento']-1200)<40 for t in f['volta']);ev("tri=true;cam.pronta=false;marca3='';tudo()");foto('11-curva-3d');ev("tri=false;tudo()")
    ev("tool='itens';tudo()");bt('[data-gr="0"]');bt('[data-arma=ralo]');pg.mouse.click(*S(900,900));assert ev("obj(sel)?.tipo")=='ralo';campo('larg',150);campo('prof',150);foto('12-ralo')
    ev("sel=null;tool='itens';tudo()");pg.fill('#buscait','ralo');time.sleep(.1);assert pg.locator('#chipsit button').count()==2;pg.fill('#buscait','')
    # curva desenhada à mão, de um gesto só
    import math
    sala(3000,4000,3000,4000);bt('[data-f=parede]');x0,y0=S(700,3000);x1,_=S(3300,3000);r=(x1-x0)/2/math.sin(1);cx=(x0+x1)/2;cy=y0+r*math.cos(1);risca(*[(cx+r*math.sin(t/12-1),cy-r*math.cos(t/12-1)+(t%3-1)*1.5) for t in range(25)]);n=ev("segs().filter(o=>curvo(o.s)).map(o=>[o.s.cur,Math.round(o.s.len)])");assert n and n[0][0]=='f',n;foto('13-curva-a-mao')
    ev("desfaz.click()");assert ev("segs().length")==4
    # porta e janela
    sala(3000,2000,3000,2000,nome='Quarto');ev("""()=>{A.abs.push({id:id(),tipo:'Porta de Giro',seg:segs()[0].s.id,canto:'E',dist:null,larg:null,alt:null,peit:null,t:1200});escolhe({t:'ab',id:A.abs[0].id});tudo();}""")
    for k,v in(('dist',900),('larg',800),('alt',2100),('dist2',1300),('livre',1200)): campo(k,v)
    assert not [t for t in ev("desvios().map(d=>d.txt)") if 'Porta' in t],ev("desvios().map(d=>d.txt)");ev("fi=campos().findIndex(f=>f.k==='livre');tudo()");foto('14-porta')
    campo('dist2',1330);campo('livre',1100);t=' '.join(ev("desvios().map(d=>d.txt)"));assert '900 + 800 + 1330 dá 3030' in t and 'o desenho dá 1200' in t,t;ev("vaiFrente(segs()[0].s.id);escolhe({t:'ab',id:A.abs[0].id});tudo()");foto('15-porta-de-frente');ev("vaiPlanta();tudo()")
    campo('dist2',1300);ev("A.abs[0].dist=null;tudo()");assert ev("pend().filter(p=>/Porta/.test(p.txt)).length")==0;f=fichas['porta']=ev("ficha()");assert f['aberturas'][0]['distancia']==900
    bt('[data-ac=canto][data-v=D]');assert ev("[A.abs[0].dist,A.abs[0].dist2]")==[1300,None]
    # ---- rebaixo de gesso livre, com reentrância que não acompanha a parede ----
    sala(3000,4000,3000,4000,nome='Corredor');bt('[data-f=gesso]');risca(S(5,700),S(1500,700),S(1500,1600),S(2900,1600),S(2900,2990));assert ev("A.els[0]?.tipo")=='gesso' and ev("A.els[0].forma.segs.length")>=5;bt('[data-ac=ref][data-v=t]');campo('alt',200);foto('16-gesso')
    for i in range(ev("A.els[0].forma.segs.length")): ev("i=>{const s=A.els[0].forma.segs[i];s.med=true}",i)
    f=fichas['gesso']=ev("ficha()");g=[x for x in f['geometrias'] if x['tipo']=='gesso'];assert g and g[0]['z']==2400 and g[0]['altura']==200;ev("vaiFrente(segs()[1].s.id);tudo()");foto('17-gesso-de-frente');ev("vaiPlanta();tri=true;cam.pronta=false;marca3='';sel=null;tudo()");foto('18-gesso-3d');ev("tri=false;tudo()")
    ev("sel=null;tool='itens';tudo()");pg.fill('#buscait','sanca');bt('[data-arma=gesso]');assert ev("tool")=='gesso'
    # ---- medição guardada pela versão anterior: cuba pelo canto da parede, H próprio, sanca antiga ----
    r=ev("""()=>{const a=novoAmb('Antigo'),s=[[90,2400],[0,1680],[-90,2400],[180,1680]].map(([ang,len])=>({id:id(),ang,len,med:true,tipo:'parede',alt:null,esp:null}));a.chains=[{id:id(),x:0,y:0,closed:true,segs:s}];a.pd=2500;a.H=770;a.S=100;const e={id:id(),tipo:'pedra',seg:s[1].id,canto:'E',de:100,c:1500,p:560,alt:null,ok:{c:1,p:1,de:1}};a.els=[e];
      a.cubas=[{id:id(),tipo:'Cuba Retagular',seg:s[1].id,pedra:e.id,canto:'E',dist:300,larg:410,prof:280,frente:110,t:505},{id:id(),tipo:'Cuba Retagular',seg:s[1].id,pedra:e.id,canto:'D',dist:200,larg:410,prof:280,frente:110,t:1000}];a.itens=[{id:id(),tipo:'sanca',seg:s[0].id,canto:'E',dist:0,af:0,larg:900,alt:150,prof:400,base:null,dest:'fica',d:{}},{id:id(),tipo:'ralo',seg:s[0].id,canto:'E',dist:500,af:400,larg:100,dest:'fica',d:{}}];
      M={cliente:'Antigo',ambs:[arruma(a)]};iA=0;A=M.ambs[0];sel=null;tudo();return[A.cubas.map(c=>[c.dE??null,c.dD??null,c.dF]),ficha()];}""");assert r[0]==[[200,None,110],[None,120,110]],r[0]
    assert [c['recorte'] for c in r[1]['cubas']]==[[300,1950,710,2230],[1070,1950,1480,2230]],r[1]['cubas'];fichas['antigo']=r[1]
    # entregue pela versão anterior: ao abrir de novo, pede nova entrega; a já corrigida, não
    r=ev("""async()=>{const vv=[];for(const novo of[false,true]){const m=JSON.parse(JSON.stringify(M));if(!novo)for(const a of m.ambs)delete a.porBaixo;usa(m,'mteste');if(!itemDe('mteste')){ultimo='';await gravaLocal();}const it=itemDe('mteste');it.entregue=it.versao;const m2=JSON.parse(JSON.stringify(M));if(!novo)for(const a of m2.ambs)delete a.porBaixo;usa(m2,'mteste');await gravaLocal();vv.push(entregueEm(itemDe('mteste')));}return vv;}""");assert r==[False,True],r
    n=ev("async()=>{const b=await montaPdf();return b.size}");assert n>20000;assert not er,er;b.close()
print('aplicativo certo em',len(fichas),'casos')
if GER:
    sys.path.insert(0,GER)
    from paredes.montar import montar
    from paredes.volta import para_ficha
    for k,f in fichas.items():
        r=montar(json.loads(json.dumps(f)));(OUT/(k+'.json')).write_text(json.dumps(f,ensure_ascii=False,indent=1));assert r.promob and not r.erros,(k,r.erros);(OUT/(k+'.promob')).write_bytes(r.promob);print(k,r.resumo,[a for a in r.avisos if 'ainda não lê' in a or 'pedra' in a.lower() or 'fecha' in a][:4])
