(() => {
 'use strict';
 const root=document.getElementById('login-ambient');if(!root)return;
 const plane=root.querySelector('.login-ambient-parallax'),cursor=root.querySelector('.login-ambient-cursor'),reveal=root.querySelector('.login-ambient-reveal');
 const orbit=root.querySelector('.login-ambient-pointer-orbit');
 const world=root.querySelector('.login-ambient-3d-world');
 const stage=document.querySelector('.login-visual-stage');
 const scene=root.querySelector('.login-ambient-3d');
 if(stage&&scene){plane.append(scene);stage.classList.add('is-ready');stage.closest('.welcome-art')?.classList.add('has-3d-stage');}
 function alignScene(){
  if(!stage||!scene)return;
  const anchor=stage.getBoundingClientRect(),bounds=root.getBoundingClientRect();
  Object.assign(scene.style,{left:`${anchor.left-bounds.left}px`,top:`${anchor.top-bounds.top}px`,width:`${anchor.width}px`,height:`${anchor.height}px`,transform:'none'});
 }
 alignScene();
 if(stage&&scene){
  const artwork=document.createElement('link');artwork.rel='stylesheet';artwork.media='print';
  artwork.href='/assets/ita/css/ita-ecosystem-art.css?v=20261111-ecosystem2';
  artwork.addEventListener('load',()=>{artwork.media='all';scene.classList.add('has-ecosystem-art');world?.style.removeProperty('transform');});
  artwork.addEventListener('error',()=>{scene.dataset.artwork='fallback';});
  document.head.append(artwork);
 }
 const svg=root.querySelector('svg'),nodes=[...root.querySelectorAll('.login-ambient-nodes circle,.login-ambient-hubs circle')].map(node=>({node,x:Number(node.getAttribute('cx')),y:Number(node.getAttribute('cy'))}));
 const fine=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion:reduce)'),contrast=matchMedia('(prefers-contrast:more)');
 let frame=0,point=null,leaving=false,lastX=0,lastY=0;
 let stageVisible=!stage||typeof IntersectionObserver==='undefined';
 if(stage&&typeof IntersectionObserver!=='undefined'){const observer=new IntersectionObserver(entries=>{stageVisible=entries[0].isIntersecting;sync();});observer.observe(stage);}
 const allowed=()=>!leaving&&!document.hidden&&!reduced.matches&&!contrast.matches&&window.UI_MOTION_ENABLED!==false&&(document.documentElement.dataset.uiTheme==='command'?window.ItaMotion?.commandAmbientEnabled():window.ItaMotion?.ambientEnabled());
 function reset(){cancelAnimationFrame(frame);frame=0;point=null;lastX=lastY=0;plane.style.removeProperty('transform');cursor.style.removeProperty('transform');cursor.style.removeProperty('opacity');reveal.style.removeProperty('transform');reveal.style.removeProperty('opacity');orbit?.style.removeProperty('transform');world?.style.removeProperty('transform');for(const {node}of nodes)node.style.removeProperty('opacity');}
 function sync(){root.dataset.running=allowed()?'on':'off';if(stage)stage.dataset.running=allowed()&&stageVisible?'on':'off';if(stage&&scene)scene.style.visibility=stageVisible?'visible':'hidden';if(!allowed()||!fine.matches)reset();}
 function draw(){
  frame=0;if(!point||!fine.matches||!allowed()){reset();return;}
  const x=Math.max(0,Math.min(innerWidth,point.x)),y=Math.max(0,Math.min(innerHeight,point.y));
  const shiftX=(x/innerWidth-.5)*64,shiftY=(y/innerHeight-.5)*64,matrix=svg.getScreenCTM();
  if(matrix){const local=new DOMPoint(x-shiftX+lastX,y-shiftY+lastY).matrixTransform(matrix.inverse());reveal.style.transform=`translate(${local.x}px,${local.y}px)`;reveal.style.opacity='1';}
  if(matrix&&orbit){const center=new DOMPoint(830,440).matrixTransform(matrix);const angle=Math.atan2(y-center.y-shiftY+lastY,x-center.x-shiftX+lastX)*180/Math.PI;orbit.style.transform=`rotate(${angle}deg)`;}
  if(matrix)for(const item of nodes){
   const screen=new DOMPoint(item.x,item.y).matrixTransform(matrix);
   const distance=Math.hypot(screen.x+shiftX-lastX-x,screen.y+shiftY-lastY-y);
   if(distance<200)item.node.style.opacity=String(.55+.45*(1-distance/200));else item.node.style.removeProperty('opacity');
  }
  plane.style.transform=`translate3d(${shiftX}px,${shiftY}px,0)`;lastX=shiftX;lastY=shiftY;
  cursor.style.transform=`translate3d(${x}px,${y}px,0)`;cursor.style.opacity='1';
 }
 addEventListener('pointermove',event=>{if(event.pointerType!=='mouse'||!fine.matches||!allowed())return;point={x:event.clientX,y:event.clientY};if(!frame)frame=requestAnimationFrame(draw);},{passive:true});
 document.addEventListener('pointerleave',reset);addEventListener('blur',reset);addEventListener('resize',()=>{reset();alignScene();});
 addEventListener('scroll',alignScene,{passive:true});
 if(stage&&typeof ResizeObserver!=='undefined')new ResizeObserver(alignScene).observe(stage);
 for(const event of ['ita:motion','ita:theme'])addEventListener(event,sync);
 document.addEventListener('visibilitychange',sync);fine.addEventListener('change',sync);reduced.addEventListener('change',sync);contrast.addEventListener('change',sync);
 addEventListener('pagehide',()=>{leaving=true;root.dataset.running='off';if(stage)stage.dataset.running='off';reset();});
 addEventListener('pageshow',()=>{leaving=false;sync();});sync();
})();
