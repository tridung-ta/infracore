async (page) => {
 const browser=page.context().browser(),results=[],errors=[];
 const check=(value,label)=>{if(!value)throw new Error(label);results.push(label);};
 async function scenario(role){
  const context=await browser.newContext({viewport:{width:1366,height:1000}}),p=await context.newPage();
  const posts=[],queries=[];let rejectSave=false,categoryFailure=false;
  let categories=Array.from({length:9},(_,i)=>({id:i+2,code:'PC'+i,name:i===0?'Máy tính':'Loại QA '+i,status:'active',version:'c1'}));
  let fields={id:7,asset_code:'QA-7',name:'Thiết bị <script> QA',category_id:2,department_id:10,brand:'QA',model:'',serial_no:'',specs:'QA',os:'',purchase_date:'2026-10-01',purchase_price:'0.00',warranty_end:'2027-10-01',vendor:'',location:'QA',status_reason:''};
  let asset={id:7,code:fields.asset_code,name:fields.name,serial:'QA',category:'Máy tính',department:'QA Department',status:'in_use',warranty:'01/10/2027',specs:'QA',location:'QA',fields,version:'v1',history:[],history_has_more:false};
  const json=(route,data,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
  await context.route('**/*',async route=>{
   const request=route.request(),url=new URL(request.url());
   if(url.hostname!=='127.0.0.1')return route.abort();
   if(request.isNavigationRequest()){
    const response=await route.fetch();const html=(await response.text()).replace('data-mode="mock"','data-mode="live"');
    return route.fulfill({response,body:html});
   }
   if(url.pathname!=='/admin.php')return route.continue();
   const action=url.searchParams.get('act');
   if(action==='categories')return categoryFailure?json(route,{success:false,message:'QA category unavailable'},503):json(route,{success:true,data:url.searchParams.get('paged')==='1'?{rows:categories,page:1,total:categories.length,per_page:20}:categories});
   if(action==='asset')return json(route,{success:true,data:asset});
   if(action==='data'){
    queries.push(Object.fromEntries(url.searchParams));
    return json(route,{success:true,data:{assets:[asset],departments:Array.from({length:9},(_,i)=>({value:String(i+10),label:'QA Department '+i})),pagination:{page:1,per_page:5,total:1},user:{id:111,role,display_name:'QA',role_label:role},summary:{total:1,by_status:{in_use:1,maintenance:0,broken:0,retired:0},by_department:[{department:'QA Department',count:1}],alerts:[],alerts_total:0}}});
   }
   if(action==='asset-save'){
    const body=request.postDataJSON();posts.push(body);
    if(rejectSave)return json(route,{success:false,message:'Mã tài sản đã tồn tại.'},409);
    asset={...asset,version:'v'+(posts.length+1),history:[{id:1,user_id:111,action:'asset.'+body.operation,before_json:null,after_json:JSON.stringify({name:body.name||asset.name}),created_at:'2026-10-19 01:00:00'}]};
    if(['create','update'].includes(body.operation)){
     fields={...fields,...body,category_id:Number(body.category_id),department_id:Number(body.department_id)};
     asset={...asset,name:fields.name,code:fields.asset_code,fields};
    }
    if(body.operation==='status')asset.status=body.status;
    return json(route,{success:true,data:{id:7}});
   }
   if(action==='category-save'){
    const body=request.postDataJSON();categories=[{...categories[0],...body,id:2,version:'c2'}];
    return json(route,{success:true,data:{id:2}});
   }
   return json(route,{success:false,message:'Unexpected mock API'},404);
  });
  p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{localStorage.setItem('ita.redesign','a');localStorage.setItem('ita.motion','on');});await p.goto('http://127.0.0.1:18768/#assets');
  await p.locator('#asset-rows tr').first().waitFor();await p.waitForFunction(()=>!!window.itaLiveContext);
  return {p,context,posts,queries,reject:value=>rejectSave=value,inactive:()=>categories[0].status='inactive',failCategories:()=>categoryFailure=true};
 }
 async function details(p){await p.locator('#asset-rows button').first().click();await p.locator('#asset-dialog').waitFor({state:'visible'});}
 async function saved(p){await p.waitForFunction(()=>!document.getElementById('asset-editor').open);await p.locator('#asset-result').filter({hasText:'Đã lưu'}).waitFor();}
 const admin=await scenario('admin_it');
 try{
  const p=admin.p;
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:1000});await p.getByRole('button',{name:'Thêm tài sản',exact:true}).click();
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Page no overflow ${width}`);
   check(await p.locator('#asset-editor').evaluate(n=>n.getBoundingClientRect().width<=innerWidth),`Editor fits ${width}`);
   await p.locator('#edit-asset_code').fill('QA-NEW');await p.locator('#edit-name').fill('QA <img src=x onerror=alert(1)>');
   await p.locator('#edit-category_id-ts-control').fill('Máy tính');await p.locator('#edit-category_id-ts-dropdown [data-value="2"]').click();
   await p.locator('#edit-department_id-ts-control').fill('QA Department 0');await p.locator('#edit-department_id-ts-dropdown [data-value="10"]').click();await p.locator('#edit-purchase_price').fill('0.00');
   if(width===390)await p.screenshot({path:'.tmp/phase15-build/asset-editor-390.png'});
   await p.locator('#asset-editor-save').click();await saved(p);
   const body=admin.posts.at(-1);check(body.operation==='create'&&body.department_id==='10'&&body.purchase_price==='0.00',`Create form payload ${width}: ${JSON.stringify({operation:body.operation,department_id:body.department_id,purchase_price:body.purchase_price})}`);
  }
  await p.setViewportSize({width:1366,height:1000});await details(p);
  check(await p.locator('#asset-details img').count()===0,'Detail renders untrusted name as text');
  await p.getByRole('tab',{name:'Lịch sử',exact:true}).click();check(await p.locator('.asset-history-entry').count()===1&&await p.locator('.asset-history').isVisible(),'Asset history tab rendered');
  await p.locator('.asset-history-entry>summary').click();
  check((await p.locator('.asset-history-entry>summary').textContent()).includes('Thêm tài sản')&&await p.locator('.asset-history-entry .audit-change-table').isVisible(),'History event uses readable action and comparison');
  check(!await p.locator('.asset-history-raw').evaluate(n=>n.open),'Raw JSON remains available but collapsed');
  for(const theme of ['command','focus'])for(const width of [1366,390]){
   await p.setViewportSize({width,height:1000});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);await p.waitForTimeout(350);
   check(await p.locator('.asset-history-entry .audit-change-table').evaluate(n=>{const r=n.getBoundingClientRect(),d=document.getElementById('asset-dialog').getBoundingClientRect();return r.left>=d.left&&r.right<=d.right+1;}),'History comparison fits '+theme+' '+width);
   await p.screenshot({path:'.tmp/asset-history-'+theme+'-'+width+'.png'});
  }
  await p.setViewportSize({width:1366,height:1000});await p.evaluate(()=>ItaMotion.setEnabled(true));
  await p.getByRole('tab',{name:'Thông tin',exact:true}).click();
  await p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();
  const reviewOriginal=await p.locator('#edit-location').inputValue(),reviewWrites=admin.posts.length;
  await p.locator('#asset-edit-review>summary').click();
  await p.waitForFunction(()=>document.getElementById('asset-edit-review-content').textContent.length>0);
  check((await p.locator('#asset-edit-review-content').textContent()).includes('không có thay đổi'),'Unchanged editor review reports no changes');
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:1000});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
   const proposed='QA '+theme+' '+width+' <img src=x>';
   await p.locator('#edit-location').fill(proposed);
   check(await p.locator('#asset-edit-review-content tbody tr').count()===1&&(await p.locator('#asset-edit-review-content').textContent()).includes(proposed),'Live edit review shows changed location '+theme+' '+width);
   check(await p.locator('#asset-edit-review-content img').count()===0&&await p.locator('#asset-edit-review-content table').evaluate(n=>{const r=n.getBoundingClientRect(),d=document.getElementById('asset-editor').getBoundingClientRect();return r.left>=d.left&&r.right<=d.right+1;}),'Review is escaped and fits '+theme+' '+width);
   await p.locator('#asset-edit-review').scrollIntoViewIfNeeded();await p.screenshot({path:'.tmp/asset-review-'+theme+'-'+width+'.png'});
  }
  check(admin.posts.length===reviewWrites,'Reviewing changes never writes data');
  await p.locator('#edit-location').fill(reviewOriginal);await p.locator('#asset-editor-cancel').click();
  await details(p);await p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();
  check(!await p.locator('#asset-edit-review').evaluate(n=>n.open),'Review resets when reopening editor');
  await p.setViewportSize({width:1366,height:1000});await p.evaluate(()=>ItaMotion.setEnabled(true));
  const beforeDiscard=admin.posts.length;
  await p.locator('#edit-location').fill('QA unsaved location');
  await p.locator('#asset-editor-cancel').click();
  await p.locator('#confirm-dialog').waitFor({state:'visible',timeout:3000});
  await p.locator('#confirm-cancel').click();
  check(await p.locator('#asset-editor').isVisible()&&await p.locator('#edit-location').inputValue()==='QA unsaved location','Cancel discard keeps unsaved fields');
  await p.keyboard.press('Escape');await p.locator('#confirm-accept').click();
  await p.locator('#asset-editor').waitFor({state:'hidden'});
  check(admin.posts.length===beforeDiscard,'Confirmed discard makes no write request');
  await details(p);await p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();
  await p.locator('#edit-location').fill('New location');await p.locator('#asset-editor-save').click();await saved(p);
  check(admin.posts.at(-1).operation==='update'&&admin.posts.at(-1).version.startsWith('v'),'Edit includes record version');
  admin.inactive();await details(p);await p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();
  check(await p.locator('#edit-category_id').inputValue()==='2','Current inactive category preserved on edit');await p.locator('#asset-editor-cancel').click();
  await p.getByRole('button',{name:'Thêm tài sản',exact:true}).click();
  await p.locator('#asset-editor').waitFor({state:'visible'});
  check(await p.locator('#edit-category_id option[value="2"]').count()===0,'Inactive category excluded from create');await p.locator('#asset-editor-cancel').click();
  await details(p);await p.getByRole('button',{name:'Đổi trạng thái',exact:true}).click();await p.locator('#edit-reason').fill('QA maintenance');
  const beforeStatus=admin.posts.length;await p.locator('#asset-editor-save').click();
  check(admin.posts.length===beforeStatus&&await p.locator('#edit-status').evaluate(n=>!n.checkValidity()),'Empty status blocked before API request');
  await p.locator('#edit-status').selectOption('maintenance');await p.locator('#asset-edit-review>summary').click();
  await p.waitForFunction(()=>document.querySelector('#asset-edit-review-content table'));
  check((await p.locator('#asset-edit-review-content').textContent()).includes('Đang sử dụng')&&(await p.locator('#asset-edit-review-content').textContent()).includes('Bảo trì'),'Status review compares real current and proposed status');
  await p.locator('#asset-editor-save').click();await saved(p);
  check(admin.posts.at(-1).operation==='status'&&admin.posts.at(-1).reason==='QA maintenance','Status form submits reason');
  admin.reject(true);await details(p);await p.getByRole('button',{name:'Ghi chú',exact:true}).click();await p.locator('#edit-reason').fill('QA note');await p.locator('#asset-editor-save').click();
  await p.locator('#asset-edit-message').filter({hasText:'Mã tài sản đã tồn tại'}).waitFor();check(await p.locator('#asset-editor').isVisible()&&await p.locator('#asset-editor-save').isEnabled(),'Server error stays visible with retry enabled');
  check(await p.locator('#edit-reason').inputValue()==='QA note','Rejected save preserves entered note');
  await p.locator('#asset-editor-cancel').click();await p.locator('#confirm-accept').click();admin.reject(false);
  await details(p);await p.getByRole('button',{name:'Xóa mềm',exact:true}).click();await p.locator('#edit-reason').fill('QA delete');await p.locator('#asset-editor-save').click();await p.locator('#confirm-cancel').click();check(await p.locator('#asset-editor').isVisible(),'Delete cancel preserves editor');
  await p.locator('#asset-editor-save').click();await p.locator('#confirm-accept').click();await saved(p);check(admin.posts.at(-1).operation==='delete','Confirmed soft delete submits');
  const advancedResponse=p.waitForResponse(response=>{const u=new URL(response.url());return u.pathname==='/admin.php'&&u.searchParams.get('act')==='data'&&u.searchParams.get('category_id')==='2'&&u.searchParams.get('purchase_year')==='2026';}).catch(async error=>{throw new Error(error.message+'; queries='+JSON.stringify(admin.queries.slice(-5))+'; values='+JSON.stringify(await p.evaluate(()=>({category:document.getElementById('filter-category_id').value,year:document.getElementById('filter-purchase_year').value}))));});
  await p.locator('#filter-category_id-ts-control').fill('Máy tính');await p.locator('#filter-category_id-ts-dropdown [data-value="2"]').click();await p.locator('#filter-purchase_year').fill('2026');await p.locator('#filter-purchase_year').dispatchEvent('change');await advancedResponse;
  check(admin.queries.some(q=>q.category_id==='2'&&q.purchase_year==='2026'),'Advanced filters sent to API '+JSON.stringify(admin.queries.slice(-3)));
  check(await p.locator('.asset-filter-summary').isVisible()&&await p.locator('.asset-filter-list button').count()===2,'Selected category and year are summarized');
  await p.getByRole('button',{name:'Bỏ lọc Năm mua: 2026',exact:true}).focus();await p.keyboard.press('Enter');await p.waitForTimeout(350);
  check(admin.queries.at(-1).category_id==='2'&&!admin.queries.at(-1).purchase_year,'Removing year preserves category query');
  check(await p.locator('#filter-purchase_year').evaluate(n=>document.activeElement===n),'Removing filter returns focus to its input');
  await p.getByRole('button',{name:/^Bỏ lọc Loại tài sản:/}).click();await p.waitForTimeout(350);
  check(!admin.queries.at(-1).category_id&&await p.locator('#filter-category_id').inputValue()==='','Removing category clears source select and payload');
  check(await p.locator('#filter-category_id + .ts-wrapper .item').textContent()==='Tất cả loại','Cleared category retains all-types label');
  check(await p.locator('#filter-category_id-ts-control').evaluate(n=>document.activeElement===n),'Category focus survives response refresh');
  await p.locator('#department-filter-ts-control').fill('QA Department 0');await p.locator('#department-filter-ts-dropdown [data-value="10"]').click();
  await p.getByRole('button',{name:/^Bỏ lọc Bộ phận:/}).click();await p.waitForTimeout(600);
  check(await p.locator('#department-filter-ts-control').evaluate(n=>document.activeElement===n),'Department focus survives response refresh');
  await p.locator('#asset-search').fill('<img src=x onerror=alert(1)> QA '+ 'x'.repeat(60));
  await p.setViewportSize({width:390,height:900});
  check(await p.locator('.asset-filter-summary img').count()===0&&await p.locator('.asset-filter-list button').evaluate(n=>n.getBoundingClientRect().right<=innerWidth+1),'Long untrusted search label is safe and fits mobile');
  check(await p.locator('.asset-extra-filters').evaluate(n=>{const r=n.getBoundingClientRect();return [...n.querySelectorAll('input,select')].filter(e=>!e.classList.contains('ts-hidden-accessible')&&!e.closest('.ts-control')).every(e=>{const v=e.getBoundingClientRect();return v.left>=r.left&&v.right<=r.right+1;});}),'Advanced filter fields stay inside their mobile frame');
  await p.locator('#filter-form button[type=reset]').click();await p.waitForTimeout(350);
  check(await p.locator('.asset-filter-summary').isHidden()&&admin.queries.at(-1).q==='','Reset clears summary and query');
  await p.setViewportSize({width:390,height:900});
  await p.getByRole('button',{name:'Thêm tài sản',exact:true}).click();
  const beforeMobileDiscard=admin.posts.length;
  await p.locator('#edit-name').fill('QA mobile draft');await p.locator('#asset-editor-close').click();
  await p.locator('#confirm-dialog').waitFor({state:'visible'});
  check(await p.locator('#confirm-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;}),'Discard confirmation fits mobile');
  await p.keyboard.press('Escape');
  check(await p.locator('#edit-name').inputValue()==='QA mobile draft'&&await p.locator('#asset-editor').isVisible(),'Escape from confirmation retains mobile draft');
  await p.locator('#edit-name').fill('');await p.locator('#asset-editor-cancel').click();
  await p.locator('#asset-editor').waitFor({state:'hidden'});
  check(await p.locator('#confirm-dialog').isHidden()&&admin.posts.length===beforeMobileDiscard,'Restoring original values closes without confirmation or write');
  await p.setViewportSize({width:1366,height:1000});
  await p.getByRole('button',{name:'Quản lý loại tài sản',exact:true}).click();await p.locator('#category-list button').first().click();await p.locator('#category-name').fill('QA Category');await p.locator('#category-save').click();await p.locator('#category-message').filter({hasText:'Đã lưu'}).waitFor();
  check(await p.locator('#category-list').textContent().then(t=>t.includes('QA Category')),'Category submit refreshes list');
 }finally{await admin.context.close();}
 for(const role of ['system_manager','support_technician']){
  const session=await scenario(role);try{
   const p=session.p;check(await p.getByRole('button',{name:'Quản lý loại tài sản',exact:true}).isHidden(),`${role} category manager hidden`);
   await details(p);check(await p.getByRole('button',{name:'Xóa mềm',exact:true}).count()===0,`${role} delete action absent`);
   if(role==='support_technician'){
    check(await p.getByRole('button',{name:'Sửa thông tin',exact:true}).count()===0,'Support general edit absent');
    session.failCategories();
    await p.getByRole('button',{name:'Đổi trạng thái',exact:true}).click();await p.locator('#asset-editor').waitFor({state:'visible'});check(await p.locator('#edit-status option[value=retired]').count()===0,'Support retired action absent');await p.locator('#asset-editor-cancel').click();
    await details(p);await p.getByRole('button',{name:'Ghi chú',exact:true}).click();await p.locator('#asset-editor').waitFor({state:'visible'});
    await p.locator('#edit-reason').fill('QA note without categories');await p.locator('#asset-editor-save').click();await saved(p);
    check(session.posts.at(-1).operation==='note','Support note works without loading category API');
   }else{
    await p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();await p.locator('#asset-editor').waitFor({state:'visible'});check(await p.locator('#edit-department_id option[value="10"]').count()===1,'Manager edit department comes from scoped API');await p.locator('#asset-editor-cancel').click();
   }
  }finally{await session.context.close();}
 }
 check(errors.length===0,'No JS runtime errors');return {result:'PASS',checks:results.length,results,scope:'Browser with mocked APIs only; no DB/host'};
}
