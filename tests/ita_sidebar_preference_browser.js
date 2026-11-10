async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:768}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);
 try{
  await p.goto('http://127.0.0.1:18767/');await ready();
  check(!await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'First visit defaults expanded');
  await p.locator('#menu-toggle').click();await p.reload();await ready();
  check(await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'Collapsed desktop survives reload');
  check(await p.locator('#menu-toggle').getAttribute('aria-expanded')==='false','Restored collapsed ARIA');
  await p.setViewportSize({width:390,height:720});await p.locator('#menu-toggle').click();
  check(await p.locator('#sidebar').evaluate(n=>n.classList.contains('is-open')),'Desktop preference does not block mobile drawer');
  check(!await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'Desktop collapsed class is absent on mobile');
  check(await p.locator('#sidebar .motion-toggle').evaluate(n=>!getComputedStyle(n,'::after').content.includes('FX')),'Mobile motion control has no desktop FX suffix');
  await p.reload();await ready();
  check(!await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'Mobile reload does not apply desktop collapsed class');
  await p.locator('#menu-toggle').click();
  await p.keyboard.press('Escape');await p.setViewportSize({width:1366,height:768});
  check(await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'Returning desktop preserves choice');
  await p.locator('#menu-toggle').click();await p.reload();await ready();
  check(!await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'Expanded desktop survives reload');
  await p.evaluate(()=>localStorage.setItem('ita.sidebar.collapsed','unexpected'));await p.reload();await ready();
  check(!await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'Unknown stored value defaults expanded');
  await p.addInitScript(()=>{Storage.prototype.getItem=function(){throw new DOMException('Blocked','SecurityError');};Storage.prototype.setItem=function(){throw new DOMException('Blocked','SecurityError');};});
  await p.reload();await ready();await p.locator('#menu-toggle').click();
  check(await p.locator('body').evaluate(n=>n.classList.contains('sidebar-collapsed')),'Blocked storage still permits desktop toggle');
  check(errors.length===0,'No JS errors with blocked storage');
  return{checks:checks.length,results:checks,scope:'RAM fixture; browser preference only; no DB/host'};
 }finally{await c.close();}
}
