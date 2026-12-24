"use strict";
/* ---------------- fotos ---------------- */
async function poeFotos(l){for(const a of l){try{const u=URL.createObjectURL(a),im=new Image();await new Promise((s,n)=>{im.onload=s;im.onerror=n;im.src=u;});const k=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    const f={id:id(),seg:null,inks:[],w:c.width,h:c.height},d=c.toDataURL('image/jpeg',.85);A.fotos.push(f);poeImg(f.id,d);guarda('foto:'+f.id,d);if(l.length===1){tudo();abreFoto(f.id);}}catch{avisa('Não consegui abrir essa foto. Tente outra.');}}tudo();}
function poeImg(i,d){const im=new Image();im.onload=()=>{redesenha();if(verFotos)grade();};im.src=d;imgs[i]=im;}
function abreFoto(i,s=null){foto=A.fotos.find(f=>f.id===i);if(!foto)return;verFotos=false;tool='ponto';if(!s)sel=null;enquadra();tudo();}
for(const i of['tira','galeria'])$(i).addEventListener('change',e=>{const l=[...e.target.files];e.target.value='';poeFotos(l);});
function grade(){$('grade').innerHTML=A.fotos.map(f=>{const n=A.pts.filter(p=>p.foto===f.id).length;return`<button data-id="${f.id}"><img alt="Foto da obra" src="${imgs[f.id]?.src||''}"><b>${f.seg&&nSeg(f.seg)?'Parede '+nSeg(f.seg):'Sem parede'}</b><span>${n} ${n===1?'ponto marcado':'pontos marcados'}</span></button>`;}).join('');}
$('grade').addEventListener('click',e=>{const b=e.target.closest('button');if(b)abreFoto(b.dataset.id);});

