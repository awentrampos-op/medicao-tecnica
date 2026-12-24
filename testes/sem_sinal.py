"""Instala o aplicativo, corta a rede e confere que ele abre, mede, salva o arquivo, reabre e recebe versão nova sem perder nada."""
import functools,http.server,json,pathlib,re,shutil,sys,tempfile,threading,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent
tmp=pathlib.Path(tempfile.mkdtemp())/'medicao-tecnica';shutil.copytree(RAIZ,tmp,ignore=shutil.ignore_patterns('.git','testes','treino'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(tmp.parent)));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://localhost:{srv.server_port}/medicao-tecnica/'
IPAD='Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/604.1'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome' if pathlib.Path('/usr/bin/google-chrome').exists() else None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':1180,'height':820},user_agent=IPAD,accept_downloads=True);er=[]
    pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.goto(U);pg.wait_for_function('guardado',timeout=15000);pg.locator('#abreLista').click();time.sleep(.4)
    assert 'Tela de Início' in pg.locator('#instala').inner_text();pg.screenshot(path='/tmp/instala.png')
    c.set_offline(True);srv.shutdown();srv.server_close();pg.close()
    pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.goto(U);time.sleep(1);assert pg.locator('#inicio h1').is_visible(),'não abriu sem sinal'
    pg.locator('#verExemplo').click();time.sleep(.6);pg.locator('#cliente').fill('Obra sem sinal');pg.locator('[data-vi="tri"]').click();time.sleep(.5);pg.locator('[data-vi="planta"]').click();time.sleep(.8)
    pg.locator('#falta').click()
    with pg.expect_download() as d: pg.locator('[data-ac="baixa"]').click()
    P=json.loads(pathlib.Path(d.value.path()).read_text());assert P['formato']=='medicao-boneto' and P['ambientes'][0]['itens'],'arquivo incompleto'
    time.sleep(.5);pg.reload();time.sleep(1);assert pg.evaluate('M.cliente')=='Obra sem sinal','perdeu a medição ao reabrir'
    print('sem sinal: abre, mede, salva o arquivo e reabre')
    # versão nova
    srv2=http.server.ThreadingHTTPServer(('127.0.0.1',srv.server_port),functools.partial(Q,directory=str(tmp.parent)));threading.Thread(target=srv2.serve_forever,daemon=True).start()
    f=tmp/'estilo.css';f.write_text(f.read_text()+'\n/* nova */');s=tmp/'sw.js';s.write_text(re.sub(r'VERSAO = ".*?"','VERSAO = "teste-novo"',s.read_text()))
    c.set_offline(False);pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");pg.wait_for_function('novaPronta',timeout=15000);pg.locator('#abreLista').click();time.sleep(.3)
    with pg.expect_navigation(): pg.locator('[data-in="troca"]').click()
    time.sleep(1);assert pg.evaluate("fetch('estilo.css').then(r=>r.text()).then(t=>t.includes('/* nova */'))"),'não trocou de versão';assert pg.evaluate('M.cliente')=='Obra sem sinal'
    assert not er,er;print('versão nova: entra só quando a pessoa aceita, e a medição continua')
