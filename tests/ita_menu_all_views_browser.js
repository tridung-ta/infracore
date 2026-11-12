async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage();let passed=0;
 try{
  await p.setViewportSize({width:1366,height:768});await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus']){
   await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   await p.locator('#sidebar-pin').hover();await p.waitForTimeout(220);await p.screenshot({path:'.tmp/sidebar-expanded-'+theme+'.png'});
   const views=await p.locator('#sidebar [data-view]').evaluateAll(nodes=>nodes.filter(n=>!n.hidden&&getComputedStyle(n).display!=='none').map(n=>n.dataset.view));
   for(const view of views){
    await p.evaluate(v=>location.hash=v,view);await p.waitForFunction(v=>document.documentElement.dataset.itaView===v,view);await p.evaluate(()=>ItaRedesign.whenSettled());
    if(await p.locator('#sidebar [aria-current="page"]').getAttribute('data-view')!==view)throw Error('Current destination '+view);
    if(await p.locator('.ita-menu-shutter').count())throw Error('Leaked scan '+view);passed++;
   }
   await p.evaluate(()=>{location.hash='imports';});await p.waitForTimeout(30);await p.evaluate(()=>{location.hash='assets';});await p.waitForTimeout(30);await p.evaluate(()=>{location.hash='alerts';});await p.waitForFunction(()=>document.documentElement.dataset.itaView==='alerts');await p.evaluate(()=>ItaRedesign.whenSettled());
   if(await p.locator('#sidebar [aria-current="page"]').getAttribute('data-view')!=='alerts'||await p.locator('.ita-menu-shutter').count())throw Error('Rapid navigation');passed++;
  }
  return{passed,scope:'All visible mock menu destinations, both themes; no host/DB'};
 }finally{await c.close();}
}
