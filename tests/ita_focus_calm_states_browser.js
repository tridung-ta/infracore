async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 const styles=()=>p.evaluate(()=>{
  const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),lum=s=>rgb(s).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const body=getComputedStyle(document.body),panel=getComputedStyle(document.querySelector('.access-card')),input=getComputedStyle(document.getElementById('username')),button=getComputedStyle(document.querySelector('.access-form .access-primary')),error=document.querySelector('.access-error'),e=error&&getComputedStyle(error),probe=document.createElement('span');
  probe.style.color=body.getPropertyValue('--ita-accent');document.body.append(probe);const accent=getComputedStyle(probe).color;probe.remove();
  return{body:body.backgroundColor,bodyLight:lum(body.backgroundColor),panelLight:lum(panel.backgroundColor),border:ratio(input.borderTopColor,input.backgroundColor),outline:ratio(input.outlineColor,input.backgroundColor),button:ratio(button.color,button.backgroundColor!=='rgba(0, 0, 0, 0)'?button.backgroundColor:accent),cursor:button.cursor,error:e?ratio(e.color,panel.backgroundColor):null};
 });
 try{
  await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');await p.evaluate(async()=>{ItaMotion.setEnabled(false);await ItaMotion.whenThemeSettled();});
  await p.locator('#login-title').click();let s=await styles();
  check(s.bodyLight<.85,'Focus background luminance reduced from near-white');check(s.panelLight<.95,'form surface is softly tinted');check(s.border>=3,'unfocused field edge contrast at least 3');
  check(s.button>=4.5,'normal button text remains readable at gradient start');
  await p.locator('#username').focus();s=await styles();check(s.outline>=3,'keyboard focus outline contrast at least 3');
  await p.locator('.access-form .access-primary').hover();s=await styles();check(s.button>=4.5,'hover button text remains readable');
  await p.locator('.access-form .access-primary').evaluate(e=>e.disabled=true);s=await styles();check(await p.locator('.access-form .access-primary').isDisabled()&&s.cursor==='not-allowed'&&s.button>=4.5,'disabled control retains legible text and disabled affordance');
  await p.locator('.access-form .access-primary').evaluate(e=>e.disabled=false);
  await p.locator('#login-title').evaluate(e=>{const notice=document.createElement('div');notice.className='access-error';notice.setAttribute('role','alert');notice.textContent='Thông tin đăng nhập chưa hợp lệ.';e.after(notice);});
  s=await styles();check(s.error>=4.5,'error notice text contrast remains readable (presentation fixture)');await p.locator('.access-error').evaluate(e=>e.remove());
  const before=await p.locator('#username').boundingBox();await p.evaluate(async()=>{ItaMotion.setEnabled(true);await ItaMotion.whenThemeSettled();});s=await styles();check(s.body==='rgb(8, 19, 35)','Command palette is unchanged');
  await p.evaluate(async()=>{ItaMotion.setEnabled(false);await ItaMotion.whenThemeSettled();});const after=await p.locator('#username').boundingBox();check(['x','y','width','height'].every(k=>Math.abs(before[k]-after[k])<1),'palette switch preserves form geometry');
  return{passed:checks.length,checks,scope:'Local presentation fixture; disabled/error states injected for CSS inspection, not backend validation'};
 }finally{await c.close();}
}
