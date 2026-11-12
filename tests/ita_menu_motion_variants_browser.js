async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   for(const [view,kind,transform] of [['overview','scan',''],['assets','slide','translateX'],['tickets','rise','translateY'],['forecast','zoom','scale']]){
    await p.evaluate(()=>location.hash='imports');await p.waitForFunction(()=>document.documentElement.dataset.itaView==='imports');await p.evaluate(()=>ItaRedesign.whenSettled());
    const rail=await p.locator('#sidebar').boundingBox();
    await p.evaluate(v=>location.hash=v,view);await p.waitForFunction(k=>document.documentElement.dataset.itaMenuMotion===k,kind);
    const frames=await p.locator('#main').evaluate(n=>n.getAnimations().map(a=>a.effect.getKeyframes()));
    check(frames.some(f=>transform?f[0].transform?.includes(transform):!f[0].transform),'Profile '+theme+width+kind);
    const after=await p.locator('#sidebar').boundingBox();check(rail.x===after.x&&rail.width===after.width,'Rail stationary '+theme+width+kind);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No animation overflow '+theme+width+kind);
    if(view==='assets'&&width!==768){
     await p.locator('#main').evaluate(n=>n.getAnimations().forEach(a=>{a.pause();a.currentTime=150;}));
     await p.screenshot({path:'.tmp/menu-variant-'+theme+'-'+width+'.png'});
     await p.locator('#main').evaluate(n=>n.getAnimations().forEach(a=>a.play()));
    }
    await p.evaluate(()=>ItaRedesign.whenSettled());check(await p.locator('#main').evaluate(n=>getComputedStyle(n).transform==='none'),'Settled geometry '+theme+width+kind);
   }
  }
  await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>document.documentElement.dataset.itaMenuMotion==='slide');await p.setViewportSize({width:768,height:700});
  check(await p.locator('.ita-menu-scan').count()===0,'Resize cancels effect');
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>location.hash='tickets');await p.waitForTimeout(80);
  check(await p.evaluate(()=>!document.documentElement.dataset.itaMenuMotion&&!document.querySelector('.ita-menu-scan')),'Reduced motion instant');
  check(errors.length===0,'No JS errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
