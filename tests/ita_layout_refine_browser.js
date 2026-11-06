async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  await c.request.post('http://127.0.0.1:18767/review/control',{headers:{'X-Local-Review':'mock-only'},data:{reset:true}});
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.ItaMotion&&window.itaLiveContext);await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const mode of ['command','focus'])for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});await p.evaluate(m=>{ItaMotion.setEnabled(m==='command');location.hash='overview';},mode);await p.waitForTimeout(450);
   check(await p.locator('#dash-output .kpi').evaluateAll(ns=>ns.length===4&&ns.every(n=>{const s=getComputedStyle(n);return [s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth].every(v=>v==='2px');})),mode+' all four KPI edges '+width);
   check(await p.locator('#dash-heading').evaluate(n=>getComputedStyle(n).clipPath==='inset(50%)'),mode+' duplicate heading visually hidden '+width);
   await p.evaluate(()=>location.hash='assets');await p.waitForTimeout(450);
   check(await p.locator('#filter-form').evaluate(n=>{const a=n.getBoundingClientRect(),b=document.getElementById('assets-panel').getBoundingClientRect();return a.left-b.left>=16&&b.right-a.right>=16;}),mode+' filter inset '+width);
   const original=await p.locator('#status-filter').evaluate(n=>n.selectedOptions[0].textContent);
   await p.locator('#status-filter').evaluate(n=>n.selectedOptions[0].textContent='QA nhãn trạng thái rất dài '.repeat(12));await p.waitForTimeout(50);
   check(await p.locator('#status-filter + .ts-wrapper .ts-control').evaluate(n=>n.getBoundingClientRect().right<=innerWidth+1&&getComputedStyle(n.querySelector('.item')).textOverflow==='ellipsis'),mode+' long selected label '+width);
   await p.locator('#status-filter').evaluate((n,text)=>n.selectedOptions[0].textContent=text,original);
   await p.evaluate(()=>location.hash='licenses');await p.locator('#license-rows button').first().waitFor();
   await p.locator('#license-rows button').first().click();check(await p.locator('#license-record').isVisible(),mode+' license action reachable '+width);
   check(await p.locator('#license-live>.table-scroll').evaluate(n=>getComputedStyle(n).overflowX==='auto'&&n.getBoundingClientRect().right<=innerWidth+1),mode+' local license table scroll '+width);
   await p.evaluate(()=>location.hash='network');await p.locator('#network-link-rows button').first().waitFor();
   await p.locator('#network-link-rows button').first().click();check(await p.locator('#network-edit-id').inputValue()!=='',mode+' network edit action reachable '+width);
   check(await p.locator('#network-content>.table-scroll').evaluate(n=>getComputedStyle(n).overflowX==='auto'&&n.getBoundingClientRect().right<=innerWidth+1),mode+' local network table scroll '+width);
   await p.locator('#network-search').focus();await p.evaluate(()=>{window.__layoutConfirm=ItaUi.confirm({title:'QA xác nhận bố cục',message:'Nội dung tiếng Việt dài để kiểm tra khung xác nhận trên màn hình hẹp. '.repeat(6),confirmLabel:'Xác nhận kiểm tra'});});
   check(await p.locator('#confirm-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&n.contains(document.activeElement);}),mode+' dialog bounds and focus '+width);
   await p.keyboard.press('Escape');check(await p.evaluate(async()=>await __layoutConfirm)===false,mode+' Escape cancels without write '+width);
   check(await p.locator('#network-search').evaluate(n=>document.activeElement===n),mode+' dialog restores trigger focus '+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' document remains bounded '+width);
  }
  await p.setViewportSize({width:683,height:450});await p.evaluate(()=>location.hash='assets');await p.waitForTimeout(450);
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Compact CSS viewport equivalent to desktop 200 percent zoom');
  check(errors.length===0,'No JS errors');return{checks:checks.length,results:checks,scope:'Actual controls/DOM/JS/CSS with RAM API mock; no DB/host; zoom represented by CSS viewport size'};
 }finally{await c.close();}
}
