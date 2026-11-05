async(page)=>{
 const c=await page.context().browser().newContext(),p=await c.newPage();
 await p.addInitScript(()=>{
  window.itaLiveContext={user:{role:'admin_it'}};window.ItaPolicy={can:(key,fallback)=>fallback};
  window.qaRows={page:1,total:1,per_page:20,rows:[{id:1,receipt:'SC-MOCK',asset_id:7,asset_code:'QA7',issue:'QA issue',reporter_name:'QA',contact:'',state:'new',revision:1,ticket_id:null}]};
  window.qaReads=0;window.qaPosts=0;
  window.ItaAdmin={api:async(action,query,payload)=>{
   if(payload){qaPosts++;throw Error('Simulated uncertain network failure');}
   qaReads++;if(qaReads===2)return new Promise(resolve=>window.qaResolveOld=()=>resolve(qaRows));return qaRows;
  }};
 });
 await p.route('**/incident-admin',route=>route.fulfill({path:'D:/InfraCore/.tmp/p17-admin.html',contentType:'text/html; charset=utf-8'}));
 try{
  await p.goto('http://127.0.0.1:18771/incident-admin#inventory');await p.waitForFunction(()=>typeof window.ItaQr!=='undefined');await p.evaluate(()=>dispatchEvent(new Event('ita:data')));await p.locator('#incident-rows article').waitFor();
  await p.getByRole('button',{name:'Tải báo sự cố',exact:true}).click();await p.waitForFunction(()=>typeof window.qaResolveOld==='function');
  await p.getByLabel('Lý do xử lý').fill('QA');p.once('dialog',d=>d.accept());await p.getByRole('button',{name:'Duyệt và tạo phiếu',exact:true}).click();
  await p.waitForFunction(()=>document.getElementById('incident-admin-message').textContent.includes('Chưa xác định'));
  if(!await p.getByRole('button',{name:'Duyệt và tạo phiếu',exact:true}).isDisabled())throw Error('Uncertain write must lock actions');
  await p.evaluate(()=>qaResolveOld());await p.waitForFunction(()=>document.getElementById('incident-page').textContent.includes('Trang'));
  // Wait for rendering task to settle, not network retry.
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  if(!await p.getByRole('button',{name:'Duyệt và tạo phiếu',exact:true}).isDisabled())throw Error('STALE READ CLEARED UNCERTAIN WRITE LOCK');
  if(await p.evaluate(()=>qaPosts)!==1)throw Error('Unexpected retry');
  return {checks:3,scope:'Synthetic race, actual incident JS; no DB/host'};
 }finally{await c.close();}
}
