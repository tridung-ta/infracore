async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await c.clearCookies();
   await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');
   await p.evaluate(()=>document.fonts.ready);
   await p.evaluate(async()=>{ItaMotion.setEnabled(true);await ItaMotion.whenThemeSettled();});
   for(const command of [false,true]){
    const beforeLayout=await p.locator('#welcome-login').boundingBox();
    const beforeRows=await p.locator('.access-main').evaluate(e=>({rows:getComputedStyle(e).gridTemplateRows,height:e.getBoundingClientRect().height,header:document.querySelector('.access-header').getBoundingClientRect().height,scrollY}));
    await p.evaluate(v=>ItaMotion.setEnabled(v),command);
    await p.waitForFunction(()=>document.getAnimations().some(a=>a.animationName==='ita-theme-in'));
    check(await p.evaluate(()=>document.getAnimations().some(a=>a.animationName==='ita-theme-out')),'old and new views animate '+width+command);
    check(await p.evaluate(()=>{const r=document.querySelector('[data-motion-toggle]').getBoundingClientRect(),p=document.documentElement.style.getPropertyValue('--ita-theme-origin').match(/[\d.]+/g).map(Number);return Math.abs(p[0]-r.x-r.width/2)<1&&Math.abs(p[1]-r.y-r.height/2)<1;}),'transition originates at theme control '+width+command);
    check(await p.evaluate(()=>document.getAnimations().find(a=>a.animationName==='ita-theme-in').effect.getTiming().duration===560),'authored slide duration '+width+command);
    const duringLayout=await p.locator('#welcome-login').boundingBox();
    const duringRows=await p.locator('.access-main').evaluate(e=>({rows:getComputedStyle(e).gridTemplateRows,height:e.getBoundingClientRect().height,header:document.querySelector('.access-header').getBoundingClientRect().height,scrollY}));
    check(['x','y','width','height'].every(k=>Math.abs(beforeLayout[k]-duringLayout[k])<1)&&Math.abs(beforeRows.header-duringRows.header)<1,'layout and header unchanged during slide '+width+command);
    if(width===1366&&!command){await p.evaluate(()=>{for(const a of document.getAnimations().filter(a=>['ita-theme-in','ita-theme-out'].includes(a.animationName))){a.pause();a.currentTime=160;}});await p.screenshot({path:'.tmp/theme-slide-midpoint.png'});await p.evaluate(()=>{for(const a of document.getAnimations().filter(a=>['ita-theme-in','ita-theme-out'].includes(a.animationName)))a.play();});}
    await p.evaluate(()=>ItaMotion.whenThemeSettled());
    check(await p.evaluate(v=>document.documentElement.dataset.uiTheme===(v?'command':'focus')&&!document.documentElement.classList.contains('ita-theme-transition')&&!document.documentElement.style.getPropertyValue('--ita-theme-origin'),command),'theme and cleanup '+width+command);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no layout overflow '+width+command);
    const afterLayout=await p.locator('#welcome-login').boundingBox();check(['x','y','width','height'].every(k=>Math.abs(beforeLayout[k]-afterLayout[k])<1),'layout unchanged after slide '+width+command);
   }
  }
  await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');
  await p.locator('#username').fill('fixture');await p.locator('#password').fill('fake-password');
  await p.evaluate(()=>{const native=document.startViewTransition.bind(document);window.snapshotCount=0;document.startViewTransition=f=>{window.snapshotCount++;return native(f);};ItaMotion.setEnabled(false);});
  await p.evaluate(()=>ItaMotion.whenThemeSettled());
  check(await p.evaluate(()=>window.snapshotCount===0),'password form uses live fallback without snapshot');
  check(await p.locator('#password').inputValue()==='fake-password','password preserved');
  await p.locator('#password').fill('');
  await p.evaluate(()=>{ItaMotion.setEnabled(true);ItaMotion.setEnabled(false);ItaMotion.setEnabled(true);});await p.evaluate(()=>ItaMotion.whenThemeSettled());
  check(await p.evaluate(()=>document.documentElement.dataset.uiTheme==='command'&&!document.documentElement.classList.contains('ita-theme-transition')),'rapid toggle keeps latest theme');
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>{window.snapshotCount=0;ItaMotion.setEnabled(false);});
  check(await p.evaluate(()=>window.snapshotCount===0&&document.documentElement.dataset.uiTheme==='focus'),'reduced motion applies immediately');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.goto('http://127.0.0.1:18767/#assets');await p.waitForFunction(()=>window.itaLiveContext);await p.setViewportSize({width:1366,height:768});
  await p.evaluate(async()=>{ItaMotion.setEnabled(true);await ItaMotion.whenThemeSettled();scrollTo(0,500);document.documentElement.dataset.itaTransition='on';});
  const before=await p.locator('#sidebar').boundingBox();await p.evaluate(()=>ItaMotion.setEnabled(false));
  await p.waitForFunction(()=>document.getAnimations().some(a=>a.animationName==='ita-theme-in'));
  check(await p.locator('#main').evaluate(e=>getComputedStyle(e).viewTransitionName==='none'),'workspace main shares root slide despite route CSS');
  const during=await p.locator('#sidebar').boundingBox();check(Math.abs(before.y-during.y)<1&&Math.abs(before.height-during.height)<1,'snapshot slide preserves fixed sidebar while scrolled');
  await p.evaluate(()=>ItaMotion.whenThemeSettled());
  await p.evaluate(()=>{document.documentElement.dataset.itaView='network';ItaMotion.setEnabled(true);});
  check(await p.evaluate(()=>!document.documentElement.classList.contains('ita-theme-transition')&&document.documentElement.dataset.uiTheme==='command'),'network theme changes without snapshot');
  check(errors.length===0,'no page errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
