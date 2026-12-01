async(page)=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];const check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 try{await p.goto('http://127.0.0.1:18779/#audit');await p.waitForFunction(()=>window.ItaAuditView);
  const result=await p.evaluate(()=>{const view=ItaAuditView,render=(before,after)=>view.changes({before_json:JSON.stringify(before),after_json:JSON.stringify(after)}),part=render({name:'active',note:'pending',role:'support_technician',status:'pending'},{name:'pending',note:'constructor',role:'system_manager',status:'resolved',code:'toString',license_key_enc:'DO-NOT-SHOW',extra:{password:'DO-NOT-SHOW',note:'active'}});return {text:part.textContent,html:part.outerHTML,empty:render(null,null).querySelectorAll('details').length,malformed:view.changes({before_json:'{bad'}).textContent,xss:render(null,{name:'<img src=x onerror=alert(1)>'}).querySelectorAll('img').length};});
  check(result.text.includes('active')&&result.text.includes('pending'),'Arbitrary names/notes preserved verbatim');check(result.text.includes('constructor')&&result.text.includes('toString'),'Prototype names preserved as text');check(result.text.includes('Quản lý hệ thống')&&result.text.includes('Đã hoàn tất'),'Only role/status enum translated');check(!result.text.includes('DO-NOT-SHOW'),'Sensitive nested and top-level values hidden');check(!result.text.includes('function Object'),'No inherited map members displayed');check(result.empty===0,'Null event no empty disclosure');check(result.malformed.includes('Không đọc được'),'Malformed JSON handled per event');check(result.xss===0,'Markup rendered as text');
  const asset=await p.evaluate(()=>{const n=ItaAuditView.changes({before_json:JSON.stringify({brand:'Cũ',location:'A',serial_no:'UNCHANGED'}),after_json:JSON.stringify({brand:'Mới',location:'B',serial_no:'UNCHANGED',specs:'<img src=x>'})});return{text:n.textContent,rows:n.querySelectorAll('tbody tr').length,headers:[...n.querySelectorAll('th')].every(h=>h.scope==='col'),images:n.querySelectorAll('img').length};});
  check(asset.text.includes('Thương hiệu')&&asset.text.includes('Vị trí')&&asset.text.includes('Cấu hình / thông số'),'Asset history vocabulary is readable');
  check(asset.rows===3&&!asset.text.includes('UNCHANGED'),'Only changed fields shown');
  check(asset.headers&&asset.images===0,'Comparison headers accessible and values escaped');
  const partial=await p.evaluate(()=>{
   const render=(before,after)=>ItaAuditView.changes({before_json:JSON.stringify(before),after_json:JSON.stringify(after)});
   const event=render({status:1,enabled:0,permissions:['asset.read']},{enabled:true});
   return {text:event.textContent,rows:[...event.querySelectorAll('tbody tr')].map(n=>n.textContent),nullText:render({note:'Old'},{note:null}).textContent,emptyPermissions:render({permissions:['asset.read']},{permissions:[]}).textContent};
  });
  check(partial.text.includes('Không ghi trong sự kiện')&&!partial.rows.find(n=>n.startsWith('Quyền chức năng')).includes('Chưa có'),'Missing after field never claims permission deletion');
  check(partial.rows.find(n=>n.startsWith('Cho phép truy cập'))==='Cho phép truy cậpKhôngCó','Numeric and boolean access flags share readable labels');
  check(partial.nullText.includes('Chưa có')&&partial.emptyPermissions.includes('Không có'),'Explicit null and empty list remain distinct from absent field');
  const navigation=await p.evaluate(()=>{
   document.body.dataset.mode='live';const result=[];
   for(const role of ['admin_it','system_manager','support_technician']){window.itaLiveContext={user:{role,capabilities_enabled:false}};ItaPolicy.navigation();result.push({role,hidden:document.querySelector('[data-view="licenses"]').hidden});}
   for(const permissions of [[],['license.read']]){window.itaLiveContext={user:{role:'support_technician',capabilities_enabled:true,permissions}};ItaPolicy.navigation();result.push({permissions,hidden:document.querySelector('[data-view="licenses"]').hidden});}
   return result;
  });
  check(!navigation[0].hidden&&!navigation[1].hidden&&navigation[2].hidden,'Legacy roles hide licenses only for unauthorized support');
  check(navigation[3].hidden&&!navigation[4].hidden,'Capability navigation follows effective license.read');
 }finally{await c.close();}return {checks:checks.length,results:checks,scope:'Local formatter only, no DB/host'};
}
