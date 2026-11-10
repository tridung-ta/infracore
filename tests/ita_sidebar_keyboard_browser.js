async page => {
 const context=await page.context().browser().newContext(),p=await context.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 try {
  await p.goto('http://127.0.0.1:18767/');
  await p.waitForFunction(()=>window.itaLiveContext);
  for(const width of [390,600]) {
   await p.setViewportSize({width,height:900});
   await p.locator('#menu-toggle').click();
   const controls=await p.locator('#sidebar').evaluate(n=>[...n.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(e=>e.tabIndex>=0&&!e.disabled&&!e.closest('[inert]')&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>({tag:e.tagName,text:e.getAttribute('aria-label')||e.textContent.trim()})));
   check(controls.some(e=>e.tag==='BUTTON'),'Menu includes actionable buttons '+width);
   await p.keyboard.press('Shift+Tab');
   check(await p.locator('#sidebar').evaluate(n=>{const a=[...n.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(e=>e.tabIndex>=0&&!e.disabled&&!e.closest('[inert]')&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible');return document.activeElement===a.at(-1);}), 'Reverse Tab reaches last visible control '+width);
   await p.keyboard.press('Tab');
   check(await p.locator('#sidebar .brand').evaluate(n=>document.activeElement===n),'Tab wraps to first control '+width);
   for(let i=1;i<controls.length;i++)await p.keyboard.press('Tab');
   check(await p.locator('#sidebar').evaluate(n=>n.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON'),'Forward traversal reaches final button '+width);
   await p.keyboard.press('Escape');
   check(await p.locator('#menu-toggle').evaluate(n=>document.activeElement===n&&n.getAttribute('aria-expanded')==='false'),'Escape closes and restores focus '+width);
  }
  return {checks:checks.length,results:checks,scope:'Local RAM fixture, no DB or host'};
 } finally {await context.close();}
}
