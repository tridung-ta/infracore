async(page)=>{
 const browser=page.context().browser(),base='http://127.0.0.1:18767';let checks=0;
 const assert=(v,m)=>{if(!v)throw Error(m);checks++;};
 const headers={'X-Local-Review':'mock-only'};
 for(const legacyDialog of [false,true])for(const capabilities of [false,true])for(const theme of ['command','focus'])for(const width of [1366,768,390]){
  const context=await browser.newContext({viewport:{width,height:900}}),p=await context.newPage();let posts=0,removed=false,fail=false;const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
   await context.request.post(base+'/review/control',{headers,data:{reset:true}});
   await p.addInitScript(theme=>localStorage.setItem('ita.motion',theme==='focus'?'off':'on'),theme);
   if(legacyDialog)await p.route(base+'/',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/<dialog id="user-delete-dialog"[\s\S]*?<\/dialog>/,'')});});
   await p.route('**/admin.php?*',async route=>{
    const req=route.request(),a=new URL(req.url()).searchParams.get('act');
    const reply=(data,status=200,message='')=>route.fulfill({status,contentType:'application/json',body:JSON.stringify({success:status===200,data,message})});
    if(a==='session-status')return reply({authenticated:true});
    if(a==='user-delete-preview')return reply({id:112,username:'MOCK-C',version:'synthetic-version'});
    if(a==='user-delete'){
     posts++;const body=req.postDataJSON();
     assert(body.user_id===112&&body.username==='MOCK-C'&&body.version==='synthetic-version','Exact target/version payload');
     assert(!!req.headers()['x-csrf-token'],'CSRF header present');
     if(body.actor_password!=='MOCK-ONLY')return reply(null,401,'Mật khẩu quản trị xác nhận không đúng.');
     if(fail)return reply(null,503,'Kết quả xóa chưa rõ.');
     removed=true;return reply(null);
    }
    const response=await route.fetch();
    if(!(response.headers()['content-type']||'').includes('application/json'))return route.fulfill({response});
    const result=await response.json();
    if(result.data?.user){result.data.user.capabilities_enabled=capabilities;}
    if(a==='users'&&removed){result.data.rows=result.data.rows.filter(u=>u.id!==112);result.data.total--;}
    return route.fulfill({response,json:result});
   });
   await p.goto(base+'/#users');const button=p.getByRole('button',{name:'Xóa vĩnh viễn tài khoản MOCK-C',exact:true});await button.waitFor();
   assert(await p.locator('html').getAttribute('data-ui-theme')===theme,'Actual theme matches requested variant');
   assert(await p.locator('#user-delete-dialog').count()===1,'Exactly one confirmation dialog with current or cached partial');
   assert(await p.getByRole('button',{name:'Xóa vĩnh viễn tài khoản MOCK-admin',exact:true}).count()===0,'Self deletion not offered');
   await button.click();await p.locator('#user-delete-dialog').waitFor({state:'visible'});
   assert(await p.locator('#user-delete-username').count()===0,'No account-name confirmation field, including cached old HTML');
   assert((await p.locator('#user-delete-target').textContent()).includes('MOCK-C'),'Target account remains visible');
   const bounds=await p.locator('#user-delete-dialog').boundingBox();assert(bounds.x>=0&&bounds.x+bounds.width<=width+1,'Dialog fits viewport');
   await p.screenshot({path:`.tmp/delete-${capabilities}-${theme}-${width}.png`});
   await p.locator('#user-delete-cancel').click();assert(posts===0,'Cancel sends no POST');
   await button.click();await p.locator('#user-delete-password').fill('wrong');await p.locator('#user-delete-submit').click();
   await p.locator('#user-delete-message').filter({hasText:'Mật khẩu quản trị'}).waitFor();assert(p.url().includes('#users'),'Wrong confirmation password keeps admin signed in');
   await p.locator('#user-delete-password').fill('MOCK-ONLY');await p.locator('#user-delete-submit').click();
   await p.locator('#admin-message').filter({hasText:'Đã xóa vĩnh viễn tài khoản MOCK-C thành công.'}).waitFor();
   assert(posts===2&&await button.count()===0,'Exactly one successful removal and row gone');
   assert(await p.locator('#user-delete-password').inputValue()==='','Password cleared after success');
   if(capabilities&&theme==='command'&&width===1366){
    removed=false;fail=true;await p.reload();await button.waitFor();await button.click();
    await p.locator('#user-delete-password').fill('MOCK-ONLY');await p.locator('#user-delete-submit').click();
    await p.locator('#admin-message').filter({hasText:'Kết quả xóa chưa rõ'}).waitFor();
    assert(await button.isDisabled(),'Uncertain result locks retry');
    assert(await p.locator('#user-delete-password').inputValue()==='','Password cleared on server failure');
   }
   assert(errors.length===0,'No JS exceptions');
  }finally{await context.close();}
 }
 // Unproven schema visibility is a preview refusal, never a destructive POST.
 for(const capabilities of [false,true]){
  const deniedContext=await browser.newContext(),deniedPage=await deniedContext.newPage();let writes=0;
  try{
   await deniedContext.request.post(base+'/review/control',{headers,data:{reset:true}});
   deniedPage.on('request',request=>{if(request.method()==='POST'&&request.url().includes('/admin.php'))writes++;});
   await deniedPage.route('**/admin.php?*',async route=>{
    const action=new URL(route.request().url()).searchParams.get('act');
    if(action==='session-status')return route.fulfill({contentType:'application/json',body:'{"success":true,"data":{"authenticated":true}}'});
    if(action==='user-delete-preview')return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Chưa chứng minh được quyền SELECT toàn bộ schema. Chưa xóa tài khoản.'})});
    const response=await route.fetch();if(!(response.headers()['content-type']||'').includes('application/json'))return route.fulfill({response});
    const result=await response.json();if(result.data?.user)result.data.user.capabilities_enabled=capabilities;return route.fulfill({response,json:result});
   });
   await deniedPage.goto(base+'/#users');await deniedPage.getByRole('button',{name:'Xóa vĩnh viễn tài khoản MOCK-C',exact:true}).click();
   await deniedPage.locator('#admin-message').filter({hasText:'Chưa chứng minh được quyền SELECT'}).waitFor();
   assert(writes===0,'Visibility refusal never posts deletion');
   assert(await deniedPage.locator('#user-delete-dialog').isHidden(),'Visibility refusal does not ask for confirmation/password');
   assert(await deniedPage.locator('#user-rows tr').count()===3,'Visibility refusal retains account rows');
  }finally{await deniedContext.close();}
 }
 // Capabilities alone must never reveal the destructive control to a non-admin.
 const c=await browser.newContext(),p=await c.newPage();
 try{
  await c.request.post(base+'/review/control',{headers,data:{reset:true}});await p.goto(base+'/#users');await p.waitForFunction(()=>window.itaLiveContext);
  await p.evaluate(()=>{window.itaLiveContext.user.role='system_manager';location.hash='#audit';dispatchEvent(new CustomEvent('ita:view'));location.hash='#users';dispatchEvent(new CustomEvent('ita:view'));});
  await p.waitForFunction(()=>document.querySelectorAll('#user-rows tr').length>0);await p.waitForTimeout(300);
  assert(await p.getByRole('button',{name:/Xóa vĩnh viễn tài khoản/}).count()===0,'Non-admin with capabilities has no delete button');
 }finally{await c.close();}
 // The real watcher sees a revoked session even with no user interaction.
 const w=await browser.newContext(),tab=await w.newPage();let polls=0;
 try{
  await tab.route('**/admin.php?op=ita&act=session-status',route=>{polls++;return route.fulfill({status:polls===1?503:401,contentType:'application/json',body:'{"success":false}'});});
  await tab.route('**/admin.php?op=ita&act=login',route=>route.fulfill({contentType:'text/html',body:'<h1>Login fixture</h1>'}));
  await tab.goto(base+'/');await tab.waitForURL('**/admin.php?op=ita&act=login');assert(polls===2,'Network/server failure does not log out; later scheduled 401 redirects without interaction');
 }finally{await w.close();}
 return {passed:checks,scope:'Real UI; current/missing dialog x 2 themes x 3 widths x 2 permission modes; routed mock transport, no DB/host'};
}
