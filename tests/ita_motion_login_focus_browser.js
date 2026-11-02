async page => {
 const ctx=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await ctx.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 try{
  await p.goto('http://127.0.0.1:18768/login');
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});
   await p.evaluate(()=>ItaMotion.setEnabled(false));
   check(await p.locator('#login-features').evaluate(n=>!n.swiper),'Focus destroys carousel '+width);
   check(await p.locator('#login-features .swiper-slide').evaluateAll(ns=>ns.length===3&&ns.every(n=>n.getClientRects().length>0)),'Focus keeps all three cards readable '+width);
   check(await p.locator('#login-features .ita-feature').first().evaluate(n=>getComputedStyle(n).display==='grid'),'Focus uses compact static cards '+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow '+width);
   await p.screenshot({path:'.tmp/pw-output/login-focus-fix-'+width+'.png',fullPage:true});
   await p.evaluate(()=>ItaMotion.setEnabled(true));
   await p.waitForFunction(()=>!!document.getElementById('login-features').swiper);
   check(true,'Command recreates carousel '+width);
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.waitForFunction(()=>!document.getElementById('login-features').swiper);
   check(await p.locator('#login-feature-controls').isHidden(),'Reduced motion static '+width);
   await p.emulateMedia({reducedMotion:'no-preference'});
  }
  return {checks:checks.length,results:checks,scope:'Actual Smarty, local source-CSP fixture; no DB/host'};
 }finally{await ctx.close();}
}
