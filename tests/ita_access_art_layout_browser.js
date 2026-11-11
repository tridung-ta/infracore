async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 const url='http://127.0.0.1:18773/admin.php?op=ita&act=login';
 try{
  for(const theme of ['command','focus'])for(const width of [1366,768,390])for(const view of ['welcome','signin']){
   await c.clearCookies();await p.goto(url);if(view==='signin'){await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');}
   await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);await p.setViewportSize({width,height:900});
   await p.locator('.login-visual-stage.is-ready').waitFor({state:'visible'});
   check(await p.locator('.login-visual-stage .login-ambient-3d').count()===1,theme+width+view+' model occupies dedicated stage');
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+width+view+' bounded document');
   if(view==='signin'){
    check(await p.evaluate(()=>{const a=document.querySelector('.login-visual-stage').getBoundingClientRect(),b=document.querySelector('.access-card').getBoundingClientRect();return a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;}),theme+width+' model does not overlap login form');
    if(width===390)check(await p.evaluate(()=>document.querySelector('.access-card').getBoundingClientRect().bottom<document.querySelector('.login-story').getBoundingClientRect().top),theme+' mobile prioritizes login form');
   }else check(await p.locator('.welcome-diagram').isHidden(),theme+width+' welcome has one main illustration');
   await p.screenshot({path:'.tmp/access-stage-'+theme+'-'+view+'-'+width+'.png',fullPage:true});
  }
  await p.locator('.login-visual-stage').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('.login-visual-stage').dataset.running==='on');
  check(true,'Visible stage runs its float');await p.locator('#username').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('.login-visual-stage').dataset.running==='off');
  check(true,'Offscreen stage stops its float');
  return{checks:checks.length,results:checks,scope:'Actual application fixture; fake transport; no DB/host'};
 }finally{await c.close();}
}
