async page=>{
 const context=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await context.newPage(),checks=[],errors=[];
 const check=(ok,name)=>{if(!ok)throw Error(name);checks.push(name);};
 p.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(()=>{localStorage.setItem('ita.redesign','off');localStorage.setItem('ita.redesign.low','on');localStorage.setItem('ita.motion','on');});
 try{
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>!!window.ItaRedesign&&!!window.ItaMotion);
  check(await p.evaluate(()=>ItaRedesign.enabled()&&document.documentElement.dataset.itaTheme==='a'),'A is main theme despite old opt-out preference');
  check(await p.locator('[data-redesign-toggle],[data-redesign-low]').count()===0,'No A or glass toggle in shell');
  check(await p.locator('[data-motion-toggle]').count()===1,'Single Command/Focus switch in shell');
  check(await p.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--ita-bg').trim()==='#081323'),'A semantic background');
  for(const mode of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),mode);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' shell bounds '+width);
   check(await p.locator('#asset-search').evaluate(n=>getComputedStyle(n).minHeight==='44px'),mode+' input size '+width);
  }
  await p.setViewportSize({width:1366,height:900});await p.evaluate(()=>ItaMotion.setEnabled(true));
  await p.locator('[data-motion-toggle]').click();check(await p.evaluate(()=>!ItaMotion.enabled()&&document.documentElement.dataset.uiTheme==='focus'&&ItaRedesign.enabled()),'Existing switch selects Focus while retaining A');
  await p.locator('[data-motion-toggle]').click();check(await p.evaluate(()=>ItaMotion.enabled()&&document.documentElement.dataset.uiTheme==='command'),'Existing switch returns to Command');
  check(await p.locator('.sidebar').evaluate(n=>getComputedStyle(n).backdropFilter==='blur(12px)'),'Command glass active despite old low preference');
  await p.reload();await p.waitForFunction(()=>!!window.ItaRedesign);check(await p.evaluate(()=>ItaRedesign.enabled()),'Theme persists');
  await p.goto('http://127.0.0.1:18768/login');await p.waitForFunction(()=>!!window.ItaMotion);
  check(await p.locator('[data-redesign-toggle],[data-redesign-low]').count()===0,'No A or glass toggle on login');
  check(await p.locator('[data-motion-toggle]').count()===1,'Single Command/Focus switch on login');
  await p.locator('[data-motion-toggle]').click();check(await p.evaluate(()=>document.documentElement.dataset.uiTheme==='focus'&&ItaRedesign.enabled()),'Login Focus retained');
  await p.emulateMedia({reducedMotion:'reduce'});check(await p.evaluate(()=>!ItaMotion.enabled()),'Reduced motion respected');
  check(errors.length===0,'No page errors');return {checks:checks.length,results:checks,scope:'Smarty/static mock; no DB'};
 }finally{await context.close();}
}
