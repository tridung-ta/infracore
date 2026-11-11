async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 await c.addInitScript(()=>{document.startViewTransition=undefined;});
 const settle=()=>p.evaluate(()=>Promise.all(document.body.getAnimations().map(a=>a.finished.catch(()=>{}))));
 try{
  for(const width of [1366,768,390]){
   await c.clearCookies();await p.setViewportSize({width,height:900});
   await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');
   await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
   for(const command of [false,true]){
    await p.evaluate(v=>ItaMotion.setEnabled(v),command);
    check(await p.evaluate(()=>document.body.getAnimations().some(a=>a.effect.getKeyframes().some(k=>String(k.transform).includes('scale(')))),'slide starts '+width+command);
    await settle();
    check(await p.evaluate(()=>!document.documentElement.classList.contains('ita-theme-sliding')&&document.documentElement.scrollWidth<=innerWidth+1),'slide cleans up and bounded '+width+command);
    const style=await p.locator('.login-ambient-ecosystem').evaluate(e=>{const s=getComputedStyle(e);return{mask:s.maskImage,filter:s.filter,transform:s.transform,opacity:+s.opacity};});
    check(style.mask.includes('radial-gradient')&&!style.filter.includes('drop-shadow')&&style.transform==='none'&&(command?style.opacity<.8:style.opacity>=.9),'art blends without shadow/depth '+width+command);
    check(await p.locator('.login-ambient-3d').evaluate(e=>e.parentElement.classList.contains('login-ambient-parallax')),'art and network share the same motion parent '+width+command);
    await p.mouse.move(width*.2,350);await p.waitForTimeout(50);
    const first=await p.evaluate(()=>({art:document.querySelector('.login-ambient-3d').getBoundingClientRect().x,network:document.querySelector('.login-ambient-network').getBoundingClientRect().x}));
    await p.mouse.move(width*.8,250);await p.waitForTimeout(80);
    const second=await p.evaluate(()=>({art:document.querySelector('.login-ambient-3d').getBoundingClientRect().x,network:document.querySelector('.login-ambient-network').getBoundingClientRect().x}));
    check(Math.abs((second.art-first.art)-(second.network-first.network))<.1,'art and network move by identical delta '+width+command);
    check(await p.locator('.login-ambient-3d-world').evaluate(e=>!e.style.transform.includes('rotate')),'no pointer rotation '+width+command);
    check(await p.locator('.login-ambient-3d-float').evaluate(e=>getComputedStyle(e).animationName==='none'),'no artwork bob '+width+command);
    await p.screenshot({path:'.tmp/blend-slide-'+width+'-'+command+'.png',fullPage:true});
   }
  }
  await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');
  await p.locator('.login-visual-stage').scrollIntoViewIfNeeded();
  await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
  await p.evaluate(()=>Promise.all(document.querySelector('.login-ambient-3d').getAnimations().map(a=>a.finished.catch(()=>{}))));
  await p.evaluate(()=>document.dispatchEvent(new Event('pointerleave')));await p.waitForTimeout(80);
  check(await p.evaluate(()=>{const a=document.querySelector('.login-visual-stage').getBoundingClientRect(),b=document.querySelector('.login-ambient-3d').getBoundingClientRect();return Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1;}),'shared scene follows placeholder when scrolling');
  await p.setViewportSize({width:768,height:900});await p.waitForTimeout(80);
  check(await p.evaluate(()=>{const a=document.querySelector('.login-visual-stage').getBoundingClientRect(),b=document.querySelector('.login-ambient-3d').getBoundingClientRect();return Math.abs(a.width-b.width)<1&&Math.abs(a.height-b.height)<1;}),'shared scene follows responsive size');
  await p.locator('#username').fill('fixture-user');await p.locator('#password').fill('not-a-real-password');
  await p.locator('#username').focus();
  await p.evaluate(()=>{ItaMotion.setEnabled(false);ItaMotion.setEnabled(true);ItaMotion.setEnabled(false);});await settle();
  check(await p.locator('#username').inputValue()==='fixture-user'&&await p.locator('#password').inputValue()==='not-a-real-password','rapid switches preserve form');
  check(await p.locator('#username').evaluate(e=>e===document.activeElement),'focus preserved');
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>ItaMotion.setEnabled(true));
  check(await p.evaluate(()=>!document.documentElement.classList.contains('ita-theme-sliding')),'reduced motion immediate');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;ItaMotion.setEnabled(false);});
  check(await p.evaluate(()=>!document.documentElement.classList.contains('ita-theme-sliding')),'global off immediate');
  await p.goto('http://127.0.0.1:18767/#assets');await p.waitForFunction(()=>window.itaLiveContext);
  await p.setViewportSize({width:1366,height:768});
  await p.evaluate(()=>{window.UI_MOTION_ENABLED=true;ItaMotion.setEnabled(true);});
  await p.waitForTimeout(450);await p.evaluate(()=>scrollTo(0,500));
  const before=await p.locator('#sidebar').boundingBox();
  await p.evaluate(()=>{ItaMotion.setEnabled(false);const a=document.getElementById('main').getAnimations().find(a=>a.effect.getKeyframes().some(k=>String(k.transform).includes('scale(')));a.pause();a.currentTime=200;});
  const during=await p.locator('#sidebar').boundingBox();
  check(Math.abs(before.y-during.y)<1&&Math.abs(before.height-during.height)<1,'scrolled workspace keeps fixed sidebar geometry during slide');
  check(await p.evaluate(()=>getComputedStyle(document.body).transform==='none'),'workspace body never becomes fixed containing block');
  return {passed:checks.length,checks};
 }finally{await c.close();}
}
