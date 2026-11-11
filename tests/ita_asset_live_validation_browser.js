async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],posts=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('request',r=>{if(r.method()==='POST')posts.push(r.url());});p.on('pageerror',e=>errors.push(e.message));
 const blur=()=>p.locator('#edit-location').focus();
 try{
  await p.goto('http://127.0.0.1:18767/#assets');await p.waitForFunction(()=>window.itaLiveContext);
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:1000});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
   await p.getByRole('button',{name:'Thêm tài sản',exact:true}).click();
   await p.locator('#asset-editor').waitFor({state:'visible'});
   const prefix=theme+' '+width+' ';
   const premature=await p.locator('#asset-edit-fields [aria-invalid="true"]').evaluateAll(ns=>ns.map(n=>({id:n.id,value:n.value,error:n.validationMessage,focused:document.activeElement.id})));
   check(premature.length===0,prefix+'untouched fields do not show premature errors '+JSON.stringify(premature));
   await p.locator('#edit-name').fill('   ');await blur();
   check(await p.locator('#edit-name-error').isVisible()&&await p.locator('#edit-name').getAttribute('aria-invalid')==='true',prefix+'whitespace name flagged on blur');
   check(await p.locator('#edit-location').evaluate(n=>document.activeElement===n),prefix+'error does not steal focus');
   check(await p.locator('#edit-name').inputValue()==='   ',prefix+'input is never silently rewritten');
   await p.locator('#edit-name').fill('Máy tính QA');
   check(await p.locator('#edit-name-error').count()===0,prefix+'correcting name clears error');
   await p.locator('#edit-purchase_price').fill('01');await blur();
   check(await p.locator('#edit-purchase_price-error').isVisible(),prefix+'price rule mirrored before submit');
   await p.locator('#edit-purchase_price').fill('0.00');
   check(await p.locator('#edit-purchase_price-error').count()===0,prefix+'zero price accepted');
   await p.locator('#edit-purchase_date').fill('2026-11-11');await p.locator('#edit-warranty_end').fill('2026-11-10');await blur();
   check(await p.locator('#edit-warranty_end-error').isVisible(),prefix+'warranty before purchase flagged');
   await p.locator('#edit-purchase_date').fill('2026-11-09');
   check(await p.locator('#edit-warranty_end-error').count()===0,prefix+'correcting purchase revalidates warranty');
   await p.locator('#edit-warranty_end').fill('');await p.locator('#edit-purchase_date').fill('2099-01-01');await blur();
   check(await p.locator('#edit-purchase_date-error').count()===0&&await p.locator('#edit-warranty_end-error').count()===0,prefix+'future purchase and optional warranty remain valid');
   await p.locator('#edit-purchase_date').fill('0999-01-01');await blur();
   check(await p.locator('#edit-purchase_date-error').isVisible(),prefix+'native date minimum enforced on blur');
   await p.locator('#edit-purchase_date').fill('1000-01-01');
   check(await p.locator('#edit-purchase_date-error').count()===0,prefix+'minimum boundary accepted');
   check(await p.locator('#edit-purchase_date').evaluate(n=>n.getAttribute('aria-describedby').includes(n.id+'-guidance')),prefix+'guidance remains linked after errors clear');
   await p.locator('#edit-purchase_price').fill('01');await blur();await p.locator('#edit-purchase_price').scrollIntoViewIfNeeded();
   check(await p.locator('#edit-purchase_price-error').evaluate(n=>{const r=n.getBoundingClientRect(),d=document.getElementById('asset-editor').getBoundingClientRect();return r.left>=d.left&&r.right<=d.right+1;}),prefix+'error text fits dialog');
   await p.screenshot({path:'.tmp/asset-validation-'+theme+'-'+width+'.png'});
   await p.locator('#asset-editor-cancel').click();await p.locator('#confirm-accept').click();
  }
  check(posts.length===0,'Live validation never posts data');check(errors.length===0,'No JS errors');
  return{checks:checks.length,results:checks,scope:'RAM local, no DB/host'};
 }finally{await c.close();}
}
