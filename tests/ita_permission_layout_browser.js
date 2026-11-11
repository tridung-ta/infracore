async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  for(const width of [1366,768,390])for(const command of [true,false]){
   await c.clearCookies();await c.request.get('http://127.0.0.1:18773/__fixture?caps=1');await p.setViewportSize({width,height:768});
   await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.locator('#welcome-login').click();await p.locator('#username').fill('admin');await p.locator('#password').fill('QA-only-phase18');await p.locator('button[type=submit]').click();await p.waitForURL('**act=access-context');
   await p.evaluate(async v=>{ItaMotion.setEnabled(v);await ItaMotion.whenThemeSettled();await document.fonts.ready;},command);
   const card=await p.locator('.access-permission-summary').boundingBox(),actions=await p.locator('.permission-actions').boundingBox(),intro=await p.locator('.permission-overview').boundingBox(),features=await p.locator('.permission-features').boundingBox(),confirm=await p.locator('button[value=assigned]').boundingBox(),cancel=await p.locator('button[value=cancel]').boundingBox();
   check(Math.abs(card.x-(width-card.x-card.width))<1,'centered permission card '+width+command);
   check(width>900?intro.x+intro.width<=features.x:intro.y+intro.height<=features.y,'scope and grants responsive order '+width+command);
   check(actions.y>=features.y+features.height&&actions.y>=intro.y+intro.height,'actions below both content groups '+width+command);
   check(confirm.height>=44&&cancel.height>=44&&confirm.x>=card.x&&cancel.x+cancel.width<=card.x+card.width,'both actions accessible and contained '+width+command);
   if(width===1366)check(confirm.y+confirm.height<=768&&cancel.y+cancel.height<=768,'desktop actions visible without scrolling '+command);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow '+width+command);
   check(await p.locator('form form').count()===0&&await p.locator('.permission-actions input[name=csrf_token]').count()===2,'separate POST forms retain CSRF '+width+command);
   await p.locator('button[value=assigned]').focus();await p.keyboard.press('Tab');check(await p.locator('button[value=cancel]').evaluate(e=>document.activeElement===e),'confirm to cancel keyboard order '+width+command);
   await p.screenshot({path:'.tmp/permission-layout-'+width+'-'+command+'.png',fullPage:true});
  }
  await p.locator('#permission-title').evaluate(e=>e.textContent='VaiTroDai'.repeat(35));await p.locator('.role-context').evaluate(e=>e.textContent='TaiKhoanDai'.repeat(35));
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'long identity and role wrap safely');
  const response=p.waitForResponse(r=>r.url().includes('act=access-context')&&r.request().method()==='POST');await p.locator('button[value=cancel]').click();const posted=await response;
  check(posted.status()===303&&posted.request().postData().includes('context=cancel')&&posted.request().postData().includes('csrf_token='),'cancel POST contract preserved');
  check(errors.length===0,'no JS errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
