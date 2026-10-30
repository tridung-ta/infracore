async page => {
 const checks=[],requests=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 page.on('request',r=>requests.push(r.url()));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.setViewportSize({width:1366,height:1000});
 await page.goto('http://127.0.0.1:18768/');
 await page.waitForFunction(()=>window.ItaMotion);
 await page.evaluate(()=>document.fonts.ready);
 check(await page.evaluate(()=>document.fonts.check('20px bootstrap-icons')),'Icon font loaded');
 check(await page.locator('.main-nav a .bi').count()===13,'All 13 navigation entries use font icons');
 check(await page.locator('.main-nav .bi').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n,'::before').content!=='none'&&getComputedStyle(n,'::before').fontFamily.includes('bootstrap-icons'))),'All navigation glyphs have font-backed content');
 check(await page.locator('.bi').evaluateAll(nodes=>nodes.every(n=>n.getAttribute('aria-hidden')==='true')),'Decorative font icons hidden from accessibility tree');
 check(await page.locator('#menu-toggle').getAttribute('aria-label')==='Thu gọn menu điều hướng','Desktop menu button accessible name retained');
 check(await page.locator('#notification-button').getAttribute('aria-label')==='Xem cảnh báo','Notification accessible name retained');
 check(await page.locator('.logout-form [name=csrf_token]').inputValue()==='mock-csrf-no-session','Logout CSRF retained');
 for(const theme of ['command','focus']){
  await page.evaluate(theme=>ItaMotion.setEnabled(theme==='command'),theme);
  for(const width of [1366,768,390]){
   await page.setViewportSize({width,height:1000});
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+' page fits '+width);
   if(width<768)await page.locator('#menu-toggle').click();
   check(await page.locator('.main-nav a').evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).every(n=>{const r=n.getBoundingClientRect();return r.width>=40&&r.left>=0&&r.right<=innerWidth+1;})),theme+' navigation bounds '+width);
   await page.screenshot({path:'.tmp/pw-output/icons-'+theme+'-'+width+'.png',fullPage:true});
   if(width<768){await page.keyboard.press('Escape');check(await page.locator('#menu-toggle').getAttribute('aria-expanded')==='false',theme+' mobile menu closes with Escape');}
  }
 }
 await page.goto('http://127.0.0.1:18768/login');
 await page.evaluate(()=>document.fonts.ready);
 check(await page.locator('#login-form').getAttribute('method')==='post','Login method retained');
 check(await page.locator('#login-form').getAttribute('action')==='/admin.php?op=ita&act=login','Login action retained');
 check(await page.locator('[name=csrf_token]').inputValue()==='mock-csrf-no-session','Login CSRF retained');
 check(requests.some(url=>/bootstrap-icons\.woff2(?:\?|$)/.test(url)),'Network requested official WOFF2');
 check(!requests.some(url=>/\.woff(?:\?|$)/.test(url)),'Network did not request WOFF fallback; upstream CSS unchanged');
 check(errors.length===0,'No console errors, CSP violations or runtime errors');
 return {checks:checks.length,results:checks,scope:'Actual Smarty HTML, Node fixture with source CSP; Apache/DB/host not tested'};
}
