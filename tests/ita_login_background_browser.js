async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[],posts=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.method()!=='GET')posts.push(r.method());});
 await c.addInitScript(()=>localStorage.setItem('ita.motion','on'));
 const packets=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='ita-login-packet').length);
 try{
  await p.goto('http://127.0.0.1:18768/login');await p.waitForFunction(()=>document.getElementById('login-ambient')?.dataset.running==='on');
  check(await p.locator('#login-ambient').getAttribute('aria-hidden')==='true'&&await p.locator('#login-ambient').evaluate(n=>n.inert),'Decoration excluded from focus and accessibility tree');
  check(await packets()===6,'Six data packets animate');
  const before=await p.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='ita-login-packet').map(a=>({time:a.currentTime,keys:[...new Set(a.effect.getKeyframes().flatMap(k=>Object.keys(k)))]})));
  await p.waitForTimeout(180);check(await p.evaluate(t=>document.getAnimations().filter(a=>a.animationName==='ita-login-packet').every((a,i)=>a.currentTime>t[i].time),before),'Packet time actually advances');
  check(before.every(a=>a.keys.every(k=>['offset','easing','composite','computedOffset','transform','opacity'].includes(k))),'Packets only animate transform and opacity');
  const title=await p.locator('#login-intro-title').boundingBox();await p.mouse.move(1200,700);await p.waitForFunction(()=>document.querySelector('.login-ambient-cursor').style.opacity==='1');
  check(await p.locator('.login-ambient-parallax').evaluate(n=>{const m=new DOMMatrix(getComputedStyle(n).transform);return Math.abs(m.m41)<=32&&Math.abs(m.m42)<=32&&(m.m41!==0||m.m42!==0); }),'Mouse parallax bounded to thirty-two pixels');
  check(await p.locator('.login-ambient-cursor').evaluate(n=>{const r=n.getBoundingClientRect();return Math.abs(r.x+r.width/2-1200)<1&&Math.abs(r.y+r.height/2-700)<1;}),'Spotlight center matches pointer within one pixel');
  check(await p.locator('.login-ambient-cursor').evaluate(n=>n.getBoundingClientRect().width===180&&parseInt(getComputedStyle(n).getPropertyValue('--ita-login-pointer-core').trim().slice(-2),16)/255<=.15),'Pointer halo is compact and dim');
  check(await p.locator('.login-ambient-reveal').evaluate(n=>{const local=new DOMPoint(0,0).matrixTransform(new DOMMatrix(getComputedStyle(n).transform)),screen=local.matrixTransform(n.ownerSVGElement.getScreenCTM());return Math.abs(screen.x-1200)<1&&Math.abs(screen.y-700)<1&&n.style.opacity==='1';}),'Circuit-only highlight follows pointer despite parallax');
  await p.screenshot({path:'D:/InfraCore/.tmp/login-pointer-response.png'});
  const node=await p.locator('.login-ambient-nodes circle').first().boundingBox();await p.mouse.move(node.x+node.width/2,node.y+node.height/2);
  await p.waitForFunction(()=>Number(document.querySelector('.login-ambient-nodes circle').style.opacity)>.55);
  check(await p.locator('.login-ambient-nodes circle').first().evaluate((n,point)=>{const r=n.getBoundingClientRect(),distance=Math.hypot(r.x+r.width/2-point.x,r.y+r.height/2-point.y),expected=.55+.45*(1-distance/200);return expected>.55&&Math.abs(Number(n.style.opacity)-expected)<.01;},{x:node.x+node.width/2,y:node.y+node.height/2}),'Node response matches actual distance after parallax');
  await p.evaluate(()=>document.dispatchEvent(new PointerEvent('pointerleave')));check(await p.locator('.login-ambient-cursor').evaluate(n=>getComputedStyle(n).opacity==='0'),'Pointer leave clears spotlight');
  check(await p.locator('.login-ambient-nodes circle,.login-ambient-hubs circle').evaluateAll(ns=>ns.every(n=>n.style.opacity==='')),'Pointer leave resets node highlights');
  check(await p.locator('.login-ambient-reveal').evaluate(n=>getComputedStyle(n).opacity==='0'&&n.style.transform===''),'Pointer leave clears circuit highlight');
  const after=await p.locator('#login-intro-title').boundingBox();check(Math.abs(title.x-after.x)<1&&Math.abs(title.y-after.y)<1,'Pointer never moves foreground content');
  check(await p.locator('#username').evaluate(n=>{const r=n.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===n;}),'Background cannot intercept form input');
  await p.locator('#username').fill('QA-background');await p.locator('#password').fill('QA-background-only');await p.locator('#password-toggle').click();
  check(await p.locator('#username').inputValue()==='QA-background'&&await p.locator('#password').getAttribute('type')==='text','Input and password visibility remain usable');
  check(await p.locator('#login-form input[name=csrf_token]').inputValue()==='mock-csrf-no-session','CSRF unchanged');
  for(const mode of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),mode);
   check(await packets()===6,mode+' packet lifecycle '+width);check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' bounds '+width);
   await p.screenshot({path:'D:/InfraCore/.tmp/login-background-'+mode+'-'+width+'.png',fullPage:true});
  }
  await p.emulateMedia({reducedMotion:'reduce'});check(await packets()===0,'Reduced motion stops packets');check(await p.locator('.login-ambient-parallax').evaluate(n=>n.style.transform===''),'Reduced motion clears mouse transform');
  await p.emulateMedia({reducedMotion:'no-preference',contrast:'more'});check(await packets()===0&&await p.locator('#login-ambient').evaluate(n=>getComputedStyle(n).display==='none'),'Increased contrast disables decoration');await p.emulateMedia({contrast:'no-preference'});
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;ItaMotion.refresh();});check(await packets()===0,'Global off stops packets');
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=true;ItaMotion.refresh();Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});check(await packets()===0,'Hidden tab stops packets');
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});check(await packets()===6,'Visible tab restores packets');
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')));check(await packets()===0,'Pagehide stops packets');
  await p.evaluate(()=>{const e=new Event('pageshow');Object.defineProperty(e,'persisted',{value:true});dispatchEvent(e);});check(await packets()===6,'BFCache restores packets');
  const touch=await c.browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),mobile=await touch.newPage();
  try{await mobile.goto('http://127.0.0.1:18768/login');await mobile.waitForFunction(()=>document.getElementById('login-ambient'));await mobile.mouse.move(300,400);await mobile.waitForTimeout(80);check(await mobile.locator('.login-ambient-parallax').evaluate(n=>n.style.transform===''),'Touch device has no mouse parallax');}finally{await touch.close();}
  check(posts.length===0,'No form submission or background requests');check(errors.length===0,'No page errors');
  return{checks:checks.length,results:checks,scope:'Actual Smarty/JS/SVG/CSS fixture, no auth/DB/host; visibility/BFCache simulated'};
 }finally{await c.close();}
}
