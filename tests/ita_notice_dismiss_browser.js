async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(v,s)=>{if(!v)throw Error(s);checks.push(s);};
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaOperationFeedback&&window.itaLiveContext);await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const [width,state] of [[1920,'info'],[1366,'success'],[768,'error'],[390,'pending']]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   await p.evaluate(()=>location.hash='alerts');await p.waitForFunction(()=>document.documentElement.dataset.itaView==='alerts');await p.evaluate(()=>ItaRedesign.whenSettled());await p.waitForTimeout(100);
   await p.evaluate(s=>{document.getElementById('operation-clear').click();ItaOperationFeedback.show('Thông báo QA tự ẩn sau3giây.',s,'QA');},state);
   const before=await p.locator('.topbar').boundingBox(),buttonBefore=await p.locator('#operation-history summary').boundingBox();
   await p.waitForTimeout(2400);check(await p.locator('#toast').isVisible(),'Visible before3s '+theme+width+state);
   await p.waitForTimeout(850);check(await p.locator('#toast').isHidden(),'Hidden after3s '+theme+width+state);
   check(await p.locator('#operation-history-list').textContent().then(t=>t.includes('Thông báo QA tự ẩn')),'History retained '+theme+width);
   const after=await p.locator('.topbar').boundingBox();check(Math.abs(before.height-after.height)<1,'No header jump '+theme+width);
   const buttonAfter=await p.locator('#operation-history summary').boundingBox();check(Math.abs(buttonBefore.x-buttonAfter.x)<1,'History button stable '+theme+width);
   check(await p.locator('#dash-refresh').evaluate(n=>{const r=n.getBoundingClientRect(),group=n.previousElementSibling.getBoundingClientRect();return r.width>=44&&r.height>=44&&(group.right<=r.left+1||group.bottom<=r.top+1)&&r.right<=innerWidth;}),'Heading refresh layout '+theme+width);
   await p.screenshot({path:'.tmp/dismiss-layout-'+theme+'-'+width+'.png'});
  }
  await p.evaluate(()=>{document.getElementById('operation-clear').click();ItaOperationFeedback.show('Tin đầu.','success');});await p.waitForTimeout(2000);
  await p.evaluate(()=>ItaOperationFeedback.show('Tin mới phải đủ3giây.','error'));await p.waitForTimeout(1300);check(await p.locator('#toast').isVisible(),'Old timer cannot hide new notice');await p.waitForTimeout(1900);check(await p.locator('#toast').isHidden(),'New notice expires independently');
  await p.evaluate(()=>{const n=document.getElementById('dash-message');n.textContent='Đã tải xong dữ liệu QA.';for(const [id,text] of [['capability-view-denied','Bạn chưa được cấp quyền dùng chức năng này.'],['qa-persistent-status','Chưa có hồ sơ phù hợp. Hãy đổi bộ lọc.']]){let node=document.getElementById(id);if(!node){node=document.createElement('p');node.id=id;document.getElementById('main').prepend(node);}node.setAttribute('role','status');node.textContent=text;node.hidden=false;}});await p.waitForTimeout(100);check(await p.locator('#dash-message').isVisible(),'Inline success initially visible');await p.waitForTimeout(3100);check(await p.locator('#dash-message').isHidden(),'Inline success also expires');
  check(await p.locator('#capability-view-denied').isVisible(),'Permission guidance persists');check(await p.locator('#qa-persistent-status').isVisible(),'Persistent context status survives');
  return{passed:checks.length,scope:'Real elapsed timers in local RAM browser, no host/DB'};
 }finally{await c.close();}
}
