"use strict";
/* ---------------- vista em perspectiva ----------------
   Maquete do ambiente para conferir: um dedo gira, dois aproximam e deslocam, toque escolhe. Paredes de costas para quem olha somem. */
const tela3=$('tri');let gl=null,pr3=null,cam={a:-.9,e:.62,d:6000,x:0,y:0,z:900},malha=[],marca3='';
const mult=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r;};
const hex3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function inicia3(){if(gl)return true;gl=tela3.getContext('webgl',{antialias:true,preserveDrawingBuffer:true});if(!gl)return false;if(gl.isContextLost()){gl=null;return null;}
  const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);return s;};pr3=gl.createProgram();
  gl.attachShader(pr3,sh(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform float f;varying float l;void main(){l=mix(1.,.86+.14*max(0.,n.z)+.12*dot(n,normalize(vec3(-.45,-.8,0.)))-.1*max(0.,-n.z),f);gl_Position=m*vec4(p,1.);}'));
  gl.attachShader(pr3,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform vec4 c;varying float l;void main(){gl_FragColor=vec4(c.rgb*l,c.a);}'));gl.linkProgram(pr3);
  tela3.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;marca3='';malha=[];});tela3.addEventListener('webglcontextrestored',()=>redesenha());
  return true;}
/* corta um polígono em triângulos (serve para pedra com recorte) */
function orelhas(q){const p=area(q)<0?[...q].reverse():[...q],r=[],ix=p.map((_,i)=>i),cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g_=0;
  while(ix.length>3&&g_++<400){let ok=false;for(let i=0;i<ix.length;i++){const a=p[ix[(i-1+ix.length)%ix.length]],b=p[ix[i]],c=p[ix[(i+1)%ix.length]];if(cr(a,b,c)<=1e-6)continue;if(ix.some(k=>{const z=p[k];return z!==a&&z!==b&&z!==c&&cr(a,b,z)>=0&&cr(b,c,z)>=0&&cr(c,a,z)>=0;}))continue;r.push(a,b,c);ix.splice(i,1);ok=true;break;}if(!ok)break;}
  if(ix.length===3)r.push(...ix.map(k=>p[k]));return r;}
function prisma(q,z0,z1,x){if(q.length<3||z1-z0<.5)return;const p=area(q)<0?[...q].reverse():q,v=[],li=[],n=p.length,tri=orelhas(p);for(const t of tri)v.push(...t,z1,0,0,1);for(let i=0;i<tri.length;i+=3)for(const t of[tri[i],tri[i+2],tri[i+1]])v.push(...t,z0,0,0,-1);
  p.forEach((a,i)=>{const b=p[(i+1)%n],L=dist(a,b)||1,N=[(b[1]-a[1])/L,-(b[0]-a[0])/L,0],f=(t,z)=>v.push(...t,z,...N);f(a,z0);f(b,z0);f(b,z1);f(a,z0);f(b,z1);f(a,z1);for(const[c,d]of[[[...a,z0],[...b,z0]],[[...a,z1],[...b,z1]],[[...a,z0],[...a,z1]]])li.push(...c,0,0,1,...d,0,0,1);});
  const bf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b;};malha.push({t:bf(v),nt:v.length/6,l:bf(li),nl:li.length/6,...x});}
