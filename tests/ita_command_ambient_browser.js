async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(()=>localStorage.setItem('ita.motion','on'));
 const active=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='ita-command-drift').length);
 try{
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>window.ItaMotion?.commandAmbientEnabled());
  check(await active()===1,'Exactly one Command background animation');
  const before=await p.evaluate(()=>{const a=document.getAnimations().find(a=>a.animationName==='ita-command-drift');return {time:a.currentTime,keys:[...new Set(a.effect.getKeyframes().flatMap(k=>Object.keys(k)))],target:a.effect.target.tagName};});
  await p.waitForTimeout(200);check(await p.evaluate(t=>document.getAnimations().find(a=>a.animationName==='ita-command-drift').currentTime>t,before.time),'Background time advances');
  check(before.target==='BODY'&&before.keys.every(k=>['offset','easing','composite','computedOffset','transform','opacity'].includes(k)),'Only transform and opacity on background');
  check(await p.locator('body').evaluate(n=>getComputedStyle(n,'::before').pointerEvents==='none'),'Background cannot intercept input');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;ItaMotion.refresh();});check(await active()===0,'Global off stops background');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=true;ItaMotion.refresh();});check(await active()===1,'Global on restores background');
  await p.emulateMedia({reducedMotion:'reduce'});check(await active()===0,'Reduced motion stops background');await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});check(await active()===0,'Hidden tab stops background');
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});check(await active()===1,'Visible tab restores background');
  await p.evaluate(()=>location.hash='network');await p.waitForFunction(()=>!ItaMotion.commandAmbientEnabled());check(await active()===0,'Network disables background');
  await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>ItaMotion.commandAmbientEnabled());
  await p.evaluate(()=>ItaMotion.setEnabled(false));check(await active()===0,'Focus stops Command background');check(await p.evaluate(()=>ItaMotion.ambientEnabled()),'Focus keeps its approved galaxy');
  await p.evaluate(()=>ItaMotion.setEnabled(true));check(await active()===1,'Command restores its background');
  for(const width of [1366,768,390]){await p.setViewportSize({width,height:900});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Background bounds '+width);await p.screenshot({path:'D:/InfraCore/.tmp/command-ambient-'+width+'.png'});}
  await p.locator('#asset-search').fill('Dell');check(await p.locator('#asset-search').inputValue()==='Dell','Search remains usable');
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')));check(await active()===0,'Pagehide stops background');
  await p.evaluate(()=>{const e=new Event('pageshow');Object.defineProperty(e,'persisted',{value:true});dispatchEvent(e);});check(await active()===1,'BFCache pageshow restores background');
  await p.goto('http://127.0.0.1:18768/login');await p.waitForFunction(()=>window.ItaMotion?.commandAmbientEnabled());check(await active()===1,'Login shares Command background');
  check(errors.length===0,'No page errors');return{checks:checks.length,results:checks,scope:'Actual CSS/motion core + Smarty fixture, no DB/host; visibility and BFCache events simulated'};
 }finally{await c.close();}
}
