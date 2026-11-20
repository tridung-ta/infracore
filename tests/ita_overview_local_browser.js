async(page)=>{
 const checks=[],errors=[],requests=[];
 const check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 const context=await page.context().browser().newContext({viewport:{width:1366,height:1000}}),p=await context.newPage();
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push({url:r.url(),method:r.method()}));
 try{
  await p.goto('http://127.0.0.1:18766/assets/ita/mock/overview-local.html#overview');
  await p.waitForFunction(()=>document.getElementById('dashboard-live-panel').dataset.loadState==='ready');
  check(await p.locator('.mock-notice').count()===1&&(await p.locator('.mock-notice').innerText()).includes('MOCK'),'Explicit local MOCK, one notice');
  check(await p.locator('.environment').innerText()==='MOCK LOCAL','Preview never claims authenticated session');
  check(await p.locator('.logout-form').isHidden(),'No real logout submission');
  check((await p.locator('#dash-output .kpi strong').allTextContents()).join('|')==='9|8|37.5%|3','Fixture KPI agree with nine assets and current 12 months');
  for(const mode of ['command','focus']){
   await p.setViewportSize({width:1366,height:1000});
   if(await p.evaluate(()=>document.documentElement.dataset.uiTheme)!==mode)await p.locator('[data-motion-toggle]').click();
   await p.waitForTimeout(800);
   for(const width of [1366,768,390]){
    await p.setViewportSize({width,height:1000});await p.mouse.move(width-40,200);await p.waitForTimeout(500);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Page bounds ${mode} ${width}`);
    const geometry=await p.locator('#dash-output .kpi').evaluateAll(nodes=>nodes.map(n=>({rect:n.getBoundingClientRect().toJSON(),size:getComputedStyle(n).fontSize})));
    check(geometry.every(g=>g.rect.left>=0&&g.rect.right<=width+1&&g.rect.height>=150),`KPI bounds ${mode} ${width}`);
    check((width===1366?geometry.every(g=>g.rect.top===geometry[0].rect.top):geometry[0].rect.top===geometry[1].rect.top&&geometry[2].rect.top>geometry[0].rect.top),`KPI columns ${mode} ${width}`);
    check(await p.locator('.dash-table').evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();return r.right<=innerWidth+1&&getComputedStyle(n).overflowX==='auto';})),`Local table scroll ${mode} ${width}`);
    check(await p.locator('[data-chart-kind=status]').evaluate(n=>n.getBoundingClientRect().width>document.getElementById('dash-output').getBoundingClientRect().width-2),`Status chart full width ${mode} ${width}`);
    await p.screenshot({path:`.tmp/dashboard-local/overview-${mode}-${width}.png`,fullPage:true});
   }
  }
  await p.setViewportSize({width:1366,height:1000});
  await p.locator('#dash-department').selectOption('ops');await p.locator('#dash-filters button').click();
  await p.waitForFunction(()=>document.querySelector('#dash-output .kpi strong').textContent==='3');
  check((await p.locator('#dash-output .kpi strong').allTextContents()).join('|')==='3|3|33.3%|1','Department filter changes all KPI');
  await p.locator('#dash-group').selectOption('year');await p.locator('#dash-filters button').click();
  await p.waitForFunction(()=>document.querySelector('[data-chart-kind=status] tbody').textContent.includes('2022'));
  check(!(await p.locator('[data-chart-kind=status] tbody').innerText()).includes('Máy tính'),'Grouping uses year instead of category');
  await p.evaluate(()=>{window.qaCharts=[...document.querySelectorAll('.dash-chart')].map(n=>echarts.getInstanceByDom(n));window.qaTime=document.getElementById('dash-time').textContent;const normal=window.fetch;window.fetch=async(...args)=>String(args[0]).includes('act=dashboard')?new Promise(resolve=>{window.qaRelease=()=>resolve(new Response(JSON.stringify({success:false,message:'QA mất kết nối'}),{status:503,headers:{'Content-Type':'application/json'}}));}):normal(...args);});
  await p.locator('#dash-refresh').click();await p.waitForFunction(()=>typeof window.qaRelease==='function');
  check(await p.locator('#dash-refresh').isDisabled(),'Refresh disabled while request is pending');
  check(await p.evaluate(()=>window.qaCharts.every(c=>!c.isDisposed())),'Existing charts remain during pending request');
  await p.evaluate(()=>window.qaRelease());await p.waitForFunction(()=>document.getElementById('dashboard-live-panel').dataset.loadState==='error');
  check(await p.evaluate(()=>window.qaCharts.every((c,i)=>!c.isDisposed()&&c===echarts.getInstanceByDom(document.querySelectorAll('.dash-chart')[i]))),'Read failure preserves actual chart instances');
  check(await p.evaluate(()=>document.getElementById('dash-time').textContent===window.qaTime),'Read failure preserves evaluation timestamp');
  check(await p.locator('#dash-refresh').isEnabled()&&(await p.locator('#dash-message').innerText()).includes('Làm mới'),'Error explains recovery and unlocks refresh');
  await p.emulateMedia({reducedMotion:'reduce'});
  check(await p.locator('#dash-output .kpi').first().evaluate(n=>getComputedStyle(n).animationName==='none'),'Reduced motion retains static data');
  check(requests.every(r=>new URL(r.url).hostname==='127.0.0.1'&&r.method==='GET'&&new URL(r.url).pathname!=='/admin.php'),'Preview uses only local static GET requests, no real API');
  check(errors.length===0,'No JavaScript errors');
  return {checks:checks.length,results:checks,scope:'Local static preview, synthetic data only; not DB/host UAT'};
 }finally{await context.close();}
}
