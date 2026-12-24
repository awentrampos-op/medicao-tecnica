"""Gera PDF de medições difíceis (vazia, muitos pontos, fotos, nome com símbolo, desenho torto) e confere se abre e traz os números.
   python3 testes/pdf.py [pasta]"""
import base64,pathlib,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent;OUT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp());OUT.mkdir(exist_ok=True)
B64="async so=>{const b=await montaPdf(so);if(!b)return null;const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1180,'height':820});er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.goto((RAIZ/'index.html').as_uri());time.sleep(.8)
    def pdf(nome,so=False):
        antes=pg.evaluate("JSON.stringify([V,W,H,sel,elev,tool,iA])");t=time.time();d=pg.evaluate(B64,so);ms=round((time.time()-t)*1000)
        assert pg.evaluate("JSON.stringify([V,W,H,sel,elev,tool,iA])")==antes,'mexeu na tela'
        if d is None: return None
        f=OUT/(nome+'.pdf');f.write_bytes(base64.b64decode(d));r=subprocess.run(['qpdf','--check',f],capture_output=True,text=True)if subprocess.run(['which','qpdf'],capture_output=True).returncode==0 else None
        assert r is None or r.returncode==0,r.stdout+r.stderr
        r=subprocess.run(['pdftotext','-layout',f,'-'],capture_output=True,text=True);assert not r.stderr,r.stderr;n=r.stdout.count('\f');print(nome,n,'folhas',len(d)*3//4//1024,'KB',ms,'ms');return r.stdout
    assert pdf('vazio') is None
    pg.evaluate("exemplo()");time.sleep(.3);x=pdf('exemplo');assert '1395' in x and '2355' in x and 'Falta medir' in x
    # cliente com símbolo, vários ambientes, muitos pontos e fotos
    pg.evaluate("""async()=>{M.loja='Loja Modelo de Móveis Planejados do Litoral e Região Metropolitana Ltda';M.data='2026-12-24';M.cliente='João & Mária Ćosić 🙂 (apto 12)';const c=document.createElement('canvas');c.width=1600;c.height=1200;const k=c.getContext('2d');k.fillStyle='#c9c2b4';k.fillRect(0,0,1600,1200);k.fillStyle='#8a8375';k.fillRect(200,300,700,700);const d=c.toDataURL('image/jpeg',.8);
      for(const[i,s]of[['ift1',A.chains[0].segs[1].id],['ift2',null],['ift3',null]]){A.fotos.push({id:i,seg:s,inks:[],w:1600,h:1200});poeImg(i,d);}
      A.pts[0].foto='ift1';A.pts[0].fx=.4;A.pts[0].fy=.5;A.cotas.push({id:'ck1',v:'foto',foto:'ift1',a:[.1,.2],b:[.6,.2],ra:null,rb:null,val:1234,nome:''});
      const s=A.pts[2].seg;for(let i=0;i<26;i++)A.pts.push({id:'ipx'+i,tipo:TPT[i%TPT.length],seg:s,canto:i%2?'D':'E',dist:40+i*30,alt:200+i*70,piso:false,af:null});A.obs='Porteiro pede aviso antes. '.repeat(40);
      const n=JSON.parse(JSON.stringify(A));n.id='iamb2';n.nome='Área gourmet com nome bem comprido para testar';n.fotos=[];n.obs='';M.ambs.push(n);M.ambs.push(novoAmb('Vazio'));tudo();}""");time.sleep(.6)
    x=pdf('dificil');assert '24/12/2026' in x and 'Loja Modelo' in x and 'BONETTO' in x.replace(' ','');assert 'João' in x and '1234' in x and 'Área gourmet' in x and 'continuação' in x;x=pdf('so_um',True);assert 'Área gourmet' not in x
    # sala fechada fora de esquadro
    pg.evaluate("""()=>{M={cliente:'Torta',ambs:[novoAmb('Sala')]};iA=0;A=M.ambs[0];A.pd=2700;const s=(l,a)=>({id:id(),len:l,ang:a,tipo:'parede',med:true});A.chains=[{id:id(),x:0,y:0,closed:true,segs:[s(3000,90),s(4000,0),s(3040,-90),s(4005,180)]}];tudo();}""");x=pdf('torta');assert 'fora de esquadro' in x
    assert not er,er;b.close();print('PDF certo em todos os casos')
