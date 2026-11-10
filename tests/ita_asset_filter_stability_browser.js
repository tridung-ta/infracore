async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label,detail)=>{if(!ok)throw Error(label+' '+JSON.stringify(detail));checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.addInitScript(()=>{window.ITA_SELECT_THRESHOLD=0;});
  await p.goto('http://127.0.0.1:18767/#assets');await p.waitForFunction(()=>document.getElementById('filter-category_id')?.tomselect);
  const refresh=async()=>{const response=p.waitForResponse(r=>{const u=new URL(r.url());return u.pathname==='/admin.php'&&u.searchParams.get('act')==='categories';});await p.evaluate(()=>dispatchEvent(new Event('ita:refresh')));await response;await p.waitForTimeout(150);};
  for(const theme of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
   for(const [id,query] of [['filter-category_id','Máy'],['department-filter','Văn']]){
    await p.locator('#'+id+'-ts-control').fill(query);
    const initial=await p.evaluate(key=>({active:document.activeElement.id,query:document.getElementById(key).tomselect.control_input.value}),id);
    await p.evaluate(key=>{window.__filterControl=document.getElementById(key).tomselect.control_input;},id);
    await refresh();
    const state=await p.evaluate(key=>{const t=document.getElementById(key).tomselect;return {same:t.control_input===window.__filterControl,query:t.control_input.value,focused:document.activeElement===t.control_input,active:document.activeElement.id};},id);
    check(state.same&&state.query===query&&state.focused,'Refresh preserves typing and focus '+id+' '+theme+' '+width,{initial,state});
    await p.keyboard.press('Escape');await p.locator('#asset-search').focus();
   }
  }
  const changes=await p.evaluate(()=>{
   const select=document.getElementById('filter-category_id');
   ItaSelect.options(select,[new Option('Tất cả loại',''),new Option('QA changed','901')],'901');
   const changed=select.value==='901'&&select.selectedOptions[0].text==='QA changed'&&select.tomselect.getValue()==='901';
   const group=document.createElement('optgroup');group.label='QA group';group.append(new Option('QA grouped','902'));
   ItaSelect.options(select,[new Option('Tất cả loại',''),group],'902');
   const disabled=group.cloneNode(true);disabled.disabled=true;ItaSelect.options(select,[new Option('Tất cả loại',''),disabled],'902');
   const groupChanged=select.querySelector('optgroup').disabled;
   const constructor=window.TomSelect;ItaSelect.destroy(select);window.TomSelect=undefined;
   ItaSelect.options(select,[new Option('Tất cả loại',''),new Option('QA native','903')],'903');
   const native=!select.tomselect&&select.value==='903';window.TomSelect=constructor;
   return{changed,groupChanged,native};
  });
  check(changes.changed,'Changed catalogs update options and selected value');
  check(changes.groupChanged,'Changed optgroup disabled state is retained');
  check(changes.native,'Native fallback works without Tom Select');
  check(errors.length===0,'No JS errors');return{checks:checks.length,results:checks,scope:'Local RAM transport; select threshold0 for enhanced-control cases; GET-only; no DB/host'};
 }finally{await c.close();}
}
