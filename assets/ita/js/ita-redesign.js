/** Optional presentation layer; default off. No application data or requests. */
(() => {
 'use strict';
 const root=document.documentElement,key='ita.redesign',loadKey='ita.redesign.low';
 let selected=false,low=false,activeTransition=null,sequence=0;
 try{selected=localStorage.getItem(key)==='a';low=localStorage.getItem(loadKey)==='on';}catch(error){}
 function apply(){
  root.dataset.itaView=location.hash.slice(1)||'overview';
  if(selected)root.dataset.itaTheme='a';else delete root.dataset.itaTheme;
  root.dataset.itaLowEffects=String(low);
  document.querySelectorAll('[data-redesign-toggle]').forEach(button=>{
   button.hidden=false;button.setAttribute('aria-pressed',String(selected));
   button.textContent=selected?'Giao diện A: Bật':'Giao diện A: Tắt';
  });
  document.querySelectorAll('[data-redesign-low]').forEach(button=>{
   button.hidden=!selected;button.setAttribute('aria-pressed',String(low));
   button.textContent=low?'Kính mờ: Tắt':'Kính mờ: Bật';
  });
 }
 function save(){try{localStorage.setItem(key,selected?'a':'off');localStorage.setItem(loadKey,low?'on':'off');}catch(error){}apply();
  if(!selected)activeTransition?.skipTransition();
  dispatchEvent(new CustomEvent('ita:redesign',{detail:{enabled:selected,lowEffects:low}}));
  // Existing chart/layout controllers observe resize; no re-fetch or view event.
  dispatchEvent(new Event('resize'));
 }
 apply();
 document.addEventListener('DOMContentLoaded',()=>{
  apply();document.addEventListener('click',event=>{
   if(event.target.closest('[data-redesign-toggle]')){selected=!selected;save();}
   else if(event.target.closest('[data-redesign-low]')){low=!low;save();}
  });
 });
 addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==loadKey&&event.key!==null)return;
  try{selected=localStorage.getItem(key)==='a';low=localStorage.getItem(loadKey)==='on';}catch(error){selected=false;}
  if(!selected)activeTransition?.skipTransition();
  apply();dispatchEvent(new CustomEvent('ita:redesign',{detail:{enabled:selected,lowEffects:low}}));
 });
 addEventListener('ita:view',()=>{root.dataset.itaView=location.hash.slice(1)||'overview';});
 function transition(update){
  const current=++sequence;activeTransition?.skipTransition();
  const sensitive=document.querySelector('dialog[open],.modal.show,#license-key-output:not([hidden])')||[...document.querySelectorAll('input[type="password"]')].some(n=>n.value);
  const allowed=selected&&window.ItaMotion?.enabled()&&location.hash!=='#network'&&root.dataset.itaView!=='network'&&!sensitive&&typeof document.startViewTransition==='function';
  if(!allowed){delete root.dataset.itaTransition;update();return;}
  root.dataset.itaTransition='on';
  const render=()=>{if(current!==sequence)return;update();window.ItaMotion?.cancel();};
  try{activeTransition=document.startViewTransition(render);
   // Skipping is expected for fast navigation, motion-off and page lifecycle.
   activeTransition.ready.catch(()=>{});
   activeTransition.finished.catch(()=>{}).finally(()=>{if(current===sequence){activeTransition=null;delete root.dataset.itaTransition;}});
  }catch(error){delete root.dataset.itaTransition;render();}
 }
 addEventListener('ita:motion',()=>{if(!window.ItaMotion?.enabled())activeTransition?.skipTransition();});
 addEventListener('pagehide',()=>{++sequence;activeTransition?.skipTransition();delete root.dataset.itaTransition;});
 window.ItaRedesign=Object.freeze({enabled:()=>selected,transition});
})();
