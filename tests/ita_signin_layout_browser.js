async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 try{
  for(const width of [1366,768,390])for(const theme of ['command','focus']){
   await c.clearCookies();await p.setViewportSize({width,height:900});
   await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');
   await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);await p.evaluate(()=>ItaMotion.whenThemeSettled());
   const card=await p.locator('.access-card').boundingBox(),story=await p.locator('.login-story').boundingBox(),image=await p.locator('.login-visual-stage').boundingBox();
   check(width<=900?card.y+card.height<=story.y:story.x+story.width<=card.x,theme+width+' logical responsive order and no column overlap');
   check(card.width>=Math.min(340,width-40)&&card.x>=0&&card.x+card.width<=width,theme+width+' form readable and bounded');
   check(image.y>=story.y&&image.width<=story.width+1,theme+width+' image within story slot');
   for(const selector of ['#username','#password','#password-toggle','.access-form .access-primary']){
    const r=await p.locator(selector).boundingBox();check(r.height>=44&&r.x>=card.x&&r.x+r.width<=card.x+card.width,theme+width+selector+' target size and containment');
   }
   await p.locator('#username').focus();await p.keyboard.press('Tab');check(await p.locator('#password').evaluate(e=>e===document.activeElement),theme+width+' username to password keyboard order');
   await p.locator('#password').fill('fixture-value');await p.keyboard.press('Tab');await p.keyboard.press('Enter');
   check(await p.locator('#password').getAttribute('type')==='text'&&await p.locator('#password-toggle').getAttribute('aria-pressed')==='true',theme+width+' keyboard show password');
   await p.keyboard.press('Enter');check(await p.locator('#password').getAttribute('type')==='password',theme+width+' keyboard hide password');
   await p.locator('#password').fill('');
   check(await p.locator('#username').evaluate(e=>!e.checkValidity()),theme+width+' empty username native validation');
   await p.screenshot({path:'.tmp/signin-layout-'+theme+'-'+width+'.png',fullPage:true});
  }
  return{passed:checks.length,checks};
 }finally{await c.close();}
}
