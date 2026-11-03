/* Task continuity only: shared flags/cancellation live in ItaMotion. No background loop. */
(() => {
 'use strict';
 if(!window.ItaMotion)return;
 const main=document.getElementById('main'),pending=new Map();
 let frame=0,seen=new WeakSet();const loginInstances=new WeakSet();
 const enabled=()=>ItaMotion.enabled()&&location.hash!=='#network';
 const visible=n=>n?.isConnected&&n.getClientRects().length&&!n.closest('[hidden]');
 function queue(target,profile){
  if(!enabled()||!visible(target)||target.closest('table,form,.network-graph,.network-3d'))return;
  pending.set(target,profile);
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0;
   for(const [n,options] of pending)if(enabled()&&visible(n))ItaMotion.play(n,options);
   pending.clear();
  });
 }
 function content(node){
  if(!(node instanceof Element))return;
  const candidates=node.matches('.kpi,.dash-chart-card')?[node]:[...node.querySelectorAll('.kpi,.dash-chart-card')];
  let index=0;
  for(const n of candidates.slice(0,6)){
   if(seen.has(n)||!visible(n))continue;
   seen.add(n);queue(n,{duration:300,offset:10,delay:Math.min(index++*25,100)});
  }
 }
 function view(){
  seen=new WeakSet();cancel();if(!main||!enabled()||document.documentElement.dataset.itaTransition==='on')return;
  queue(main.querySelector('.page-heading'),{duration:260,offset:8});
  const panel=[...main.querySelectorAll('#data-content>section,main>section,#dashboard-live-panel,#tickets-panel,#lifecycle-panel,#forecast-panel,#assignments-panel,#licenses-panel,#users-panel,#audit-panel,#imports-panel')].find(n=>!n.matches('.page-heading')&&visible(n));
  if(panel)queue(panel,{duration:340,offset:14});
 }
 function cancel(){cancelAnimationFrame(frame);frame=0;pending.clear();}
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='attributes'&&record.attributeName==='open'&&record.target.matches('dialog[open]'))queue(record.target,{duration:240,offset:10});
   for(const node of record.addedNodes)content(node);
   const status=record.target.nodeType===Node.ELEMENT_NODE?record.target:record.target.parentElement;
   const notice=status?.closest('.admin-message,.app-toast,.ticket-feedback');
   if(notice?.textContent.trim())queue(notice,{duration:220,offset:6});
  }
 });
 function login(){
  const instance=document.getElementById('login-features')?.swiper;
  if(!instance||loginInstances.has(instance))return;
  loginInstances.add(instance);
  const illustrate=()=>queue(instance.slides[instance.activeIndex]?.querySelector('svg'),{duration:480,offset:8});
  instance.on('slideChangeTransitionStart',illustrate);illustrate();
 }
 function observe(){observer.disconnect();cancel();login();if(enabled())observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden']});}
 addEventListener('ita:view',view);
 function press(event){
  if(!enabled()||event.repeat||event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
  const button=event.target.closest('button,.main-nav a');
  if(!button||button.matches('#sidebar-backdrop,.modal-backdrop')||button.disabled||button.getAttribute('aria-disabled')==='true')return;
  const rect=button.getBoundingClientRect(),size=Math.max(rect.width,rect.height)*2;
  const mark=document.createElement('span');mark.className='ita-press-mark';mark.setAttribute('aria-hidden','true');
  const x=event.type==='pointerdown'?event.clientX-rect.left:rect.width/2,y=event.type==='pointerdown'?event.clientY-rect.top:rect.height/2;
  Object.assign(mark.style,{width:size+'px',height:size+'px',left:x-size/2+'px',top:y-size/2+'px'});
  button.classList.add('ita-press-host');button.append(mark);
  const animation=ItaMotion.animate(mark,[{opacity:.2,transform:'scale(.08)'},{opacity:0,transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
  if(animation)animation.finished.catch(()=>{}).finally(()=>mark.remove());else mark.remove();
 }
 document.addEventListener('pointerdown',press);
 document.addEventListener('keydown',press);
 addEventListener('ita:motion',observe);
 document.addEventListener('visibilitychange',observe);
 addEventListener('pagehide',()=>{cancel();observer.disconnect();});
 addEventListener('pageshow',observe);
 window.ItaExperience=Object.freeze({refresh:observe});observe();
})();
