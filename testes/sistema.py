"""Ensaio de ponta a ponta: iPad -> Sistema Bonetto -> robô das paredes, com o banco e as funções de verdade rodando aqui.
   python3 testes/sistema.py <pasta do bonetto-gestao> <pasta do gerador> [pasta das imagens]"""
import functools,http.server,json,os,pathlib,subprocess,sys,tempfile,threading,time,urllib.request
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent;SIS,GER=map(pathlib.Path,sys.argv[1:3]);OUT=pathlib.Path(sys.argv[3] if len(sys.argv)>3 else tempfile.mkdtemp());OUT.mkdir(exist_ok=True)
B='http://localhost:8811';sv=subprocess.Popen(['node','--experimental-strip-types','tests/_servidor.mjs','8811'],cwd=SIS,stdout=subprocess.PIPE,text=True);assert 'pronto' in sv.stdout.readline()
def sql(q): return json.load(urllib.request.urlopen(urllib.request.Request(B+'/ensaio/sql',data=q.encode(),method='POST')))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
web=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(RAIZ)));threading.Thread(target=web.serve_forever,daemon=True).start()
try:
    lj=sql("insert into lojas (nome,comissao_percentual,servico) values ('Loja Paredes',2,'medicao_paredes'),('Loja Medir',2,'medicao') returning id");et=sql("select id from etapas where unidade='operacoes' order by ordem limit 1")[0]['id'];pj={}
    for i,(n,l) in enumerate((('Cliente Paredes',0),('Cliente Medir',1),('Cliente Sem Data',0))):
        c=sql(f"insert into clientes (nome) values ('{n}') returning id")[0]['id'];pj[n]=sql(f"insert into projetos (unidade,cliente_id,loja_id,etapa_id,ambientes) values ('operacoes','{c}','{lj[l]['id']}','{et}','{{cozinha,lavanderia}}') returning id")[0]['id']
        if i<2: sql(f"insert into agendamentos (tipo,projeto_id,inicio) values ('medicao','{pj[n]}',now()+interval '{i+1} hour')")
    cod=B+'/functions/v1/medicao#'+sql("select aparelho_medicao_criar('iPad') t")[0]['t']
    sit=lambda n: sql(f"select situacao s from v_medicao_projeto where projeto_id='{pj[n]}'")[0]['s'];cats=lambda n: sorted(r['c'] for r in sql(f"select categoria c from arquivos where projeto_id='{pj[n]}'"))
    robo=lambda: subprocess.run([sys.executable,'-m','paredes.robo'],cwd=GER,env={**os.environ,'CADERNO_SISTEMA_URL':B+'/functions/v1/caderno-executivo','CADERNO_SISTEMA_CHAVE':'chave-de-teste','CADERNO_HISTORICO':str(OUT/'hist')},capture_output=True,text=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);cx=b.new_context(viewport={'width':1180,'height':820});pg=cx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.goto(f'http://localhost:{web.server_port}/index.html');pg.wait_for_function('guardado');ev=pg.evaluate
        pg.click('#abreLista');time.sleep(.4);pg.screenshot(path=OUT/'s0.png');pg.click('[data-si=cola]');pg.fill('#codSis','https://outro.lugar/x#abc');pg.click('[data-si=liga]');time.sleep(.3);assert 'não é do Sistema' in pg.inner_text('#sistema')
        pg.fill('#codSis',cod[:-3]+'000');pg.click('[data-si=liga]');pg.wait_for_function("erroSis.includes('não aceito')");pg.fill('#codSis',cod);pg.click('[data-si=liga]');pg.wait_for_selector('[data-pj]');time.sleep(.3);pg.screenshot(path=OUT/'s1.png')
        t=pg.inner_text('#sistema');assert 'Cliente Paredes' in t and 'Loja Medir' in t and 'Projetos ainda sem data (1)' in t
        # paredes, sem sinal: conclui, fecha, reabre, volta o sinal
        pg.click(f"[data-pj='{pj['Cliente Paredes']}']");time.sleep(.5);assert ev("[M.cliente,M.loja,M.ambs.map(a=>a.nome).join()].join('|')")=='Cliente Paredes|Loja Paredes|Cozinha,Lavanderia'
        sala="""()=>{const s=(l,a)=>({id:id(),len:l,ang:a,tipo:'parede',med:true});for(const a of M.ambs){a.pd=2600;a.chains=[{id:id(),x:0,y:0,closed:true,segs:[s(3000,90),s(3400,0),s(3000,-90),s(3400,180)]}];a.pts=[{id:id(),tipo:'Ponto de Rede Único (4x2)',seg:a.chains[0].segs[0].id,canto:'E',dist:500,alt:300,piso:false,af:null}];}enquadra();tudo();}"""
        ev(sala);cx.set_offline(True);pg.click('#falta');pg.wait_for_selector('[data-ac=conclui]');pg.screenshot(path=OUT/'s2.png');pg.click('[data-ac=conclui]');pg.wait_for_function("naFila(itemDe(mid))");time.sleep(.5);assert cats('Cliente Paredes')==[];pg.close()
        cx.set_offline(False);pg=cx.new_page();pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate;pg.goto(f'http://localhost:{web.server_port}/index.html');pg.wait_for_function("sis&&entregueEm(itemDe(mid))",timeout=20000);assert sit('Cliente Paredes')=='gerando' and cats('Cliente Paredes')==['medicao','medicao_dados']
        r=robo();assert '1 pronta(s), 0 com erro' in r.stdout,r.stdout+r.stderr+str(sql('select erro from envios_medicao'));assert 'Cliente' not in r.stdout;assert sit('Cliente Paredes')=='paredes_prontas' and cats('Cliente Paredes').count('paredes')==2;print(sql(f"select nome,tamanho_bytes from arquivos where projeto_id='{pj['Cliente Paredes']}'"));assert '0 pronta(s)' in robo().stdout
        # mudou depois: conclui de novo
        ev("A.obs='Portaria até 17h';tudo()");time.sleep(.8);pg.click('#abreLista');time.sleep(.5);assert 'Mudou depois de entregue' in pg.inner_text('#listaM');pg.screenshot(path=OUT/'s3.png');pg.click('#fechaLista');pg.click('#falta');pg.click('[data-ac=conclui]');pg.wait_for_function("entregueEm(itemDe(mid))");assert cats('Cliente Paredes').count('medicao')==2
        # só medição: só o PDF
        ev("novaMedicao()");time.sleep(.5);ev("M.cliente='Avulsa';0");ev(sala);pg.click('#falta');pg.click('[data-ac=conclui]');pg.wait_for_selector('#sistema [data-pj]');time.sleep(.3);pg.screenshot(path=OUT/'s4.png');pg.click(f"[data-pj='{pj['Cliente Medir']}']");pg.wait_for_function("entregueEm(itemDe(mid))");assert cats('Cliente Medir')==['medicao'] and sit('Cliente Medir')=='recebida' and ev('M.cliente')=='Cliente Medir'
        # medição que não monta: vira erro legível, sem travar a fila
        ev("medeProjeto(agenda.find(p=>p.projeto_id==='%s'))"%pj['Cliente Sem Data']);time.sleep(.5);ev(sala);ev("for(const a of M.ambs)a.pd=null;tudo()");pg.click('#falta');pg.click('[data-ac=conclui]');pg.wait_for_function("entregueEm(itemDe(mid))");r=robo();print(r.stdout,sit('Cliente Sem Data'),sql(f"select erro from v_medicao_projeto where projeto_id='{pj['Cliente Sem Data']}'"))
        assert sit('Cliente Sem Data')=='erro'
        sql("update aparelhos_medicao set ativo=false");pg.click('#abreLista');pg.wait_for_function("erroSis.includes('desligado')")
        assert not er,er;b.close();print('ponta a ponta certo')
finally: sv.kill()
