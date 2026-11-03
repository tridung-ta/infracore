/** Theme A is the main presentation. Command/Focus remains owned by ItaMotion. */
(() => {
 'use strict';
 const root=document.documentElement;
 let activeTransition=null,sequence=0;
 function apply(){
  root.dataset.itaView=location.hash.slice(1)||'overview';
  root.dataset.itaTheme='a';
 }
 apply();
 addEventListener('ita:view',()=>{root.dataset.itaView=location.hash.slice(1)||'overview';});
 function transition(update){
  const current=++sequence;activeTransition?.skipTransition();
  const sensitive=document.querySelector('dialog[open],.modal.show,#license-key-output:not([hidden])')||[...document.querySelectorAll('input[type="password"]')].some(n=>n.value);
  const allowed=window.ItaMotion?.enabled()&&location.hash!=='#network'&&root.dataset.itaView!=='network'&&!sensitive&&typeof document.startViewTransition==='function';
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
 window.ItaRedesign=Object.freeze({enabled:()=>true,transition});
})();
