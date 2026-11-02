async page=>{
 const context=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await context.newPage(),checks=[],errors=[];
 const check=(ok,name)=>{if(!ok)throw Error(name);checks.push(name);};
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>!!window.ItaRedesign&&!!window.ItaMotion);
  check(await p.evaluate(()=>!ItaRedesign.enabled()),'Theme default off');
  const before=await p.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--ita-bg'));
  await p.locator('[data-redesign-toggle]').click();
  check(await p.evaluate(()=>ItaRedesign.enabled()),'Enable theme A');
  check(await p.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--ita-bg').trim()==='#081323'),'A semantic background');
  for(const mode of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),mode);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' shell bounds '+width);
   check(await p.locator('#asset-search').evaluate(n=>getComputedStyle(n).minHeight==='44px'),mode+' input size '+width);
   await p.screenshot({path:`D:/InfraCore/.tmp/phase15-build/shell-${mode}-${width}.png`,fullPage:true});
  }
  await p.setViewportSize({width:1366,height:900});await p.evaluate(()=>ItaMotion.setEnabled(true));
  await p.locator('[data-redesign-low]').click();check(await p.locator('.sidebar').evaluate(n=>getComputedStyle(n).backdropFilter==='none'),'Glass off');
  await p.reload();await p.waitForFunction(()=>!!window.ItaRedesign);check(await p.evaluate(()=>ItaRedesign.enabled()),'Theme persists');
  await p.locator('[data-redesign-toggle]').click();check(await p.locator('body').evaluate((n,v)=>getComputedStyle(n).getPropertyValue('--ita-bg')===v,before),'Theme off restores old background');
  check(errors.length===0,'No page errors');return {checks:checks.length,results:checks,scope:'Smarty/static mock; no DB'};
 }finally{await context.close();}
}
