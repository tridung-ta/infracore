async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(v,s)=>{if(!v)throw Error(s);checks.push(s);};p.on('pageerror',e=>errors.push(e.message));
 const mapping={overview:'iris',assets:'shutter',imports:'mosaic',assignments:'split',alerts:'diamond',licenses:'lamella',tickets:'weave',lifecycle:'orbit',users:'book',audit:'dissolve',forecast:'fan',reports:'blinds',network:'circuit',inventory:'checker'};
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaMotion&&window.ItaMenuScenes&&window.itaLiveContext);await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   const seen=[];
   for(const [view,scene] of Object.entries(mapping)){
    if(await p.evaluate(v=>document.documentElement.dataset.itaView===v,view)){await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>document.documentElement.dataset.itaView==='assets');await p.evaluate(()=>ItaRedesign.whenSettled());}
    await p.evaluate(v=>location.hash=v,view);await p.waitForFunction(s=>document.querySelector('.ita-menu-shutter')?.dataset.scene===s,scene);
    seen.push(await p.locator('.ita-menu-shutter').getAttribute('data-scene'));
    check(await p.locator('.ita-menu-shutter').evaluate(n=>n.inert&&getComputedStyle(n).pointerEvents==='none'),'Inert '+theme+width+view);
    check(await p.locator('#main').evaluate(n=>getComputedStyle(n).transform==='none'&&!n.getAnimations().length),'Content stationary '+theme+width+view);
    check(await p.locator('.ita-menu-shutter-tile').count()<=24,'Bounded tiles '+theme+width+view);
    if(theme==='focus'&&((width===1366&&view==='overview')||(width===390&&view==='inventory'))){await p.locator('.ita-menu-shutter-tile').evaluateAll(nodes=>nodes.forEach(n=>n.getAnimations().forEach(a=>{a.pause();a.currentTime=180;})));await p.screenshot({path:'.tmp/scene-'+view+'-'+width+'.png'});await p.locator('.ita-menu-shutter-tile').evaluateAll(nodes=>nodes.forEach(n=>n.getAnimations().forEach(a=>a.play())));}
    await p.evaluate(()=>ItaRedesign.whenSettled());check(await p.locator('.ita-menu-shutter').count()===0,'Cleanup '+theme+width+view);
   }
   check(new Set(seen).size===14,'Fourteen distinct scenes '+theme+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow '+theme+width);
  }
  await p.evaluate(()=>location.hash='imports');await p.waitForTimeout(25);await p.evaluate(()=>location.hash='reports');await p.waitForTimeout(25);await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>document.documentElement.dataset.itaView==='assets');await p.evaluate(()=>ItaRedesign.whenSettled());check(await p.locator('.ita-menu-shutter').count()===0,'Rapid cleanup');
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>location.hash='alerts');await p.waitForTimeout(60);check(await p.locator('.ita-menu-shutter').count()===0,'Reduced immediate');
  check(errors.length===0,'No JS errors');return{passed:checks.length,scope:'14 distinct destination scenes, both themes and three widths, local RAM only'};
 }finally{await c.close();}
}
