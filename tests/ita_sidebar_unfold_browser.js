async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage();let passed=0;
 const check=(v,s)=>{if(!v)throw Error(s);passed++;};
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaMotion&&window.itaLiveContext);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1366,768]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());await p.locator('#main').focus();await p.mouse.move(width-1,700);await p.waitForTimeout(600);
   const main=await p.locator('#main').boundingBox(),pin=await p.locator('#sidebar-pin').boundingBox();await p.locator('#sidebar').hover();
   await p.locator('#sidebar').evaluate(n=>[n,...n.children].forEach(node=>node.getAnimations().forEach(a=>{a.pause();a.currentTime=0;})));
   const startPin=await p.locator('#sidebar-pin').boundingBox();check(Math.abs(startPin.x-pin.x)<2,'Pin continuous at start '+theme+width);
   await p.locator('#sidebar').evaluate(n=>[n,...n.children].forEach(node=>node.getAnimations().forEach(a=>{a.currentTime=150;})));
   check(await p.locator('#sidebar-pin').evaluate(n=>{const a=n.getBoundingClientRect(),b=n.closest('aside').getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1;}),'Pin fits midpoint '+theme+width);
   await p.locator('#sidebar').evaluate(n=>n.getAnimations().forEach(a=>{a.pause();a.currentTime=150;}));
   const state=await p.locator('#sidebar').evaluate(n=>{const a=n.getAnimations()[0];return{duration:a.effect.getTiming().duration,width:n.getBoundingClientRect().width};});
   check(state.duration===380&&state.width>76&&state.width<272,'Intermediate opening '+theme+width);
   await p.locator('#sidebar').evaluate(n=>{const a=n.getAnimations()[0];n.querySelectorAll(':scope > *').forEach(child=>child.getAnimations().forEach(x=>{x.pause();x.currentTime=150;}));});
   check(await p.locator('#sidebar .main-nav').evaluate(n=>{const a=Number(getComputedStyle(n).transform.split('(')[1].split(',')[0]),b=Number(getComputedStyle(n.parentElement).transform.split('(')[1].split(',')[0]);return Math.abs(a*b-1)<.015;}),'Text scale compensated '+theme+width);
   await p.screenshot({path:'.tmp/unfold-'+theme+'-'+width+'.png'});
   await p.locator('#sidebar').evaluate(n=>{n.getAnimations().forEach(a=>a.play());[...n.children].forEach(child=>child.getAnimations().forEach(a=>a.play()));});await p.waitForTimeout(450);
   check(Math.abs((await p.locator('#sidebar').boundingBox()).width-272)<1,'Open settled '+theme+width);
   await p.mouse.move(width-1,700);await p.waitForTimeout(260);
   const mid=await p.locator('#sidebar').boundingBox();check(mid.width>76&&mid.width<272,'Intermediate closing '+theme+width);await p.waitForTimeout(450);
   check(Math.abs((await p.locator('#sidebar').boundingBox()).width-76)<1,'Closed settled '+theme+width);
   const after=await p.locator('#main').boundingBox();check(main.x===after.x&&main.width===after.width,'Main unchanged '+theme+width);
  }
  await p.emulateMedia({reducedMotion:'reduce'});await p.locator('#sidebar').hover();check(await p.locator('#sidebar').evaluate(n=>n.getAnimations().length===0),'Reduced immediate');return{passed};
 }finally{await c.close();}
}
