async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 try{
  for(const width of [1366,768,390])for(const view of ['welcome','signin']){
   await c.clearCookies();await p.setViewportSize({width,height:900});
   await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');
   if(view==='signin'){await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');}
   await p.evaluate(()=>ItaMotion.setEnabled(false));await p.evaluate(()=>ItaMotion.whenThemeSettled());
   await p.waitForFunction(()=>document.querySelector('.has-ecosystem-art'));
   await p.locator('.login-visual-stage').scrollIntoViewIfNeeded();await p.waitForTimeout(100);
   const styles=await p.evaluate(()=>{const scene=document.querySelector('.login-ambient-3d'),art=document.querySelector('.login-ambient-ecosystem'),root=document.querySelector('#login-ambient'),story=document.querySelector('.login-story');return{visibility:getComputedStyle(scene).visibility,opacity:+getComputedStyle(art).opacity,mask:getComputedStyle(root).maskImage,cover:story?getComputedStyle(story,'::before').display:null,bg:getComputedStyle(document.querySelector('.login-ambient-parallax'),'::before').backgroundImage};});
   check(styles.visibility==='visible'&&styles.opacity>=.9,'Focus art visible and stronger '+width+view);
   check(styles.bg.includes('radial-gradient'),'Focus color field shares scene '+width+view);
   if(view==='signin')check(styles.mask==='none'&&styles.cover==='none','signin art no longer obscured by left mask/story scrim '+width);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'bounded '+width+view);
   await p.screenshot({path:'.tmp/focus-vivid-'+width+'-'+view+'.png'});
  }
  check(errors.length===0,'no JS errors');return{passed:checks.length,checks};
 }finally{await c.close();}
}
