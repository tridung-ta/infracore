/* Historical entrypoint: profiles replaced by shutter reveal at user request. */
async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaMotion&&window.itaLiveContext);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>document.documentElement.dataset.itaView==='assets');await p.evaluate(()=>ItaRedesign.whenSettled());
   const before=await p.locator('#main').boundingBox();
   await p.evaluate(()=>location.hash='imports');await p.waitForFunction(()=>!!document.querySelector('.ita-menu-shutter'));
   check(await p.locator('.ita-menu-shutter-tile').count()===(width<768?6:12),'Tile count '+theme+width);
   check(await p.locator('.ita-menu-shutter').evaluate(n=>n.inert&&getComputedStyle(n).pointerEvents==='none'),'Inert curtain '+theme+width);
   check(await p.locator('#main').evaluate(n=>n.getAnimations().length===0&&getComputedStyle(n).transform==='none'),'No content movement '+theme+width);
   check(await p.locator('.ita-menu-shutter-tile').first().evaluate(n=>n.getAnimations()[0].effect.getKeyframes()[1].transform.includes('rotateY')),'Fold frames '+theme+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow '+theme+width);
   if(width!==768){await p.locator('.ita-menu-shutter-tile').evaluateAll(nodes=>nodes.forEach(n=>n.getAnimations().forEach(a=>{a.pause();a.currentTime=200;})));await p.screenshot({path:'.tmp/shutter-'+theme+'-'+width+'.png'});await p.locator('.ita-menu-shutter-tile').evaluateAll(nodes=>nodes.forEach(n=>n.getAnimations().forEach(a=>a.play())));}
   await p.evaluate(()=>ItaRedesign.whenSettled());check(await p.locator('.ita-menu-shutter').count()===0,'Cleaned '+theme+width);
   const after=await p.locator('#main').boundingBox();check(before.x===after.x&&before.width===after.width,'Fixed layout '+theme+width);
  }
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>location.hash='tickets');await p.waitForTimeout(70);check(await p.locator('.ita-menu-shutter').count()===0,'Reduced motion instant');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>!!document.querySelector('.ita-menu-shutter'));await p.setViewportSize({width:768,height:700});check(await p.locator('.ita-menu-shutter').count()===0,'Resize cancels');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;location.hash='alerts';});await p.waitForTimeout(70);check(await p.locator('.ita-menu-shutter').count()===0,'Global off');check(errors.length===0,'No JS errors');
  return{passed:checks.length,checks};
 }finally{await c.close();}
}
