async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[],requests=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>requests.push({url:r.url(),method:r.method()}));
 const root='http://127.0.0.1:18772/assets/ita/mock/';
 async function signIn(){await p.locator('#demo-identity').fill('QA-preview');await p.locator('#demo-password').fill('QA-preview-no-real-credential');await p.locator('#access-demo-form button').click();await p.waitForURL('**/access-roles.html');}
 try{
  await p.goto(root+'access-welcome.html');check(await p.locator('#access-main input').count()===0,'Welcome contains no login form');check(await p.locator('#access-main .access-primary').count()===1,'One primary sign-in action');
  check(await p.locator('.welcome-art img').evaluate(n=>n.complete&&n.naturalWidth>1000),'Original illustration loaded');
  await p.locator('#welcome-login').click();await p.waitForURL('**/access-login.html');check(await p.locator('#demo-password').getAttribute('type')==='password','Separate login page');
  await p.locator('#access-demo-form button').click();check(p.url().endsWith('access-login.html'),'Required fields block empty demo');
  await signIn();check(await p.locator('[data-area=admin]').isDisabled(),'Support cannot select admin');check(await p.locator('[data-area=manager]').isDisabled(),'Support cannot select manager');
  await p.locator('[data-area=support]').evaluate(n=>{n.dataset.area='admin';n.dispatchEvent(new Event('click',{bubbles:true}));n.dataset.area='support';});check(await p.locator('#role-result').isHidden(),'Forged area selection refused by mock handler');
  await p.locator('[data-area=support]').click();check(await p.locator('#role-result h2').textContent()==='Hỗ trợ kỹ thuật','Support preview shows matching functions');await p.locator('#choose-again').click();check(await p.locator('[data-area=support]').evaluate(n=>document.activeElement===n),'Return restores selection focus');
  await p.locator('#fixture-profile').selectOption('admin');await p.waitForURL('**/access-login.html');await signIn();check(await p.locator('[data-area=admin]').isEnabled(),'Admin fixture can select admin');await p.locator('[data-area=admin]').click();check(await p.locator('#role-result li').count()===4,'Admin preview includes full function groups');await p.locator('#choose-again').click();
  await p.locator('#fixture-profile').selectOption('manager');await p.waitForURL('**/access-login.html');await signIn();check(await p.locator('[data-area=admin]').isDisabled()&&await p.locator('[data-area=manager]').isEnabled(),'Manager fixture has bounded choices');
  check(await p.evaluate(()=>Object.values(sessionStorage).every(v=>!v.includes('QA-preview'))),'Credentials never stored in preview');
  for(const theme of ['command','focus'])for(const width of [1366,768,390])for(const view of ['welcome','login','roles']){
   await p.setViewportSize({width,height:900});await p.goto(root+'access-'+view+'.html');await p.locator('#fixture-theme').selectOption(theme);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+'/'+view+'/'+width+' bounds');
   check(await p.locator('#access-mock-bar').isVisible(),theme+'/'+view+'/'+width+' mock status visible');
   if(theme==='focus'&&view==='welcome')check(await p.locator('.welcome-art').evaluate(n=>{const figure=n.getBoundingClientRect(),image=n.querySelector('img').getBoundingClientRect(),copy=document.querySelector('.welcome-copy').getBoundingClientRect();return image.left>=figure.left-1&&image.right<=figure.right+1&&(innerWidth<=700||copy.right<figure.left);}),theme+'/'+view+'/'+width+' illustration does not overlap copy');
   await p.screenshot({path:'D:/InfraCore/.tmp/access-preview/'+theme+'-'+view+'-'+width+'.png',fullPage:true});
  }
  await p.evaluate(()=>sessionStorage.removeItem('ita.mock.access.user'));await p.goto(root+'access-roles.html');await p.waitForURL('**/access-login.html');check(true,'Direct selection page without demo state returns to login');
  check(requests.every(r=>r.method==='GET'&&r.url.startsWith('http://127.0.0.1:18772/')),'Only loopback GET assets/navigation, no auth or API calls');check(requests.every(r=>!r.url.includes('QA-preview')),'No credentials in navigation or resource URLs');check(errors.length===0,'No console or page errors');
  return{checks:checks.length,results:checks,scope:'Standalone UI mock only; no real authentication, sessions, permissions or DB verification'};
 }finally{await c.close();}
}
