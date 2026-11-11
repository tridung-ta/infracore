async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  for(const width of [1366,1200,1199,768,390])for(const command of [true,false]){
   await p.setViewportSize({width,height:900});await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
   await p.evaluate(async v=>{ItaMotion.setEnabled(v);await ItaMotion.whenThemeSettled();await document.fonts.ready;},command);
   check(await p.locator('.hero-art-notes li').count()===3,'three illustration annotations '+width+command);
   check(await p.locator('.hero-art-notes').evaluate((e,wide)=>(getComputedStyle(e).display!=='none')===wide,width>=1200),'annotations only where a desktop gutter exists '+width+command);
   check(await p.locator('.hero-art-notes').evaluate(e=>e.inert&&getComputedStyle(e).pointerEvents==='none')&&await p.locator('.hero-art-notes a,.hero-art-notes button').count()===0,'decorative notes do not impersonate shortcuts '+width+command);
   if(width>=1200){
    const copy=await p.locator('.welcome-copy').boundingBox(),cta=await p.locator('#welcome-login').boundingBox();
    const art=await p.locator('.login-visual-stage').boundingBox(),legend=await p.locator('.hero-art-notes').boundingBox();
    check(art.x-copy.x-copy.width>=16&&art.x-copy.x-copy.width<=32&&art.width>=copy.width*1.4,'compact center gutter and larger illustration '+width+command);
    check(legend.y>=art.y+art.height&&legend.x>=art.x&&legend.x+legend.width<=art.x+art.width,'legend anchored below image '+width+command);
    for(const note of await p.locator('.hero-art-notes li').all()){
     const r=await note.boundingBox();check(r.x>=copy.x+copy.width&&!(r.x<cta.x+cta.width&&r.x+r.width>cta.x&&r.y<cta.y+cta.height&&r.y+r.height>cta.y),'note avoids copy and CTA '+width+command);
    }
   }
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'bounded layout '+width+command);
   await p.screenshot({path:'.tmp/hero-notes-'+width+'-'+command+'.png',fullPage:true});
  }
  check(errors.length===0,'no JS errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
