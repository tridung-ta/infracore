async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaMotion&&window.itaLiveContext);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   if(width>=768){await p.locator('#sidebar-pin').hover();await p.waitForTimeout(260);}else await p.locator('#menu-toggle').click();
   const samples=await p.locator('#sidebar .main-nav').evaluate(async nav=>{
    nav.scrollTop=30;const start=nav.scrollTop;
    const event=new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true});nav.dispatchEvent(event);
    const values=[nav.scrollTop];for(let i=0;i<20;i++){await new Promise(requestAnimationFrame);values.push(nav.scrollTop);}
    return{start,values,prevented:event.defaultPrevented};
   });
   check(samples.prevented,'Coarse wheel eased '+theme+width);
   check(samples.values[0]===samples.start&&samples.values.at(-1)>samples.start,'Not instant jump '+theme+width);
   check(samples.values.every((v,i,a)=>!i||v>=a[i-1]),'Monotonic scroll '+theme+width);
   const native=await p.locator('#sidebar .main-nav').evaluate(nav=>{const e=new WheelEvent('wheel',{deltaY:3.25,cancelable:true,bubbles:true});nav.dispatchEvent(e);return !e.defaultPrevented;});
   check(native,'Fractional delta stays native '+theme+width);
   check(await p.locator('#sidebar .main-nav').evaluate(nav=>{const e=new WheelEvent('wheel',{deltaY:60,cancelable:true,bubbles:true});nav.dispatchEvent(e);return !e.defaultPrevented;}),'Ambiguous delta stays native '+theme+width);
   const cancel=await p.locator('#sidebar .main-nav').evaluate(async nav=>{nav.dispatchEvent(new WheelEvent('wheel',{deltaY:120,cancelable:true,bubbles:true}));await new Promise(requestAnimationFrame);nav.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));const top=nav.scrollTop;await new Promise(r=>setTimeout(r,100));return nav.scrollTop===top;});
   check(cancel,'Keyboard interrupts easing '+theme+width);
   if(width>=768){
    const status=await p.locator('#sidebar-pin').evaluate(button=>{const sidebar=button.closest('aside');sidebar.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));const first=sidebar.getAnimations()[0];button.focus();return !first||first.playState!=='idle';});
    check(status,'Focus does not cancel opening '+theme+width);
    await p.locator('#main').focus();await p.mouse.move(width-10,700);
   }else await p.keyboard.press('Escape');
   await p.evaluate(()=>location.hash='imports');await p.waitForFunction(()=>!!document.querySelector('.ita-menu-shutter'));
   const timing=await p.locator('.ita-menu-shutter-tile').evaluateAll(nodes=>nodes.map(n=>n.getAnimations()[0].effect.getTiming()));
   check(timing.every(t=>t.duration===380&&t.delay<=57),'Short stagger '+theme+width);
   await p.mouse.wheel(0,80);await p.waitForTimeout(30);check(await p.locator('.ita-menu-shutter').count()===0,'Scroll dismisses transition '+theme+width);
   await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>document.documentElement.dataset.itaView==='assets');await p.evaluate(()=>ItaRedesign.whenSettled());
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow '+theme+width);
   await p.screenshot({path:'.tmp/menu-fluid-'+theme+'-'+width+'.png'});
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  check(await p.locator('#sidebar .main-nav').evaluate(nav=>{const e=new WheelEvent('wheel',{deltaY:120,cancelable:true,bubbles:true});nav.dispatchEvent(e);return !e.defaultPrevented;}),'Reduced motion uses native wheel');
  check(errors.length===0,'No JS errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
