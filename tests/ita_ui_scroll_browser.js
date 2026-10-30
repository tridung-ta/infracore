async page => {
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(()=>{localStorage.setItem('ita.motion','on');window.__scrollFrames=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,options){if(this.id.startsWith('scroll-fixture'))window.__scrollFrames.push({id:this.id,keys:Object.keys(frames[0])});return original.call(this,frames,options);};});
 try{
  await p.goto('http://127.0.0.1:18768/');await p.waitForFunction(()=>window.ItaScroll);
  await p.evaluate(()=>{const n=document.createElement('p');n.id='scroll-fixture-1';n.dataset.scrollReveal='';n.textContent='Nội dung kiểm cuộn';n.style.marginTop='150vh';document.body.append(n);ItaScroll.refresh();});
  check(await p.locator('#scroll-fixture-1').evaluate(n=>getComputedStyle(n).opacity==='1'),'Content visible by default before intersection');
  await p.locator('#scroll-fixture-1').scrollIntoViewIfNeeded();await p.waitForFunction(()=>__scrollFrames.some(r=>r.id==='scroll-fixture-1'));
  check(await p.evaluate(()=>__scrollFrames[0].keys.every(k=>['transform','opacity'].includes(k))),'Scroll WAAPI only uses transform/opacity');
  await p.evaluate(()=>{ItaScroll.refresh();ItaScroll.refresh();});await p.waitForTimeout(220);
  check(await p.evaluate(()=>__scrollFrames.filter(r=>r.id==='scroll-fixture-1').length===1),'One entrance per node; repeated refresh does not duplicate');
  await p.evaluate(()=>{ItaMotion.setEnabled(false);const n=document.createElement('p');n.id='scroll-fixture-off';n.dataset.scrollReveal='';n.textContent='Nội dung tĩnh';document.body.append(n);ItaScroll.refresh();});
  await p.locator('#scroll-fixture-off').scrollIntoViewIfNeeded();await p.waitForTimeout(220);
  check(await p.evaluate(()=>!__scrollFrames.some(r=>r.id==='scroll-fixture-off')),'Motion off prevents scroll animation');
  check(await p.locator('#scroll-fixture-off').isVisible(),'Motion off preserves content');
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>ItaMotion.setEnabled(true));await p.waitForTimeout(220);
  check(await p.evaluate(()=>!__scrollFrames.some(r=>r.id==='scroll-fixture-off')),'Reduced motion prevents observer animation');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForFunction(()=>__scrollFrames.some(r=>r.id==='scroll-fixture-off'));
  check(true,'Re-enabling motion observes previously unplayed content');
  await p.evaluate(()=>{ItaMotion.setEnabled(false);});
  check(await p.evaluate(()=>[...document.querySelectorAll('[data-scroll-reveal]')].every(n=>n.getAnimations().length===0)),'Motion off cancels tracked animations');
  await p.evaluate(()=>{document.getElementById('scroll-fixture-1').remove();document.getElementById('scroll-fixture-off').remove();ItaScroll.refresh();});
  check(errors.length===0,'Detached targets and refresh produce no runtime errors');
 }finally{await c.close();}
 return {checks:checks.length,results:checks,scope:'IntersectionObserver/rAF/WAAPI in real browser; synthetic target; no DB/Apache'};
}
