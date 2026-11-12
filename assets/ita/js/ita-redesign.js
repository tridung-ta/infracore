/** Theme A is the main presentation. Command/Focus remains owned by ItaMotion. */
(() => {
 'use strict';
 const root=document.documentElement;
 let animations=[],scan=null;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function apply(){
  root.dataset.itaView=location.hash.slice(1)||'overview';
  root.dataset.itaTheme='a';
 }
 apply();
 addEventListener('ita:view',()=>{root.dataset.itaView=location.hash.slice(1)||'overview';});
 function transition(update){
  cancel();update();window.ItaMotion?.cancel();
  const main=document.getElementById('main');
  const allowed=main&&window.UI_MOTION_ENABLED!==false&&!reduced.matches&&!document.hidden&&!matchMedia('(prefers-contrast:more)').matches;
  if(!allowed||typeof main.animate!=='function')return;
  const rect=main.getBoundingClientRect(),left=Math.max(0,rect.left),top=Math.max(0,rect.top);
  const width=Math.min(innerWidth,rect.right)-left,height=innerHeight-top;
  if(width<=0||height<=0)return;
  if(document.querySelector('dialog[open],.modal.show'))return;
  root.dataset.itaMenuMotion='scene';
  const line=document.createElement('div');line.className='ita-menu-shutter';line.inert=true;line.setAttribute('aria-hidden','true');
  Object.assign(line.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  document.body.append(line);scan=line;
  try{
   if(!window.ItaMenuScenes){cancel();return;}
   animations=window.ItaMenuScenes.create(line,root.dataset.itaView,innerWidth<768);
  }catch(error){cancel();return;}
  Promise.all(animations.map(animation=>animation.finished.catch(()=>{}))).then(()=>{if(scan===line){scan.remove();scan=null;animations=[];delete root.dataset.itaMenuMotion;}});
 }
 function cancel(){for(const animation of animations)animation.cancel();animations=[];scan?.remove();scan=null;delete root.dataset.itaMenuMotion;}
 reduced.addEventListener('change',cancel);
 addEventListener('ita:theme',cancel);
 document.addEventListener('visibilitychange',cancel);
 addEventListener('pagehide',cancel);
 addEventListener('resize',cancel);
 addEventListener('wheel',cancel,{passive:true});
 addEventListener('touchmove',cancel,{passive:true});
 document.addEventListener('pointerdown',cancel,{passive:true});
 document.addEventListener('keydown',event=>{if(['Tab','Escape'].includes(event.key))cancel();});
 window.ItaRedesign=Object.freeze({enabled:()=>true,transition,whenSettled:()=>Promise.all(animations.map(a=>a.finished.catch(()=>{})))});
})();
