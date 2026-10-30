async page => {
 const checks=[],check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 await page.goto('http://127.0.0.1:18768/');await page.waitForFunction(()=>window.ItaSelect);
 const ids=['department-filter','filter-category_id','user-department','lifecycle-department','lifecycle-category','forecast-department','forecast-category','forecast-plan-department','forecast-config-category','dash-department'];
 await page.evaluate(ids=>{
  const area=document.createElement('section');area.id='filter-adapter-fixture';document.body.append(area);
  for(const id of ids){let n=document.getElementById(id);if(!n){n=document.createElement('select');n.id=id;}ItaSelect.destroy(n);area.append(n);ItaSelect.options(n,[new Option('Tất cả',''),...Array.from({length:9},(_,i)=>new Option('Nhóm '+(i+1),String(i+1)))]);}
 },ids);
 for(const id of ids){
  check(await page.locator('#'+id).evaluate(n=>!!n.tomselect),id+' enhances nine options');
  await page.locator('#'+id).evaluate(n=>{n.value='3';ItaSelect.sync(n);});
  check(await page.locator('#'+id).evaluate(n=>n.tomselect.getValue()==='3'),id+' synchronizes programmatic selection');
  await page.locator('#'+id).evaluate(n=>ItaSelect.options(n,[new Option('Tất cả',''),new Option('Ngắn','3')],'3'));
  check(await page.locator('#'+id).evaluate(n=>!n.tomselect&&n.value==='3'),id+' returns to native on short rerender, keeps value');
 }
 check(await page.locator('#status-filter').evaluate(n=>!n.tomselect),'Short status remains native');
 await page.evaluate(()=>{location.hash='network';ItaSelect.refresh();});
 check(await page.locator('.ts-wrapper').count()===0,'Network view has no enhanced controls');
 return {checks:checks.length,results:checks,scope:'Filter adapter fixture; actual request/role coverage in existing API-mock regression suites; no DB/Apache'};
}
