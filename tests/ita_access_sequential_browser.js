async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage();
 const root='http://127.0.0.1:18773',url=a=>root+'/admin.php?op=ita&act='+a,noFollow={maxRedirects:0},checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 const fixture=async values=>c.request.get(root+'/__fixture?'+new URLSearchParams(values));
 const state=async()=>(await fixture({state:'1'})).json();
 const csrf=async()=>p.locator('input[name=csrf_token]').first().getAttribute('value');
 const post=async(action,form)=>c.request.post(url(action),{form,...noFollow});
 const confirm=async mode=>post('access-context',{csrf_token:(await state()).csrf,context:mode});
 async function fresh(caps=false){await c.clearCookies();await fixture({caps:caps?'1':'0'});await p.goto(url('login'));}
 async function intro(caps=false){await fresh(caps);await p.locator('#welcome-login').focus();await p.keyboard.press('Enter');await p.waitForURL('**act=signin');}
 async function login(user='admin',caps=false){await intro(caps);await p.locator('#username').fill(user);await p.locator('#password').fill('QA-only-phase18');const response=p.waitForResponse(r=>r.url()===url('login')&&r.request().method()==='POST');await p.locator('button[type=submit]').click();const r=await response;await p.waitForURL('**act=access-context');return r;}
 try{
  for(const caps of [false,true]){
   await fresh(caps);
   for(const action of ['signin','access-context']){const r=await c.request.get(url(action),noFollow);check(r.status()===303&&r.headers().location===url('login').replace(root,''),'direct '+action+' before intro returns welcome '+caps);check(!r.headers()['x-fixture-db-connected'],'direct '+action+' no DB transport '+caps);}
   check((await c.request.get(url('users'))).status()===401,'API denied before intro '+caps);
   let token=await csrf(),r=await post('login',{csrf_token:token,username:'admin',password:'QA-only-phase18'});
   check(r.status()===403&&!r.headers()['x-fixture-db-connected']&&!r.headers()['x-fixture-credential-lookup'],'skip intro blocked before auth transport '+caps);
   check(!(await r.text()).includes('id="username"'),'skip error renders welcome not signin '+caps);
   check((await post('access-intro',{csrf_token:'bad'})).status()===403,'intro CSRF denied '+caps);
   check((await c.request.get(url('access-intro'),noFollow)).status()===405,'intro GET cannot advance '+caps);
   const cookie=(await c.cookies()).find(x=>x.name==='ITA_SESSION').value;
   await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');let s=await state();
   check(s.intro&&!s.pending&&!s.full&&s.csrf!==token,'intro server marker/CSRF rotation '+caps);
   check((await c.cookies()).find(x=>x.name==='ITA_SESSION').value!==cookie,'intro cookie rotation '+caps);
   check((await post('access-intro',{csrf_token:token})).status()===403,'intro old nonce replay denied '+caps);
   r=await c.request.get(url('access-context'),noFollow);check(r.status()===303&&r.headers().location.endsWith('act=signin'),'confirmation before credentials returns signin '+caps);
   await p.locator('#username').fill('admin');await p.locator('#password').fill('wrong');let response=p.waitForResponse(x=>x.url()===url('login')&&x.request().method()==='POST');await p.locator('button[type=submit]').click();r=await response;
   check(r.status()===401&&r.headers()['x-fixture-credential-lookup']==='1','valid intro reaches real auth path; wrong password denied '+caps);
   check(await p.locator('[role=alert]').count()===1&&!(await p.locator('#password').inputValue()),'failed credentials clear password '+caps);
   r=await login('admin',caps);s=await state();
   check(r.status()===303&&r.headers()['x-fixture-native-login']==='1','positive auth transport/native writer control '+caps);
   check(s.pending&&!s.full,'authenticated pending only '+caps);
   check(await p.locator('#permission-title').innerText()==='Admin IT','Admin summary from all real grants '+caps);
   check(await p.locator('.access-grant-list li').count()>5&&await p.locator('.access-scope').innerText().then(t=>t.includes('Toàn bộ dữ liệu')),'server feature/scope summary '+caps);
   check(await p.locator('.role-context script').count()===0,'identity escaped '+caps);
   check(await p.locator('button[value=admin],button[value=manager],button[value=support]').count()===0,'no role picker '+caps);
   check((await c.request.get(url('users'))).status()===401,'pending API denied '+caps);
   r=await post('login',{csrf_token:s.csrf,username:'admin',password:'QA-only-phase18'});check(r.status()===303&&r.headers().location.endsWith('act=access-context')&&!r.headers()['x-fixture-db-connected']&&!r.headers()['x-fixture-credential-lookup']&&!(await state()).full,'pending duplicate credential POST resumes confirmation without auth '+caps);
   for(const mode of ['admin','manager','support','root']){check((await confirm(mode)).status()===403,'manual mode '+mode+' rejected '+caps);}
   check((await post('access-context',{csrf_token:s.csrf,'context[]':'admin'})).status()===403,'array mode rejected '+caps);
   check((await post('access-context',{csrf_token:'bad',context:'assigned'})).status()===403,'confirmation CSRF denied '+caps);
   r=await confirm('assigned');check(r.status()===303&&r.headers().location==='/admin.php?op=ita','assigned confirmation enters system '+caps);
   const full=await state();check(full.full&&!full.pending&&!full.intro&&full.context==='assigned'&&full.version===2&&full.csrf!==s.csrf,'full version2 only after confirmation '+caps);
   const home=await c.request.get(url(''));check(home.status()===200&&(await home.text()).includes('Quyền được cấp'),'actual shell renders after confirmation '+caps);
   check((await post('access-context',{csrf_token:s.csrf,context:'assigned'})).status()===403,'pending nonce invalid after confirmation '+caps);
   check((await confirm('assigned')).status()===409,'fresh full nonce cannot replay confirmation '+caps);
   check((await post('access-intro',{csrf_token:full.csrf})).status()===409,'full session cannot restart intro silently '+caps);
   await fixture({oldflow:'1'});await state();check((await c.request.get(url('users'))).status()===401,'version1 full session rejected '+caps);
   await intro(caps);await fixture({introexpired:'1'});await state();r=await post('login',{csrf_token:(await state()).csrf,username:'admin',password:'QA-only-phase18'});check(r.status()===403&&!r.headers()['x-fixture-db-connected'],'expired intro cannot call auth '+caps);
   check((await c.request.get(url('signin'),noFollow)).headers().location.endsWith('act=login'),'expired intro GETsignin returns welcome '+caps);
   await login('admin',caps);await fixture({expired:'1'});await state();check((await confirm('assigned')).status()===401&&!(await state()).full,'expired pending denied '+caps);
   await login('admin',caps);await fixture({locked:'1'});check((await confirm('assigned')).status()===401,'lock during pending denied '+caps);
   await login('admin',caps);await fixture({revision:'1'});check((await confirm('assigned')).status()===401,'revision changed during pending denied '+caps);
   await login('admin',caps);await fixture({scopes:'1'});check((await confirm('assigned')).status()===401,'scope changed during pending denied '+caps);
   await login('admin',caps);await fixture({auditfail:'1'});check((await confirm('assigned')).status()===503&&!(await state()).full,'audit failure cannot create full session '+caps);
   await login('support',caps);s=await state();await confirm('cancel');check(!(await state()).intro&&!(await state()).pending,'cancel clears workflow '+caps);
   check((await post('access-context',{csrf_token:s.csrf,context:'assigned'})).status()===403,'cancel invalidates other tab token '+caps);
   check((await c.request.get(url('signin'),noFollow)).headers().location.endsWith('act=login'),'cancel requires intro again '+caps);
   await login('support',caps);await confirm('assigned');check((await c.request.get(url('users'))).status()===403,'support assigned cannot read users '+caps);
   await login('admin',caps);await confirm('assigned');await fixture({entry:'0'});check((await c.request.get(url('users'))).status()===401,'rollout off invalidates new full session '+caps);
   await login('admin',caps);await confirm('assigned');await fixture({store:'2'});await state();await p.goto(url('login'));check(p.url().endsWith('act=login')&&!(await state()).full&&await p.locator('#welcome-login').count()===1,'wrong-store full session returns welcome without loop '+caps);
   await login('admin',caps);await confirm('assigned');await fixture({locked:'1'});await p.goto(url('login'));check(p.url().endsWith('act=login')&&!(await state()).full&&await p.locator('#welcome-login').count()===1,'locked full session returns fresh welcome '+caps);
  }
  await fresh();await fixture({entry:'0'});await p.goto(url('login'));check(await p.locator('#username').count()===1&&await p.locator('.access-steps').count()===0,'rollout off keeps original login page');
  let legacy=await post('login',{csrf_token:await csrf(),username:'admin',password:'QA-only-phase18'});
  check(legacy.status()===303&&(await state()).full&&!(await state()).context&&!(await state()).intro,'rollout off preserves original login contract');
  check((await c.request.get(url(''))).status()===200,'legacy full session still loads protected shell');
  check((await post('logout',{csrf_token:(await state()).csrf})).status()===303&&!(await state()).full,'logout clears actual server session');
  await login('custom',true);check(!(await p.locator('#permission-title').innerText()).includes('Admin'),'custom Admin metadata is not Admin grant');
  check(await p.locator('.access-grant-list li').count()===1&&(await p.locator('.access-scope').innerText()).includes('1 bộ phận'),'custom exact feature/scope summary');
  await confirm('assigned');check((await c.request.get(url('users'))).status()===403,'custom assigned stays restricted');
  await login('zero',true);check(!(await state()).full&&await p.locator('[role=alert]').innerText().then(t=>t.includes('chưa được cấp quyền')),'zero grants cannot confirm full session');
  await login('scope',true);check(!(await state()).full&&await p.locator('[role=alert]').innerText().then(t=>t.includes('chưa được cấp quyền')),'scope-only grant cannot confirm full session');
  await login('alerts',true);check(await p.locator('.access-grant-list li').count()===1&&(await p.locator('.access-grant-list').innerText()).includes('Trung tâm cảnh báo'),'alert-only grant has complete summary');
  await fresh();await p.goto(url('login')+'&asset_id=12');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');await p.locator('#username').fill('admin');await p.locator('#password').fill('QA-only-phase18');await p.locator('button[type=submit]').click();await p.waitForURL('**act=access-context');
  check((await state()).return_id===12,'QR ID survives intro and credentials');check((await confirm('assigned')).headers().location==='/admin.php?op=ita&asset_id=12#assets','QR return preserved after confirmation');
  await fresh();await p.goto(url('login')+'&asset_id=12');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');await p.locator('#username').fill('admin');await p.locator('#password').fill('QA-only-phase18');await p.locator('button[type=submit]').click();await p.waitForURL('**act=access-context');await fixture({expired:'1'});await state();await confirm('assigned');
  check((await state()).return_id===12&&!(await state()).intro&&!(await state()).full,'expired pending preserves QR but resets authentication workflow');
  check(errors.length===0,'no JS page errors');return{passed:checks.length,scope:'real application/auth/session/DAO over loopback fake SQL; no DB/host'};
 }finally{await c.close();}
}
