/** Audit presentation vocabulary. Never injects HTML or mutates audit records. */
(() => {
 'use strict';
 const actions={auth:['Đăng nhập / truy cập',{'auth.login':'Đăng nhập','auth.logout':'Đăng xuất','user.access_update':'Cập nhật quyền truy cập','user.create':'Tạo tài khoản & cấp quyền'}],asset:['Tài sản',{'asset.create':'Thêm tài sản','asset.update':'Cập nhật tài sản','asset.soft_delete':'Xóa mềm tài sản','asset.status_change':'Đổi trạng thái','category.update':'Cập nhật loại tài sản','import.complete':'Nhập tài sản từ Excel'}],assignment:['Bàn giao',{'assignment.assign':'Giao thiết bị','assignment.return':'Thu hồi thiết bị','assignment.acknowledge':'Xác nhận đã nhận','assignment.pdf_download':'Tải biên bản PDF'}],license:['Giấy phép',{'license.create':'Thêm giấy phép','license.update':'Cập nhật giấy phép','license.allocate':'Cấp phát giấy phép','license.release':'Thu hồi giấy phép','license.overage':'Xác nhận vượt số chỗ','license.key_view':'Xem key giấy phép'}],ticket:['Bảo trì / hỗ trợ',{'ticket.create':'Tạo phiếu','ticket.assign':'Gán người xử lý','ticket.transition':'Xử lý phiếu','ticket.cost':'Điều chỉnh chi phí'}],report:['Ngân sách / báo cáo',{'forecast.config':'Cập nhật cấu hình ngân sách','forecast.plan':'Lưu kế hoạch ngân sách','forecast.export':'Xuất ngân sách','report.export':'Xuất báo cáo'}],network:['Hạ tầng mạng',{'network.save':'Lưu liên kết mạng','network.delete':'Ngừng liên kết mạng'}]};
 actions.auth[1]['user.profile_update']='Cập nhật thông tin tài khoản';
 actions.auth[1]['user.delete']='Xóa vĩnh viễn tài khoản';
 actions.auth[1]['user.delete_attempt']='Yêu cầu xóa tài khoản (chưa xác nhận kết quả)';
 actions.auth[1]['user.password_reset']='Đặt lại mật khẩu tài khoản';
 actions.inventory=['Kiểm kê',{'inventory.create':'Tạo đợt kiểm kê','inventory.record':'Ghi kết quả kiểm kê','inventory.close':'Đóng đợt kiểm kê'}];
 const labels=Object.assign({},...Object.values(actions).map(g=>g[1]));
 const fields={name:'Tên',asset_code:'Mã tài sản',code:'Mã',status:'Trạng thái',purchase_date:'Ngày mua',purchase_price:'Giá mua',warranty_end:'Bảo hành đến',department_id:'Bộ phận (ID)',category_id:'Loại thiết bị (ID)',current_user_id:'Người giữ (ID)',role:'Vai trò',enabled:'Cho phép truy cập',department_ids:'Bộ phận phụ trách (ID)',note:'Ghi chú',status_reason:'Lý do',return_note:'Tình trạng khi thu hồi',software_name:'Tên phần mềm',total_seats:'Số chỗ',used_seats:'Đã cấp',cost:'Chi phí',handled_date:'Ngày xử lý',resolution_note:'Kết quả xử lý',handover_no:'Số biên bản',due_return:'Hạn thu hồi',assigned_at:'Ngày giao',returned_at:'Ngày thu hồi',acknowledged_at:'Ngày xác nhận',year:'Năm',planned_headcount_increase:'Nhân sự tăng',source_asset_id:'Thiết bị đầu A (ID)',target_asset_id:'Thiết bị đầu B (ID)',source_port:'Cổng A',target_port:'Cổng B',capacity_label:'Dung lượng mô tả',is_deleted:'Đã xóa mềm',total_rows:'Số dòng nhập',format:'Định dạng',report_type:'Loại báo cáo'};
 const entities={asset:'Tài sản',user:'Tài khoản',assignment:'Bàn giao',license:'Giấy phép',ticket:'Phiếu bảo trì',category:'Loại tài sản',import_batch:'Lô nhập',network_link:'Liên kết mạng',budget_plan:'Kế hoạch ngân sách',report:'Báo cáo'};
 fields.permissions='Quyền chức năng';
 Object.assign(fields,{brand:'Thương hiệu',model:'Model',serial_no:'Số seri',specs:'Cấu hình / thông số',os:'Hệ điều hành',vendor:'Nhà cung cấp',location:'Vị trí',last_maintenance_at:'Bảo trì gần nhất',next_maintenance_due:'Hạn bảo trì tiếp theo'});
 const values={in_use:'Đang sử dụng',maintenance:'Bảo trì',broken:'Hỏng',retired:'Thanh lý',pending:'Đang chờ',resolved:'Đã hoàn tất',failed:'Chưa khắc phục',active:'Hoạt động',inactive:'Ngừng hoạt động',admin_it:'Admin IT',system_manager:'Quản lý hệ thống',support_technician:'Hỗ trợ kỹ thuật'};
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 function value(v,field='',depth=0){if(v===undefined)return 'Không ghi trong sự kiện';if(v===null||v==='')return 'Chưa có';if(depth>3)return '(Dữ liệu chi tiết)';if(field==='enabled'&&[0,1,'0','1',false,true].includes(v))return [1,'1',true].includes(v)?'Có':'Không';if(typeof v==='boolean')return v?'Có':'Không';if(Array.isArray(v))return v.length?v.slice(0,30).map(n=>value(n,field,depth+1)).join(', '):'Không có';if(typeof v==='object')return Object.entries(v).filter(([k])=>!sensitive(k)).slice(0,30).map(([k,n])=>(Object.hasOwn(fields,k)?fields[k]:k)+': '+value(n,k,depth+1)).join('; ');if(field==='permissions'&&Object.hasOwn(window.ItaPolicy?.labels||{},String(v)))return window.ItaPolicy.labels[v];const text=['status','role'].includes(field)&&Object.hasOwn(values,String(v))?values[String(v)]:String(v);return text.length>1000?text.slice(0,1000)+'… (rút gọn)':text;}
 const own=(object,key)=>object&&Object.hasOwn(object,key)?object[key]:undefined;
 const sensitive=key=>/password|secret|csrf|token|license_key|auth_key/i.test(key);
 function changes(item){
  let before,after;try{before=item.before_json?JSON.parse(item.before_json):null;after=item.after_json?JSON.parse(item.after_json):null;}catch(error){return el('p','Không đọc được chi tiết của bản ghi này.');}
  const keys=[...new Set([...Object.keys(before||{}),...Object.keys(after||{})])].filter(k=>!sensitive(k)&&JSON.stringify(own(before,k))!==JSON.stringify(own(after,k)));
  if(!keys.length)return el('span','Sự kiện này không có thay đổi dữ liệu.');
  const partial=keys.some(key=>own(before,key)===undefined||own(after,key)===undefined);
  const details=el('details'),summary=el('summary',keys.length+(partial?' nội dung ghi nhận':' nội dung thay đổi')),table=el('table');table.className='audit-change-table';
  const head=el('thead'),line=el('tr');for(const title of ['Nội dung','Trước','Sau']){const cell=el('th',title);cell.scope='col';line.append(cell);}head.append(line);table.append(head);
  const body=el('tbody');for(const key of keys){const row=el('tr');for(const text of [Object.hasOwn(fields,key)?fields[key]:key,value(own(before,key),key),value(own(after,key),key)])row.append(el('td',text));body.append(row);}table.append(body);details.append(summary);
  if(partial)details.append(el('p','Sự kiện chỉ ghi một phần dữ liệu. “Không ghi trong sự kiện” không có nghĩa là đã xóa giá trị.'));
  details.append(table);return details;
 }
 window.ItaAuditView={actions,labels,entities,changes,el};
})();
