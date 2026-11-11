async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:18773/admin.php?op=ita&act=login';let release,allowed=false;const held=new Promise(r=>release=r);
 await c.route('**/ita-ecosystem-art.css?*',async route=>{if(!allowed)await held;await route.continue();});
 try{
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('.login-visual-stage.is-ready').waitFor();
  check(await p.locator('#welcome-login').isEnabled(),'Entry action usable while artwork stylesheet is pending');
  check(!await p.locator('.login-ambient-3d').evaluate(n=>n.classList.contains('has-ecosystem-art'))&&await p.locator('.rack-primary').isVisible(),'CSS3D fallback visible while artwork loads');
  allowed=true;release();await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
  check(true,'Artwork upgrades progressively after stylesheet loads');
  for(const theme of ['command','focus'])for(const width of [1366,768,390])for(const view of ['welcome','signin']){
   await p.goto(url);if(view==='signin'){await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');}
   await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));await p.setViewportSize({width,height:900});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
   check(await p.locator('.login-ambient-ecosystem').evaluate(n=>getComputedStyle(n).backgroundImage.startsWith('url("data:image/png;base64,')),theme+width+view+' local embedded artwork present');
   check(await p.locator('.login-ambient-rack').evaluateAll(ns=>ns.every(n=>getComputedStyle(n).display==='none')),theme+width+view+' primitive fallback hidden after upgrade');
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+width+view+' bounded layout');
   check(await p.locator('link[href*="ita-ecosystem-art.css"]').count()===1,theme+width+view+' single artwork request');
   if(view==='signin')check(await p.evaluate(()=>{const a=document.querySelector('.login-visual-stage').getBoundingClientRect(),b=document.querySelector('.access-card').getBoundingClientRect();return a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;}),theme+width+' artwork separate from login form');
   await p.screenshot({path:'.tmp/ecosystem-'+theme+'-'+view+'-'+width+'.png',fullPage:true});
  }
  check(errors.length===0,'No JS errors');
 }finally{allowed=true;release();await c.close();}
 const fallback=await page.context().browser().newContext(),f=await fallback.newPage();
 try{
  await fallback.route('**/ita-ecosystem-art.css?*',r=>r.abort());await f.goto(url);await f.waitForFunction(()=>document.querySelector('.login-ambient-3d')?.dataset.artwork==='fallback');
  check(await f.locator('.rack-primary').isVisible()&&await f.locator('#welcome-login').isEnabled(),'Artwork request failure preserves usable CSS3D fallback and entry action');
 }finally{await fallback.close();}
 return{checks:checks.length,results:checks,scope:'Actual app fixture/fake transport; pending/failed stylesheet injection; no DB/host'};
}
