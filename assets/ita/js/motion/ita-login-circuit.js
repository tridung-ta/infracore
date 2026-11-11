/** Independent PCB signals; foreground art remains anchored to its layout slot. */
(() => {
 'use strict';
 const root=document.getElementById('login-ambient');if(!root)return;
 const stage=document.querySelector('.login-visual-stage'),scene=root.querySelector('.login-ambient-3d'),world=scene?.querySelector('.login-ambient-3d-world');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),contrast=matchMedia('(prefers-contrast:more)'),small=matchMedia('(max-width:700px)');
 let leaving=false,frame=0,maskFrame=0,lastTick=0,elapsed=0,entryAnimation=null,handoff=null;
 const allowed=()=>!leaving&&!document.hidden&&!reduced.matches&&!contrast.matches&&window.UI_MOTION_ENABLED!==false&&(document.documentElement.dataset.uiTheme==='command'?window.ItaMotion?.commandAmbientEnabled():window.ItaMotion?.ambientEnabled());
 if(stage&&scene){stage.append(scene);stage.classList.add('is-ready');stage.closest('.welcome-art')?.classList.add('has-3d-stage');}
 if(document.body.classList.contains('access-view-signin'))try{
  const saved=JSON.parse(sessionStorage.getItem('ita.access-art-entry'));sessionStorage.removeItem('ita.access-art-entry');
  if(saved&&saved.expires>Date.now()&&saved.viewport===innerWidth&&['x','y','width','height'].every(k=>Number.isFinite(saved[k]))&&saved.width>0&&saved.height>0)handoff=saved;
 }catch(error){}
 function enterScene(){
  if(!scene)return;const next=scene.getBoundingClientRect();
  if(handoff&&allowed()&&next.bottom>0&&next.top<innerHeight&&next.width>0&&typeof scene.animate==='function'){
   entryAnimation=scene.animate([{transformOrigin:'0 0',transform:`translate(${handoff.x-next.x}px,${handoff.y-next.y}px) scale(${handoff.width/next.width},${handoff.height/next.height})`,opacity:.4},{transformOrigin:'0 0',transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'});
   entryAnimation.finished.catch(()=>{}).finally(()=>{entryAnimation=null;});
  }
  handoff=null;
 }
 if(handoff)requestAnimationFrame(enterScene);
 if(stage&&scene){
  const artwork=document.createElement('link');artwork.rel='stylesheet';artwork.media='print';artwork.href='/assets/ita/css/ita-ecosystem-art.css?v=20261111-ecosystem2';
  artwork.addEventListener('load',()=>{artwork.media='all';scene.classList.add('has-ecosystem-art');world?.style.removeProperty('transform');enterScene();});
  artwork.addEventListener('error',()=>{scene.dataset.artwork='fallback';enterScene();});document.head.append(artwork);
 }
 const svg=root.querySelector('.login-circuit-network'),layer=svg?.querySelector('.login-circuit-flows'),ns='http://www.w3.org/2000/svg';
 function element(name,attributes){const node=document.createElementNS(ns,name);for(const [key,value]of Object.entries(attributes))node.setAttribute(key,String(value));return node;}
 const cutouts=[...document.querySelectorAll('.access-header,.welcome-copy,.access-overview,.login-story-copy,.access-assurance,.roles-heading')].map(target=>{const node=element('rect',{rx:20});svg?.querySelector('.login-circuit-reading-cutouts')?.append(node);return{target,node};});
 function protectReading(){
  maskFrame=0;const bounds=root.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  for(const {target,node}of cutouts){const r=target.getBoundingClientRect();for(const [name,value]of Object.entries({x:(r.x-bounds.x-12)*1600/bounds.width,y:(r.y-bounds.y-12)*1000/bounds.height,width:(r.width+24)*1600/bounds.width,height:(r.height+24)*1000/bounds.height}))node.setAttribute(name,String(value));}
 }
 function queueMask(){if(!maskFrame&&!leaving)maskFrame=requestAnimationFrame(protectReading);}
 protectReading();document.fonts?.ready.then(queueMask);
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(queueMask);for(const {target}of cutouts)observer.observe(target);}
 const flows=[...root.querySelectorAll('.login-circuit-trace')].map((path,index)=>{
  const length=path.getTotalLength(),points=Array.from({length:161},(_,i)=>{const p=path.getPointAtLength(length*i/160);return{x:p.x,y:p.y};});
  const end=points[160];path.parentNode.append(element('circle',{class:'login-circuit-terminal',cx:end.x,cy:end.y,r:3}));
  const node=element('g',{class:'login-circuit-packet','data-route':index});
  node.append(element('circle',{class:'login-circuit-halo',r:9}),element('path',{class:'login-circuit-tail',d:'M-30 0H-6'}),element('circle',{class:'login-circuit-head',r:3}));layer?.append(node);
  return{node,points,duration:Number(path.dataset.duration)*1000,phase:(index*.381966)%1};
 });
 function draw(time){
  frame=0;if(!allowed())return;
  if(lastTick)elapsed+=Math.min(50,time-lastTick);lastTick=time;
  for(let i=0;i<flows.length;i++){
   const flow=flows[i];if(small.matches&&i%2){flow.node.style.opacity='0';continue;}
   const progress=(elapsed/flow.duration+flow.phase)%1,position=progress*160,index=Math.min(159,Math.floor(position)),fraction=position-index;
   const a=flow.points[index],b=flow.points[index+1],x=a.x+(b.x-a.x)*fraction,y=a.y+(b.y-a.y)*fraction,angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
   flow.node.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
   flow.node.style.opacity=String(Math.max(0,Math.min(1,progress/.06,(1-progress)/.06)));
  }
  frame=requestAnimationFrame(draw);
 }
 function sync(){
  const running=Boolean(allowed());root.dataset.running=running?'on':'off';
  queueMask();
  if(stage)stage.dataset.running=running?'on':'off';
  if(!running){cancelAnimationFrame(frame);frame=0;lastTick=0;entryAnimation?.cancel();}
  else if(!frame&&flows.length)frame=requestAnimationFrame(draw);
 }
 for(const event of ['ita:motion','ita:theme'])addEventListener(event,sync);
 for(const media of [reduced,contrast,small])media.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 addEventListener('scroll',queueMask,{passive:true});addEventListener('resize',()=>{entryAnimation?.cancel();handoff=null;queueMask();});
 addEventListener('pagehide',()=>{leaving=true;cancelAnimationFrame(maskFrame);maskFrame=0;sync();});addEventListener('pageshow',()=>{leaving=false;sync();});sync();
})();
