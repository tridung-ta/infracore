async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 const visible=()=>p.locator('#sidebar .main-nav').evaluate(nav=>{const current=nav.querySelector('[aria-current="page"]');if(!current)return false;const r=current.getBoundingClientRect(),v=nav.getBoundingClientRect();return r.top>=v.top-1&&r.bottom<=v.bottom+1;});
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:720});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
   await p.evaluate(()=>{document.querySelector('#sidebar .main-nav').scrollTop=0;location.hash='reports';});
   await p.waitForFunction(()=>document.querySelector('#sidebar [data-view="reports"]').getAttribute('aria-current')==='page');
   if(width<768)await p.locator('#menu-toggle').click();
   check(await visible(),theme+' current report revealed '+width);
   await p.locator('#sidebar .main-nav').evaluate(n=>n.scrollTop=0);
   await p.setViewportSize({width,height:640});
   await p.waitForTimeout(100);
   check(await visible(),theme+' resizing reveals current '+width);
   if(width<768){
    await p.keyboard.press('Escape');await p.locator('#sidebar .main-nav').evaluate(n=>n.scrollTop=0);
    const before=await p.evaluate(()=>scrollY);await p.locator('#menu-toggle').click();
    check(await visible(),theme+' reopening reveals current '+width);
    check(await p.evaluate(()=>scrollY)===before,theme+' opening does not scroll document '+width);
    await p.keyboard.press('Escape');
   }
   await p.evaluate(()=>location.hash='overview');
   await p.waitForFunction(()=>document.querySelector('#sidebar [data-view="overview"]').getAttribute('aria-current')==='page');
   if(width<768)await p.locator('#menu-toggle').click();
   check(await visible(),theme+' returning overview reveals top '+width);
   if(width<768)await p.keyboard.press('Escape');
  }
  return{checks:checks.length,results:checks,scope:'RAM fixture, no DB/host'};
 }finally{await c.close();}
}
