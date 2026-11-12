async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(v,s)=>{if(!v)throw Error(s);checks.push(s);};p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaOperationFeedback&&window.itaLiveContext);await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:768});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   await p.evaluate(()=>{document.getElementById('operation-clear').click();ItaOperationFeedback.show('Đã cập nhật thiết bị thành công.','success','Tài sản');});
   await p.evaluate(()=>window.scrollTo(0,700));await p.waitForTimeout(70);
   check(await p.locator('.topbar').evaluate(n=>{const r=n.getBoundingClientRect(),notice=document.getElementById('local-review-bar').getBoundingClientRect();return r.top>=notice.bottom&&r.bottom<innerHeight;}),'Sticky visible '+theme+width);
   check(await p.locator('#toast').textContent()==='Đã cập nhật thiết bị thành công.','Success topbar '+theme+width);
   await p.evaluate(()=>ItaOperationFeedback.show('Xóa thất bại. Dữ liệu vẫn được giữ.','error','Tài sản'));
   check(await p.locator('#toast').getAttribute('data-state')==='error','Error state '+theme+width);
   check(await p.locator('#toast').evaluate(n=>{const s=getComputedStyle(n),lum=color=>{const rgb=color.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};const a=lum(s.color),b=lum(s.backgroundColor);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5;}),'Notice text contrast '+theme+width);
   check(await p.locator('#toast').evaluate(n=>{const a=n.getBoundingClientRect(),b=n.closest('header').getBoundingClientRect();return a.left>=b.left&&a.right<=b.right+1&&a.bottom<=b.bottom+1;}),'Message fits '+theme+width);
   await p.locator('#operation-history summary').click();check(await p.locator('#operation-history-list').textContent().then(t=>t.includes('thành công')&&t.includes('thất bại')),'History both outcomes '+theme+width);
   check(await p.locator('.operation-history-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;}),'History bounds '+theme+width);
   await p.keyboard.press('Escape');check(await p.locator('#operation-history').getAttribute('open')===null,'Escape closes '+theme+width);
   await p.screenshot({path:'.tmp/topbar-feedback-'+theme+'-'+width+'.png'});
  }
  await p.evaluate(()=>{document.getElementById('operation-clear').click();const n=document.createElement('p');n.id='qa-operation';n.setAttribute('role','alert');n.textContent='Không thể xóa thiết bị thử nghiệm.';document.getElementById('main').prepend(n);});await p.waitForTimeout(50);
  check(await p.locator('#toast').textContent()==='Không thể xóa thiết bị thử nghiệm.','Dynamic failure bridged');
  await p.evaluate(()=>{document.getElementById('qa-operation').textContent='Không thể xóa thiết bị thử nghiệm.';});await p.waitForTimeout(50);
  check(await p.locator('#operation-count').textContent()==='2','Repeated operation retained');
  await p.evaluate(()=>{const n=document.createElement('p');n.id='qa-late-role';document.getElementById('main').prepend(n);});await p.waitForTimeout(20);
  await p.evaluate(()=>{const n=document.getElementById('qa-late-role');n.textContent='Đã lưu kết quả kiểm tra.';n.setAttribute('role','status');});await p.waitForTimeout(30);check(await p.locator('#operation-history-list').textContent().then(t=>t.includes('Đã lưu kết quả kiểm tra.')),'Late role feedback bridged');
  await p.evaluate(()=>{const dialog=document.createElement('dialog');dialog.id='qa-external-dialog';document.body.append(dialog);dialog.showModal();const n=document.createElement('p');n.setAttribute('role','alert');n.textContent='Không thể tải lịch sử trong hộp thoại.';dialog.append(n);});await p.waitForTimeout(30);check(await p.locator('#operation-history-list').textContent().then(t=>t.includes('Không thể tải lịch sử trong hộp thoại.')),'Dialog outside main bridged');await p.evaluate(()=>document.getElementById('qa-external-dialog').remove());
  const before=await p.locator('#operation-count').textContent();await p.evaluate(()=>{const n=document.createElement('p');n.setAttribute('role','status');n.textContent='Cảnh báo giấy phép sắp hết hạn';document.getElementById('alerts-panel').append(n);});await p.waitForTimeout(50);
  check(await p.locator('#operation-count').textContent()===before,'Infrastructure alerts excluded');
  await p.evaluate(()=>{document.getElementById('operation-clear').click();const box=document.createElement('div');document.getElementById('main').prepend(box);const n=document.createElement('p');n.id='qa-nested-message';n.setAttribute('role','status');box.append(n);});await p.waitForTimeout(20);
  await p.evaluate(()=>document.getElementById('qa-nested-message').textContent='Đã ghi đúng một thông báo.');await p.waitForTimeout(30);check(await p.locator('#operation-count').textContent()==='1','No duplicate observer records');
  await p.evaluate(()=>{document.getElementById('operation-clear').click();for(let i=0;i<55;i++)ItaOperationFeedback.show('<img src=x onerror=alert(1)> '+i,'success');});check(await p.locator('#operation-history-list li').count()===50,'History bounded50');check(await p.locator('#operation-history-list img').count()===0,'Messages escaped');
  await p.evaluate(()=>{document.getElementById('operation-clear').click();sessionStorage.setItem('ita.login-confirmed',String(Date.now()));dispatchEvent(new Event('ita:data'));});check(await p.locator('#toast').textContent()==='Đăng nhập thành công.','Login UI marker with fixture context');
  check(await p.evaluate(()=>sessionStorage.getItem('ita.login-confirmed')===null),'Login marker one-time');
  await p.evaluate(()=>{document.getElementById('operation-clear').click();dispatchEvent(new Event('ita:data'));});check(await p.locator('#toast').isHidden(),'No invented login on refresh');
  await p.setViewportSize({width:390,height:768});await p.evaluate(()=>ItaOperationFeedback.show('Không thể lưu. '+('Nội dung hỗ trợ dài cần được đọc đầy đủ. '.repeat(40)),'error'));
  check(await p.locator('.topbar').evaluate(n=>n.getBoundingClientRect().height<innerHeight/2)&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Long notice bounded on mobile');
  check(await p.locator('#toast').getAttribute('aria-live')==='assertive','Error announcement assertive');
  const appearance=await p.evaluate(()=>{ItaOperationFeedback.show('Kiểm tra thông báo nổi bật.','error');const n=document.getElementById('toast'),s=getComputedStyle(n);return{align:s.textAlign,border:s.borderTopWidth,animation:n.getAnimations()[0]?.effect.getTiming().duration};});
  check(appearance.align==='center'&&appearance.border==='1px','Centered outlined notice');check(appearance.animation===280,'Notice reveal280ms');
  await p.emulateMedia({reducedMotion:'reduce'});check(await p.locator('#toast').evaluate(n=>n.getAnimations().length===0),'Reduced motion cancels reveal');
  check(errors.length===0,'No JS errors');return{passed:checks.length,scope:'Local RAM; injected presentation outcomes/login marker, no real DB writes'};
 }finally{await c.close();}
}
