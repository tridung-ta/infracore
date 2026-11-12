async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage();let passed=0;
 const check=(v,s)=>{if(!v)throw Error(s);passed++;};
 try{
  await p.goto('http://127.0.0.1:18767/#alerts');await p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1920,1366,768,390]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());await p.locator('#dash-refresh').scrollIntoViewIfNeeded();
   check(await p.locator('#dashboard-live-panel').evaluate(n=>getComputedStyle(n).overflow==='visible'),'Dashboard root does not clip '+theme+width);
   check(await p.locator('#dash-refresh').evaluate(n=>{const r=n.getBoundingClientRect();return document.elementFromPoint(r.right-3,r.top+10)?.closest('#dash-refresh')===n;}),'Refresh rounded edge hit '+theme+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow '+theme+width);
   if(width===1920||width===390)await p.screenshot({path:'.tmp/heading-fixed-'+theme+'-'+width+'.png'});
  }return{passed};
 }finally{await c.close();}
}
