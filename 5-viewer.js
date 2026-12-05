/* Sweda 360 viewer: 12-frame turntable renders, drag to scrub, frames cross-faded */
(function(){
const N=12,cache={};
function load(id){
 if(cache[id])return cache[id];
 return cache[id]=Promise.all(Array.from({length:N},(_,i)=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.src=window.SWEDA_FRAMES[id][i]}))); }
const canvas=document.createElement('canvas');canvas.className='v360';
const ctx=canvas.getContext('2d');
let frames=null,ry=0,vel=0,target=null,drag=false,lx=0,host=null,last='';
const api={angle:()=>ry,
 async show(id,h){
  const fr=await load(id);frames=fr;ry=0;vel=0;target=null;last='';
  host=h;canvas.width=fr[0].naturalWidth;canvas.height=fr[0].naturalHeight;
  canvas.style.aspectRatio=canvas.width+'/'+canvas.height;
  host.appendChild(canvas);
 },
 hide(){frames=null;if(canvas.parentNode)canvas.parentNode.removeChild(canvas);host=null},
 flip(){target=Math.round(ry/Math.PI)*Math.PI+Math.PI;vel=0},
 set(a){ry=a;target=null},
 resize(){last=''}};
function draw(snap){
 const f=((ry/(2*Math.PI))*N%N+N)%N,i=Math.floor(f),t=f-i,j=(i+1)%N;
 ctx.globalAlpha=1;
 // at rest show one frame; blending two neighbours at rest leaves a ghost silhouette
 if(snap){ctx.drawImage(frames[t>=.5?j:i],0,0);return}
 ctx.drawImage(frames[i],0,0);
 if(t>.02){ctx.globalAlpha=t;ctx.drawImage(frames[j],0,0);ctx.globalAlpha=1}
}
let wasMoving=true;
function tick(){
 requestAnimationFrame(tick);
 if(!frames)return;
 if(target!==null){const d=target-ry;ry+=d*.12;if(Math.abs(d)<.002){ry=target;target=null}}
 else if(!drag){ry+=vel;vel*=.94;if(Math.abs(vel)<.0003)vel=0}
 const atRest=(!drag&&target===null&&vel===0);
 if(atRest!==wasMoving){wasMoving=atRest;last=''}
 const s=ry.toFixed(4)+frames.length;if(s===last)return;last=s;draw(atRest);
}
canvas.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;vel=0;target=null;canvas.setPointerCapture(e.pointerId);canvas.classList.add('grab')});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx;lx=e.clientX;const k=.012;ry+=dx*k;vel=dx*k});
const end=()=>{drag=false;canvas.classList.remove('grab')};
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
window.SWEDA_VIEW=api;tick();
})();
