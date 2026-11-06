/** Current entry-point smoke. Detailed security matrix: ita_access_sequential_browser.js. */
async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),root='http://127.0.0.1:18773',url=a=>root+'/admin.php?op=ita&act='+a;let checks=0;
 const check=ok=>{if(!ok)throw Error('access build smoke '+(checks+1));checks++;};
 try{
  await p.goto(url('signin'));check(p.url().endsWith('act=login')&&await p.locator('#username').count()===0);
  check(await p.locator('#welcome-login').count()===1&&await p.locator('.access-steps li').count()===3);
  await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');check(await p.locator('#username').count()===1);
  await p.locator('#username').fill('admin');await p.locator('#password').fill('QA-only-phase18');await p.locator('button[type=submit]').click();await p.waitForURL('**act=access-context');
  check(await p.locator('button[value=assigned]').count()===1&&await p.locator('button[value=admin],button[value=support]').count()===0);
  const token=await p.locator('input[name=csrf_token]').first().getAttribute('value');
  check((await c.request.get(url('users'))).status()===401);
  check((await c.request.post(url('access-context'),{form:{csrf_token:token,context:'admin'},maxRedirects:0})).status()===403);
  check((await c.request.post(url('access-context'),{form:{csrf_token:token,context:'assigned'},maxRedirects:0})).status()===303);
  return {passed:checks,scope:'Current sequential contract smoke, fake SQL only; full guard suite separate'};
 }finally{await c.close();}
}
