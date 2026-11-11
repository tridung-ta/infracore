// Historical entry point; current contract is independent PCB motion (F18.UI25).
async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[],consoleErrors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
 const packet=()=>p.locator('.login-circuit-packet').first().getAttribute('transform');
 try{
  await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');
  await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
  check(await p.locator('.login-circuit-trace').count()===16&&await p.locator('.login-circuit-packet').count()===16,'16 board routes and independently phased signals');
  check(await p.locator('.login-circuit-trace').evaluateAll(es=>es.every(e=>+e.dataset.duration>=3&&+e.dataset.duration<=4.2)),'signals cross routes in 3 to 4.2 seconds');
  for(const width of [1366,768,390])for(const command of [true,false]){
   await p.setViewportSize({width,height:900});await p.evaluate(async v=>{ItaMotion.setEnabled(v);await ItaMotion.whenThemeSettled();},command);await p.locator('#username').scrollIntoViewIfNeeded();
   await p.waitForFunction(()=>document.getElementById('login-ambient').dataset.running==='on');
   check(await p.locator('.login-ambient-network').evaluate(e=>getComputedStyle(e).display==='none'),'old topology is hidden '+width+command);
   check(await p.locator('.login-ambient-cursor').evaluate(e=>getComputedStyle(e).display==='none'),'no mouse spotlight '+width+command);
   check(await p.locator('.login-ambient-3d').evaluate(e=>e.parentElement.classList.contains('login-visual-stage')),'art belongs to foreground layout '+width+command);
   const before=await packet();await p.waitForTimeout(160);check(await packet()!==before,'signals advance without mouse '+width+command);
   const painted=await p.locator('.login-circuit-packet').evaluateAll(es=>es.filter(e=>+getComputedStyle(e).opacity>.01).length);
   check(width<=700?painted<=8&&painted>=6:painted>=13,'bounded signal density '+width+command);
   const artBefore=await p.locator('.login-ambient-3d').boundingBox();
   await p.mouse.move(width*.1,150);await p.mouse.move(width*.9,600);await p.waitForTimeout(100);
   const artAfter=await p.locator('.login-ambient-3d').boundingBox();
   check(['x','y','width','height'].every(k=>Math.abs(artBefore[k]-artAfter[k])<.1),'art ignores pointer '+width+command);
   check(await p.locator('.login-ambient-parallax').evaluate(e=>getComputedStyle(e).transform==='none'),'background does not follow pointer '+width+command);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'bounded document '+width+command);
   check(await p.locator('#username').evaluate(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e;}),'input unobstructed '+width+command);
   check(await p.evaluate(()=>{
    const targets=[...document.querySelectorAll('.access-header,.welcome-copy,.access-overview,.login-story-copy,.access-assurance,.roles-heading')],rects=[...document.querySelectorAll('.login-circuit-reading-cutouts rect')],b=document.getElementById('login-ambient').getBoundingClientRect();
    return targets.length===rects.length&&targets.every((e,i)=>{const r=e.getBoundingClientRect(),n=rects[i];return Math.abs(+n.getAttribute('x')-(r.x-b.x-12)*1600/b.width)<.5&&Math.abs(+n.getAttribute('y')-(r.y-b.y-12)*1000/b.height)<.5;});
   }),'circuit mask protects actual reading regions '+width+command);
   await p.screenshot({path:'.tmp/circuit-signin-'+width+'-'+command+'.png',fullPage:true});
  }
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;dispatchEvent(new Event('ita:motion'));});const off=await packet();await p.waitForTimeout(130);
  check(await packet()===off&&await p.locator('#login-ambient').getAttribute('data-running')==='off','global off stops RAF signals');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=true;dispatchEvent(new Event('ita:motion'));});
  await p.emulateMedia({reducedMotion:'reduce'});const reduced=await packet();await p.waitForTimeout(130);check(await packet()===reduced,'reduced motion stops signals');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});const hidden=await packet();await p.waitForTimeout(130);check(await packet()===hidden,'hidden tab stops signals (simulated)');
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new PageTransitionEvent('pagehide'));});const left=await packet();await p.waitForTimeout(130);check(await packet()===left,'pagehide stops signals (simulated)');
  await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow')));await p.waitForTimeout(150);check(await packet()!==left,'pageshow resumes signals (simulated)');
  check(errors.length===0&&consoleErrors.length===0,'no JS or normal console errors');return{passed:checks.length,checks,scope:'Local fake transport, no DB or host; lifecycle events simulated'};
 }finally{await c.close();}
}
