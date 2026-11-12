/** Desktop rail expands without moving the workspace. Touch keeps explicit controls. */
(() => {
 'use strict';
 const sidebar=document.getElementById('sidebar'),button=document.getElementById('sidebar-pin');
 if(!sidebar||!button)return;
 const desktop=matchMedia('(min-width:768px)'),hover=matchMedia('(hover:hover)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let pinned=false,hovered=false,timer,animations=[];
 const nav=sidebar.querySelector('.main-nav');
 function stop(){animations.forEach(animation=>animation.cancel());animations=[];}
 function unfold(from,before){
  const parent=sidebar.getBoundingClientRect(),ratio=from/parent.width;
  const frames=[],children=[...sidebar.children],after=children.map(node=>node.getBoundingClientRect()),counters=children.map(()=>[]);
  for(let i=0;i<=32;i++){
   const t=i/32,progress=1-Math.pow(1-t,3),scale=ratio+(1-ratio)*progress;
   frames.push({transform:`scaleX(${scale})`,transformOrigin:'left center',offset:t});
   children.forEach((node,index)=>{
    const old=before[index],next=after[index];
    const x=(old.left+(next.left-old.left)*progress-parent.left)/scale-(next.left-parent.left);
    const y=(old.top-next.top)*(1-progress);
    counters[index].push({transform:`translate(${x}px,${y}px) scaleX(${1/scale})`,transformOrigin:'left center',offset:t});
   });
  }
  const options={duration:380,easing:'linear'};
  animations=[sidebar.animate(frames,options),...children.map((node,index)=>node.animate(counters[index],options))];
 }
 function show(open){
  clearTimeout(timer);
  if(!desktop.matches)open=false;
  const changed=document.body.classList.contains('sidebar-expanded')!==open;
  const from=sidebar.getBoundingClientRect().width;
  const before=changed?[...sidebar.children].map(node=>node.getBoundingClientRect()):[];
  const anchor=changed?[...nav.children].find(n=>n.getBoundingClientRect().bottom>nav.getBoundingClientRect().top):null;
  const offset=anchor?anchor.getBoundingClientRect().top-nav.getBoundingClientRect().top:0;
  if(changed)stop();
  document.body.classList.toggle('sidebar-expanded',open);
  if(anchor)nav.scrollTop+=anchor.getBoundingClientRect().top-nav.getBoundingClientRect().top-offset;
  button.setAttribute('aria-expanded',String(open));
  button.setAttribute('aria-pressed',String(pinned));
  button.setAttribute('aria-label',pinned?'Bỏ ghim menu điều hướng':'Ghim menu điều hướng');
  button.title=pinned?'Bỏ ghim menu':'Ghim menu mở';
  if(changed&&desktop.matches&&!reduced.matches&&window.UI_MOTION_ENABLED!==false){
   unfold(from,before);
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
 reduced.addEventListener('change',stop);
 addEventListener('resize',stop);
 addEventListener('pagehide',()=>{clearTimeout(timer);stop();});
 show(false);
})();
