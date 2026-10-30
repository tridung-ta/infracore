(() => {
 'use strict';
 if(!window.ItaMotion||typeof IntersectionObserver!=='function')return;
 const seen=new WeakSet(),pending=new Map();
 const enabled=()=>ItaMotion.enabled()&&location.hash!=='#network';
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const target=entry.target;
   if(!entry.isIntersecting||seen.has(target)||pending.has(target)||!enabled())continue;
   const frame=requestAnimationFrame(()=>{
    pending.delete(target);
    if(!enabled()||!target.isConnected||!target.getClientRects().length)return;
    ItaMotion.play(target);seen.add(target);observer.unobserve(target);
   });
   pending.set(target,frame);
  }
 },{threshold:.15});
 function cancel(){for(const frame of pending.values())cancelAnimationFrame(frame);pending.clear();observer.disconnect();}
 function refresh(){
  cancel();if(!enabled())return;
  for(const target of document.querySelectorAll('[data-scroll-reveal]'))if(!seen.has(target))observer.observe(target);
 }
 addEventListener('ita:motion',refresh);addEventListener('ita:view',refresh);addEventListener('hashchange',refresh);
 document.addEventListener('visibilitychange',refresh);
 addEventListener('pagehide',cancel);addEventListener('pageshow',refresh);
 window.ItaScroll={refresh};refresh();
})();
