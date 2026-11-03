async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,name)=>{if(!ok)throw Error(name);checks.push(name);};
 p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(()=>{localStorage.setItem('ita.redesign','a');localStorage.setItem('ita.motion','on');window.__transitions=0;const native=document.startViewTransition?.bind(document);if(native)document.startViewTransition=update=>{window.__transitions++;return native(update);};});
 try{
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>!!window.ItaRedesign&&!!window.ItaMotion);
  await p.locator('[data-view=assets]').click();await p.waitForFunction(()=>document.querySelector('#page-title').textContent==='Tài sản CNTT'&&!document.documentElement.dataset.itaTransition);
  check(await p.evaluate(()=>__transitions>0),'Native same-document transition used');
  await p.evaluate(()=>{location.hash='tickets';location.hash='assets';location.hash='users';});
  await p.waitForFunction(()=>document.querySelector('#page-title').textContent==='Tài khoản & phân quyền'&&!document.documentElement.dataset.itaTransition);check(true,'Rapid navigation settles on latest view');
  await p.evaluate(()=>{window.__before=__transitions;const d=document.createElement('dialog');d.id='qa-sensitive';document.body.append(d);d.showModal();ItaRedesign.transition(()=>document.body.dataset.qaUpdated='yes');});
  check(await p.evaluate(()=>__transitions===__before&&document.body.dataset.qaUpdated==='yes'),'Open dialog skips snapshots and still updates');
  await p.evaluate(()=>document.querySelector('#qa-sensitive').remove());
  await p.evaluate(()=>{const key=document.getElementById('license-key-output');key.hidden=false;key.textContent='SYNTHETIC-KEY';window.__before=__transitions;ItaRedesign.transition(()=>document.body.dataset.qaKey='updated');});
  check(await p.evaluate(()=>__transitions===__before&&document.body.dataset.qaKey==='updated'),'Visible license key skips snapshots');
  await p.evaluate(()=>{const key=document.getElementById('license-key-output');key.hidden=true;key.textContent='';});
  await p.evaluate(()=>{ItaRedesign.transition(()=>document.body.dataset.qaOff='updated');ItaMotion.setEnabled(false);});await p.waitForFunction(()=>!document.documentElement.dataset.itaTransition);
  check(await p.evaluate(()=>document.body.dataset.qaOff==='updated'&&!ItaMotion.enabled()),'Motion off during transition completes render without rejection');
  await p.evaluate(()=>ItaMotion.setEnabled(true));
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>window.__before=__transitions);await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>document.querySelector('#page-title').textContent==='Tài sản CNTT');check(await p.evaluate(()=>__transitions===__before),'Reduced motion skips native transition');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>{document.startViewTransition=undefined;location.hash='tickets';});await p.waitForFunction(()=>!document.querySelector('#tickets-panel').hidden);check(true,'Missing API fallback navigates');
  check(errors.length===0,'No page errors: '+errors.join(' | '));return{checks:checks.length,results:checks,scope:'Native Chrome + static Smarty mock, no DB'};
 }finally{await c.close();}
}
