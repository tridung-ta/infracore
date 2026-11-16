async(page)=>{
 const browser=page.context().browser(),base='http://127.0.0.1:18767',headers={'X-Local-Review':'mock-only'};let checks=0;
 const ck=(v,m)=>{if(!v)throw Error(m);checks++;};
 for(const capabilities of [false,true])for(const theme of ['command','focus'])for(const width of [1366,768,390]){
  const c=await browser.newContext({viewport:{width,height:900}}),p=await c.newPage(),errors=[];let createdRole=null,createPosts=0;
  p.on('pageerror',e=>errors.push(e.message));
  try{
   await c.request.post(base+'/review/control',{headers,data:{reset:true}});
   await p.addInitScript(theme=>localStorage.setItem('ita.motion',theme==='focus'?'off':'on'),theme);
   await p.route('**/admin.php?*',async route=>{
    const req=route.request(),action=new URL(req.url()).searchParams.get('act');
    if(action==='session-status')return route.fulfill({contentType:'application/json',body:'{"success":true,"data":{"authenticated":true}}'});
    let options={};
    if(action==='user-create'){
     createPosts++;const body=req.postDataJSON();ck(!!req.headers()['x-csrf-token'],'Create has CSRF');
     if(!capabilities){
      ck(['admin_it','system_manager','support_technician'].includes(body.role)&&!('permissions' in body),'Role mode sends selected role without capability grants');
      createdRole=body.role;options={postData:JSON.stringify({...body,permissions:body.role==='admin_it'?['asset.read','scope.store']:['asset.read']})};
     }
    }
    const response=await route.fetch(options);
    if(!(response.headers()['content-type']||'').includes('application/json'))return route.fulfill({response});
    const result=await response.json();
    if(result.data?.user)result.data.user.capabilities_enabled=capabilities;
    if(!capabilities&&action==='users'&&createdRole)for(const row of result.data.rows)if(row.username==='role-created')row.role=createdRole;
    return route.fulfill({response,json:result});
   });
   await p.goto(base+'/#users');await p.locator('#user-create-open').waitFor({state:'visible'});
   ck(await p.locator('html').getAttribute('data-ui-theme')===theme,'Actual theme');
   for(const label of ['Phân quyền MOCK-C','Sửa thông tin MOCK-C','Đặt lại mật khẩu MOCK-C','Xóa quyền ITA của MOCK-C'])ck(await p.getByRole('button',{name:label,exact:true}).isVisible(),'Admin sees '+label+' in both modes');
   await p.locator('#user-create-open').click();
   const createBox=await p.locator('#access-form').boundingBox();ck(createBox.x>=0&&createBox.x+createBox.width<=width+1,'Creation form fits viewport');
   if(capabilities){const group=p.locator('#permission-live-editor details').filter({has:p.locator('input[value="asset.read"]')});if(await group.getAttribute('open')===null)await group.locator('summary').click();await p.locator('#permission-live-editor input[value="asset.read"]').check();await p.locator('#scope-options input[value="10"]').check();}
   else{
    ck(await p.locator('#access-role').isVisible(),'Role selection remains visible');ck(await p.locator('#access-role').inputValue()==='support_technician','Create defaults to support, not Admin');
    const role=width===1366?'admin_it':width===768?'system_manager':'support_technician';await p.locator('#access-role').selectOption(role);
    if(role!=='admin_it')await p.locator('#scope-options input[value="10"]').check();
   }
   for(const [key,value]of Object.entries({username:'role-created',fullname:'Role fixture',email:'role-created@example.invalid',password:'fixture-new-123',confirmation:'fixture-new-123'}))await p.locator('#user-create-'+key).fill(value);
   await p.locator('#access-save').click();await p.locator('#confirm-accept').click();await p.locator('#admin-message').filter({hasText:'Đã tạo tài khoản role-created'}).waitFor();
   ck(createPosts===1,'One creation POST');ck(await p.locator('#user-create-password').inputValue()==='','Create clears password');
   if(!capabilities)ck((await p.locator('#user-rows tr').filter({hasText:'role-created'}).textContent()).includes({admin_it:'Admin IT',system_manager:'Quản lý hệ thống',support_technician:'Hỗ trợ kỹ thuật'}[createdRole]),'Chosen role displayed on readback');
   await p.getByRole('button',{name:'Sửa thông tin MOCK-C',exact:true}).click();await p.locator('#user-profile-form').waitFor({state:'visible'});
   const profileBox=await p.locator('#user-profile-form').boundingBox();ck(profileBox.x>=0&&profileBox.x+profileBox.width<=width+1,'Profile form fits viewport');
   await p.locator('#user-profile-fullname').fill('Admin edit <fixture>');await p.locator('#user-profile-save').click();await p.locator('#confirm-accept').click();await p.locator('#admin-message').filter({hasText:'Đã cập nhật thông tin'}).waitFor();
   ck((await p.locator('#user-rows').textContent()).includes('Admin edit <fixture>')&&await p.locator('#user-rows fixture').count()===0,'Profile readback is text');
   await p.getByRole('button',{name:'Đặt lại mật khẩu MOCK-C',exact:true}).click();await p.locator('#user-password-form').waitFor({state:'visible'});
   const passwordBox=await p.locator('#user-password-form').boundingBox();ck(passwordBox.x>=0&&passwordBox.x+passwordBox.width<=width+1,'Password form fits viewport');
   await p.locator('#user-password-form').screenshot({path:`.tmp/admin-password-${capabilities}-${theme}-${width}.png`});
   for(const [id,value]of Object.entries({'user-password-new':'reset-fixture','user-password-confirm':'reset-fixture','user-password-actor':'MOCK-ONLY'}))await p.locator('#'+id).fill(value);
   await p.locator('#user-password-save').click();await p.locator('#confirm-accept').click();await p.locator('#admin-message').filter({hasText:'Đã đặt lại mật khẩu'}).waitFor();
   ck(await p.locator('#user-password-actor').inputValue()==='','Reset clears actor password');
   await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).click();await p.locator('#confirm-cancel').click();
   ck(await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).count()===1,'Cancel revoke retains access');
   await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).click();await p.locator('#confirm-accept').click();await p.locator('#admin-message').filter({hasText:'Đã xóa quyền truy cập InfraCore của MOCK-C'}).waitFor();
   ck(await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).count()===0,'Successful revoke removes redundant action');
   ck((await p.locator('#user-rows').textContent()).includes('MOCK-C'),'Revoke retains native account');
   const box=await p.locator('#users-panel').boundingBox();ck(box.x>=0&&box.x+box.width<=width+1,'Panel fits viewport');
   await p.screenshot({path:`.tmp/admin-role-${capabilities}-${theme}-${width}.png`});ck(errors.length===0,'No JS exceptions');
  }finally{await c.close();}
 }
 for(const capabilities of [false,true])for(const role of ['system_manager','support_technician']){
  const c=await browser.newContext(),p=await c.newPage();let writes=0;
  p.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/admin.php'))writes++;});
  try{
   await c.request.post(base+'/review/control',{headers,data:{reset:true,role}});
   await p.route('**/admin.php?*',async route=>{
    if(new URL(route.request().url()).searchParams.get('act')==='session-status')return route.fulfill({contentType:'application/json',body:'{"success":true,"data":{"authenticated":true}}'});
    const response=await route.fetch();if(!(response.headers()['content-type']||'').includes('application/json'))return route.fulfill({response});
    const result=await response.json();if(result.data?.user)result.data.user.capabilities_enabled=capabilities;return route.fulfill({response,json:result});
   });
   await p.goto(base+'/#users');await p.waitForFunction(()=>window.itaLiveContext);
   ck(await p.locator('#user-create-open').isHidden(),'Lower role cannot see account creation');
   ck(await p.getByRole('button',{name:/^(Sửa thông tin|Đặt lại mật khẩu|Xóa quyền ITA của|Xóa vĩnh viễn tài khoản)/}).count()===0,'Lower role has no management actions');
   await p.evaluate(()=>document.getElementById('user-create-open').click());
   ck(writes===0&&await p.locator('#access-form').isHidden(),'Forced hidden-button click sends no write');
  }finally{await c.close();}
 }
 return {passed:checks,scope:'Actual UI, 2 permission modes x 2 themes x 3 widths; routed RAM mock, no DB/host'};
}
