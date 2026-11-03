async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await ctx.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 await ctx.addInitScript(()=>{localStorage.setItem('ita.motion','on');document.startViewTransition=undefined;window.__experienceMotion=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,options){window.__experienceMotion.push({id:this.id,keys:Object.keys(frames[0]),duration:options.duration});return original.call(this,frames,options);};});
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>!!window.ItaExperience);
  await p.locator('[data-view="assets"]').click();
  await p.waitForFunction(()=>__experienceMotion.some(n=>n.duration===340));
  check(await p.evaluate(()=>__experienceMotion.some(n=>n.duration===340)),'View change uses deliberate content transition');
  check(await p.evaluate(()=>__experienceMotion.some(n=>n.duration===420)),'Button press has visible tracked feedback');
  check(await p.evaluate(()=>__experienceMotion.every(n=>n.keys.join(',')==='opacity,transform')),'Only opacity and transform animate');
  check(await p.evaluate(()=>__experienceMotion.every(n=>n.duration<=480)),'All authored transitions bounded');
  await p.setViewportSize({width:390,height:900});await p.locator('#menu-toggle').click();
  await p.locator('#sidebar-backdrop').click({position:{x:375,y:450}});
  check(!(await p.locator('#sidebar').evaluate(n=>n.classList.contains('is-open'))),'Mobile backdrop click still closes sidebar');
  check(await p.locator('#sidebar-backdrop').evaluate(n=>getComputedStyle(n).position==='fixed'),'Backdrop remains fixed after interaction');
  await p.setViewportSize({width:1366,height:900});
  await p.evaluate(()=>ItaMotion.setEnabled(false));
  const count=await p.evaluate(()=>__experienceMotion.length);
  await p.locator('[data-view="users"]').click();await p.waitForTimeout(100);
  check(await p.evaluate(()=>__experienceMotion.length)===count,'Motion off prevents new view animation');
  check(await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&!['ita-galaxy-drift','ita-galaxy-stars'].includes(a.animationName)).length===0),'Focus cancels task animations, allowing only its two approved ambient layers');
  await p.waitForFunction(()=>document.querySelectorAll('.ita-press-mark').length===0);
  check(true,'Cancelled button feedback removes decorative nodes');
  await p.evaluate(()=>ItaMotion.setEnabled(true));await p.emulateMedia({reducedMotion:'reduce'});
  const reducedCount=await p.evaluate(()=>__experienceMotion.length);
  await p.locator('[data-view="assets"]').click();await p.waitForTimeout(100);
  check(await p.evaluate(()=>__experienceMotion.length)===reducedCount,'Reduced motion prevents new experience animation');
  for(const mode of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.evaluate(mode=>ItaMotion.setEnabled(mode==='command'),mode);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' bounds '+width);
   check(await p.locator('#asset-search').evaluate(n=>{const s=getComputedStyle(n);return parseFloat(s.minHeight)>=44;}),mode+' input target '+width);
  }
  check(errors.length===0,'No runtime errors');
  return{checks:checks.length,results:checks,scope:'Shared UI/motion on local RAM fixture; no DB/host'};
 }finally{await ctx.close();}
}
