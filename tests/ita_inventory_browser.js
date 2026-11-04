async(page)=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:1000}}),p=await c.newPage(),checks=[],errors=[],writes=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.method()==='POST'&&new URL(r.url()).pathname==='/admin.php')writes.push({act:new URL(r.url()).searchParams.get('act'),body:r.postDataJSON(),csrf:r.headers()['x-csrf-token']});});
 try{
  await c.request.post('http://127.0.0.1:18770/review/control',{headers:{'X-Local-Review':'mock-only'},data:{reset:true}});
  await p.goto('http://127.0.0.1:18770/#inventory');await p.locator('#inventory-create').waitFor({state:'visible'});
  const data=await c.request.get('http://127.0.0.1:18770/admin.php?op=ita&act=data').then(r=>r.json()),asset=data.data.assets.find(a=>Number(a.department_id)===10);
  check(Boolean(asset),'Scoped fixture device exists');
  await p.locator('#inventory-asset-id').fill(String(asset.id));await p.locator('#inventory-lookup button').click();await p.locator('#inventory-label').waitFor({state:'visible'});
  check(await p.locator('#inventory-qr-image svg path').count()===1,'Local QR rendered from permitted asset read');
  await p.locator('#inventory-open-asset').click();await p.locator('#asset-dialog').waitFor({state:'visible'});check((await p.locator('#dialog-title').textContent())===asset.name,'QR opens existing authorized detail flow');await p.locator('#asset-dialog').evaluate(n=>n.close());
  await p.locator('#inventory-title-input').fill('Kiểm kê <img src=x>');await p.locator('#inventory-department').selectOption('10');await p.locator('#inventory-due').fill('2026-12-01');await p.locator('#inventory-create button').click();
  await p.locator('.inventory-item').first().waitFor({state:'visible'});
  check(writes[0].act==='stocktake-create'&&writes[0].body.department_id==='10'&&writes[0].csrf==='local-review-only','Create preserves department payload and CSRF');
  check(await p.locator('#inventory-batches img').count()===0,'Untrusted batch title stays text');
  await p.locator('#inventory-close').click();await p.locator('#confirm-cancel').click();check(writes.length===1,'Cancel close sends no write');
  const first=p.locator('.inventory-item').first();await first.locator('select').selectOption('missing');await first.locator('button').click();check(writes.length===1,'Missing result requires note before write');
  await first.locator('select').selectOption('found');await first.locator('button').click();await p.waitForFunction(()=>document.getElementById('inventory-message').textContent==='Đã lưu kết quả kiểm kê.');
  check(writes[1].body.version==='1'&&writes[1].body.item_version==='1'&&writes[1].csrf==='local-review-only','Record sends batch/item versions and CSRF');
  for(const command of [true,false])for(const width of [1366,768,390]){await p.setViewportSize({width,height:1000});await p.evaluate(v=>ItaMotion.setEnabled(v),command);check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'QR/inventory bounds '+command+'/'+width);await p.screenshot({path:`D:/InfraCore/.tmp/p16-${command?'Command':'Focus'}-${width}.png`,fullPage:true});}
  await p.route('**/admin.php?op=ita&act=stocktake-record',route=>route.abort());
  const current=p.locator('.inventory-item').first();await current.locator('button').click();await p.locator('#inventory-message[role=alert]').filter({hasText:'Kết quả chưa rõ'}).waitFor();
  check(await current.locator('button').isDisabled(),'Uncertain POST blocks repeat save');check(writes.filter(w=>w.act==='stocktake-record').length===2,'No automatic POST retry');
  await p.unroute('**/admin.php?op=ita&act=stocktake-record');await p.locator('#inventory-reload').click();await p.waitForFunction(()=>!document.querySelector('.inventory-item button').disabled);
  check(true,'Explicit reload recovers from current server snapshot');
  while(await p.locator('.inventory-item select').evaluateAll(ns=>ns.some(n=>n.value===''))){const index=await p.locator('.inventory-item select').evaluateAll(ns=>ns.findIndex(n=>n.value===''));const form=p.locator('.inventory-item').nth(index);await form.locator('select').selectOption('found');const old=writes.length;await form.locator('button').click();await p.waitForFunction(()=>!document.querySelector('#inventory-create button').disabled);check(writes.length===old+1,'Remaining device saved once');}
  await p.locator('#inventory-close').click();await p.locator('#confirm-accept').click();await p.locator('#inventory-record-title').filter({hasText:'Đã đóng'}).waitFor();check(await p.locator('.inventory-item button').first().isDisabled(),'Closed batch read only');
  await p.waitForFunction(()=>!document.getElementById('inventory-reload').disabled);
  check(await p.locator('#inventory-items-prev').isDisabled()&&await p.locator('#inventory-items-next').isDisabled(),'Single-page pager remains disabled after save/close');
  check(errors.length===0,'No runtime errors');return {checks:checks.length,results:checks,scope:'Actual FE with RAM API fixture; no DB/host'};
 }finally{await c.close();}
}