function monta3(){for(const m of malha){gl.deleteBuffer(m.t);gl.deleteBuffer(m.l);}malha=[];const pd=A.pd||2600;
  for(const c of A.chains){const v=verts(c);if(c.segs.length>1){const q=v.slice(0,c.closed?-1:undefined);if(q.length>2)prisma(q,-30,0,{cor:'#efeeea',fixo:1});}
    faixa(c).forEach((z,i)=>{const s=c.segs[i];if(s.tipo==='vão')return;const f=face(s.id),e=s.esp||A.esp||150,h=s.tipo==='mureta'?s.alt||900:pd,dir=direita(c),[a,b,oa,ob]=dir?[z[0],z[1],z[3],z[2]]:[z[1],z[0],z[2],z[3]],meio=pt(f,f.L/2),viz=f.L<260?[c.segs[i-1],c.segs[i+1]].filter(Boolean).map(z=>{const w=face(z.id);return{m:pt(w,w.L/2),n:w.n};}):[],x={cor:'#f7f6f3',par:{m:meio,n:f.n,viz},s:{t:'seg',id:s.id}};
      const ab=naParede(s.id).filter(q=>q.t==='ab'&&q.b.t1>1&&q.b.t0<f.L-1).sort((p,q)=>p.b.t0-q.b.t0);let ia=a,io=oa,t=0;
      const pedaco=(t1,fim)=>{const j=fim?b:pt(f,t1),o=fim?ob:pt(f,t1,-e);if(fim||t1-t>2)prisma([ia,j,o,io],0,h,x);ia=j;io=o;t=t1;};
      for(const q of ab){const t0=Math.max(t,q.b.t0),t1=Math.min(f.L,q.b.t1);if(t1<=t0)continue;pedaco(t0);const r=ret(f,t0,t1-t0,0,-e);if(q.b.z0>1)prisma(r,0,q.b.z0,x);if(q.b.z1<h-1)prisma(r,q.b.z1,h,x);prisma(ret(f,t0,t1-t0,-e*.42,-e*.58),q.b.z0,Math.min(h,q.b.z1),{cor:q.o.tipo.startsWith('Janela')?'#cfe0ee':'#e4ddd0',par:x.par,s:{t:'ab',id:q.o.id}});ia=pt(f,t1);io=pt(f,t1,-e);t=t1;}
      if(f.L-t>1)pedaco(f.L,true);prisma([a,b,ob,oa],-30,40,{cor:'#a3a29c',fixo:1,par:x.par,rodape:1});
      for(const[t0,t1]of trechosRod(s.id))prisma(ret(f,t0,t1-t0,0,s.rodE||15),0,altRod(s),{...x,cor:'#ffffff'});});}
  for(const e of A.els){const f=face(e.seg);if(!f)continue;const x=naParede(e.seg).find(q=>q.o===e).b;prisma(elRet(e),x.z0,x.z1,{cor:e.tipo==='pedra'?'#d9d6cb':e.tipo==='viga'?'#dfe7f1':'#d3d1c9',s:{t:'el',id:e.id}});}
  for(const o of A.itens){const b=itCaixa(o);if(!b||o.dest==='sai')continue;const m=pt(b.f,(b.t0+b.t1)/2,(b.k0+b.k1)/2),q=b.c.red?Array.from({length:18},(_,i)=>[m[0]+b.w/2*Math.cos(i*20*R),m[1]+b.w/2*Math.sin(i*20*R)]):itRet(o);prisma(q,b.c.v==='teto'&&b.c.red?b.z0+b.h*.6:b.z0,Math.max(b.z0+4,b.z1),{cor:o.dest==='novo'?'#ffffff':'#ddd6c6',s:{t:'it',id:o.id}});}
  for(const a of A.cubas){const z=cubaRet(a);if(!z||z.e.tipo!=='pedra')continue;const H=z.e.H||A.H||900;prisma(z.q,H+1,H+3,{cor:ehFuro(a)?'#8f8d85':'#5f5e59',s:{t:'cuba',id:a.id}});}
  for(const v of segs())for(const x of naParede(v.s.id))if(x.t==='pt'){const f=x.b.f,m=(x.b.t0+x.b.t1)/2,w=Math.max(40,(x.b.t1-x.b.t0)/2);prisma(x.o.piso?ret(f,m-25,50,x.b.k0-25,x.b.k0+25):ret(f,m-w,w*2,0,25),x.b.z0,x.b.z1,{cor:CPT(x.o.tipo),s:{t:'pt',id:x.o.id}});}
  const p=A.chains.flatMap(verts);if(p.length&&!cam.pronta){const x=p.map(q=>q[0]),y=p.map(q=>q[1]);cam.x=(Math.min(...x)+Math.max(...x))/2;cam.y=(Math.min(...y)+Math.max(...y))/2;cam.z=pd*.35;cam.d=Math.max(Math.hypot(Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y))*3.7,10500);
    /* começa pelo lado de onde se vê mais parede */
    let m=-1;for(let i=0;i<16;i++){const a=(i+.5)*Math.PI/8,t=segs().reduce((t,o)=>{const f=face(o.s.id);return t+(o.s.tipo==='vão'?0:Math.max(0,Math.cos(a)*f.n[0]+Math.sin(a)*f.n[1])>.15?f.L:0);},0)+Math.abs(Math.sin(2*a))*50;if(t>m){m=t;cam.a=a;}}cam.e=.5;cam.pronta=true;}}
