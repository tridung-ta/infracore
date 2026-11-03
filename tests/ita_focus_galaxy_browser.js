async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[],posts=[];
 const check=(ok,name,detail)=>{if(!ok)throw Error(name+' '+JSON.stringify(detail??''));checks.push(name);};
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||/Content Security Policy|violates.*directive|Refused to/i.test(m.text()))errors.push(m.text());});p.on('request',r=>{if(r.method()!=='GET')posts.push(r.method()+' '+r.url());});
 await c.addInitScript(()=>localStorage.setItem('ita.motion','off'));
 try{
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>window.ItaMotion&&document.documentElement.dataset.focusGalaxy==='on');
  check(await p.evaluate(()=>!ItaMotion.enabled()&&ItaMotion.ambientEnabled()),'Focus task motion off; ambient specifically allowed');
  const before=await p.evaluate(()=>document.getAnimations().filter(a=>a.animationName?.startsWith('ita-galaxy-')).map(a=>({name:a.animationName,time:a.currentTime,keys:[...new Set(a.effect.getKeyframes().flatMap(k=>Object.keys(k)))],target:a.effect.target?.tagName,pseudo:a.effect.pseudoElement})));
  check(before.length===2,'Only two ambient CSS animations');await p.waitForTimeout(200);
  check(await p.evaluate(old=>document.getAnimations().filter(a=>a.animationName?.startsWith('ita-galaxy-')).every(a=>a.currentTime>old.find(b=>b.name===a.animationName).time),before),'Ambient time actually advances');
  check(before.every(a=>a.target==='BODY'&&a.keys.every(k=>['offset','easing','composite','computedOffset','transform','opacity'].includes(k))),'Ambient only transforms/opacity on body pseudo layers',before);
  check(await p.locator('body').evaluate(n=>getComputedStyle(n,'::before').pointerEvents==='none'&&getComputedStyle(n,'::after').pointerEvents==='none'),'Backdrop never intercepts input');
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Focus bounds '+width);
   await p.screenshot({path:`D:/InfraCore/.tmp/phase15-galaxy/focus-shell-${width}.png`,fullPage:true});
  }
  await p.setViewportSize({width:1366,height:900});await p.locator('#menu-toggle').click();
  check(await p.locator('.sidebar').evaluate(n=>n.getBoundingClientRect().right<=document.querySelector('.workspace').getBoundingClientRect().left+1),'Collapsed sidebar does not overlap workspace');await p.locator('#menu-toggle').click();
  await p.locator('#asset-search').fill('Dell');check(await p.locator('#asset-search').inputValue()==='Dell','Form input remains usable');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;ItaMotion.refresh();});check(await p.evaluate(()=>!ItaMotion.ambientEnabled()&&document.getAnimations().filter(a=>a.animationName?.startsWith('ita-galaxy-')).length===0),'Global motion flag cancels ambient');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=true;ItaMotion.refresh();});
  await p.emulateMedia({reducedMotion:'reduce'});check(await p.evaluate(()=>!ItaMotion.ambientEnabled()&&document.getAnimations().filter(a=>a.animationName?.startsWith('ita-galaxy-')).length===0),'Reduced motion cancels ambient');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>location.hash='network');await p.waitForFunction(()=>!document.getElementById('network-panel').hidden);check(await p.evaluate(()=>!ItaMotion.ambientEnabled()),'Network keeps ambient off');
  await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>ItaMotion.ambientEnabled());
  // Simulates the browser visibility signal; this is not a cross-browser background-tab test.
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});check(await p.evaluate(()=>!ItaMotion.ambientEnabled()),'Simulated hidden visibility cancels ambient');
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await p.evaluate(()=>ItaMotion.setEnabled(true));check(await p.evaluate(()=>document.documentElement.dataset.uiTheme==='command'&&!ItaMotion.ambientEnabled()),'Command retained without galaxy');
  check(await p.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--ita-bg').trim()==='#081323'),'Command background unchanged');
  await p.goto('http://127.0.0.1:18768/login');await p.waitForFunction(()=>!!window.ItaMotion);await p.evaluate(()=>ItaMotion.setEnabled(false));
  check(await p.locator('[data-motion-toggle]').count()===1&&await p.locator('[data-redesign-toggle],[data-redesign-low]').count()===0,'Single Command/Focus control, no extra controls');
  check(await p.locator('#login-form input[name=csrf_token]').inputValue()==='mock-csrf-no-session','Login CSRF unchanged');
  for(const width of [1366,768,390]){await p.setViewportSize({width,height:900});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Login galaxy bounds '+width);await p.screenshot({path:`D:/InfraCore/.tmp/phase15-galaxy/focus-login-${width}.png`,fullPage:true});}
  check(posts.length===0,'No POST during UI checks',posts);check(errors.length===0,'No runtime/Console CSP errors',errors);
  return{checks:checks.length,results:checks,scope:'Actual Smarty/JS + CSS galaxy, Node source-CSP fixture; no DB/Apache/host'};
 }finally{await c.close();}
}
