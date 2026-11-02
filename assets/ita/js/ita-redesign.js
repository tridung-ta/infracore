/** Optional presentation layer; default off. No application data or requests. */
(() => {
 'use strict';
 const root=document.documentElement,key='ita.redesign',loadKey='ita.redesign.low';
 let selected=false,low=false;
 try{selected=localStorage.getItem(key)==='a';low=localStorage.getItem(loadKey)==='on';}catch(error){}
 function apply(){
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
  apply();dispatchEvent(new CustomEvent('ita:redesign',{detail:{enabled:selected,lowEffects:low}}));
 });
 window.ItaRedesign=Object.freeze({enabled:()=>selected});
})();
