async(page)=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:1000}}),p=await c.newPage(),checks=[];const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 let stage='start';try{
  await p.route('**/*',r=>r.continue());
  await p.goto('http://127.0.0.1:18770/#inventory');await p.locator('#inventory-create').waitFor({state:'visible'});
  const data=await c.request.get('http://127.0.0.1:18770/admin.php?op=ita&act=data').then(r=>r.json()),[a,b]=data.data.assets;
  for(const asset of [a,b]){stage='open '+asset.id;await p.evaluate(id=>ItaOpenAsset(id,document.querySelector('[data-view=assets]')),asset.id);await p.locator('#asset-dialog').waitFor({state:'visible',timeout:5000});check(await p.locator('#asset-qr-open').count()===1,'Exactly one QR action per opened asset');await p.locator('#asset-dialog').evaluate(n=>new Promise(resolve=>{n.addEventListener('close',()=>resolve(true),{once:true});n.close();}));}
  stage='lookup reorder';let delayed;await p.route('**/admin.php?*',route=>{const u=new URL(route.request().url());if(u.searchParams.get('act')==='asset'&&u.searchParams.get('id')===String(a.id)){delayed=route;return;}return route.continue();});
  await p.locator('#inventory-asset-id').fill(String(a.id));await p.locator('#inventory-lookup button').click();await p.waitForTimeout(80);
  await p.locator('#inventory-asset-id').fill(String(b.id));await p.locator('#inventory-lookup button').click();await p.locator('#inventory-label-code').filter({hasText:b.code}).waitFor();
  await delayed.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'STALE QA'})});await p.waitForTimeout(100);
  check(await p.locator('#inventory-label').isVisible()&&await p.locator('#inventory-label-code').textContent()===b.code,'Old failed lookup cannot hide newer QR');await p.unroute('**/admin.php?*');
  for(const title of ['QA older','QA newer']){await p.locator('#inventory-title-input').fill(title);await p.locator('#inventory-department').selectOption('10');await p.locator('#inventory-due').fill('2026-12-01');await p.locator('#inventory-create button').click();await p.locator('#inventory-record-title').filter({hasText:title}).waitFor();await p.waitForFunction(()=>!document.querySelector('#inventory-create button').disabled);}
  const list=await c.request.get('http://127.0.0.1:18770/admin.php?op=ita&act=stocktakes').then(r=>r.json()),older=list.data.rows.find(b=>b.title==='QA older');
  let oldDetail;await p.route('**/admin.php?*',route=>{const u=new URL(route.request().url());if(u.searchParams.get('act')==='stocktake'&&u.searchParams.get('id')===String(older.id)){oldDetail=route;return;}return route.continue();});
  await p.locator('.inventory-batch').filter({hasText:'QA older'}).getByRole('button').click();await p.waitForTimeout(80);await p.locator('.inventory-batch').filter({hasText:'QA newer'}).getByRole('button').click();await p.locator('#inventory-record-title').filter({hasText:'QA newer'}).waitFor();
  await oldDetail.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'STALE QA'})});await p.waitForTimeout(100);
  check(await p.locator('#inventory-record').isVisible()&&(await p.locator('#inventory-record-title').textContent()).includes('QA newer'),'Old detail failure cannot replace current batch');
  return {checks:checks.length,results:checks,scope:'RAM fixture, response reorder only; no DB/host'};
 }catch(e){throw Error(stage+': '+e.message+'; '+await p.locator('#toast').textContent());}finally{await c.close();}
}
