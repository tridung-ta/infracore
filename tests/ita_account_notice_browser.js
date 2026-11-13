async(page)=>{
 const c=await page.context().browser().newContext({viewport:{width:390,height:844}}),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 const reset=()=>c.request.post('http://127.0.0.1:18767/review/control',{headers:{'X-Local-Review':'mock-only'},data:{reset:true}});
 const inView=()=>p.locator('#admin-message').evaluate(n=>{const b=n.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight;});
 try{
  await reset();await p.goto('http://127.0.0.1:18767/#users');
  await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).click();await p.locator('#confirm-accept').click();
  await p.locator('#admin-message').filter({hasText:'Đã xóa quyền'}).waitFor();check(await inView(),'Revoke success visible at mobile');
  await p.locator('#admin-message .account-feedback-close').click();check(await p.locator('#admin-message').isHidden(),'Explicit close dismisses result');
  await reset();await p.reload();
  await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).click();await p.locator('#confirm-accept').click();
  await p.locator('#admin-message').filter({hasText:'Đã xóa quyền'}).waitFor();
  await p.waitForTimeout(3300);check(await p.locator('#admin-message').isHidden(),'Success follows approved three-second policy');
  check(await p.locator('#operation-history-list').textContent().then(text=>text.includes('Đã xóa quyền')),'Expired result remains in operation history');
  await reset();await p.reload();
  let posts=0;await p.route('**/admin.php?op=ita&act=access-revoke',r=>{posts++;return r.abort();});
  await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).click();await p.locator('#confirm-accept').click();
  await p.locator('#admin-message[role=alert]').filter({hasText:'Kết quả chưa rõ'}).waitFor();
  check(await inView(),'Network ambiguity scrolled into viewport');check(posts===1,'One explicit revoke request only');
  await p.evaluate(()=>{location.hash='#assets';});await p.waitForFunction(()=>document.getElementById('page-title').textContent==='Tài sản CNTT');
  await p.evaluate(()=>{location.hash='#users';});
  await p.waitForFunction(()=>document.getElementById('admin-message').textContent.includes('Có thao tác tài khoản chưa xác nhận'));
  check(await p.getByRole('button',{name:'Xóa quyền ITA của MOCK-C',exact:true}).isDisabled(),'Unknown result prevents repeat revoke');
  await p.goto('http://127.0.0.1:18767/#audit');
  for(const width of [1366,768,390]){await p.setViewportSize({width,height:1000});await p.locator('#audit-user').waitFor({state:'visible'});
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Audit no horizontal overflow '+width);
   check(await p.locator('#audit-people-help').evaluate(n=>!document.getElementById('audit-user').parentElement.contains(n)),'Account helper separated from select '+width);
   await p.screenshot({path:`D:/InfraCore/.tmp/audit-notice-${width}.png`});
  }
  return {checks:checks.length,results:checks,scope:'RAM fixture only; no DB/host'};
 }finally{await c.close();}
}
