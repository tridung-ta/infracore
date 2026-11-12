async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaMotion&&window.itaLiveContext);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const mode of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),mode);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   await p.locator('#main').focus();await p.mouse.move(width-10,700);await p.waitForTimeout(220);
   if(width>=768){
    check(await p.locator('#sidebar').evaluate(n=>n.getBoundingClientRect().width===76),'Default rail '+mode+width);
    check(await p.locator('#sidebar a').evaluateAll(nodes=>nodes.every(n=>!!n.getAttribute('aria-label'))),'Rail links named '+mode+width);
    const before=await p.locator('#main').boundingBox();
    await p.locator('#sidebar-pin').hover();await p.waitForTimeout(220);
    check(await p.locator('#sidebar').evaluate(n=>n.getBoundingClientRect().width===272),'Hover expands '+mode+width);
    const after=await p.locator('#main').boundingBox();check(before.x===after.x&&before.width===after.width,'Content stable '+mode+width);
    check(await p.locator('#sidebar-pin').evaluate(n=>{const r=n.getBoundingClientRect(),b=n.closest('aside').getBoundingClientRect();return r.width>=44&&r.left>=b.left&&r.right<=b.right;}),'Pin fits '+mode+width);
    await p.locator('#sidebar a[data-view="inventory"]').focus();await p.mouse.move(width-10,700);await p.waitForTimeout(220);
    check(await p.locator('body').evaluate(n=>n.classList.contains('sidebar-expanded')),'Keyboard retains expanded '+mode+width);
    await p.keyboard.press('Escape');await p.waitForTimeout(220);
    check(await p.locator('#sidebar').evaluate(n=>n.getBoundingClientRect().width===76),'Escape collapses '+mode+width);
    await p.locator('#sidebar-pin').click();await p.locator('#main').focus();await p.mouse.move(width-10,700);await p.waitForTimeout(220);
    check(await p.locator('#sidebar-pin').getAttribute('aria-pressed')==='true','Pinned remains '+mode+width);
    await p.locator('#sidebar-pin').click();await p.locator('#main').focus();await p.mouse.move(width-10,700);await p.waitForTimeout(220);
    await p.locator('#sidebar a[data-view="assets"]').click();await p.mouse.move(width-10,700);await p.waitForTimeout(250);
    check(await p.locator('#sidebar').evaluate(n=>n.getBoundingClientRect().width===76),'Click navigation then leave collapses '+mode+width);
   }else{
    await p.locator('#menu-toggle').click();check(await p.locator('#sidebar').evaluate(n=>n.classList.contains('is-open')),'Mobile explicit open '+mode);
    await p.keyboard.press('Escape');check(await p.locator('#sidebar').evaluate(n=>n.inert),'Mobile closed inert '+mode);
   }
   await p.evaluate(()=>location.hash='imports');await p.waitForFunction(()=>document.querySelector('#imports-panel').hidden===false);
   check(await p.locator('.ita-menu-shutter').count()===1,'Scan starts '+mode+width);
   check(await p.locator('.ita-menu-shutter').evaluate(n=>n.inert&&getComputedStyle(n).pointerEvents==='none'),'Scan inert '+mode+width);
   await p.evaluate(()=>ItaRedesign.whenSettled());check(await p.locator('.ita-menu-shutter').count()===0,'Scan cleaned '+mode+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow '+mode+width);
   await p.screenshot({path:'.tmp/sidebar-auto-'+mode+'-'+width+'.png'});
   await p.evaluate(()=>location.hash='assets');await p.evaluate(()=>ItaRedesign.whenSettled());
  }
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>location.hash='alerts');await p.waitForTimeout(80);
  check(await p.locator('.ita-menu-shutter').count()===0,'Reduced motion suppresses scan');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;location.hash='assets';});await p.waitForTimeout(80);
  check(await p.locator('.ita-menu-shutter').count()===0,'Global off suppresses scan');
  check(errors.length===0,'No JS errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
