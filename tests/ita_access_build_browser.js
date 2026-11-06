async page=>{
 const context=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await context.newPage();
 const root='http://127.0.0.1:18773',url=act=>root+'/admin.php?op=ita&act='+act;
 const checks=[],errors=[];const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const fixture=async values=>{await context.request.get(root+'/__fixture?'+new URLSearchParams(values));};
 const state=async()=>(await context.request.get(root+'/__fixture?state=1')).json();
 const noFollow={maxRedirects:0};
 const csrf=async()=>p.locator('input[name=csrf_token]').first().getAttribute('value');
 async function fresh(caps=false){await context.clearCookies();await fixture({caps:caps?'1':'0'});}
 async function login(user='admin',caps=false){await fresh(caps);await p.goto(url('signin'));await p.locator('#username').fill(user);await p.locator('#password').fill('QA-only-phase18');await p.locator('button[type=submit]').click();await p.waitForURL('**act=access-context');}
 async function select(mode){return context.request.post(url('access-context'),{form:{csrf_token:await csrf(),context:mode},...noFollow});}
 try{
  for(const caps of [false,true]){
   await fresh(caps);await p.goto(url('login'));check(await p.locator('#welcome-login').count()===1 && await p.locator('form').count()===0,'welcome single CTA and no form '+caps);
   await p.locator('#welcome-login').focus();await p.keyboard.press('Enter');await p.waitForURL('**act=signin');check(p.url().includes('act=signin'),'separate signin by keyboard '+caps);
   await p.locator('button[type=submit]').click();check(p.url().includes('act=signin'),'empty native validation '+caps);
   await p.locator('#username').fill('admin');await p.locator('#password').fill('wrong');
   const bad=p.waitForResponse(r=>r.url()===url('login')&&r.request().method()==='POST');await p.locator('button[type=submit]').click();check((await bad).status()===401,'wrong password remains error form '+caps);
   check(await p.locator('[role=alert]').count()===1 && !(await p.locator('#password').inputValue()),'error message and no password echo '+caps);
   await login('admin',caps);let s=await state();check(s.pending&&!s.full,'verified credentials only pending '+caps);
   check(await p.locator('.role-context script').count()===0 && (await p.locator('.role-context').innerText()).includes('<script>'),'identity HTML escaped '+caps);
   check(await p.locator('button[value=admin]').isEnabled(),'admin eligible '+caps);
   check((await context.request.get(url('asset')+'&id=1')).status()===401,'pending direct API denied '+caps);
   check((await context.request.post(url('access-context'),{form:{csrf_token:'wrong',context:'admin'},...noFollow})).status()===403,'bad CSRF denied '+caps);
   check((await select('root')).status()===403,'unknown context denied '+caps);
   await p.goto(url('access-context'));
   const oldCookie=(await context.cookies()).find(c=>c.name==='ITA_SESSION').value,oldCsrf=await csrf();
   const selected=await select('support');check(selected.status()===303 && selected.headers().location==='/admin.php?op=ita','selected redirects home '+caps);
   s=await state();check(s.full&&!s.pending&&s.context==='support'&&s.csrf!==oldCsrf,'selection establishes bounded full session '+caps);
   check((await context.cookies()).find(c=>c.name==='ITA_SESSION').value!==oldCookie,'selection rotates cookie '+caps);
   check((await context.request.get(url('users'))).status()===403,'lower mode cannot GET users '+caps);
   check((await context.request.post(url('asset-save'),{headers:{'X-CSRF-Token':s.csrf},data:{operation:'create'}})).status()===403,'lower mode cannot create asset '+caps);
   const home=await context.request.get(url(''));check(home.status()===200 && (await home.text()).includes('Hỗ trợ kỹ thuật'),'real shell uses selected label '+caps);
   check((await context.request.post(url('access-context'),{form:{csrf_token:oldCsrf,context:'admin'},...noFollow})).status()===403,'old selection token replay denied '+caps);
   check((await context.request.post(url('access-context'),{form:{csrf_token:s.csrf,context:'admin'},...noFollow})).status()===303 && (await state()).context==='support','current token cannot change mode without pending '+caps);
   await fixture({revision:'1'});check((await context.request.get(url('users'))).status()===401,'revision change invalidates full session '+caps);
   await login('support',caps);check(await p.locator('button[value=admin]').isDisabled()&&await p.locator('button[value=manager]').isDisabled(),'support cards server disabled '+caps);
   check((await select('admin')).status()===403,'forged admin POST denied '+caps);
   await p.goto(url('access-context'));await fixture({locked:'1'});check((await select('support')).status()===401 && !(await state()).full,'lock after credentials denies selection '+caps);
   await login('admin',caps);await fixture({expired:'1'});await state();check((await select('admin')).status()===401,'expired pending denied '+caps);
   await login('admin',caps);await fixture({scopes:'1'});check((await select('admin')).status()===401,'scope changed during pending denied '+caps);
   await login('admin',caps);await fixture({auditfail:'1'});check((await select('admin')).status()===503 && !(await state()).full,'audit failure leaves no full session '+caps);
   await login('admin',caps);const canceled=await select('cancel');check(canceled.status()===303 && !(await state()).pending,'cancel clears verified identity '+caps);
   await login('admin',caps);await select('manager');s=await state();await fixture({entry:'0'});check((await context.request.get(url('users'))).status()===401,'rollout off invalidates limited full session '+caps);
   await login('admin',caps);await select('assigned');await fixture({locked:'1'});await p.goto(url('login'));
   check(p.url().includes('act=signin') && (await csrf()).length===64,'locked full session returns a fresh usable signin form '+caps);
   await login('admin',caps);await select('assigned');await fixture({store:'2'});await state();await p.goto(url('login'));
   check(p.url().includes('act=signin') && !(await state()).full && (await csrf()).length===64,'wrong-store full session clears without redirect loop '+caps);
  }
  await login('custom',true);check(await p.locator('button[value=admin]').isDisabled(),'custom Admin metadata cannot choose Admin');await select('assigned');check((await context.request.get(url('users'))).status()===403,'assigned custom remains limited');
  await fresh();await p.goto(url('login')+'&asset_id=12');await p.locator('#welcome-login').click();await p.locator('#username').fill('admin');await p.locator('#password').fill('QA-only-phase18');await p.locator('button[type=submit]').click();await p.waitForURL('**act=access-context');
  check((await state()).return_id===12,'QR asset ID survives credential step');check((await select('admin')).headers().location==='/admin.php?op=ita&asset_id=12#assets','QR return preserved through context selection');
  for(const theme of ['command','focus'])for(const width of [1366,768,390])for(const view of ['login','signin','access-context']){
   await login('admin',true);if(view!=='access-context')await select('cancel');
   await p.evaluate(t=>localStorage.setItem('ita.motion',t==='command'?'on':'off'),theme);
   await p.setViewportSize({width,height:900});await p.goto(url(view));await p.waitForTimeout(100);
   const bounds=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,buttons:[...document.querySelectorAll('button,a,input')].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;})}));
   check(bounds.overflow<=1&&bounds.buttons,theme+' '+view+' '+width+' bounds');
   if(view==='signin'){await p.locator('#password').fill('QA');await p.locator('#password-toggle').click();check(await p.locator('#password').getAttribute('type')==='text','password visibility '+theme+width);}
   await p.screenshot({path:'.tmp/access-build/'+theme+'-'+view+'-'+width+'.png',fullPage:true});
  }
  await p.emulateMedia({reducedMotion:'reduce'});await p.goto(url('signin'));check(await p.locator('#login-ambient').getAttribute('data-running')==='off','reduced motion respects preference');
  check(errors.length===2,'only expected wrong-password HTTP console errors: '+JSON.stringify(errors));
  return {passed:checks.length,checks,consoleErrors:errors,transport:'Real application/session/auth/DAO; fake SQL only, no DB/host',screenshots:18};
 }finally{await context.close();}
}
