(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),registrations=[],animations=new Set();
 let preference=true,lastTheme='';
 try{preference=localStorage.getItem('ita.motion')!=='off';}catch(error){}
 const enabled=()=>window.UI_MOTION_ENABLED!==false&&preference&&!reduced.matches&&!document.hidden;
 // User-approved exception: Focus keeps task motion off, but may drift its backdrop.
 const ambientEnabled=()=>document.documentElement.dataset.itaTheme==='a'&&!preference&&window.UI_MOTION_ENABLED!==false&&!reduced.matches&&!document.hidden&&location.hash!=='#network';
 const commandAmbientEnabled=()=>document.documentElement.dataset.itaTheme==='a'&&enabled()&&location.hash!=='#network';
 function syncGalaxy(){document.documentElement.dataset.focusGalaxy=ambientEnabled()?'on':'off';document.documentElement.dataset.commandAmbient=commandAmbientEnabled()?'on':'off';}
 function cancel(){for(const animation of animations)animation.cancel();animations.clear();for(const record of registrations){cancelAnimationFrame(record.frame);record.queued=false;}}
 function animate(target,frames,options){
  if(!enabled()||!target?.isConnected||!target.getClientRects().length||typeof target.animate!=='function')return null;
  const animation=target.animate(frames,options);animations.add(animation);
  animation.finished.catch(()=>{}).finally(()=>animations.delete(animation));return animation;
 }
 function play(target,options={}){
  if(!enabled()||!target?.isConnected||!target.getClientRects().length||typeof target.animate!=='function')return;
  for(const animation of animations)if(animation.effect?.target===target){animation.cancel();animations.delete(animation);}
  const duration=options.duration??180,offset=options.offset??5,delay=options.delay??0;
  return animate(target,[{opacity:.65,transform:`translateY(${offset}px)`},{opacity:1,transform:'translateY(0)'}],{duration,delay,easing:'cubic-bezier(.16,1,.3,1)'});
 }
 function active(record){return !record.view||location.hash==='#'+record.view||(!location.hash&&record.view==='overview');}
 function refresh(){
  cancel();document.body.dataset.itaMotion=enabled()?'on':'off';
  const theme=preference?'command':'focus';document.body.dataset.uiTheme=theme;document.documentElement.dataset.uiTheme=theme;document.documentElement.dataset.bsTheme=preference?'dark':'light';document.documentElement.style.colorScheme=preference?'dark':'light';
  syncGalaxy();
  document.querySelectorAll('[data-motion-toggle]').forEach(button=>{
   button.textContent=preference?'Hiệu ứng: Command':'Hiệu ứng: Focus';
   button.title=preference?'Chuyển sang Focus':'Chuyển sang Command';
   button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(preference));button.disabled=false;
  });
  for(const record of registrations){record.observer.disconnect();if(enabled())record.observer.observe(record.target,{childList:true,attributes:true,attributeFilter:['hidden','open']});}
  dispatchEvent(new CustomEvent('ita:motion',{detail:{enabled:enabled()}}));
  if(lastTheme!==theme){lastTheme=theme;dispatchEvent(new CustomEvent('ita:theme',{detail:{theme}}));}
 }
 function register(selector,view){
  const target=document.querySelector(selector);if(!target)return;
  const record={target,view,queued:false};
  record.observer=new MutationObserver(()=>{
   if(record.queued||!active(record))return;record.queued=true;
   record.frame=requestAnimationFrame(()=>{record.queued=false;if(active(record))play(target);});
  });
  registrations.push(record);if(enabled())record.observer.observe(target,{childList:true,attributes:true,attributeFilter:['hidden','open']});
  if(active(record))play(target);
 }
 function setEnabled(value){preference=Boolean(value);try{localStorage.setItem('ita.motion',preference?'on':'off');}catch(error){}refresh();
  if(enabled()){for(const button of document.querySelectorAll('[data-motion-toggle]'))animate(button,[{transform:'scale(.96)',opacity:.65},{transform:'scale(1)',opacity:1}],{duration:260,easing:'ease-out'});}
 }
 window.ItaMotion={register,play,animate,cancel,setEnabled,enabled,ambientEnabled,commandAmbientEnabled,refresh};
 document.querySelectorAll('[data-motion-toggle]').forEach(button=>button.addEventListener('click',()=>setEnabled(!preference)));
 reduced.addEventListener('change',refresh);
 document.addEventListener('visibilitychange',refresh);
 addEventListener('pagehide',()=>{cancel();document.documentElement.dataset.focusGalaxy='off';document.documentElement.dataset.commandAmbient='off';registrations.forEach(record=>record.observer.disconnect());});
 addEventListener('pageshow',event=>{if(event.persisted)refresh();});
 addEventListener('ita:view',()=>{cancel();syncGalaxy();for(const record of registrations)if(active(record))play(record.target);});
 refresh();
})();
