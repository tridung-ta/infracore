async page => {
 const c=await page.context().browser().newContext({viewport:{width:1366,height:1000}}),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw new Error(label);checks.push(label);};
 const text=selector=>p.locator(selector).evaluate(n=>n.textContent.replace(/\s+/g,' ').trim());
 try{
  await p.goto('http://127.0.0.1:18768/login');await p.waitForFunction(()=>document.getElementById('login-features').swiper);
  check(await text('#login-intro-title')==='Từ từng thiết bị đến cả hệ thống.','Approved login heading');
  check((await text('.login-focus-note')).endsWith('Ít trang trí hơn, chức năng vẫn như cũ.'),'Approved Focus sentence');
  check(await p.locator('#login-features .swiper-slide p').allTextContents().then(t=>t.includes('Tra cứu thông tin, trạng thái và lịch sử thiết bị theo quyền được cấp.')),'Approved L1-D');
  check(await p.locator('#login-features .swiper-slide p').allTextContents().then(t=>t.includes('Theo dõi người nhận, xác nhận và thu hồi; giữ lại từng lượt bàn giao để đối chiếu.')),'L2-D unchanged');
  check(await p.locator('#login-features h3').allTextContents().then(t=>t.includes('Theo dõi công việc vận hành')),'Approved L3-T');
  check(await p.locator('#login-features p').allTextContents().then(t=>t.includes('Theo dõi bảo trì, cảnh báo và dự báo ngân sách từ dữ liệu bạn được phép xem.')),'Approved L3-D');
  const region=p.getByRole('region',{name:'Giới thiệu tính năng InfraCore',exact:true});
  check(await region.getByRole('button',{name:'Trang trước',exact:true}).count()===1,'Effective accessible name of previous button from Swiper a11y');
  check(await region.getByRole('button',{name:'Trang tiếp theo',exact:true}).count()===1,'Effective accessible name of next button from Swiper a11y');
  check(await region.getByRole('button',{name:'Dừng trình chiếu',exact:true}).count()===1,'Pause accessible name');
  await region.getByRole('button',{name:'Dừng trình chiếu',exact:true}).click();
  check(await region.getByRole('button',{name:'Tiếp tục trình chiếu',exact:true}).count()===1,'Resume accessible name');
  check(await p.getByRole('button',{name:'Đăng nhập',exact:true}).count()===1,'Login accessible name retained');
  check(await p.getByRole('button',{name:'Hiện',exact:true}).count()===1,'Password reveal accessible name retained');
  await p.getByRole('button',{name:'Hiện',exact:true}).click();check(await p.getByRole('button',{name:'Ẩn',exact:true}).count()===1,'Password hide accessible name retained');
  check(await p.getByRole('button',{name:'Chuyển sang Focus: giao diện sáng, không hiệu ứng tự động',exact:true}).count()===1,'Theme toggle accessible name retained');
  await p.goto('http://127.0.0.1:18768/');await p.getByRole('button',{name:'Mở Hướng dẫn nhanh',exact:true}).click();
  const modal=p.getByRole('dialog',{name:'Hướng dẫn nhanh',exact:true});await modal.waitFor();await p.waitForFunction(()=>document.getElementById('quick-guide-slides').swiper);
  const descriptions=await p.locator('#quick-guide-slides p').allTextContents();
  check(descriptions.includes('Vào Tài sản CNTT, tìm theo mã hoặc tên rồi mở chi tiết. Tùy quyền, danh sách chỉ hiển thị thiết bị thuộc bộ phận bạn phụ trách.'),'Approved G1-D2');
  check(descriptions.includes('Nếu được cấp quyền, chọn thiết bị trong Phân bổ & thu hồi, mở hồ sơ rồi chọn người hoặc bộ phận nhận. Kiểm thông tin trước khi xác nhận.'),'Approved G2-D1');
  check(descriptions.includes('Mở Bảo trì & hỗ trợ để tìm thiết bị, xem phiếu và xử lý theo quyền được cấp. Kiểm thông báo kết quả trước khi thao tác tiếp.'),'Approved G3-D1');
  check(await modal.getByRole('button',{name:'Đóng hướng dẫn',exact:true}).count()===1,'Close guide accessible name');
  check(await modal.getByRole('button',{name:'Trang trước',exact:true}).count()===1,'Guide previous accessible name');
  check(await modal.getByRole('button',{name:'Trang tiếp theo',exact:true}).count()===1,'Guide next accessible name');
  check(await p.locator('#login-feature-prev').count()===0,'Login controls not duplicated in shell');
  await modal.getByRole('button',{name:'Đóng hướng dẫn',exact:true}).click();
  check(await p.getByRole('button',{name:'Mở Hướng dẫn nhanh',exact:true}).evaluate(n=>n===document.activeElement),'Trigger focus retained after close');
 }finally{await c.close();}
 return {checks:checks.length,results:checks,scope:'Actual Smarty copy/effective accessible names, Node source-CSP fixture; no DB/Apache'};
}
