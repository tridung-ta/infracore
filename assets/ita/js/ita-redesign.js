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
 const profiles={assets:'slide',licenses:'slide',users:'slide',audit:'slide',inventory:'slide',imports:'rise',assignments:'rise',tickets:'rise',alerts:'rise',lifecycle:'zoom',forecast:'zoom',reports:'zoom'};
 const order=['overview','assets','imports','assignments','alerts','licenses','tickets','lifecycle','users','audit','forecast','reports','network','inventory'];
 function entrance(view,previous){
  const kind=profiles[view]||'scan',distance=innerWidth<768?12:24;
  const direction=order.indexOf(view)>=order.indexOf(previous)?1:-1;
  const start={opacity:.5},end={opacity:1,transform:'none'};
  if(kind==='slide')start.transform=`translateX(${distance*direction}px)`;
  if(kind==='rise')start.transform=`translateY(${distance}px)`;
  if(kind==='zoom')start.transform='scale(.985)';
  return {kind,frames:[{...start,transformOrigin:'50% 20%'},{...end,transformOrigin:'50% 20%'}]};
 }
 function transition(update){
  const previous=root.dataset.itaView;
  cancel();update();window.ItaMotion?.cancel();
  const main=document.getElementById('main');
  const allowed=main&&window.UI_MOTION_ENABLED!==false&&!reduced.matches&&!document.hidden&&!matchMedia('(prefers-contrast:more)').matches;
  if(!allowed||typeof main.animate!=='function')return;
  const rect=main.getBoundingClientRect(),left=Math.max(0,rect.left),top=Math.max(0,rect.top);
  const width=Math.min(innerWidth,rect.right)-left,height=innerHeight-top;
  if(width<=0||height<=0)return;
  const entry=entrance(root.dataset.itaView,previous);
  const sensitive=document.querySelector('dialog[open],.modal.show');
  root.dataset.itaMenuMotion=sensitive?'scan':entry.kind;
  const frames=sensitive?[{opacity:.65},{opacity:1}]:entry.frames;
  const line=document.createElement('span');line.className='ita-menu-scan';line.inert=true;line.setAttribute('aria-hidden','true');
  Object.assign(line.style,{left:left+'px',top:top+'px',height:height+'px'});document.body.append(line);scan=line;
  animations=[main.animate(frames,{duration:360,easing:'cubic-bezier(.16,1,.3,1)'}),line.animate([{transform:'translateX(0)',opacity:0},{opacity:.65,offset:.15},{opacity:.65,offset:.75},{transform:`translateX(${width}px)`,opacity:0}],{duration:420,easing:'cubic-bezier(.4,0,.2,1)'})];
  Promise.all(animations.map(animation=>animation.finished.catch(()=>{}))).then(()=>{if(scan===line){scan.remove();scan=null;animations=[];delete root.dataset.itaMenuMotion;}});
 }
 function cancel(){for(const animation of animations)animation.cancel();animations=[];scan?.remove();scan=null;delete root.dataset.itaMenuMotion;}
 reduced.addEventListener('change',cancel);
 addEventListener('ita:theme',cancel);
 document.addEventListener('visibilitychange',cancel);
 addEventListener('pagehide',cancel);
 addEventListener('resize',cancel);
 window.ItaRedesign=Object.freeze({enabled:()=>true,transition,whenSettled:()=>Promise.all(animations.map(a=>a.finished.catch(()=>{})))});
})();
