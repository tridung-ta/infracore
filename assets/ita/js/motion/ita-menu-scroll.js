/** Ease conventional wheel steps; ambiguous small/high-resolution deltas stay native. */
(() => {
 'use strict';
 const nav=document.querySelector('#sidebar .main-nav');if(!nav)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let frame=0,target=nav.scrollTop,position=nav.scrollTop,last=0,direction=0;
 const limit=()=>Math.max(0,nav.scrollHeight-nav.clientHeight);
 function stop(){cancelAnimationFrame(frame);frame=0;position=target=nav.scrollTop;last=0;direction=0;}
 function tick(time){
  const elapsed=last?Math.min(40,time-last):16;last=time;target=Math.max(0,Math.min(limit(),target));
  const difference=target-position;
  if(Math.abs(difference)<2){nav.scrollTop=target;stop();return;}
  position+=difference*(1-Math.exp(-elapsed/65));nav.scrollTop=position;frame=requestAnimationFrame(tick);
 }
 nav.addEventListener('wheel',event=>{
  const coarse=event.deltaMode!==0||(Math.abs(event.deltaY)>=100&&(event.deltaY%100===0||event.deltaY%120===0)&&event.deltaX===0);
  if(!coarse||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||reduced.matches||window.UI_MOTION_ENABLED===false){stop();return;}
  const delta=event.deltaY*(event.deltaMode===1?20:event.deltaMode===2?nav.clientHeight:1);
  if(!delta||!event.cancelable)return;
  const nextDirection=Math.sign(delta),atEdge=nextDirection<0?nav.scrollTop<=0:nav.scrollTop>=limit()-1;
  if(atEdge){stop();return;}
  event.preventDefault();
  if(!frame||nextDirection!==direction)position=target=nav.scrollTop;
  direction=nextDirection;target=Math.max(0,Math.min(limit(),target+delta));
  if(!frame)frame=requestAnimationFrame(tick);
 },{passive:false});
 nav.addEventListener('pointerdown',stop);nav.addEventListener('touchstart',stop,{passive:true});nav.addEventListener('keydown',stop);
 addEventListener('ita:view',stop);addEventListener('resize',stop);addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',stop);reduced.addEventListener('change',stop);
 new ResizeObserver(stop).observe(nav);
})();
