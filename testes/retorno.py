"""Pedra e base que ainda não existiam no dia da medição: a parede pede retorno.
   python3 testes/retorno.py [pasta das imagens] [pasta do gerador]"""
import json,pathlib,sys,tempfile,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent;OUT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp());OUT.mkdir(exist_ok=True);GER=sys.argv[2] if len(sys.argv)>2 else None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=b.new_context(viewport={'width':1180,'height':820},device_scale_factor=2).new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.goto((RAIZ/'index.html').as_uri());time.sleep(.8);ev=pg.evaluate
    foto=lambda n:(time.sleep(.45),pg.screenshot(path=str(OUT/(n+'.png'))))
    def bt(s): x=pg.locator(s).first;x.scroll_into_view_if_needed();x.click();time.sleep(.1)
    ev("""()=>{const a=novoAmb('Cozinha');a.pd=2965;a.piso=a.forro=true;M={cliente:'Teste',ambs:[a]};iA=0;A=a;let g=90;A.chains=[{id:id(),x:0,y:0,closed:true,segs:[2500,3300,2500,3300].map(L=>{const s={id:id(),ang:norm(g),len:L,med:true,tipo:'parede',alt:null,esp:null,mat:'alvenaria',rev:true,rod:false};g-=90;return s;})}];sel=null;elev=null;tri=false;passado=[];tool='sel';enquadra();tudo();}""")
    txt=lambda:ev("pend().map(x=>x.txt)")
    assert any('Nenhuma pedra marcada' in t for t in txt())                # cozinha sem pedra: o aplicativo pergunta
    ev("escolhe({t:'seg',id:segs()[1].s.id});tudo()");bt('[data-ac=poe][data-k=fp][data-v=f]')
    assert txt()==['Parede 2: marcar se a base de alvenaria já está pronta'],txt()
    bt('[data-ac=poe][data-k=fb][data-v=f]');foto('01-parede');assert txt()==[]
    assert ev("desvios()[0].txt")=='Voltar para medir a parede 2: a pedra e a base de alvenaria ainda não estavam prontas no dia da medição'
    # pedra desenhada só como previsão: a medida dela não é cobrada, e o arquivo diz que ela não existe ainda
    ev("""()=>{const s=segs()[1].s.id;A.els.push({id:id(),tipo:'pedra',seg:s,canto:'E',de:0,c:2000,p:600,alt:null,ok:{}});sel=null;tudo();}""");assert txt()==[],txt()
    f=ev("ficha()");assert f['retorno']==[{'trecho':2,'parede':2,'falta':['pedra','base de alvenaria']}],f.get('retorno');assert any(d['grupo']=='retorno' and d['grave'] for d in f['desvios'])
    ev("A.H=900;A.S=40;A.els[0].ok={c:true,p:true,de:true};tudo()");f2=ev("ficha()");assert f2['elementos'][0]['ainda_nao_feita'] is True
    # pelo cartão da pedra muda a mesma marca da parede; tocar de novo desmarca
    ev("escolhe({t:'el',id:A.els[0].id});tudo()");foto('02-pedra');bt('[data-ac=poe][data-k=fp][data-v=p]');assert ev("segs()[1].s.fp")=='p';bt('[data-ac=poe][data-k=fp][data-v=p]');assert ev("segs()[1].s.fp") is None
    assert 'Parede 2: marcar se a pedra já está pronta' in txt()
    bt('[data-ac=poe][data-k=fp][data-v=f]');ev("sel=null;geral=true;tudo()");foto('03-planta')
    (OUT/'ficha.json').write_text(json.dumps(f2))
    assert not er,er;b.close()
if GER:
    sys.path.insert(0,GER)
    from paredes.montar import montar
    r=montar(f2);assert r.promob and any('Voltar para medir a parede 2' in a for a in r.avisos) and not any('ainda não lê' in a for a in r.avisos),r.avisos
print('ok')
