async (page) => {
 const results=[],errors=[],requests=[];
 const check=(name,ok,detail)=>results.push({name,ok:!!ok,detail});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text());});
 page.on('request',r=>requests.push({url:r.url(),method:r.method(),type:r.resourceType()}));
 const base='http://127.0.0.1:18770';
 const go=async(d,v)=>{await page.goto(`${base}/${d}/index.html#${v}`);await page.waitForFunction(v=>window.Phase15Preview?.view()===v,v);await page.waitForTimeout(850);};
 const contrast=[];
 for(const d of ['a','b','c']){
  for(const width of [1366,768,390]){
   await page.setViewportSize({width,height:900});
   for(const v of ['login','dashboard','assets','tickets']){
    await go(d,v);
    const bounds=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,title:document.querySelector('#screen-title').textContent}));
    check(`${d}/${v}/${width}: overflow`,bounds.scroll<=bounds.width+1,bounds);
    await page.screenshot({path:`D:/InfraCore/.tmp/phase15/${d}-${v}-${width}.png`,fullPage:true});
   }
  }
  contrast.push({direction:d,pairs:await page.evaluate(()=>{
   const s=getComputedStyle(document.documentElement),rgb=k=>{let h=s.getPropertyValue('--p-'+k).trim().replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);};
   const l=k=>rgb(k).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
   return [['text','surface'],['muted','surface'],['text','bg'],['muted','bg'],['on-accent','accent']].map(([f,b])=>({f,b,ratio:(Math.max(l(f),l(b))+.05)/(Math.min(l(f),l(b))+.05)}));
  })});
  await page.emulateMedia({reducedMotion:'reduce'});await go(d,'dashboard');
  check(`${d}: reduced motion`,await page.evaluate(()=>!Phase15Preview.motion()&&document.getAnimations().filter(a=>a.playState==='running').length===0));
  await page.emulateMedia({reducedMotion:'no-preference'});
 }
 await page.setViewportSize({width:1366,height:900});await go('b','assets');
 await page.locator('#asset-search').fill('NO_MATCH_ABC');await page.locator('#asset-filter button').click();
 check('Empty filter',await page.locator('#asset-empty').isVisible());
 await page.locator('[data-action=reset-filter]').click();check('Reset six rows',await page.locator('#asset-rows tr').count()===6);
 await page.locator('#asset-rows button').first().click();check('Dialog opens',await page.locator('#mock-dialog').isVisible());
 await page.keyboard.press('Escape');check('Escape closes',!await page.locator('#mock-dialog').isVisible());
 await page.locator('#asset-rows button').first().click();await page.locator('#mock-form button[type=submit]').click();check('Save mock toast',await page.locator('#toast').isVisible());
 await go('b','tickets');await page.locator('#tab-all').focus();await page.keyboard.press('ArrowRight');check('Keyboard tabs',await page.locator('#ticket-list article').count()===2);
 await page.locator('#motion-toggle').click();check('Motion switch off',await page.evaluate(()=>!Phase15Preview.motion()));
 await page.locator('.screen-links [data-view=dashboard]').click();check('Motion off navigation',await page.locator('.chart-section').isVisible());
 await page.locator('#motion-toggle').click();
 const cdp=await page.context().newCDPSession(page),cpu=[];await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 for(const d of ['a','b','c']){await go(d,'login');const start=Date.now();await page.locator('.screen-links [data-view=dashboard]').click();await page.waitForFunction(()=>Phase15Preview.view()==='dashboard');cpu.push({direction:d,clickToRenderedMs:Date.now()-start});}
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await cdp.detach();
 await page.addInitScript(()=>{document.startViewTransition=undefined;});await go('c','login');await page.locator('.login-submit').click();await page.waitForFunction(()=>Phase15Preview.view()==='dashboard');check('Fallback navigation + mock login',true);
 await page.addInitScript(()=>{window.UI_MOTION_ENABLED=false;});await go('a','login');check('Global motion flag off',await page.evaluate(()=>!Phase15Preview.motion()));
 check('No console warnings/errors',errors.length===0,errors);
 check('Only same-origin GET; no API',requests.every(r=>(r.url.startsWith(base+'/')||r.url.startsWith('data:'))&&r.method==='GET'&&!['fetch','xhr','websocket'].includes(r.type)));
 for(const row of contrast)for(const pair of row.pairs)check(`Contrast ${row.direction} ${pair.f}/${pair.b}`,pair.ratio>=4.5,pair.ratio);
 return {browser:await page.context().browser().version(),results,contrast,cpu,screenshots:36,errors,requests:requests.length};
}
