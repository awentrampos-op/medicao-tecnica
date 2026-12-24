"use strict";
/* ---------------- PDF ----------------
   Escreve o PDF aqui mesmo, sem internet. `Papel` aceita os mesmos comandos do canvas, então a planta e as paredes de frente saem
   pelo mesmo código da tela, em traço nítido e com texto que dá para copiar. */
const nP=n=>{const v=Math.round(n*1000)/1000;return isFinite(v)?String(v===0?0:v):'0';};
const corP=c=>{c=String(c||'#000');if(c.startsWith('rgb')){const m=c.match(/[\d.]+/g).map(Number);return[m[0]/255,m[1]/255,m[2]/255,m[3]??1];}if(c[0]!=='#')return c==='transparent'?[0,0,0,0]:[0,0,0,1];let h=c.slice(1);if(h.length<5)h=[...h].map(x=>x+x).join('');const v=[0,2,4,6].map(i=>i<h.length?parseInt(h.slice(i,i+2),16)/255:1);return v;};
class Pdf{
  constructor(){this.ob=[];this.pg=[];this.al={};this.im={};this.usa={r:{},b:{},m:{},s:{}};this.ident=[1,0,0,1,0,0];}
  novo(v){this.ob.push(v);return this.ob.length;}
  pagina(w,h){const p={w,h,c:[],im:new Set(),gr:false};this.pg.push(p);return p;}
  alfa(a){const k=nP(a);return this.al[k]??=`A${Object.keys(this.al).length}`;}
  imagem(k,url,w,h){if(!this.im[k]){const b=atob(url.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);this.im[k]={n:`I${Object.keys(this.im).length}`,u,w,h};}return this.im[k].n;}
  async fim(info){const cod=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255),hx=n=>n.toString(16).padStart(4,'0').toUpperCase(),u16=s=>[...s].map(c=>hx(c.charCodeAt(0))).join('');
    const aperta=async u=>{try{const r=new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate')));return[new Uint8Array(await r.arrayBuffer()),' /Filter /FlateDecode'];}catch{return[u,''];}};
    const fluxo=async(u,x='')=>{const[d,f]=await aperta(u);return{d,x:`<< ${x} /Length ${d.length}${f} >>`};};
    const cat=this.novo(0),pgs=this.novo(0),F={};
    for(const k of['r','b','m','s']){const f=FPDF[k],b=atob(f.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const nm={b:'InstrumentSans-SemiBold',m:'Montserrat-Bold',s:'OpenSans-Regular'}[k]||'InstrumentSans',ff=this.novo(await fluxo(u,`/Length1 ${u.length}`)),fd=this.novo(`<< /Type /FontDescriptor /FontName /${nm} /Flags 32 /FontBBox [${f.x.join(' ')}] /ItalicAngle 0 /Ascent ${f.a} /Descent ${f.b} /CapHeight 700 /StemV ${k==='b'?110:80} /FontFile2 ${ff} 0 R >>`),
      cid=this.novo(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nm} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${fd} 0 R /CIDToGIDMap /Identity /DW 500 /W [0 [${f.w.join(' ')}]] >>`),
      par=Object.entries(this.usa[k]),blocos=[];for(let i=0;i<par.length;i+=90){const l=par.slice(i,i+90);blocos.push(`${l.length} beginbfchar\n${l.map(([g,c])=>`<${hx(+g)}> <${u16(c)}>`).join('\n')}\nendbfchar`);}
      const tu=this.novo(await fluxo(cod(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n${blocos.join('\n')}\nendcmap CMapName currentdict /CMap defineresource pop end end`)));
      F[k]=this.novo(`<< /Type /Font /Subtype /Type0 /BaseFont /${nm} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${tu} 0 R >>`);}
    /* granito da pedra: o mesmo salpicado claro da tela */
    let s=7;const r=()=>(s=s*16807%2147483647)/2147483647,pon=['.925 .933 .91 rg 0 0 120 120 re f'];for(let i=0;i<260;i++){const c=corP(['#d9d6cb','#c3c1b7','#f8f9f5','#a7a59c'][i%4]),x=r()*120,y=r()*120,a=.5+r()*1.5;pon.push(`${c.slice(0,3).map(nP).join(' ')} rg ${nP(x-a)} ${nP(y-a*.7)} ${nP(a*2)} ${nP(a*1.4)} re f`);}
    const gr=this.novo(await fluxo(cod(pon.join('\n')),'/Type /Pattern /PatternType 1 /PaintType 1 /TilingType 1 /BBox [0 0 120 120] /XStep 120 /YStep 120 /Resources << >> /Matrix [.6 0 0 .6 0 0]'));
    const X={};for(const[k,i]of Object.entries(this.im))X[k]=this.novo({d:i.u,x:`<< /Type /XObject /Subtype /Image /Width ${i.w} /Height ${i.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${i.u.length} >>`});
    const al=Object.entries(this.al).map(([v,n])=>`/${n} << /ca ${v} /CA ${v} >>`).join(' '),kids=[];
    for(const p of this.pg){const c=this.novo(await fluxo(cod(p.c.join('\n')))),im=[...p.im].map(k=>`/${this.im[k].n} ${X[k]} 0 R`).join(' ');kids.push(this.novo(`<< /Type /Page /Parent ${pgs} 0 R /MediaBox [0 0 ${nP(p.w)} ${nP(p.h)}] /Contents ${c} 0 R /Resources << /Font << /Fr ${F.r} 0 R /Fb ${F.b} 0 R /Fm ${F.m} 0 R /Fs ${F.s} 0 R >> /ExtGState << ${al} >> /Pattern << /Gr ${gr} 0 R >>${im?` /XObject << ${im} >>`:''} >> >>`));}
    this.ob[cat-1]=`<< /Type /Catalog /Pages ${pgs} 0 R /Lang (pt-BR) /ViewerPreferences << /DisplayDocTitle true >> >>`;this.ob[pgs-1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
    const d=new Date(),z=n=>String(n).padStart(2,'0'),inf=this.novo(`<< /Title <FEFF${u16(info.titulo)}> /Creator <FEFF${u16('Medição técnica')}> /CreationDate (D:${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}) >>`);
    const pt_=[],pos=[];let n=0;const poe=u=>{if(typeof u==='string')u=cod(u);pt_.push(u);n+=u.length;};poe('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n');
    this.ob.forEach((o,i)=>{pos.push(n);poe(`${i+1} 0 obj\n`);if(typeof o==='string')poe(o);else{poe(o.x+'\nstream\n');poe(o.d);poe('\nendstream');}poe('\nendobj\n');});
    const xr=n;poe(`xref\n0 ${this.ob.length+1}\n0000000000 65535 f \n${pos.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${this.ob.length+1} /Root ${cat} 0 R /Info ${inf} 0 R >>\nstartxref\n${xr}\n%%EOF`);
    return new Blob(pt_,{type:'application/pdf'});}
}
/* letra que a fonte não tem: tira o acento; símbolo e figurinha saem */
const cabeP=t=>[...String(t).replace(/[\u2009\u00a0\u202f]/g,' ')].map(c=>c in FPDF.r.g?c:[...c.normalize('NFD')][0]).filter(c=>c in FPDF.r.g).join('').replace(/ {2,}/g,' ');
/* contexto de desenho: origem em cima à esquerda da área (x,y em pontos), escala k (pontos por unidade) */
class Papel{
  constructor(pdf,p,x=0,y=0,k=1){this.pdf=pdf;this.p=p;this.m=[k,0,0,-k,x,p.h-y];this.k=k;this.pi=[];this.d=[];this.e={fillStyle:'#000',strokeStyle:'#000',lineWidth:1,lineCap:'butt',lineJoin:'miter',globalAlpha:1,font:'400 10px x',textAlign:'left',textBaseline:'alphabetic',vao:0,tr:[]};for(const n of Object.keys(this.e))if(n!=='tr')Object.defineProperty(this,n,{get:()=>this.e[n],set:v=>{this.e[n]=v;}});}
  w(...l){this.p.c.push(l.join(' '));}
  T(x,y){const m=this.m;return[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];}
  P(x,y){return this.T(x,y).map(nP).join(' ');}
  mul(a,b,c,d,e,f){const m=this.m;this.m=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]];}
  save(){this.pi.push([{...this.e,tr:[...this.e.tr]},[...this.m]]);this.w('q');}
  restore(){const v=this.pi.pop();if(v){Object.assign(this.e,v[0]);this.m=v[1];this.w('Q');}}
  translate(x,y){this.mul(1,0,0,1,x,y);}rotate(a){this.mul(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0);}scale(x,y){this.mul(x,0,0,y,0,0);}setTransform(){}
  setLineDash(l){this.e.tr=l;}
  beginPath(){this.d=[];}moveTo(x,y){this.d.push(this.P(x,y)+' m');this.u=[x,y];}lineTo(x,y){this.d.push(this.P(x,y)+(this.d.length?' l':' m'));this.u=[x,y];}closePath(){this.d.push('h');}
  curva(a,b,c){this.d.push(`${this.P(...a)} ${this.P(...b)} ${this.P(...c)} c`);this.u=c;}
  rect(x,y,w,h){this.moveTo(x,y);this.lineTo(x+w,y);this.lineTo(x+w,y+h);this.lineTo(x,y+h);this.closePath();}
  ellipse(cx,cy,rx,ry,g_,a,b,anti=false){let t=b-a;if(anti){if(t>0)t-=2*Math.PI*Math.ceil(t/(2*Math.PI));t=Math.max(t,-2*Math.PI);}else{if(t<0)t+=2*Math.PI*Math.ceil(-t/(2*Math.PI));t=Math.min(t,2*Math.PI);}
    const n=Math.max(1,Math.ceil(Math.abs(t)/(Math.PI/2))),s=t/n,k=4/3*Math.tan(s/4),cg=Math.cos(g_),sg=Math.sin(g_),q=(u,v)=>[cx+u*rx*cg-v*ry*sg,cy+u*rx*sg+v*ry*cg];let p=q(Math.cos(a),Math.sin(a));this.lineTo(...p);
    for(let i=0;i<n;i++){const o=a+s*i,f=o+s;this.curva(q(Math.cos(o)-k*Math.sin(o),Math.sin(o)+k*Math.cos(o)),q(Math.cos(f)+k*Math.sin(f),Math.sin(f)-k*Math.cos(f)),q(Math.cos(f),Math.sin(f)));}if(Math.abs(t)>2*Math.PI-1e-6)this.closePath();}
  arc(x,y,r,a,b,anti){this.ellipse(x,y,r,r,0,a,b,anti);}
  roundRect(x,y,w,h,r){r=Math.max(0,Math.min(Array.isArray(r)?r[0]:r,Math.abs(w)/2,Math.abs(h)/2));const k=r*.4477;this.moveTo(x+r,y);this.lineTo(x+w-r,y);this.curva([x+w-k,y],[x+w,y+k],[x+w,y+r]);this.lineTo(x+w,y+h-r);this.curva([x+w,y+h-k],[x+w-k,y+h],[x+w-r,y+h]);this.lineTo(x+r,y+h);this.curva([x+k,y+h],[x,y+h-k],[x,y+h-r]);this.lineTo(x,y+r);this.curva([x,y+k],[x+k,y],[x+r,y]);this.closePath();}
  esc_(){return Math.hypot(this.m[0],this.m[1]);}
  pinta(f,c){const s=this.e,granit=typeof c!=='string',v=granit?[0,0,0,1]:corP(c),a=v[3]*s.globalAlpha;if(a<=0||!this.d.length)return;this.w('q');if(a<.999)this.w(`/${this.pdf.alfa(a)} gs`);
    if(f)this.w(granit?'/Pattern cs /Gr scn':v.slice(0,3).map(nP).join(' ')+' rg');else{const k=this.esc_();this.w(`${v.slice(0,3).map(nP).join(' ')} RG ${nP(s.lineWidth*k)} w ${{butt:0,round:1,square:2}[s.lineCap]} J ${{miter:0,round:1,bevel:2}[s.lineJoin]} j [${s.tr.map(x=>nP(x*k)).join(' ')}] 0 d`);}
    this.p.c.push(...this.d);this.w(f?'f':'S');this.w('Q');}
  fill(){this.pinta(true,this.e.fillStyle);}stroke(){this.pinta(false,this.e.strokeStyle);}
  fillRect(x,y,w,h){const d=this.d;this.d=[];this.rect(x,y,w,h);this.fill();this.d=d;}
  clip(){this.p.c.push(...this.d);this.w('W n');}
  fonte(){const m=this.e.font.match(/^(\d+)\s+([\d.]+)px/)||[0,400,10];return{k:/ marca$/.test(this.e.font)?'m':/ leve$/.test(this.e.font)?'s':+m[1]>=560?'b':'r',t:+m[2]};}
  measureText(t){const{k,t:z}=this.fonte(),f=FPDF[k];let w=0,n=0;for(const c of cabeP(t)){w+=f.w[f.g[c]??f.g[' ']];n++;}return{width:w*z/1000+Math.max(0,n-1)*this.e.vao};}
  fillText(t,x,y){t=cabeP(t);const{k,t:z}=this.fonte(),f=FPDF[k],w=this.measureText(t).width,s=this.e;if(s.textAlign==='center')x-=w/2;else if(s.textAlign==='right')x-=w;if(s.textBaseline==='middle')y+=z*.35;else if(s.textBaseline==='top')y+=z*.8;
    const v=corP(s.fillStyle),a=v[3]*s.globalAlpha,m=this.m,[e,g_]=this.T(x,y);let h='';for(const c of t){const g=f.g[c]??f.g[' '];this.pdf.usa[k][g]??=c;h+=g.toString(16).padStart(4,'0');}
    this.w('q');if(a<.999)this.w(`/${this.pdf.alfa(a)} gs`);this.w(`BT /F${k} ${nP(z)} Tf ${s.vao?nP(s.vao)+' Tc ':''}${v.slice(0,3).map(nP).join(' ')} rg ${[m[0],m[1],-m[2],-m[3],e,g_].map(nP).join(' ')} Tm <${h}> Tj ET`);this.w('Q');}
  drawImage(im,x,y,w,h){if(!im.pdfK)return;const m=this.m,[e,f]=this.T(x,y+h);this.p.im.add(im.pdfK);this.w(`q ${[m[0]*w,m[1]*w,-m[2]*h,-m[3]*h,e,f].map(nP).join(' ')} cm /${this.pdf.imagem(im.pdfK,im.src,im.naturalWidth,im.naturalHeight)} Do Q`);}
}
