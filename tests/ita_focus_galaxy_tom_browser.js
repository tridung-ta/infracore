async page => {
 const checks=[],errors=[],check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('ita.redesign','a');localStorage.setItem('ita.motion','on');});await page.goto('http://127.0.0.1:18768/');
 await page.waitForFunction(()=>window.ItaSelect);
 await page.evaluate(()=>{
  for(const id of ['handover-target','ticket-technician'])document.getElementById(id).remove();
  const dialog=document.createElement('dialog');dialog.id='tom-fixture';dialog.style.width='min(600px,90vw)';
  const form=document.createElement('form');form.id='tom-test-form';
  for(const name of ['csrf_token','version']){const input=document.createElement('input');input.type='hidden';input.name=name;input.value=name==='version'?'v1':'test-only';form.append(input);}
  for(const [id,name] of [['edit-department_id','department_id'],['edit-category_id','category_id'],['handover-target','target_id'],['ticket-technician','technician_id']]){
   const label=document.createElement('label');label.htmlFor=id;label.textContent=id;
   const select=document.createElement('select');select.id=id;select.name=name;select.required=true;select.className='form-select';
   select.append(new Option('Chọn',''),...Array.from({length:8},(_,i)=>new Option('Lựa chọn '+(i+1),String(i+1))));form.append(label,select);
  }
  const reset=document.createElement('button');reset.type='reset';reset.textContent='Đặt lại';form.append(reset);
  dialog.append(form);document.body.append(dialog);dialog.showModal();ItaSelect.refresh();
 });
 check(await page.locator('#tom-fixture .ts-wrapper').count()===0,'8 real options keep native selects');
 await page.evaluate(()=>{
  window.ITA_SELECT_THRESHOLD=9;for(const n of document.querySelectorAll('#tom-fixture select'))n.add(new Option('Nhãn <img src=x onerror=alert(1)>','9'));
  ItaSelect.refresh();
 });
 check(await page.locator('#tom-fixture .ts-wrapper').count()===0,'Configured threshold9 keeps 9 native options');
 const before=await page.evaluate(()=>JSON.stringify([...new FormData(document.getElementById('tom-test-form'))]));
 await page.evaluate(()=>{window.ITA_SELECT_THRESHOLD=8;ItaSelect.refresh();});
 check(await page.locator('#tom-fixture .ts-wrapper').count()===4,'Four pilot controls enhance only above threshold');
 check(await page.evaluate(()=>JSON.stringify([...new FormData(document.getElementById('tom-test-form'))]))===before,'Enhancement preserves exact FormData including CSRF/version');
 check(await page.evaluate(()=>!document.getElementById('tom-test-form').reportValidity()),'Native required validation blocks empty values');
 check(await page.evaluate(()=>document.activeElement.closest('.ts-wrapper')!==null),'Native invalid focuses visible enhanced input');
 await page.evaluate(()=>{for(const n of document.querySelectorAll('#tom-fixture select'))n.tomselect.setValue('9');});
 check(await page.evaluate(()=>document.getElementById('tom-test-form').checkValidity()),'Native validity accepts selected values');
 check(await page.locator('#tom-fixture .ts-control img').count()===0,'Custom render treats malicious label as text');
 check(await page.locator('#tom-fixture .ts-control').first().textContent().then(s=>s.includes('<img')),'Rendered label retains literal escaped text');
 const payload=await page.evaluate(()=>Object.fromEntries(new FormData(document.getElementById('tom-test-form'))));
 check(JSON.stringify(payload)===JSON.stringify({csrf_token:'test-only',version:'v1',department_id:'9',category_id:'9',target_id:'9',technician_id:'9'}),'Exact name/value/CSRF/version payload retained after selection');
 await page.evaluate(()=>{ItaSelect.destroy(document.getElementById('edit-category_id'));ItaSelect.refresh();});
 check(await page.evaluate(()=>document.getElementById('edit-category_id').tomselect.getValue()==='9'),'Destroy and reinitialize preserve unsaved selection');
 await page.evaluate(()=>{document.getElementById('edit-department_id').disabled=true;});
 await page.waitForFunction(()=>document.getElementById('edit-department_id').tomselect.isDisabled);
 check(await page.evaluate(()=>!new FormData(document.getElementById('tom-test-form')).has('department_id')),'Disabled native select omitted from payload');
 await page.evaluate(()=>{document.getElementById('edit-department_id').disabled=false;document.getElementById('tom-test-form').reset();});
 await page.waitForFunction(()=>document.getElementById('edit-category_id').tomselect.getValue()==='');
 check(await page.evaluate(()=>!document.getElementById('tom-test-form').checkValidity()),'Reset synchronizes native values and required validation');
 await page.evaluate(()=>{const n=document.getElementById('ticket-technician');ItaSelect.options(n,[new Option('Chọn',''),new Option('Ít lựa chọn','1')]);});
 check(await page.evaluate(()=>!document.getElementById('ticket-technician').tomselect),'Rerender destroys old instance before replacing options and returns to native');
 for(const theme of ['command','focus']){
  await page.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
  for(const width of [1366,768,390]){
   await page.setViewportSize({width,height:900});
   check(await page.locator('#tom-fixture .ts-control').evaluateAll(ns=>ns.every(n=>{const r=n.getBoundingClientRect();return r.width>100&&r.left>=0&&r.right<=innerWidth;})),theme+' control bounds '+width);
   await page.screenshot({path:'.tmp/phase15-galaxy/tom-'+theme+'-'+width+'.png'});
  }
 }
 await page.evaluate(()=>{ItaSelect.destroyWithin(document.getElementById('tom-fixture'));document.getElementById('tom-fixture').close();});
 check(await page.locator('#tom-fixture .ts-wrapper').count()===0,'Dialog cleanup removes all instances');
 check(errors.length===0,'No page runtime errors');
 return {checks:checks.length,results:checks,scope:'Four pilot adapter fixture with real upstream library/Smarty shell; no DB/Apache'};
}
