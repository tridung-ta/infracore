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
  const line=document.createElement('span');line.className='ita-menu-scan';line.inert=true;line.setAttribute('aria-hidden','true');
  Object.assign(line.style,{left:left+'px',top:top+'px',height:height+'px'});document.body.append(line);scan=line;
  animations=[main.animate([{opacity:.55},{opacity:1}],{duration:320,easing:'ease-out'}),line.animate([{transform:'translateX(0)',opacity:0},{opacity:.65,offset:.15},{opacity:.65,offset:.75},{transform:`translateX(${width}px)`,opacity:0}],{duration:420,easing:'cubic-bezier(.4,0,.2,1)'})];
  Promise.all(animations.map(animation=>animation.finished.catch(()=>{}))).then(()=>{if(scan===line){scan.remove();scan=null;animations=[];}});
 }
 function cancel(){for(const animation of animations)animation.cancel();animations=[];scan?.remove();scan=null;}
 reduced.addEventListener('change',cancel);
 addEventListener('ita:theme',cancel);
 document.addEventListener('visibilitychange',cancel);
 addEventListener('pagehide',cancel);
 window.ItaRedesign=Object.freeze({enabled:()=>true,transition,whenSettled:()=>Promise.all(animations.map(a=>a.finished.catch(()=>{})))});
})();
