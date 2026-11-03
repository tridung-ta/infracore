async page=>{
 const c=await page.context().browser().newContext({viewport:{width:390,height:900}}),p=await c.newPage(),results=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);results.push(label);};
 await c.addInitScript(()=>{localStorage.setItem('ita.redesign','a');localStorage.setItem('ita.motion','off');});
 try{
  await p.goto('http://127.0.0.1:18767/#users');await p.waitForFunction(()=>!!window.ItaMotion&&window.itaLiveContext);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);await p.waitForTimeout(150);
  for(const width of [1366,768,390])for(const view of ['users','alerts','forecast']){
   await p.setViewportSize({width,height:900});await p.evaluate(v=>location.hash=v,view);await p.waitForFunction(v=>document.documentElement.dataset.itaView===v,view);await p.waitForTimeout(250);await p.evaluate(()=>scrollTo(0,0));
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),view+' width '+width);
   if(width===390)check(await p.locator('.topbar .dashboard-bell-label').evaluate(n=>getComputedStyle(n).clipPath==='inset(50%)'),'Mobile bell description remains accessible without overflow '+view);
   await p.screenshot({path:`D:/InfraCore/.tmp/phase15-build/final/confirm-${view}-${width}.png`,fullPage:true});
  }
  return{checks:results.length,results,scope:'One visual confirmation after batched CSS fixes; RAM mock, no DB'};
 }finally{await c.close();}
}
