/** Desktop rail expands without moving the workspace. Touch keeps explicit controls. */
(() => {
 'use strict';
 const sidebar=document.getElementById('sidebar'),button=document.getElementById('sidebar-pin');
 if(!sidebar||!button)return;
 const desktop=matchMedia('(min-width:768px)'),hover=matchMedia('(hover:hover)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let pinned=false,hovered=false,timer,animation;
 function show(open){
  clearTimeout(timer);animation?.cancel();
  if(!desktop.matches)open=false;
  const changed=document.body.classList.contains('sidebar-expanded')!==open;
  document.body.classList.toggle('sidebar-expanded',open);
  button.setAttribute('aria-expanded',String(open));
  button.setAttribute('aria-pressed',String(pinned));
  button.setAttribute('aria-label',pinned?'Bỏ ghim menu điều hướng':'Ghim menu điều hướng');
  button.title=pinned?'Bỏ ghim menu':'Ghim menu mở';
  if(changed&&!reduced.matches&&window.UI_MOTION_ENABLED!==false){
   animation=sidebar.animate([{transform:open?'translateX(-20px)':'translateX(12px)',opacity:.8},{transform:'translateX(0)',opacity:1}],{duration:180,easing:'cubic-bezier(.16,1,.3,1)'});
  }
 }
 function leave(){clearTimeout(timer);timer=setTimeout(()=>{if(!pinned&&!hovered&&!sidebar.contains(document.activeElement))show(false);},160);}
 sidebar.addEventListener('pointerenter',event=>{if(desktop.matches&&hover.matches&&event.pointerType!=='touch'){hovered=true;show(true);}});
 sidebar.addEventListener('pointerleave',()=>{hovered=false;leave();});
 sidebar.addEventListener('focusin',()=>{if(desktop.matches)show(true);});
 sidebar.addEventListener('focusout',leave);
 button.addEventListener('click',()=>{pinned=!pinned;show(pinned||sidebar.matches(':hover')||sidebar.contains(document.activeElement));});
 sidebar.addEventListener('keydown',event=>{if(event.key==='Escape'&&desktop.matches){pinned=false;document.getElementById('main')?.focus({preventScroll:true});show(false);}});
 desktop.addEventListener('change',()=>{pinned=false;show(false);});
 addEventListener('ita:view',()=>{if(desktop.matches&&sidebar.querySelector('.main-nav')?.contains(document.activeElement)){document.getElementById('main')?.focus({preventScroll:true});leave();}});
 sidebar.addEventListener('click',event=>{const link=event.target.closest('.main-nav a');if(desktop.matches&&link?.getAttribute('href')===location.hash&&!event.defaultPrevented){document.getElementById('main')?.focus({preventScroll:true});leave();}});
 reduced.addEventListener('change',()=>animation?.cancel());
 addEventListener('pagehide',()=>{clearTimeout(timer);animation?.cancel();});
 show(false);
})();
