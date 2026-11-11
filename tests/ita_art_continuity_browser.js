async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(()=>{const animate=Element.prototype.animate;Element.prototype.animate=function(frames,options){if(this.classList.contains('login-ambient-3d'))window.artEntryProbe={frames,options};return animate.call(this,frames,options);};});
 try{
  for(const command of [true,false]){
   await c.clearCookies();await p.setViewportSize({width:1366,height:900});
   await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');
   await p.evaluate(async v=>{ItaMotion.setEnabled(v);await ItaMotion.whenThemeSettled();await document.fonts.ready;},command);
   await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
   await p.mouse.move(300,300);await p.waitForTimeout(450);
   const initial=await p.locator('.login-ambient-parallax').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41);
   await p.mouse.move(1100,400);await p.waitForTimeout(20);
   const first=await p.locator('.login-ambient-parallax').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41);
   check(first>initial&&first<(1100/1366-.5)*64,'shared plane eases toward target '+command);
   const cursor=await p.locator('.login-ambient-cursor').boundingBox();
   check(Math.abs(cursor.x+cursor.width/2-1100)<1&&Math.abs(cursor.y+cursor.height/2-400)<1&&cursor.width===120,'compact cursor stays exactly aligned '+command);
   await p.waitForTimeout(500);
   check(await p.locator('.login-ambient-parallax').evaluate(e=>Math.abs(new DOMMatrix(getComputedStyle(e).transform).m41-(1100/1366-.5)*64)<.1),'plane settles at exact target '+command);
   const posted=p.waitForResponse(r=>r.url().includes('act=access-intro')&&r.request().method()==='POST');
   await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');await posted;
   await p.waitForFunction(()=>window.artEntryProbe);
   check(await p.evaluate(()=>artEntryProbe.options.duration===520&&artEntryProbe.frames[0].transform.includes('translate(')&&artEntryProbe.frames[1].transform==='none'),'welcome-to-signin image animates from previous geometry '+command);
   await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
   await p.evaluate(()=>{const a=document.querySelector('.login-ambient-3d').getAnimations()[0];if(a){a.pause();a.currentTime=200;}});
   await p.screenshot({path:'.tmp/art-entry-'+command+'.png'});
   await p.evaluate(()=>document.querySelector('.login-ambient-3d').getAnimations().forEach(a=>a.play()));
   await p.waitForTimeout(600);
   check(await p.locator('.login-ambient-3d').evaluate(e=>getComputedStyle(e).opacity==='1'&&e.style.opacity===''),'entry image finishes visible '+command);
   check(await p.evaluate(()=>sessionStorage.getItem('ita.access-art-entry')===null),'geometry handoff consumed '+command);
   check(await p.locator('#username').isVisible()&&await p.locator('#password').isVisible(),'native signin form remains usable '+command);
  }
  await c.clearCookies();await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');await p.waitForFunction(()=>window.artEntryProbe);
  await p.setViewportSize({width:768,height:900});await p.waitForTimeout(80);
  check(await p.locator('.login-ambient-3d').evaluate(e=>e.getAnimations().length===0&&getComputedStyle(e).opacity==='1'),'resize cancels entry flight without hiding image');
  await p.emulateMedia({reducedMotion:'reduce'});await c.clearCookies();await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');
  await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
  check(await p.evaluate(()=>!window.artEntryProbe&&getComputedStyle(document.querySelector('.login-ambient-3d')).opacity==='1'),'reduced motion has no geometry flight or hidden image');
  check(errors.length===0,'no page errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
