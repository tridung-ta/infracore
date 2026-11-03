async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[],writes=[],foreign=[];
 const check=(ok,name,detail)=>{checks.push({name,ok:!!ok,detail});};
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',r=>{if(r.method()!=='GET')writes.push(r.method()+' '+new URL(r.url()).pathname);if(!r.url().startsWith('http://127.0.0.1:18767/')&&!r.url().startsWith('data:'))foreign.push(r.url());});
 await c.addInitScript(()=>{localStorage.setItem('ita.redesign','a');localStorage.setItem('ita.motion','on');});
 const views=['overview','assets','imports','assignments','licenses','tickets','lifecycle','forecast','users','audit','alerts','reports','network'];
 let screenshots=0;const contrast=[];
 try{
  await c.request.post('http://127.0.0.1:18767/review/control',{headers:{'X-Local-Review':'mock-only'},data:{reset:true}});
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>window.itaLiveContext&&window.ItaMotion);
  for(const mode of ['command','focus']){
   await p.evaluate(m=>ItaMotion.setEnabled(m==='command'),mode);
   contrast.push({mode,pairs:await p.evaluate(()=>{
    const s=getComputedStyle(document.body),rgb=k=>{const h=s.getPropertyValue('--ita-'+k).trim().replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);};
    const lum=k=>rgb(k).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
    return [['text','surface'],['text-muted','surface'],['text-muted','surface-2'],['text-muted','bg'],['on-accent','accent'],['success','success-soft'],['warning','warning-soft'],['danger','danger-soft']].map(([a,b])=>({pair:a+'/'+b,ratio:(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)}));
   })});
   for(const width of [1366,768,390]){
    await p.setViewportSize({width,height:900});
    for(const view of views){
     await p.evaluate(v=>location.hash=v,view);await p.waitForFunction(v=>document.documentElement.dataset.itaView===v,view);await p.waitForTimeout(650);
     await p.evaluate(()=>scrollTo(0,0));
     check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${mode}/${view}/${width}: overflow`);
     await p.screenshot({path:`D:/InfraCore/.tmp/phase15-build/final/${mode}-${view}-${width}.png`});screenshots++;
    }
   }
  }
  for(const row of contrast)for(const pair of row.pairs)check(pair.ratio>=4.5,'Contrast '+row.mode+' '+pair.pair,pair.ratio);
  await p.setViewportSize({width:1366,height:900});await p.evaluate(()=>{ItaMotion.setEnabled(true);location.hash='assets';});await p.waitForTimeout(700);
  const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const start=Date.now();await p.locator('[data-view=overview]').click();await p.waitForFunction(()=>document.documentElement.dataset.itaView==='overview'&&!document.documentElement.dataset.itaTransition);
  const cpu={clickThroughTransitionMs:Date.now()-start,frames:await p.evaluate(()=>new Promise(resolve=>{const intervals=[];let previous=performance.now();function frame(t){intervals.push(t-previous);previous=t;if(intervals.length<30)requestAnimationFrame(frame);else{intervals.sort((a,b)=>a-b);resolve({median:intervals[15],p95:intervals[28],max:intervals[29],samples:intervals.length});}}requestAnimationFrame(frame);}))};
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await cdp.detach();
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);check(await p.evaluate(()=>!ItaMotion.enabled()&&!document.getAnimations().some(a=>a.playState==='running')),'Reduced motion cancels animations');
  check(writes.length===0,'No writes from read-only matrix',writes);check(foreign.length===0,'No external requests',foreign);check(errors.length===0,'No page/console errors',errors);
  return{checks:checks.length,failed:checks.filter(x=>!x.ok),screenshots,contrast,cpu,browser:await c.browser().version(),scope:'RAM mock/read-only UI; no DB/Apache/host'};
 }finally{await c.close();}
}
