async(page)=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:18768/login');
  for(const command of [true,false]){
   await p.evaluate(value=>ItaMotion.setEnabled(value),command);
   const mode=command?'Command':'Focus';
   check(await p.locator('[data-motion-toggle]').textContent()==='Hiệu ứng: '+mode,'Exact short label '+mode);
   await p.waitForFunction(()=>document.getElementById('login-features').swiper?.autoplay.running);
   const before=await p.locator('#login-features').evaluate(n=>n.swiper.realIndex);
   await p.waitForFunction(index=>document.getElementById('login-features').swiper.realIndex!==index,before);
   check(true,'Real autoplay advances '+mode);
   check(await p.locator('#login-feature-controls').isVisible(),'Same carousel controls '+mode);
   for(const width of [1366,768,390]){await p.setViewportSize({width,height:1000});
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Login bounds '+mode+width);
    await p.screenshot({path:`D:/InfraCore/.tmp/sync-login-${mode}-${width}.png`,fullPage:true});
   }
  }
  check(await p.locator('.login-error').innerText()==='Chưa đăng nhập được\n\nTên đăng nhập, mật khẩu không đúng hoặc tài khoản chưa được cấp quyền. Vui lòng kiểm tra lại hoặc liên hệ Admin IT.','Clear generic rejection without account enumeration');
  check(!await p.locator('.login-error-details').getAttribute('open'),'Reference collapsed by default');
  await p.locator('.login-error-details summary').click();check((await p.locator('.login-error-details code').textContent()).trim()==='QA-ONLY-1234','Support reference preserved');
  check(await p.locator('[name=csrf_token]').inputValue()==='mock-csrf-no-session','CSRF field unchanged');
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>!document.getElementById('login-features').swiper);
  check(await p.locator('#login-feature-controls').isHidden(),'Reduced motion static in Focus');
  await p.evaluate(()=>ItaMotion.setEnabled(true));check(!await p.locator('#login-features').evaluate(n=>Boolean(n.swiper)),'Reduced motion static in Command');
  await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>{window.UI_MOTION_ENABLED=false;ItaMotion.refresh();});
  check(!await p.locator('#login-features').evaluate(n=>Boolean(n.swiper)),'Global motion flag still disables login carousel');
  await p.goto('http://127.0.0.1:18767/#overview');await p.locator('#dash-output .dash-chart-card').first().waitFor();
  for(const width of [1366,768,390]){await p.setViewportSize({width,height:1000});let baseline;
   for(const command of [true,false]){await p.evaluate(v=>ItaMotion.setEnabled(v),command);
    const layout=await p.locator('#dash-output').evaluate(n=>[...n.children].map(x=>{const s=getComputedStyle(x);return [x.className,s.gridColumnStart,s.gridColumnEnd,s.gridRowStart,s.gridRowEnd];}));
    if(command)baseline=JSON.stringify(layout);else check(JSON.stringify(layout)===baseline,'Dashboard same grid placement '+width);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Dashboard bounds '+command+width);
   }
  }
  await p.goto('http://127.0.0.1:18767/#alerts');await p.locator('#dash-output table').waitFor();
  check(!(await p.locator('#dash-output').innerText()).includes('Nhắc mới được ẩn'),'Removed explanatory alert banner');
  check(errors.length===0,'No runtime error');return {checks:checks.length,results:checks,scope:'Smarty + RAM mock; no DB/host'};
 }finally{await c.close();}
}
