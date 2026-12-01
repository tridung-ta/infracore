// PRECONDITIONS (user verifies manually; this test cannot inspect server DB configuration):
// Apache vhost: ITA_DB_HOST=127.0.0.1, ITA_DB_PORT=3307, ITA_DB_NAME=c.schema, capabilities OFF.
// HeidiSQL SELECT DATABASE(),@@port; SELECT id,username,status FROM dc_users ORDER BY id;
// SELECT id FROM ita_departments ORDER BY id; SELECT id,department_id FROM ita_assets ORDER BY id;
// Expected users 900001..900004: test-admin/test-manager-a/test-manager-b/test-support, status1;
// departments1001/1002; assets3001..3006, first3 in1001, last3 in1002; total6.
// Run baseline BEFORE L12, native-inactive AFTER baseline + L11-05a; always restore L11-05b.
// Rerun: import clean post-L10 dump into a NEW schema, update vhost and PRIVATE test copy:
// both c.schema and the hardcoded schema guard below, plus ack containing the new schema.
// Obtain a new explicit user confirmation; never DROP/reset the old schema. See SQL manual README.
async page => {
 'use strict';
 // PREPARED ONLY. User copies this file outside Git/webroot and fills test-only values.
 // Never run automatically: login and mutations write the dedicated LOCAL application DB.
 const c={origin:'https://infracore.test',schema:'infracore_local_uat',
  ack:'',localOnly:false,noTunnel:false,freshSixAssetFixture:false,allowFixtureWrites:false,
  capabilitiesMode:'off',phase:'baseline',password:'<<MAT_KHAU_TEST_GIA>>'};
 if(c.origin!=='https://infracore.test'||c.schema!=='infracore_local_uat'
  ||c.ack!==`Tôi tự chạy SQL và cho phép browser ghi fixture local ${c.schema}`
  ||!c.localOnly||!c.noTunnel||!c.freshSixAssetFixture||!c.allowFixtureWrites
  ||c.capabilitiesMode!=='off'||!['baseline','native-inactive'].includes(c.phase)
  ||c.password.includes('<<')||c.password.length<12||c.password.length>64)
  throw new Error('PREPARED ONLY: user must explicitly configure fresh LOCAL fixture and test password; no request sent.');
 const browser=page.context().browser(),contexts=[],results=[],errors=[];
 const check=(ok,name)=>{if(!ok)throw new Error(name);results.push(name);};
 const url=(act='',query='')=>`${c.origin}/admin.php?op=ita${act?'&act='+act:''}${query}`;
 async function context(){
  const ctx=await browser.newContext({viewport:{width:1366,height:1000},ignoreHTTPSErrors:false,serviceWorkers:'block'});
  contexts.push(ctx);
  // Browser-page guard only; API requests below are constructed with the fixed local origin.
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===c.origin?route.continue():route.abort());
  return ctx;
 }
 async function account(identity){
  const ctx=await context(),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url('login'));await p.locator('#username').fill(identity);await p.locator('#password').fill(c.password);
  await p.locator('.login-submit').click();await p.locator('body[data-mode=live]').waitFor();
  await p.locator('[data-view=assets]').click();
  await p.waitForFunction(()=>!!window.itaLiveContext);await p.locator('#asset-rows tr').first().waitFor();
  return {ctx,p,csrf:await p.locator('meta[name=ita-csrf]').getAttribute('content')};
 }
 const get=(actor,act,q='')=>actor.ctx.request.get(url(act,q),{maxRedirects:0});
 const post=(actor,act,body,csrf=actor.csrf)=>actor.ctx.request.post(url(act),{headers:{'X-CSRF-Token':csrf},data:body,maxRedirects:0});
 async function data(actor,q=''){const r=await get(actor,'data',q);check(r.status()===200,'Data endpoint succeeds');return (await r.json()).data;}
 async function rejectedLogin(identity){
  const ctx=await context(),p=await ctx.newPage();await p.goto(url('login'));
  const token=await p.locator('[name=csrf_token]').inputValue();
  return (await ctx.request.post(url('login'),{form:{username:identity,password:c.password,csrf_token:token},maxRedirects:0})).status();
 }
 try {
  if(c.phase==='native-inactive') {
   // User must run L11-05a first, then L11-05b in finally after this phase.
   check(await rejectedLogin('test-support')===401,'Native-inactive test-support login denied401');
   return {phase:c.phase,checks:results.length,results,restoreRequired:'User must run L11-05b and verify native status1. SQL was not executed by browser.'};
  }
  const anon=await context();
  check((await anon.request.get(url('data'),{maxRedirects:0})).status()===401,'Anonymous data denied401');
  const redirect=await anon.request.get(url(),{maxRedirects:0});
  check(redirect.status()===303&&(await redirect.headerValue('location')).includes('act=login'),'Anonymous shell redirects303 to login');
  const admin=await account('test-admin'),managerA=await account('test-manager-a'),managerB=await account('test-manager-b'),support=await account('test-support');
  const aggregate=await data(admin);
  check(aggregate.summary.total===6&&aggregate.assets.length===5&&aggregate.pagination.total===6,'Admin total6/page5 real server pagination');
  check(aggregate.user.role==='admin_it'&&!aggregate.user.capabilities_enabled,'Role fallback mode required, never silently adapt to capabilities');
  check(await admin.p.locator('[data-view=users]').isVisible(),'Admin navigation visible');
  const cookie=(await admin.ctx.cookies(c.origin)).find(x=>x.name==='ITA_SESSION');
  check(cookie?.httpOnly&&cookie.secure&&cookie.sameSite==='Lax','HTTPS session Secure/HttpOnly/SameSite');
  for(const [actor,dept] of [[managerA,1001],[managerB,1002],[support,1001]]){
   const scoped=await data(actor,'&store_id=2');
   check(scoped.summary.total===3&&scoped.departments.length===1&&String(scoped.departments[0].value)===String(dept),'Scoped total3 and forged store ignored');
   check((await get(actor,'users')).status()===403,'Non-admin user listing denied403');
   check((await get(actor,'audit')).status()===403,'Non-admin audit denied403');
   check(!(await actor.p.locator('[data-view=users]').isVisible()),'Non-admin admin navigation hidden');
  }
  for(const [actor,id] of [[managerA,3004],[managerB,3001],[support,3004]])
   check((await get(actor,'asset','&id='+id)).status()===403,'Existing asset outside department denied403');
  check((await get(managerA,'asset','&id=3001')).status()===200,'In-scope asset allowed');
  check((await get(admin,'asset','&id=999999')).status()===404,'Nonexistent asset404, not mislabelled a cross-store-row proof');
  check((await get(admin,'data','&department_id[]=1001')).status()===422,'Array filter rejected422');
  check((await get(admin,'data','&q=%25')).status()===200,'Literal wildcard safe search accepted');
  const access={user_id:900004,role:'system_manager',enabled:true,department_ids:[1002]};
  check((await post(admin,'access',access,'invalid')).status()===403,'Access mutation CSRF required403');
  check((await post(support,'access',access)).status()===403,'Support cannot grant access403');
  check((await post(admin,'access',{...access,department_ids:[999999]})).status()===422,'Invalid scope rejected422');
  check((await post(admin,'access',{user_id:900001,role:'support_technician',enabled:true,department_ids:[1001]})).status()===409,'Last active admin protected409');
  const auditBefore=(await (await get(admin,'audit','&action=user.access_update')).json()).data.total;
  check(auditBefore===0,'Fresh fixture access audit baseline0; do not rerun/reset SQL to force this');

  // UI payload contract + real optimistic version checks; keep the asset count exactly six.
  const original=(await (await get(admin,'asset','&id=3001')).json()).data;
  await admin.p.locator('#asset-search').fill('TEST-3001');await admin.p.locator('#asset-search').press('Enter');
  const row=admin.p.locator('#asset-rows tr').filter({hasText:'TEST-3001'});await row.waitFor();
  await row.locator('button').first().click();await admin.p.locator('#asset-dialog').waitFor({state:'visible'});
  await admin.p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();
  await admin.p.locator('#edit-name').fill('TEST Browser version 3001');
  check(await admin.p.locator('#edit-department_id').evaluate(n=>!n.tomselect),'Short department select stays native at threshold8');
  check(await admin.p.locator('#edit-category_id').evaluate(n=>!n.tomselect),'Five-category select stays native at threshold8');
  const form=await admin.p.locator('#asset-edit-form').evaluate(n=>Object.fromEntries(new FormData(n)));
  const responsePromise=admin.p.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).searchParams.get('act')==='asset-save');
  await admin.p.locator('#asset-editor-save').click();const saveResponse=await responsePromise;
  check(saveResponse.status()===200,'UI asset update200');
  const payload=saveResponse.request().postDataJSON(),expected={...form,operation:'update',id:original.id,version:original.version};
  const stable=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
  check(stable(payload)===stable(expected),'UI payload exactly preserves FormData plus operation/id/version');
  check((await saveResponse.request().allHeaders())['x-csrf-token']===admin.csrf,'UI sends session CSRF header unchanged');
  check(typeof payload.version==='string'&&payload.version.length===64,'Real asset version is present, not fixture v1');
  check((await post(admin,'asset-save',{...payload,name:'STALE rejected'})).status()===409,'Stale version rejected409');
  check((await post(admin,'asset-save',payload,'bad')).status()===403,'Asset mutation bad CSRF403');
  check((await post(support,'asset-save',payload)).status()===403,'Support field editing denied403');
  const fresh=(await (await get(admin,'asset','&id=3001')).json()).data;
  check(fresh.name==='TEST Browser version 3001'&&fresh.version!==original.version,'Saved data/version read back, failures did not overwrite');
  const restore={...payload,name:original.fields.name,version:fresh.version,store_id:2};
  check((await post(admin,'asset-save',restore)).status()===200,'Restore synthetic asset name with fresh version');
  const restored=(await (await get(admin,'asset','&id=3001')).json()).data;
  check(restored.name===original.fields.name&&Number(restored.fields.store_id)===1,'Forged store payload cannot move asset store');
  check((await data(admin)).summary.total===6,'Asset update keeps six-asset fixture');

  check((await post(admin,'access',{user_id:900004,role:'support_technician',enabled:false,department_ids:[1001]})).status()===200,'Disable existing ITA mapping succeeds');
  check((await get(support,'data')).status()===401,'Old support session invalid after mapping revoke');
  check(await rejectedLogin('test-support')===401,'Disabled mapping cannot log in');
  check((await post(admin,'access',access)).status()===200,'Grant existing account new role/scope succeeds');
  const granted=await account('test-support');
  check((await data(granted)).summary.total===3,'Regranted account gets scoped total3');
  check((await get(granted,'asset','&id=3004')).status()===200&&(await get(granted,'asset','&id=3001')).status()===403,'Persisted scopeB enforced after regrant');
  check((await post(admin,'access',{user_id:900002,role:'system_manager',enabled:true,department_ids:[1002]})).status()===200,'Change managerA scope succeeds');
  check((await get(managerA,'data')).status()===401,'Old manager session invalidated by permission revision');
  await admin.p.locator('[data-view=users]').click();await admin.p.locator('#user-rows tr').first().waitFor();
  await admin.p.getByRole('button',{name:'Phân quyền test-support',exact:true}).click();await admin.p.locator('#access-form').waitFor({state:'visible'});
  check(await admin.p.locator('#scope-options input:checked').count()===1,'Access editor reflects persisted single scope');
  check((await post(admin,'access',{user_id:900002,role:'system_manager',enabled:true,department_ids:[1001]})).status()===200,'Restore managerA scopeA through app');
  check((await post(admin,'access',{user_id:900004,role:'support_technician',enabled:true,department_ids:[1001]})).status()===200,'Restore support role/scopeA through app');
  const audit=(await (await get(admin,'audit','&action=user.access_update')).json()).data;
  check(audit.total===5&&audit.rows.length===5&&audit.rows.every(r=>Number(r.user_id)===900001),'All five successful access changes have actor audit; failures no success audit');
  check(!JSON.stringify(audit).includes(c.password),'Password absent from audit response');
  await admin.p.goto(url());await admin.p.locator('body[data-mode=live]').waitFor();
  await admin.p.locator('#quick-guide-open').click();await admin.p.waitForFunction(()=>document.getElementById('quick-guide-slides').swiper?.keyboard.enabled);
  await admin.p.keyboard.press('ArrowRight');await admin.p.waitForFunction(()=>document.getElementById('quick-guide-slides').swiper.activeIndex===1);
  await admin.p.keyboard.press('Escape');await admin.p.locator('#ita-quick-guide').waitFor({state:'hidden'});
  check(await admin.p.locator('#quick-guide-slides').evaluate(n=>!n.swiper),'Real shell guide closes/destroys instance');
  const restoredSupport=await account('test-support');
  for(const width of [1366,768,390]){
   await restoredSupport.p.setViewportSize({width,height:1000});
   check(await restoredSupport.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Live bounds '+width);
  }
  check((await get(admin,'logout')).status()===405,'Logout cannot GET405');
  check((await admin.ctx.request.post(url('logout'),{form:{csrf_token:'invalid'},maxRedirects:0})).status()===403,'Logout CSRF required403');
  await admin.ctx.request.post(url('logout'),{form:{csrf_token:admin.csrf},maxRedirects:0});
  check((await get(admin,'data')).status()===401,'Logout revokes session');
  const denied=await context(),p=await denied.newPage();await p.goto(url('login'));const token=await p.locator('[name=csrf_token]').inputValue();
  check((await denied.request.post(url('login'),{form:{username:'test-admin',password:'wrong',csrf_token:'bad'},maxRedirects:0})).status()===403,'Login CSRF required403');
  for(let i=0;i<5;i++)check((await denied.request.post(url('login'),{form:{username:'test-unknown-local',password:'wrong',csrf_token:token},maxRedirects:0})).status()===401,'Invalid attempt '+(i+1)+' denied401');
  check((await denied.request.post(url('login'),{form:{username:'test-unknown-local',password:'wrong',csrf_token:token},maxRedirects:0})).status()===429,'Shared login rate limit429');
  check(errors.length===0,'No JavaScript runtime errors');
  return {phase:c.phase,status:'PASS_BASELINE_ONLY',checks:results.length,results,scope:'Real LOCAL DB fixture, user-run only; no SQL in test',
   pendingCases:['Native inactive requires separate phase plus user SQL L11-05a/05b.','No existing cross-store/unassigned asset in the strict six-asset fixture: not claimed by a nonexistent404.','Long-list Tom Select positive case needs a separately reviewed >8-option fixture.'],
   sideEffects:'Login native upgrade/last_login; asset name restored with new version/audit; five access writes restored scopes with new revisions; failed-login limiter persists. Not a pristine fixture or safe automatic rerun.'};
 }finally{for(const ctx of contexts)await ctx.close();}
}
