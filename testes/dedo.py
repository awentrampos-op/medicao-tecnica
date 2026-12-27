"""Toque de verdade com o dedo, antes e logo depois de usar a caneta: toda função precisa responder. Também confere as opções da obra.
   python3 testes/dedo.py [pasta para as imagens]"""
import pathlib,sys,tempfile,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent;OUT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp());OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_context(viewport={'width':1180,'height':820},has_touch=True,device_scale_factor=1).new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.goto((RAIZ/'index.html').as_uri());time.sleep(.8);c=pg.context.new_cdp_session(pg)
    def t(k,q): c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(q)]})
    def dedo(x,y,treme=9):  # o dedo sempre anda um pouco
        t('touchStart',[(x,y)]);t('touchMove',[(x+treme,y+3)]);time.sleep(.06);t('touchEnd',[]);time.sleep(.12)
    def arrasta(*q):
        t('touchStart',[q[0]])
        for a,z in zip(q,q[1:]):
            for i in range(1,9): t('touchMove',[(a[0]+(z[0]-a[0])*i/8,a[1]+(z[1]-a[1])*i/8)])
        for _ in range(4): time.sleep(.04);t('touchMove',[q[-1]])
        t('touchEnd',[]);time.sleep(.2)
    def caneta(*q,at=.3):
        k=dict(pointerType='pen',button='left');c.send('Input.dispatchMouseEvent',{'type':'mousePressed','x':q[0][0],'y':q[0][1],'clickCount':1,**k})
        for x,y in q[1:]: c.send('Input.dispatchMouseEvent',{'type':'mouseMoved','x':x,'y':y,'buttons':1,**k})
        c.send('Input.dispatchMouseEvent',{'type':'mouseReleased','x':q[-1][0],'y':q[-1][1],'clickCount':1,**k});time.sleep(at)
    ev=pg.evaluate;n=lambda k:ev(f'A.{k}.length')
    def S(seg,d,k=0,elev=False): return ev("([i,d,k,e])=>{const s=segs()[i].s.id;return e?S([d,k]):S(pt(face(s),d,k));}",[seg,d,k,elev])
    def bt(sel): x=pg.locator(sel).first;x.scroll_into_view_if_needed();x.tap();time.sleep(.12)
    # desenha as paredes só com o dedo
    arrasta((200,640),(200,200),(640,200),(640,640),(204,640));assert ev('A.chains[0]?.segs.length')==4,'o dedo não desenhou as paredes'
    ev("segs().forEach((o,i)=>{o.s.len=i%2?3400:3000;o.s.med=true;});A.pd=2600;sel=null;enquadra();tudo()");time.sleep(.3)
    for depois in(False,True):
        def usa():
            if depois: ev("sel=null;tool='sel';tudo()");caneta((420,420))
        usa();bt('[data-f=ponto]');k=n('pts');dedo(*S(1,900+depois*700));assert n('pts')==k+1,('ponto',depois)
        usa();bt('[data-f=abertura]');k=n('abs');dedo(*S(0,900+depois*1200));assert n('abs')==k+1,('abertura',depois)
        usa();bt('[data-f=itens]');bt('[data-gr="0"]');bt('[data-arma=filtro]');k=n('itens');dedo(*S(2,700+depois*900,60));assert n('itens')==k+1,('item',depois)
        usa();dedo(*S(3,1500));assert ev("sel?.t")=='seg',('escolher',depois)
        usa();ev("vaiFrente(segs()[3].s.id);sel=null;tudo()");time.sleep(.5);usa();bt('[data-f=ponto]');k=n('pts');dedo(*S(3,600+depois*900,1200,True));assert n('pts')==k+1,('ponto de frente',depois)
        ev("vaiPlanta();sel=null;tudo()");time.sleep(.4)
    # logo depois da caneta, arrastar com o dedo só move a folha; passado um tempo, o dedo volta a riscar
    bt('[data-f=pedra]');caneta((420,420));v=ev('V.x');k=n('els');a=S(1,1500);arrasta(a,(a[0],a[1]+120));assert ev('V.x')!=v or n('els')==k;assert n('els')==k,'a mão apoiada riscou'
    ev("ultCaneta=-1e9;enquadra();tool='pedra';sel=null;tudo()");time.sleep(.4);a=S(1,1200);z=S(1,2200,600);arrasta(a,z);assert n('els')==k+1,'o dedo não fez a pedra'
    # escrever a medida com o dedo
    q=pg.locator('#quadro').bounding_box();x,y=q['x']+q['width']/2,q['y']+40;arrasta((x,y),(x,y+130));time.sleep(.7);assert ev('lido?.texto')=='1','o dedo não escreveu no quadro: '+str(ev('lido?.texto'))
    # contato que nunca avisou que terminou não trava o próximo
    ev("dedos.set(77,[1,1]);quem.set(77,'touch');escolhe(null);tool='sel';tudo()");dedo(*S(3,2500));assert ev("sel?.t")=='seg','toque preso'
    # ponto de rede, caixa e posição
    ev("tool='ponto';sel=null;tudo()");dedo(*S(1,3000));bt('[data-ac=tipo][data-v="Ponto de Rede"]');bt('[data-ac=cx][data-v="4x4"]');bt('[data-ac=qt][data-v="2"]');assert ev('obj(sel).tipo')=='Ponto de Rede Duplo (4x4)'
    bt('[data-ac=cx][data-v="4x2"]');bt('[data-ac=ori][data-v="h"]');assert ev('caixaPt(obj(sel))')=='caixa 4x2 na horizontal';pg.screenshot(path=OUT/'ponto.png')
    ev("Object.assign(obj(sel),{dist:300,alt:300,canto:'D',piso:false})");rede=ev('sel.id')
    dedo(*S(1,2500));k=n('itens');bt('[data-ac=viraitem][data-v=quadro]');assert n('itens')==k+1 and ev('obj(sel).tipo')=='quadro';pg.screenshot(path=OUT/'quadro.png')
    # porta: dobradiça e sentido
    ev("tool='abertura';sel=null;tudo()");a=ev("A.abs[0].id");ev("i=>{escolhe({t:'ab',id:i});Object.assign(obj(sel),{tipo:'Porta de Giro',dist:300,larg:800,alt:2100});tudo();}",a)
    for d,f in(('E','d'),('D','d'),('E','f'),('D','f')): bt(f'[data-ac=dobra][data-v={d}]');bt(f'[data-ac=abre][data-v={f}]');assert ev('[obj(sel).dobra,obj(sel).abre].join()')==f'{d},{f}';pg.screenshot(path=OUT/f'porta_{d}{f}.png',clip={'x':90,'y':70,'width':660,'height':740})
    # parede: material, revestimento, rodapé
    ev("escolhe({t:'seg',id:segs()[0].s.id});tudo()");bt('[data-k=mat][data-v=drywall]');bt('[data-k=rev][data-v=n]');bt('[data-k=rod][data-v=s]');assert ev("campos()[fi].k")=='rodH';ev("grava('rodH',100);tudo()");pg.screenshot(path=OUT/'parede.png');bt('[data-ac=todas]');assert ev("segs().every(o=>o.s.mat==='drywall'&&o.s.rodH===100)")
    ev("segs()[1].s.mat=segs()[2].s.mat='alvenaria';segs()[1].s.rev=true;escolhe(null);tudo()");bt('#falta');bt('[data-k=piso][data-v=n]');bt('[data-k=forro][data-v=s]');pg.screenshot(path=OUT/'ambiente.png');assert ev('[A.piso,A.forro].join()')=='false,true'
    # luminárias
    ev("sel=null;geral=false;tudo()");bt('[data-f=itens]');bt('[data-gr="1"]');pg.screenshot(path=OUT/'catalogo.png')
    for i,(k,d,af) in enumerate((('lum-linear',1700,1500),('lum-circular',700,1000),('lum-quadrada',2700,1000))): bt('[data-f=itens]');bt(f'[data-arma={k}]');dedo(*S(1,d,af));assert ev('obj(sel).tipo')==k
    ev("escolhe({t:'it',id:A.itens.find(o=>o.tipo==='lum-linear').id});grava('larg',1200);grava('prof',50);tudo()");bt('[data-ac=gira]');assert ev('[obj(sel).larg,obj(sel).prof].join()')=='50,1200';pg.screenshot(path=OUT/'luminaria.png');bt('[data-ac=gira]')
    ev("escolhe(null);tool='sel';enquadra();tudo()");time.sleep(.3);pg.screenshot(path=OUT/'planta.png')
    ev("vaiFrente(segs()[0].s.id);tudo()");time.sleep(.4);pg.screenshot(path=OUT/'frente0.png');ev("vaiFrente(segs()[1].s.id);tudo()");time.sleep(.4);pg.screenshot(path=OUT/'frente1.png')
    ev("vaiPlanta();tri=true;cam.pronta=false;tudo()");time.sleep(.8);pg.screenshot(path=OUT/'tri.png');ev("tri=false;tudo()")
    f=ev('ficha()');r=[x for x in f['pontos'] if x.get('nome')=='Ponto de rede duplo'][0];assert r['tipo']=='Espelho Cego' and r['caixa']=='4x2' and r['orientacao']=='horizontal';ab=f['aberturas'][0];assert ab['dobradica']=='direita' and ab['abre']=='fora'
    assert f['obra']['piso'] is False and f['obra']['paredes'][0]['rodape']['altura']==100 and any('Drywall' in l for l in f['obra']['linhas']);import json;(OUT/'ficha.json').write_text(json.dumps(ev('pacote(false)'),ensure_ascii=False));import base64
    d=ev("async()=>{const b=await montaPdf();const u=new Uint8Array(await b.arrayBuffer());let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s);}");(OUT/'novo.pdf').write_bytes(base64.b64decode(d))
    assert not er,er;b.close();print('dedo e caneta: tudo responde; opções da obra certas')
