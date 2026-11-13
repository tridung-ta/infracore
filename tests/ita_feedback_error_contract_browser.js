async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaUi&&window.ItaOperationFeedback&&window.itaLiveContext);
  for(const theme of ['command','focus']){
   await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   await p.evaluate(()=>{document.getElementById('operation-clear').click();document.getElementById('qa-error-contract')?.remove();const n=document.createElement('p');n.id='qa-error-contract';n.dataset.operationExpire='true';n.setAttribute('role','status');document.getElementById('main').prepend(n);n.textContent='Lỗi phải giữ để sửa.';ItaUi.autoDismiss(n,true);});
   await p.waitForTimeout(60);check(await p.locator('#toast').getAttribute('data-state')==='error','Boolean error reaches topbar '+theme);
   await p.waitForTimeout(3250);check(await p.locator('#qa-error-contract').isVisible(),'Inline error persists '+theme);check(await p.locator('#toast').isHidden(),'Topbar error still expires '+theme);
   await p.evaluate(()=>{const n=document.getElementById('qa-error-contract');n.dataset.state='success';n.textContent='Đã lưu thông tin QA.';ItaUi.autoDismiss(n,false,true);});await p.waitForTimeout(60);
   check(await p.locator('#qa-error-contract').getAttribute('data-error')==='false','Hold is not an error '+theme);check(await p.locator('#toast').getAttribute('data-state')==='success','Success not misclassified '+theme);
  }return{passed:checks.length,scope:'Presentation primitive/bridge contract, local RAM; no writes'};
 }finally{await c.close();}
}
