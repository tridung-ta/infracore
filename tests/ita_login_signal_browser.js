async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 const animations=()=>p.evaluate(()=>document.getAnimations().filter(a=>['ita-login-signal','ita-login-depth','ita-login-orbit','ita-login-rack-float'].includes(a.animationName)).length);
 try{
  await c.request.get('http://127.0.0.1:18773/__fixture?caps=1');
  await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');
  await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
  check(await p.locator('.login-ambient-packet-tail').count()===6,'Six data flows have visible directional tails');
  check(await p.locator('.login-ambient-core-orbit').count()===2,'Central hub has two orbit layers');
  check(await p.locator('.login-ambient-rack').count()===3&&await p.locator('.rack-face').count()===18,'CSS3D fallback rack geometry remains available');
  check(await p.locator('.login-ambient-3d').evaluate(n=>getComputedStyle(n).perspective==='900px'),'Rack scene uses real CSS perspective');
  check(await p.locator('.login-ambient-packet').evaluateAll(ns=>ns.filter(n=>n.style.getPropertyValue('--to-x')==='830px'&&n.style.getPropertyValue('--to-y')==='440px').length===3),'Three data flows converge from both sides and above');
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
   await p.evaluate(()=>Promise.all(document.body.getAnimations().map(a=>a.finished.catch(()=>{}))));
   await p.locator('#username').scrollIntoViewIfNeeded();
   await p.waitForFunction(()=>{const s=document.querySelector('.login-visual-stage');if(!s)return true;const r=s.getBoundingClientRect();return s.dataset.running===((r.bottom>0&&r.top<innerHeight)?'on':'off');});
   const float=await p.locator('.login-visual-stage').getAttribute('data-running');
   check(await animations()===6,theme+' signal/orbit active without artwork bob '+width);
   check(await p.locator('#login-ambient').evaluate(n=>Number(getComputedStyle(n).opacity)>=.6),theme+' stronger visible backdrop '+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+' bounded layout '+width);
   check(await p.locator('#username').evaluate(n=>{const r=n.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===n;}),theme+' input remains above background '+width);
   check(await p.evaluate(()=>document.getAnimations().filter(a=>['ita-login-signal','ita-login-depth','ita-login-orbit','ita-login-rack-float'].includes(a.animationName)).every(a=>a.effect.getKeyframes().every(f=>Object.keys(f).every(k=>['offset','computedOffset','easing','composite','transform','opacity'].includes(k))))),theme+' only transform and opacity '+width);
   for(const point of [{x:width*.2,y:240},{x:width*.8,y:500}]){
    await p.mouse.move(point.x,point.y);
    await p.waitForFunction(({x,y})=>{const svg=document.querySelector('.login-ambient-network'),center=new DOMPoint(830,440).matrixTransform(svg.getScreenCTM()),orbit=document.querySelector('.login-ambient-pointer-orbit');const wanted=Math.atan2(y-center.y,x-center.x)*180/Math.PI,actual=parseFloat(orbit.style.transform.replace('rotate(',''));return Number.isFinite(actual)&&Math.abs(actual-wanted)<.01;},point);
   }
   check(true,theme+' orbit angle tracks pointer around core '+width);
   check(await p.locator('.login-ambient-3d-world').evaluate((n,running)=>!n.style.transform.includes('rotate')&&(running?n.style.transform.includes('translate3d'):n.style.transform===''),float==='on'),theme+' gentle translation only when visible '+width);
   await p.screenshot({path:'.tmp/login-signal-'+theme+'-'+width+'.png',fullPage:true});
  }
  const time=await p.evaluate(()=>document.getAnimations().find(a=>a.animationName==='ita-login-signal').currentTime);await p.waitForTimeout(100);
  check(await p.evaluate(t=>document.getAnimations().find(a=>a.animationName==='ita-login-signal').currentTime>t,time),'Signal animation time advances');
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>document.getElementById('login-ambient').dataset.running==='off');check(await animations()===0,'Reduced motion stops new animations');
  check(await p.locator('.login-ambient-pointer-orbit').evaluate(n=>n.style.transform===''),'Reduced motion resets pointer rotation');
  check(await p.locator('.login-ambient-3d-world').evaluate(n=>n.style.transform===''),'Reduced motion resets rack tilt');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForFunction(()=>document.getElementById('login-ambient').dataset.running==='on');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;dispatchEvent(new Event('ita:motion'));});check(await animations()===0,'Global off stops new animations');
  check(errors.length===0,'No JS errors');return{checks:checks.length,results:checks,scope:'Actual app fixture with fake transport; no DB/host'};
 }finally{await c.close();}
}
