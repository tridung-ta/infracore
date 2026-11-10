async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  for(const mode of ['command','focus'])for(const [width,height] of [[1366,768],[768,768],[390,720],[390,480]]){
   await p.setViewportSize({width,height});await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),mode);
   if(width<768)await p.locator('#menu-toggle').click();
   await p.waitForTimeout(400);
   check(await p.locator('#sidebar .brand').evaluate(n=>n.getBoundingClientRect().top>=document.getElementById('local-review-bar').getBoundingClientRect().bottom),'Preview notice does not cover logo '+mode+' '+width+'x'+height);
   check(await p.locator('#sidebar .main-nav').evaluate(n=>{const r=n.getBoundingClientRect(),s=document.getElementById('sidebar').getBoundingClientRect();return r.height>=44&&r.top>=s.top&&r.bottom<=s.bottom&&getComputedStyle(n).overflowY==='auto';}),mode+' nav scroll bounds '+width+'x'+height);
   check(await p.locator('#sidebar .profile').evaluate(n=>{const r=n.getBoundingClientRect(),s=document.getElementById('sidebar').getBoundingClientRect();return r.top>=s.top&&r.bottom<=s.bottom+1&&r.right<=s.right+1;}),mode+' account remains inside frame '+width+'x'+height);
   if(width===768)check(await p.locator('#sidebar>.motion-toggle').evaluate(n=>getComputedStyle(n).fontSize==='0px'&&n.scrollWidth<=n.clientWidth+1),'Rail motion control fits '+mode);
   const before=await p.locator('#sidebar .brand').boundingBox();
   await p.locator('#sidebar .main-nav').evaluate(n=>n.scrollTop=n.scrollHeight);
   const after=await p.locator('#sidebar .brand').boundingBox();check(Math.abs(before.y-after.y)<1,mode+' scrolling preserves brand '+width+'x'+height);
   const last=p.locator('#sidebar a[data-view="inventory"]');await last.focus();
   check(await last.evaluate(n=>{const r=n.getBoundingClientRect(),v=n.closest('nav').getBoundingClientRect();return r.top>=v.top-1&&r.bottom<=v.bottom+1&&!!n.getAttribute('aria-label')&&!!n.title;}),mode+' last destination reachable and named '+width+'x'+height);
   await p.screenshot({path:'.tmp/sidebar-'+mode+'-'+width+'x'+height+'.png'});
   if(width<768)await p.keyboard.press('Escape');
  }
  check(errors.length===0,'No JS errors');return{checks:checks.length,results:checks,scope:'Local RAM fixture; no DB/host'};
 }finally{await c.close();}
}
