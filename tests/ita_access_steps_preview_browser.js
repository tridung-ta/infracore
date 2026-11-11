async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[],consoleErrors=[];
 const root='http://127.0.0.1:18773',url=a=>root+'/admin.php?op=ita&act='+a;
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
 async function fresh(){await c.clearCookies();await c.request.get(root+'/__fixture?caps=1');}
 async function signin(user='admin'){
  await fresh();await p.goto(url('login'));await p.locator('#welcome-login').click();await p.locator('#username').fill(user);await p.locator('#password').fill('QA-only-phase18');await p.locator('button[type=submit]').click();await p.waitForURL('**act=access-context');
 }
 try{
  for(const theme of ['command','focus'])for(const width of [1366,768,390])for(const view of ['login','signin','access-context']){
   if(view==='access-context')await signin();else{await fresh();await p.goto(url('login'));if(view==='signin'){await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');}}
   await p.evaluate(t=>window.ItaMotion.setEnabled(t==='command'),theme);await p.setViewportSize({width,height:900});
   await p.evaluate(()=>ItaMotion.whenThemeSettled());
   const measure=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,steps:getComputedStyle(document.querySelector('.access-steps')).display,ambient:Number(getComputedStyle(document.getElementById('login-ambient')).opacity),safe:[...document.querySelectorAll('a,button,input')].filter(e=>e.getClientRects().length).every(e=>{const b=e.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1;})}));
   check(measure.overflow<=1&&measure.safe,theme+width+view+' bounds');check(measure.steps!=='none'&&await p.locator('.access-steps li').count()===3,theme+width+view+' three steps visible');check(measure.ambient>=.4,theme+width+view+' ambient visible');
   if(view==='login')check(await p.locator('.access-overview article').count()===3,'welcome feature explanations');
   if(view==='signin')check(await p.locator('.access-assurance li').count()===3,'signin has supporting content');
   if(view==='access-context')check(await p.locator('button[value=assigned]').count()===1&&await p.locator('button[value=admin],button[value=manager],button[value=support]').count()===0,'automatic confirmation without role picker');
   const reading=await p.evaluate(view=>{
    const selectors=view==='login'?['.welcome-copy','.access-overview']:view==='signin'?['.login-story-copy','.access-assurance']:['.roles-heading'];
    const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const x=lum(rgb(a)),y=lum(rgb(b));return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
    return selectors.map(selector=>{const e=document.querySelector(selector),s=getComputedStyle(e);return{solid:s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.backgroundImage==='none'&&s.backdropFilter==='none'&&s.borderLeftWidth==='0px'&&s.borderRightWidth==='0px'&&s.borderBottomWidth==='0px'&&s.borderRadius==='0px',contrast:[...e.querySelectorAll('h1,h2,p,span,strong')].every(n=>ratio(getComputedStyle(n).color,getComputedStyle(document.body).backgroundColor)>=4.5),mask:getComputedStyle(e,'::before').display==='none'||getComputedStyle(e,'::before').content==='none'};});
   },view);
   check(reading.every(r=>r.solid),theme+width+view+' unboxed transparent reading regions without blur');
   check(reading.every(r=>r.contrast),theme+width+view+' reading text contrast at least 4.5');
   check(reading.every(r=>r.mask),theme+width+view+' no fuzzy heading masks');
   await p.screenshot({path:'.tmp/access-build/steps-'+theme+'-'+view+'-'+width+'.png',fullPage:true});
  }
  check(consoleErrors.length===0,'normal 18 views have no console errors: '+JSON.stringify(consoleErrors));
  await signin('custom');check(!(await p.locator('#permission-title').innerText()).includes('Admin'),'custom role metadata does not imply Admin');
  await p.locator('button[value=assigned]').focus();
  const response=p.waitForResponse(r=>r.url()===url('access-context')&&r.request().method()==='POST');
  await p.keyboard.press('Enter');const posted=await response;
  check(posted.request().postData().includes('context=assigned')&&posted.status()===303,'confirmation POST uses assigned only');
  check(errors.length===0,'no JS errors');
  return{passed:checks.length,screenshots:18,scope:'Three-step runtime presentation and assigned confirmation, real HTTP with fake SQL. Strict guard tested separately in ita_access_sequential_browser.js.'};
 }finally{await c.close();}
}
