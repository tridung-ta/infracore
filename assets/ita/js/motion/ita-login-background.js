(() => {
 'use strict';
 const root=document.getElementById('login-ambient');if(!root)return;
 const plane=root.querySelector('.login-ambient-parallax'),cursor=root.querySelector('.login-ambient-cursor');
 const fine=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion:reduce)'),contrast=matchMedia('(prefers-contrast:more)');
 let frame=0,point=null,leaving=false;
 const allowed=()=>!leaving&&!document.hidden&&!reduced.matches&&!contrast.matches&&window.UI_MOTION_ENABLED!==false&&(document.documentElement.dataset.uiTheme==='command'?window.ItaMotion?.commandAmbientEnabled():window.ItaMotion?.ambientEnabled());
 function reset(){cancelAnimationFrame(frame);frame=0;point=null;plane.style.removeProperty('transform');cursor.style.removeProperty('transform');cursor.style.removeProperty('opacity');}
 function sync(){root.dataset.running=allowed()?'on':'off';if(!allowed()||!fine.matches)reset();}
 function draw(){
  frame=0;if(!point||!fine.matches||!allowed()){reset();return;}
  const x=Math.max(0,Math.min(innerWidth,point.x)),y=Math.max(0,Math.min(innerHeight,point.y));
  plane.style.transform=`translate3d(${(x/innerWidth-.5)*24}px,${(y/innerHeight-.5)*24}px,0)`;
  cursor.style.transform=`translate3d(${x}px,${y}px,0)`;cursor.style.opacity='1';
 }
 addEventListener('pointermove',event=>{if(event.pointerType!=='mouse'||!fine.matches||!allowed())return;point={x:event.clientX,y:event.clientY};if(!frame)frame=requestAnimationFrame(draw);},{passive:true});
 document.addEventListener('pointerleave',reset);addEventListener('blur',reset);addEventListener('resize',reset);
 for(const event of ['ita:motion','ita:theme'])addEventListener(event,sync);
 document.addEventListener('visibilitychange',sync);fine.addEventListener('change',sync);reduced.addEventListener('change',sync);contrast.addEventListener('change',sync);
 addEventListener('pagehide',()=>{leaving=true;root.dataset.running='off';reset();});
 addEventListener('pageshow',()=>{leaving=false;sync();});sync();
})();
