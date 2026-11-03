async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,name,detail)=>{if(!ok)throw Error(name+' '+JSON.stringify(detail??''));checks.push(name);};
 p.on('pageerror',e=>errors.push(e.message));await c.addInitScript(()=>localStorage.setItem('ita.motion','off'));
 const views=['overview','assets','imports','assignments','licenses','tickets','lifecycle','forecast','users','audit','alerts','reports','network'];
 try{
  await c.request.post('http://127.0.0.1:18767/review/control',{headers:{'X-Local-Review':'mock-only'},data:{reset:true}});
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  const contrast=await p.evaluate(()=>{
   const s=getComputedStyle(document.body),rgb=k=>{const h=s.getPropertyValue('--ita-'+k).trim().replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);};
   const lum=k=>rgb(k).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
   return ['bg','surface','surface-2','galaxy-lavender','galaxy-sky','galaxy-rose'].map(b=>({background:b,ratio:(Math.max(lum(b),lum('text-muted'))+.05)/(Math.min(lum(b),lum('text-muted'))+.05)}));
  });for(const pair of contrast)check(pair.ratio>=4.5,'Secondary text contrast on '+pair.background,pair.ratio);
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});
   for(const view of views){
    await p.evaluate(v=>location.hash=v,view);await p.waitForFunction(v=>document.documentElement.dataset.itaView===v,view);await p.waitForTimeout(220);await p.evaluate(()=>scrollTo(0,0));
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),view+' bounds '+width);
    await p.screenshot({path:`D:/InfraCore/.tmp/phase15-galaxy/final-${view}-${width}.png`});
   }
  }
  await p.evaluate(()=>location.hash='assets');await p.waitForFunction(()=>ItaMotion.ambientEnabled());
  check(await p.locator('#sidebar').evaluate(n=>n.getBoundingClientRect().right<=0),'Mobile closed sidebar fully outside viewport');
  await p.locator('#menu-toggle').click();check(await p.locator('#sidebar').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;}),'Mobile floating menu within viewport');await p.locator('#sidebar-backdrop').click({position:{x:375,y:450}});
  await p.setViewportSize({width:1366,height:900});const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const cpu=await p.evaluate(()=>new Promise(resolve=>{let start=0,previous=0;const times=[];const frame=t=>{if(!start)start=t;if(previous)times.push(t-previous);previous=t;if(times.length<60)requestAnimationFrame(frame);else{times.sort((a,b)=>a-b);resolve({samples:times.length,elapsed:t-start,median:times[30],p95:times[57],max:times[59],ambient:document.getAnimations().filter(a=>a.animationName?.startsWith('ita-galaxy-')).map(a=>({name:a.animationName,running:a.playState==='running'}))});}};requestAnimationFrame(frame);}));
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await cdp.detach();
  check(cpu.ambient.length===2&&cpu.ambient.every(a=>a.running),'Both ambient layers active during CPU4x sample');
  check(errors.length===0,'No JS errors',errors);return{checks:checks.length,results:checks,contrast,cpu,screenshots:39,browser:await c.browser().version(),scope:'RAM UI mock + native CSS layers, no DB/host; CPU throttle not GPU benchmark'};
 }finally{await c.close();}
}
