"""Cortineiro: marcar a parede, a medida, o trecho, e o que vai no arquivo e no PDF.
   python3 testes/cortineiro.py [pasta das imagens] [pasta do gerador]"""
import json,pathlib,sys,tempfile,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent;OUT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp());OUT.mkdir(exist_ok=True);GER=sys.argv[2] if len(sys.argv)>2 else None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_context(viewport={'width':1180,'height':820},device_scale_factor=2).new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:400]));pg.goto((RAIZ/'index.html').as_uri());time.sleep(1);ev=pg.evaluate
    def foto(n): time.sleep(.45);pg.screenshot(path=str(OUT/(n+'.png')))
    def tecla(v): ev("v=>{tecla('Limpar');for(const c of v)tecla(c);}",str(v));ev("guardaBuf();tudo()")
    def campo(k,v): ev("k=>{fi=campos().findIndex(f=>f.k===k);if(fi<0)throw Error('sem o campo '+k);tudo();}",k);tecla(v)
    S=lambda x,y:tuple(ev("p=>S(p)",[x,y]))
    ev("""()=>{const a=novoAmb('Sala');a.pd=2600;M={cliente:'Teste',ambs:[a]};iA=0;A=a;let g=90;A.chains=[{id:id(),x:0,y:0,closed:true,segs:[3000,4000,3000,4000].map(L=>{const s={id:id(),ang:norm(g),len:L,med:true,tipo:'parede',alt:null,esp:null};g-=90;return s;})}];sel=null;elev=null;tri=false;passado=[];tool='itens';enquadra();tudo();}""")
    pg.fill('#buscait','cortin');pg.click('[data-arma=cortineiro]');pg.mouse.click(*S(2000,2940));time.sleep(.2)
    assert ev("[sel?.t,obj(sel).tipo,campos().map(c=>c.k).join()]")==['it','cortineiro','prof,larg'],ev("[sel,campos()]")
    assert any('Cortineiro' in t for t in ev("pend().map(p=>p.txt)"));foto('c1-sem-medida')
    assert any('Cortineiro' in t and 'ficou de fora' in t for t in ev("ficha().avisos")) and not ev("ficha().cortineiros")
    campo('prof',150);foto('c2-medido');assert not ev("pend().filter(p=>/Cortineiro/.test(p.txt)).length") and not [t for t in ev("desvios().map(d=>d.txt)") if 'Cortineiro' in t]
    n=ev("nSeg(obj(sel).seg)");f1=ev("ficha()");assert f1['cortineiros']==[{'trecho':n,'parede':n,'medida':150,'de':0,'comprimento':4000,'parede_inteira':True}],f1['cortineiros']
    # arrastar não muda a medida nem desgruda da parede
    ev("tool='sel';tudo()");a=S(2000,2925);pg.mouse.move(*a);pg.mouse.down();pg.mouse.move(a[0]+60,a[1]+20,steps=6);pg.mouse.up();assert ev("ficha().cortineiros")==f1['cortineiros'],ev("ficha().cortineiros")
    # só um trecho, com outra medida
    ev("escolhe({t:'it',id:A.itens[0].id});tudo()");campo('larg',1500);assert ev("faltaIt(obj(sel))")==['posição'];campo('dist',500);campo('prof',180);foto('c3-trecho')
    f2=ev("ficha()");c=f2['cortineiros'][0];assert (c['medida'],c['comprimento'],'parede_inteira' in c)==(180,1500,False) and c['de'] in(500,2000),c
    assert any('com 180, e o costume é 150' in d['texto'] for d in f2['desvios'])
    ev("vaiFrente(obj(sel).seg);tudo()");foto('c4-de-frente');ev("vaiFrente(segs()[0].s.id);tudo()");foto('c5-parede-ao-lado')
    ev("vaiPlanta();sel=null;tudo()");foto('c7-planta');ev("vaiPlanta();sel=null;tri=true;cam.pronta=false;marca3='';tudo()");foto('c6-3d');ev("tri=false;tudo()")
    assert ev("async()=>(await montaPdf()).size")>20000;assert any('Cortineiro' in json.dumps(x,ensure_ascii=False) for x in ev("segs().map(o=>linhasDaParede(o.s.id))"));assert not er,er;b.close()
print('aplicativo certo')
if GER:
    sys.path.insert(0,GER)
    from paredes.montar import montar
    for k,f in(('inteira',f1),('trecho',f2)):
        (OUT/('cortineiro-'+k+'.json')).write_text(json.dumps(f,ensure_ascii=False));r=montar(json.loads(json.dumps(f)));assert r.promob and not r.erros,r.erros;(OUT/('cortineiro-'+k+'.promob')).write_bytes(r.promob);print(k,r.resumo,r.avisos)
