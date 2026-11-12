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
  p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:18767/#assets');
  await p.locator('#asset-rows tr').first().waitFor();await p.waitForFunction(()=>!!window.itaLiveContext);
  return {p,context,posts,queries,reject:value=>rejectSave=value,inactive:()=>categories[0].status='inactive',failCategories:()=>categoryFailure=true};
 }
 async function details(p){await p.locator('#asset-rows button').first().click();await p.locator('#asset-dialog').waitFor({state:'visible'});}
 async function saved(p){await p.waitForFunction(()=>!document.getElementById('asset-editor').open);await p.locator('#asset-result').filter({hasText:'Đã lưu'}).waitFor();}
 const admin=await scenario('admin_it');
 try{
  const p=admin.p;await details(p);
  await p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();
  await p.locator('#edit-location').fill('QA feedback visibility');
  // A record editor may remain open while its originating view is hidden.
  await p.evaluate(()=>{document.getElementById('assets-panel').hidden=true;});
  await p.locator('#asset-editor-save').click();
  await p.waitForFunction(()=>!document.getElementById('asset-editor').open);
  check(await p.locator('#asset-result').isVisible(),'Saved asset feedback remains visible outside hidden originating panel');
  check((await p.locator('#asset-result').textContent()).includes('Đã lưu'),'Actual save success is announced');
  check(admin.posts.at(-1).version==='v1'&&admin.posts.at(-1).operation==='update','Update version/payload unchanged');
  await p.waitForFunction(()=>document.getElementById('operation-history-list').textContent.includes('Đã lưu thay đổi tài sản.'));
  check(true,'Real mocked save success reaches topbar history');
  await p.evaluate(()=>document.getElementById('assets-panel').hidden=false);await details(p);await p.getByRole('button',{name:'Sửa thông tin',exact:true}).click();
  admin.reject(true);await p.locator('#edit-location').fill('QA failed feedback');await p.locator('#asset-editor-save').click();
  await p.locator('#asset-edit-message').filter({hasText:'Mã tài sản đã tồn tại.'}).waitFor();
  await p.waitForFunction(()=>document.getElementById('operation-history-list').textContent.includes('Mã tài sản đã tồn tại.'));
  check(await p.locator('#asset-editor').evaluate(n=>n.open),'Rejected save preserves editor');
  check(await p.locator('#toast').getAttribute('data-state')==='error','Actual mocked409 reaches topbar as error');
  return {checks:results.length,results,scope:'Actual UI/API mock, hidden originating panel; no DB/host'};
 }finally{await admin.context.close();}
}
