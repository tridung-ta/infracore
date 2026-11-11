async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(()=>localStorage.setItem('ita.motion','off'));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>document.getElementById('dash-department').tomselect);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  check(await p.locator('#dash-group').evaluate(n=>n.options.length===3&&Boolean(n.tomselect)),'Short filter uses themed menu');
  const original=await p.locator('#dash-filters').evaluate(n=>JSON.stringify([...new FormData(n)]));
  await p.locator('#dash-department + .ts-wrapper .ts-control').click();
  check(await p.locator('#dash-department-ts-dropdown').isVisible(),'Department menu opens by pointer');
  check(await p.locator('#dash-department-ts-dropdown').locator('..').evaluate(n=>{const s=getComputedStyle(n);return s.borderTopWidth==='2px'&&s.backgroundColor==='rgba(231, 240, 247, 0.5)'&&s.opacity==='1'&&s.backdropFilter==='blur(16px)';}),'Tinted transparent glass and cyan frame, no text opacity fade');
  check(await p.locator('#dash-department-ts-dropdown .option').first().evaluate(n=>{const s=getComputedStyle(n);return s.opacity==='1'&&Number(s.fontWeight)>=600&&s.color==='rgb(16, 51, 75)';}),'Opaque dark option text');
  await p.emulateMedia({reducedMotion:'reduce'});
  check(await p.locator('#dash-department-ts-dropdown').locator('..').evaluate(n=>getComputedStyle(n).backgroundColor==='rgb(236, 242, 247)'),'Solid tinted menu accessibility fallback');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.keyboard.press('Escape');check(await p.locator('#dash-department-ts-dropdown').isHidden(),'Escape closes menu');
  check(await p.locator('#dash-filters').evaluate(n=>JSON.stringify([...new FormData(n)]))===original,'Opening menu preserves form payload');
  await p.locator('#dash-group + .ts-wrapper .ts-control').click();await p.locator('#dash-group-ts-dropdown [data-value="department"]').click();
  check(await p.locator('#dash-group').inputValue()==='department','Pointer selection updates original select');
  check(await p.locator('#dash-group-ts-dropdown').isHidden(),'Selection closes menu');
  await p.locator('#dash-group-ts-control').focus();await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
  check(await p.locator('#dash-group').inputValue()!=='department','Keyboard selection updates original value');
  await p.locator('#dash-department').evaluate(n=>{n.append(new Option('QA <img src=x onerror=alert(1)>','qa-dynamic'));});
  await p.waitForFunction(()=>document.getElementById('dash-department').tomselect.options['qa-dynamic']);
  await p.locator('#dash-department + .ts-wrapper .ts-control').click();
  check(await p.locator('#dash-department-ts-dropdown').textContent().then(t=>t.includes('<img')),'Dynamic options synchronized as literal text');
  check(await p.locator('#dash-department-ts-dropdown img').count()===0,'Option labels cannot inject HTML');
  await p.keyboard.press('Escape');
  await p.locator('#dash-group').evaluate(n=>n.disabled=true);await p.waitForFunction(()=>document.getElementById('dash-group').tomselect.isDisabled);
  check(await p.locator('#dash-group-ts-control').isDisabled(),'Disabled state reaches visible control');
  await p.locator('#dash-group').evaluate(n=>n.disabled=false);await p.waitForFunction(()=>!document.getElementById('dash-group').tomselect.isDisabled);
  await p.locator('#dash-filters').evaluate(n=>n.reset());await p.waitForFunction(()=>document.getElementById('dash-group').tomselect.getValue()==='category');
  check(await p.locator('#dash-group').inputValue()==='category','Reset synchronizes native and visible value');
  check(await p.locator('#dash-department + .ts-wrapper .item').textContent().then(t=>t.includes('Tất cả trong phạm vi')),'Reset retains default department label');
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.locator('#dash-group + .ts-wrapper .ts-control').evaluate(n=>n.scrollIntoView({block:'center'}));await p.locator('#dash-group + .ts-wrapper .ts-control').click();
   check(await p.locator('#dash-group-ts-dropdown').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;}),'Menu bounds '+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page bounds '+width);
   await p.screenshot({path:'D:/InfraCore/.tmp/focus-select-'+width+'.png'});await p.keyboard.press('Escape');
  }
  await p.evaluate(()=>ItaMotion.setEnabled(true));await p.waitForFunction(()=>Boolean(document.getElementById('dash-group').tomselect));
  check(await p.locator('#dash-group + .ts-wrapper').isVisible(),'Command shares themed short filter');
  await p.evaluate(()=>ItaMotion.setEnabled(false));await p.waitForFunction(()=>document.getElementById('dash-group').tomselect);
  check(await p.locator('#dash-group').inputValue()==='category','Theme switch preserves original value');
  await p.evaluate(()=>{ItaSelect.destroyWithin(document.getElementById('dash-filters'));window.TomSelect=undefined;ItaSelect.refresh();});
  check(await p.locator('#dash-group').isVisible(),'Missing library leaves native control usable');
  check(errors.length===0,'No JS errors');return{checks:checks.length,results:checks,scope:'Actual templates/adapter/upstream library + RAM API mock, no DB/host'};
 }finally{await c.close();}
}
