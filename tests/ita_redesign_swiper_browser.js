async page => {
 const c=await page.context().browser().newContext({viewport:{width:1366,height:1000}}),p=await c.newPage(),checks=[],errors=[],requests=[];
 const check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||/Content Security Policy|violates.*directive|Refused to/i.test(m.text()))errors.push(m.text());});p.on('request',r=>requests.push(r.url()));
 await c.addInitScript(()=>{localStorage.setItem('ita.motion','on');localStorage.setItem('ita.redesign','a');});
 try{
  await p.goto('http://127.0.0.1:18768/login');await p.waitForFunction(()=>document.getElementById('login-features').swiper?.autoplay.running);
  check(await p.locator('#login-features').evaluate(n=>n.swiper.params.effect==='fade'),'Login uses fade');
  const initial=await p.locator('#login-features').evaluate(n=>n.swiper.realIndex);await p.waitForFunction(index=>document.getElementById('login-features').swiper.realIndex!==index,initial);check(true,'Autoplay actually advances a slide');
  await p.locator('.ita-login-features').hover();await p.waitForFunction(()=>!document.getElementById('login-features').swiper.autoplay.running);check(true,'Autoplay stops on hover');
  await p.locator('#username').focus();await p.locator('#username').hover();await p.waitForFunction(()=>document.getElementById('login-features').swiper.autoplay.running);check(true,'Autoplay resumes after hover leaves');
  await p.locator('#login-feature-prev').focus();await p.waitForFunction(()=>!document.getElementById('login-features').swiper.autoplay.running);check(true,'Autoplay stops on focus');
  await p.locator('#login-feature-pause').click();await p.locator('#username').focus();await p.locator('#username').hover();check(await p.locator('#login-feature-pause').getAttribute('aria-pressed')==='true','Stop button records explicit pause');
  check(await p.locator('#login-features').evaluate(n=>!n.swiper.autoplay.running),'Explicit pause survives hover/focus leave');
  await p.locator('#login-feature-pause').click();await p.locator('#username').focus();await p.locator('#username').hover();await p.waitForFunction(()=>document.getElementById('login-features').swiper.autoplay.running);
  for(const width of [1366,768,390]){await p.setViewportSize({width,height:1000});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Login bounds '+width);await p.screenshot({path:'.tmp/phase15-build/a-swiper-login-'+width+'.png',fullPage:true});}
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>!document.getElementById('login-features').swiper);
  check(await p.locator('#login-feature-controls').isHidden(),'Reduced motion shows static features without autoplay controls');
  check(await p.locator('#login-features .swiper-slide').evaluateAll(ns=>ns.every(n=>n.getClientRects().length>0)),'All feature content readable when static');
  check(await p.locator('#login-form [name=csrf_token]').inputValue()==='mock-csrf-no-session','Login CSRF unchanged');
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>window.bootstrap?.Modal&&window.Swiper);
  check(await p.locator('#quick-guide-slides').evaluate(n=>!n.swiper),'Guide has no hidden instance before open');
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:1000});await p.locator('#quick-guide-open').click();await p.waitForFunction(()=>document.getElementById('quick-guide-slides').swiper?.keyboard.enabled);
   check(await p.locator('#quick-guide-slides').evaluate(n=>n.swiper.width>0&&n.swiper.params.speed===0),'Guide initialized at shown/update with reduced motion '+width);
   check(await p.locator('#ita-quick-guide .modal-content').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;}),'Guide modal bounds '+width);
   await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>document.getElementById('quick-guide-slides').swiper.activeIndex===1);check(true,'Guide keyboard advances '+width);
   check(await p.locator('#guide-position').textContent()==='2 / 3','Guide announces position '+width);
   await p.screenshot({path:'.tmp/phase15-build/a-swiper-guide-'+width+'.png'});
   await p.keyboard.press('Escape');await p.locator('#ita-quick-guide').waitFor({state:'hidden'});
   check(await p.locator('#quick-guide-slides').evaluate(n=>!n.swiper),'Guide destroyed on close '+width);
   check(await p.locator('#quick-guide-open').evaluate(n=>n===document.activeElement),'Modal restores trigger focus '+width);
  }
  await p.evaluate(()=>{location.hash='network';});await p.locator('#network-panel').waitFor({state:'visible'});
  check(await p.locator('#quick-guide-open').isHidden(),'No Swiper entry on network view');
  check(await p.locator('.swiper-initialized').count()===0,'Network and charts have no Swiper instance');
  check(await p.locator('.swiper-button-next,.swiper-button-prev').count()===0,'Custom navigation avoids embedded icon-font selectors');
  check(!requests.some(url=>/\.(svg|webp|png|woff)(\?|$)/i.test(url)),'No external image or WOFF requests');
  check(errors.length===0,'No console/runtime errors or CSP warnings under source policy: '+errors.join(' | '));
 }finally{await c.close();}
 return {checks:checks.length,results:checks,scope:'Actual Smarty/Bootstrap/Swiper with Node source-CSP fixture; Apache/host/DB not tested'};
}