const olho=()=>[cam.x+cam.d*Math.cos(cam.e)*Math.cos(cam.a),cam.y+cam.d*Math.cos(cam.e)*Math.sin(cam.a),cam.z+cam.d*Math.sin(cam.e)];
function matriz(){const z=util(),e=olho(),f=[cam.x-e[0],cam.y-e[1],cam.z-e[2]],L=Math.hypot(...f),n=f.map(v=>v/L),s=[n[1],-n[0],0],k=Math.hypot(s[0],s[1])||1,r=[s[0]/k,s[1]/k,0],u=[r[1]*n[2]-r[2]*n[1],r[2]*n[0]-r[0]*n[2],r[0]*n[1]-r[1]*n[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  V_=new Float32Array([r[0],u[0],-n[0],0,r[1],u[1],-n[1],0,r[2],u[2],-n[2],0,-d(r,e),-d(u,e),d(n,e),1]),fo=1/Math.tan(.16),as=W/H,nr=Math.max(80,cam.d*.08),fr=cam.d*6+20000,ox=(z.l-z.r)/W,oy=(z.b-z.t)/H,P=new Float32Array([fo/as,0,0,0,0,fo,0,0,-ox,-oy,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0]);return mult(P,V_);}
function pinta(cores){const m=matriz(),e=olho(),r=devicePixelRatio||1;if(tela3.width!==Math.round(W*r)||tela3.height!==Math.round(H*r)){tela3.width=Math.round(W*r);tela3.height=Math.round(H*r);}gl.viewport(0,0,tela3.width,tela3.height);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(pr3);
  const u=k=>gl.getUniformLocation(pr3,k),ap=gl.getAttribLocation(pr3,'p'),an=gl.getAttribLocation(pr3,'n');gl.uniformMatrix4fv(u('m'),false,m);gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(an);const liga=b=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);},frente_=p=>(e[0]-p.m[0])*p.n[0]+(e[1]-p.m[1])*p.n[1]>0,vis=q=>!q.par||(frente_(q.par)&&(q.par.viz||[]).every(frente_))!==!!q.rodape;
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,1.5);malha.forEach((q,i)=>{if(!vis(q))return;const on=q.s&&sel&&q.s.t===sel.t&&q.s.id===sel.id;if(cores){const n=i+1;gl.uniform4f(u('c'),(n&255)/255,(n>>8)/255,0,1);gl.uniform1f(u('f'),0);}else{gl.uniform4f(u('c'),...hex3(on?'#5f5e59':q.cor),1);gl.uniform1f(u('f'),1);}liga(q.t);gl.drawArrays(gl.TRIANGLES,0,q.nt);});gl.disable(gl.POLYGON_OFFSET_FILL);
  if(!cores){gl.uniform1f(u('f'),0);for(const q of malha){if(!vis(q))continue;const on=q.s&&sel&&q.s.t===sel.t&&q.s.id===sel.id;gl.uniform4f(u('c'),...hex3(on?'#141413':q.fixo?'#c9c7bf':'#87867f'),1);liga(q.l);gl.drawArrays(gl.LINES,0,q.nl);}}}
function desenhaTri(){const i=inicia3();if(i===null)return;if(!i){tri=false;avisa('Este navegador não mostra a perspectiva.');return tudo();}const j=JSON.stringify([A.chains,A.els,A.itens,A.abs,A.cubas,A.pts,A.pd,A.H,A.S,A.esp,A.vigaRef]);if(j!==marca3){marca3=j;monta3();}pinta(false);}
const ded3=new Map();let mv3=0;
tela3.addEventListener('pointerdown',e=>{e.preventDefault();tela3.setPointerCapture(e.pointerId);ded3.set(e.pointerId,pos(e));if(ded3.size===1)mv3=0;});
tela3.addEventListener('pointermove',e=>{const v=ded3.get(e.pointerId);if(!v)return;const p=pos(e),l=[...ded3.values()];
  if(ded3.size===2){const o=l.find(q=>q!==v),d0=dist(v,o),d1=dist(p,o),mx=(p[0]-v[0])/2,my=(p[1]-v[1])/2;cam.d=Math.max(900,Math.min(60000,cam.d*d0/Math.max(20,d1)));desloca3(mx,my);mv3=99;}
  else{mv3+=dist(p,v);if(mv3>(e.pointerType==='touch'?18:6)){if(e.buttons===2||e.shiftKey)desloca3(p[0]-v[0],p[1]-v[1]);else{cam.a-=(p[0]-v[0])*.007;cam.e=Math.max(.06,Math.min(1.5,cam.e+(p[1]-v[1])*.006));}}}
  ded3.set(e.pointerId,p);redesenha();});
function desloca3(x,y){const k=cam.d*.33/H,s=Math.sin(cam.a),c=Math.cos(cam.a);cam.x+=(s*x*1-c*y*Math.sin(cam.e)*1)*k*1;cam.y+=(-c*x-s*y*Math.sin(cam.e))*k;cam.z+=y*Math.cos(cam.e)*k;}
const solta3=e=>{if(!ded3.delete(e.pointerId)||mv3>(e.pointerType==='touch'?18:6)||e.type==='pointercancel')return;if(!gl||!malha.length)return;const p=pos(e),r=devicePixelRatio||1,b=new Uint8Array(4);pinta(true);gl.readPixels(Math.round(p[0]*r),Math.round((H-p[1])*r),1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);const q=malha[b[0]+(b[1]<<8)-1];guardaBuf();escolhe(q?.s?{...q.s}:null);tudo();};
tela3.addEventListener('pointerup',solta3);tela3.addEventListener('pointercancel',solta3);tela3.addEventListener('contextmenu',e=>e.preventDefault());
tela3.addEventListener('wheel',e=>{e.preventDefault();cam.d=Math.max(900,Math.min(60000,cam.d*Math.exp(e.deltaY*.0012)));redesenha();},{passive:false});
