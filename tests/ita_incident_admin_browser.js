async(page)=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];const check=(ok,text)=>{if(!ok)throw Error(text);checks.push(text);};p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.itaLiveContext={user:{role:'admin_it'}};window.ItaPolicy={can:(key,fallback)=>fallback};window.qaWrites=[];
  window.ItaAdmin={api:async(action,query,payload)=>{if(payload){window.qaWrites.push({action,payload});if(action==='incident-label')return {path:'/admin.php?op=ita&act=incident-report#'+'a'.repeat(32),code:'QA7',name:'Máy thử'};window.qaAccepted=true;return {ticket_id:88};}return {page:1,total:1,per_page:20,rows:[{id:1,receipt:'SC-MOCK',asset_id:7,asset_code:'QA7',issue:'Lỗi <script>alert(1)</script>',reporter_name:'QA',contact:'Máy nhánh 123',state:window.qaAccepted?'accepted':'new',revision:1,ticket_id:window.qaAccepted?88:null}]};}};
 });
 await p.route('**/incident-admin',route=>route.fulfill({path:'D:/InfraCore/.tmp/p17-admin.html',contentType:'text/html; charset=utf-8'}));
 try{
  await p.goto('http://127.0.0.1:18771/incident-admin#inventory');await p.waitForFunction(()=>typeof window.ItaQr!=='undefined');await p.evaluate(()=>dispatchEvent(new Event('ita:data')));await p.locator('#incident-rows article').waitFor();
  check(await p.getByText('Lỗi <script>alert(1)</script>',{exact:true}).isVisible(),'Issue literal');check(await p.locator('#incident-rows script').count()===0,'No script injection');
  await p.locator('#incident-label-id').fill('7');p.once('dialog',d=>d.dismiss());await p.getByRole('button',{name:'Cấp tem báo sự cố mới',exact:true}).click();check(await p.evaluate(()=>qaWrites.length===0),'Cancel label no write');
  p.once('dialog',d=>d.accept());await p.getByRole('button',{name:'Cấp tem báo sự cố mới',exact:true}).click();await p.locator('#incident-new-label').waitFor({state:'visible'});check(await p.locator('#incident-label-image svg').count()===1,'Actual QR rendered');
  check(await p.evaluate(()=>qaWrites[0].payload.asset_id==='7'&&qaWrites[0].payload.operation==='issue'),'Label payload');
  await p.getByLabel('Lý do xử lý').fill('Đã kiểm tra');p.once('dialog',d=>d.accept());await p.getByRole('button',{name:'Duyệt và tạo phiếu',exact:true}).click();await p.getByText('Đã tạo phiếu #88',{exact:true}).waitFor();
  check(await p.evaluate(()=>qaWrites[1].payload.version==='1'&&qaWrites[1].payload.id==='1'&&qaWrites[1].payload.operation==='accept'),'Revision and ID preserved');
  check(await p.getByRole('button',{name:'Duyệt và tạo phiếu',exact:true}).count()===0,'Accepted report read-only');
  for(const width of [1366,768,390]){await p.setViewportSize({width,height:900});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Component no overflow '+width);await p.screenshot({path:'D:/InfraCore/.tmp/p17-admin-'+width+'.png',fullPage:true});}
  check(errors.length===0,'No page errors');return {checks:checks.length,results:checks,scope:'Actual Smarty component/JS; synthetic API facade, no DB/host; not full shell E2E'};
 }finally{await c.close();}
}
