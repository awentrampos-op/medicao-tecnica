"""Uso aleatório: desenha, toca, digita, arrasta e desfaz sem parar. Nada pode quebrar, sumir ou virar número inválido.
   python3 testes/fuzz.py [rodadas] [passos]"""
import json,pathlib,random,sys,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent
ROD=int(sys.argv[1]) if len(sys.argv)>1 else 6; PAS=int(sys.argv[2]) if len(sys.argv)>2 else 160; SEM=int(sys.argv[3]) if len(sys.argv)>3 else 0
CONFERE='''()=>{const ruim=[];const anda=(o,c)=>{if(typeof o==='number'){if(!isFinite(o))ruim.push(c);}else if(o&&typeof o==='object')for(const k in o)anda(o[k],c+'.'+k);};anda(A,'A');
 const ids=new Set(segs().map(o=>o.s.id));for(const l of['els','abs','cubas'])for(const o of A[l])if(!ids.has(o.seg))ruim.push(l+' sem parede');for(const o of[...A.pts,...A.itens])if(o.seg&&!ids.has(o.seg))ruim.push('preso a parede que não existe');
 for(const c of A.cubas)if(!A.els.some(e=>e.id===c.pedra))ruim.push('cuba sem pedra');for(const o of segs())if(!(o.s.len>0))ruim.push('parede sem tamanho '+o.s.len);
 let f;try{f=ficha();JSON.stringify(f);pend();desvios();}catch(e){ruim.push('ficha: '+e.stack);}return[ruim,f];}'''
def roda(p,sem):
    r=random.Random(sem);b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[];log=[]
    pg=b.new_context(viewport=[{'width':1180,'height':820},{'width':834,'height':1194},{'width':1080,'height':740}][sem%3]).new_page();pg.on('pageerror',lambda e:er.append(str(e)+' '+(e.stack or '')[:500]));pg.goto((RAIZ/'index.html').as_uri());time.sleep(.6);pg.evaluate("escreve=false;tudo()");fichas=[]
    def pt(): return (r.randint(120,800),r.randint(90,730))
    def traco(n):
        q=[pt()]
        for _ in range(n):
            a=q[-1];d=r.choice([0,0,0,1]);q.append((max(110,min(800,a[0]+r.randint(-300,300)*(1 if d or r.random()<.5 else 0))),max(90,min(740,a[1]+r.randint(-300,300)*(1 if d or r.random()<.5 else 0)))))
        pg.mouse.move(*q[0]);pg.mouse.down()
        for a in q[1:]: pg.mouse.move(*a,steps=6)
        pg.mouse.up()
    if r.random()<.5: pg.evaluate("exemplo()");time.sleep(.2)
    else:
        w,h=r.randint(250,560),r.randint(200,430);q=[(180,140+h),(184,140),(180+w,143),(178+w,140+h),(190,136+h)];q=q[:r.choice([3,4,5])];pg.mouse.move(*q[0]);pg.mouse.down();[pg.mouse.move(*a,steps=8) for a in q[1:]];pg.mouse.up()
    for i in range(PAS):
        k=r.random()
        try:
            if k<.14: a=['ferr',r.choice(['sel','sel','parede','pedra','viga','gesso','gesso','base','ponto','abertura','itens','cota','caneta','borracha'])];log.append(a);pg.evaluate("f=>document.querySelector(`#ferr [data-f=\"${f}\"]`)?.click()",a[1])
            elif k<.34: n=r.choice([1,1,1,2,3,4]);log.append(['traco',n]);traco(n)
            elif k<.5: a=pt();log.append(['toque',a]);pg.mouse.click(*a)
            elif k<.7:
                v=r.choice(['0','1','12','600','850','1200','2500','3000','90','45,5','','999999']);log.append(['digita',v]);pg.evaluate("v=>{if(document.getElementById('tec').classList.contains('on')){tecla('Limpar');for(const c of v)tecla(c);tecla('OK');}}",v)
            elif k<.86: log.append(['cartao',pg.evaluate("s=>{const l=[...document.querySelectorAll('#painel:not([hidden]) button')].filter(b=>!['baixa','pdf','renomeia'].includes(b.dataset.ac)&&!b.closest('#tec'));if(!l.length)return null;const b=l[Math.floor(s*l.length)];const t=b.dataset.ac||b.dataset.campo||b.textContent.slice(0,20);b.click();return t;}",r.random())])
            elif k<.93: log.append(['desfaz']);j=pg.evaluate("JSON.stringify(A)");pg.evaluate("(()=>{for(let i=0;i<%d;i++)$('desfaz').click()})()"%r.randint(1,4))
            elif k<.97: log.append(['vista',pg.evaluate("s=>{const l=[...document.querySelectorAll('#vistas:not([hidden]) button')];if(!l.length)return;const b=l[Math.floor(s*l.length)];b.click();return b.textContent;}",r.random())])
            elif k<.98: log.append(['menu',pg.evaluate("s=>{abreMenu();const l=[...document.querySelectorAll('#menuamb button')];const b=l[Math.floor(s*l.length)],t=b.textContent;b.click();if(excluiA&&s*97%1<.5)document.querySelector('[data-am=exclui2]').click();fechaMenu();if(M.ambs.length>4)M.ambs.length=4;return t;}",r.random())])
            else: log.append(['refaz']);pg.evaluate("$('refaz').click()")
            ruim,f=pg.evaluate(CONFERE)
        except Exception as e: er.append('EXC '+str(e)[:300]);ruim,f=[],None
        if er or ruim: print('semente',sem,'passo',i,'\n  ',er[:2],ruim[:4],'\n  ',log[-6:]);b.close();return False,None
        if f and f.get('volta') and i%8==0: fichas.append(f)
    n=pg.evaluate("async()=>{try{const b=await montaPdf();return b?b.size:0;}catch(e){return e.stack;}}")
    if isinstance(n,str): print('semente',sem,'PDF:',n);b.close();return False,None
    b.close();return True,fichas
with sync_playwright() as p:
    ok=0;tot=[]
    for s in range(SEM,SEM+ROD):
        o,f=roda(p,s);ok+=o;tot+=f or []
    print(ok,'de',ROD,'rodadas sem falha;',len(tot),'fichas');json.dump(tot,open('/tmp/fichas_fuzz.json','w'),ensure_ascii=False)
