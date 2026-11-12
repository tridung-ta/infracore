/** Desktop rail expands without moving the workspace. Touch keeps explicit controls. */
(() => {
 'use strict';
 const sidebar=document.getElementById('sidebar'),button=document.getElementById('sidebar-pin');
 if(!sidebar||!button)return;
 const desktop=matchMedia('(min-width:768px)'),hover=matchMedia('(hover:hover)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let pinned=false,hovered=false,timer,animation;
 const nav=sidebar.querySelector('.main-nav');
 function show(open){
  clearTimeout(timer);
  if(!desktop.matches)open=false;
  const changed=document.body.classList.contains('sidebar-expanded')!==open;
  const anchor=changed?[...nav.children].find(n=>n.getBoundingClientRect().bottom>nav.getBoundingClientRect().top):null;
  const offset=anchor?anchor.getBoundingClientRect().top-nav.getBoundingClientRect().top:0;
  if(changed)animation?.cancel();
  document.body.classList.toggle('sidebar-expanded',open);
  if(anchor)nav.scrollTop+=anchor.getBoundingClientRect().top-nav.getBoundingClientRect().top-offset;
  button.setAttribute('aria-expanded',String(open));
  button.setAttribute('aria-pressed',String(pinned));
  button.setAttribute('aria-label',pinned?'Bỏ ghim menu điều hướng':'Ghim menu điều hướng');
  button.title=pinned?'Bỏ ghim menu':'Ghim menu mở';
  if(changed&&!reduced.matches&&window.UI_MOTION_ENABLED!==false){
   animation=sidebar.animate([{transform:open?'translateX(-10px)':'translateX(6px)',opacity:.9},{transform:'translateX(0)',opacity:1}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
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
