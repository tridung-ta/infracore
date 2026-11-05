async(page)=>{
 const context=await page.context().browser().newContext(),p=await context.newPage(),checks=[],errors=[],posts=[];let fail=false;
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/admin.php?op=ita&act=incident-report',async route=>{const request=route.request(),body=request.postDataJSON();posts.push({body,csrf:request.headers()['x-csrf-token']});if(body.operation==='submit'&&fail){fail=false;await route.abort();return;}await route.fulfill({json:{success:true,data:body.operation==='label'?{code:'QA-7',name:'Máy thử <script>alert(1)</script>'}:{receipt:'SC-MOCK-001'},message:''}});});
 try{
  await p.goto('http://127.0.0.1:18771/incident-report#'+'a'.repeat(32));await p.locator('#incident-report-form').waitFor({state:'visible'});
  check(new URL(p.url()).hash==='','Token stripped from visible history');check((await p.locator('#incident-name').textContent()).includes('<script>'),'Public text escaped');check(await p.locator('#incident-name script').count()===0,'No injected script');
  check(posts[0].csrf==='fixture-csrf-not-a-session','CSRF header preserved');check(posts[0].body.token==='a'.repeat(32),'Exact token sent only in body');
  await p.getByRole('button',{name:'Gửi báo sự cố',exact:true}).click();check(posts.filter(n=>n.body.operation==='submit').length===0,'Required blocks empty submit');
  for(const theme of ['command','focus']){await p.evaluate(theme=>{document.documentElement.dataset.uiTheme=theme;document.documentElement.dataset.bsTheme=theme==='focus'?'light':'dark';},theme);for(const width of [1366,768,390]){await p.setViewportSize({width,height:900});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow '+theme+' '+width);await p.screenshot({path:'D:/InfraCore/.tmp/p17-report-'+theme+'-'+width+'.png',fullPage:true});}}
  await p.emulateMedia({reducedMotion:'reduce'});check(await p.evaluate(()=>document.getAnimations().length===0),'Reduced motion static');
  await p.getByLabel('Thiết bị đang gặp vấn đề gì?').fill('Máy không khởi động');await p.getByLabel('Tên người báo').fill('QA');fail=true;
  await p.getByRole('button',{name:'Gửi báo sự cố',exact:true}).click();await p.locator('#incident-retry').waitFor({state:'visible'});
  check(await p.locator('#incident-submit').isDisabled(),'Uncertain result blocks new submit');check(await p.locator('#incident-issue').isDisabled(),'Uncertain payload immutable');
  const before=posts.filter(n=>n.body.operation==='submit');check(before.length===1,'No automatic retry');await p.getByRole('button',{name:'Kiểm tra lại lần gửi',exact:true}).click();await p.locator('#incident-receipt').waitFor({state:'visible'});
  const after=posts.filter(n=>n.body.operation==='submit');check(after.length===2&&JSON.stringify(after[0].body)===JSON.stringify(after[1].body),'Explicit retry preserves idempotency and exact payload');check(!('asset_id'in after[1].body),'No client supplied asset ID');check((await p.locator('#incident-receipt').textContent()).includes('SC-MOCK-001'),'Receipt visible');
  check(errors.length===0,'No page errors');
  await p.goto('http://127.0.0.1:18771/incident-report');await p.waitForFunction(()=>document.getElementById('incident-status').getAttribute('role')==='alert');check(await p.locator('#incident-report-form').isHidden(),'Missing token does not expose form');
  return {checks:checks.length,results:checks,scope:'Actual Smarty/JS/CSS, synthetic responses only; no PHP HTTP/DB/host'};
 }finally{await context.close();}
}
