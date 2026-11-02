/* PHASE 15 MOCK ONLY. No fetch/XHR/WebSocket, credentials, API calls or application bootstrap. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id),root=document.documentElement,app=$('app');
 const media=matchMedia('(prefers-reduced-motion: reduce)'),animations=new Set();
 const titles={login:'Đăng nhập',dashboard:'Tổng quan',assets:'Tài sản CNTT',tickets:'Bảo trì & hỗ trợ'};
 const paths={grid:['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],device:['M4 4h16v12H4zM9 20h6M12 16v4'],ticket:['M7 3h10v18H7zM10 8h4M10 12h4M10 16h2'],bell:['M5 16h14l-2-3V9a5 5 0 0 0-10 0v4zM10 20h4'],refresh:['M20 10a8 8 0 1 0 0 5M20 4v6h-6'],plus:['M12 4v16M4 12h16'],search:['M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M15 15l6 6'],shield:['M12 3l8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6zM8 12l3 3 5-6']};
 const assets=[
  {code:'MOCK-PC-001',name:'Máy tính văn phòng mẫu',department:'Vận hành',status:'Đang sử dụng',kind:'success',detail:'Máy trạm · Dữ liệu giả'},
  {code:'MOCK-PC-002',name:'Laptop công việc mẫu',department:'Kế toán',status:'Đang sử dụng',kind:'success',detail:'Laptop · Dữ liệu giả'},
  {code:'MOCK-PC-003',name:'Máy trạm kiểm tra mẫu',department:'Vận hành',status:'Bảo trì',kind:'warning',detail:'Máy trạm · Dữ liệu giả'},
  {code:'MOCK-SW-004',name:'Thiết bị mạng mẫu',department:'Hành chính',status:'Đang sử dụng',kind:'success',detail:'Switch · Dữ liệu giả'},
  {code:'MOCK-PC-005',name:'Laptop dự án mẫu',department:'Kế toán',status:'Đang sử dụng',kind:'success',detail:'Laptop · Dữ liệu giả'},
  {code:'MOCK-PC-006',name:'Máy tính cần kiểm tra mẫu',department:'Hành chính',status:'Hỏng',kind:'danger',detail:'Máy trạm · Dữ liệu giả'}
 ];
 const tickets=[
  {code:'MOCK-TK-001',title:'Kiểm tra máy trạm mẫu',asset:'MOCK-PC-003',department:'Vận hành',status:'Chờ xử lý',filter:'pending',kind:'warning'},
  {code:'MOCK-TK-002',title:'Kiểm tra nguồn thiết bị mẫu',asset:'MOCK-PC-006',department:'Hành chính',status:'Chờ xử lý',filter:'pending',kind:'danger'},
  {code:'MOCK-TK-003',title:'Bảo trì laptop định kỳ mẫu',asset:'MOCK-PC-002',department:'Kế toán',status:'Đã xử lý',filter:'done',kind:'success'},
  {code:'MOCK-TK-004',title:'Kiểm tra kết nối mạng mẫu',asset:'MOCK-SW-004',department:'Hành chính',status:'Đã xử lý',filter:'done',kind:'success'}
 ];
 let preference=true,view='',generation=0,transition=null,loadTimer=0,toastTimer=0;
 try{preference=localStorage.getItem('ita.phase15.motion')!=='off';}catch(error){}
 const motion=()=>preference&&window.UI_MOTION_ENABLED!==false&&!media.matches&&!document.hidden;
 function el(tag,text,className){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;}
 function icon(name){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');for(const d of paths[name]||paths.grid){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.append(p);}return svg;}
 function icons(container){for(const n of container.querySelectorAll('[data-icon]'))n.replaceChildren(icon(n.dataset.icon));}
 function animate(target,frames,options){if(!motion()||!target?.isConnected||!target.getClientRects().length||typeof target.animate!=='function')return null;const a=target.animate(frames,options);animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a));return a;}
 function cancel(){for(const a of animations)a.cancel();animations.clear();transition?.skipTransition();}
 function entrance(){
  for(const [i,n] of [...app.querySelectorAll('.diagram-node,.mini-system>[data-icon]')].entries())animate(n,[{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:520,delay:Math.min(i*45,135),easing:'cubic-bezier(.16,1,.3,1)'});
  for(const bar of app.querySelectorAll('.bar'))animate(bar,[{opacity:.4,transform:'scaleY(.15)'},{opacity:1,transform:'scaleY(1)'}],{duration:560,easing:'cubic-bezier(.16,1,.3,1)'});
 }
 function status(){cancel();root.dataset.motion=motion()?'on':'off';$('motion-toggle').textContent=media.matches?'Chuyển động: OS giảm':preference?'Chuyển động: Bật':'Chuyển động: Tắt';$('motion-toggle').setAttribute('aria-pressed',String(preference));let link=$('transition-style');if(!link){link=el('link');link.id='transition-style';link.rel='stylesheet';link.href='../transitions.css';document.head.append(link);}link.disabled=!motion();}
 function notify(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;animate($('toast'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});toastTimer=setTimeout(()=>$('toast').hidden=true,4500);}
 function renderAssets(){
  const query=$('asset-search').value.trim().toLocaleLowerCase('vi'),dept=$('department-filter').value,state=$('status-filter').value;
  const rows=assets.filter(a=>(!query||(a.code+' '+a.name).toLocaleLowerCase('vi').includes(query))&&(!dept||a.department===dept)&&(!state||a.status===state));
  const tbody=$('asset-rows');tbody.replaceChildren();
  for(const asset of rows){const tr=el('tr'),name=el('td'),box=el('div',undefined,'device-cell'),symbol=el('span',undefined,'device-symbol'),text=el('div');symbol.append(icon('device'));text.append(el('strong',asset.name),el('small',asset.code));box.append(symbol,text);name.append(box);const badgeCell=el('td');badgeCell.append(el('span',asset.status,'badge '+asset.kind));const action=el('td'),button=el('button','Xem hồ sơ','quiet');button.type='button';button.dataset.action='detail';button.dataset.code=asset.code;button.setAttribute('aria-label','Xem hồ sơ '+asset.code);action.append(button);tr.append(name,el('td',asset.department),badgeCell,el('td',asset.detail),action);tbody.append(tr);}
  $('asset-count').textContent=rows.length+' / 6 thiết bị giả';$('asset-empty').hidden=rows.length!==0;
 }
 function renderTickets(filter='all'){
  const area=$('ticket-list');area.replaceChildren();
  for(const ticket of tickets.filter(t=>filter==='all'||t.filter===filter)){const row=el('article',undefined,'ticket-row'),symbol=el('span',undefined,'task-symbol '+ticket.kind),text=el('div'),owner=el('div',undefined,'ticket-owner');symbol.append(icon('ticket'));text.append(el('span',ticket.code,'ticket-code'),el('h3',ticket.title),el('p',ticket.asset+' · '+ticket.department,'ticket-meta'));owner.append(el('span','IT','avatar'),el('span','Kỹ thuật viên mẫu'));const button=el('button','Xem phiếu','secondary');button.type='button';button.dataset.action='ticket';button.setAttribute('aria-label','Xem phiếu '+ticket.code);row.append(symbol,text,owner,button);area.append(row);}
  for(const tab of app.querySelectorAll('[data-tab]')){const selected=tab.dataset.tab===filter;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;if(selected)area.setAttribute('aria-labelledby',tab.id);}
 }
 function render(next){
  $('mock-dialog').close();clearTimeout(loadTimer);$('toast').hidden=true;
  const template=$('screen-'+next).content.cloneNode(true);
  if(next==='login')app.replaceChildren(template);else{const shell=$('shell-template').content.cloneNode(true);shell.querySelector('#breadcrumb').textContent=titles[next];shell.querySelector('#content').append(template);app.replaceChildren(shell);}
  view=next;root.dataset.screen=next;document.title='InfraCore · '+root.dataset.direction.toUpperCase()+' · '+titles[next]+' · MOCK';icons(app);
  for(const a of document.querySelectorAll('[data-view]')){if(a.dataset.view===next)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
  for(const a of document.querySelectorAll('[data-variant]')){a.hash=next;if(a.dataset.variant===root.dataset.direction)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
  if(next==='assets'){renderAssets();$('asset-filter').addEventListener('submit',e=>{e.preventDefault();renderAssets();});}
  if(next==='tickets')renderTickets();
  if(next==='login')$('login-form').addEventListener('submit',e=>{e.preventDefault();navigate('dashboard');});
 }
 function navigate(next,push=true){
  if(!Object.hasOwn(titles,next))next='dashboard';const request=++generation;cancel();
  if(push)history.pushState({view:next},'', '#'+next);
  const update=()=>{if(request===generation)render(next);};
  const finish=()=>{if(request!==generation)return;app.querySelector('#screen-title')?.focus({preventScroll:true});entrance();};
  if(motion()&&typeof document.startViewTransition==='function'){
   try{transition=document.startViewTransition(update);transition.finished.catch(()=>{}).finally(finish);}catch(error){update();finish();}
  }else{update();const target=app.querySelector('.content,.login-stage');animate(target,[{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'cubic-bezier(.16,1,.3,1)'});finish();}
 }
 function dialog(kind,code){$('dialog-title').textContent=kind==='ticket'?'Phiếu hỗ trợ · MOCK':'Hồ sơ thiết bị · MOCK';$('mock-name').value=assets.find(a=>a.code===code)?.name||'Thiết bị minh họa';$('mock-dialog').showModal();animate($('mock-dialog'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});}
 document.addEventListener('click',event=>{
  const a=event.target.closest('[data-view]');if(a){event.preventDefault();navigate(a.dataset.view);return;}
  const button=event.target.closest('[data-action]');if(!button)return;
  switch(button.dataset.action){
   case'detail':dialog('asset',button.dataset.code);break;
   case'ticket':dialog('ticket');break;
   case'close-dialog':$('mock-dialog').close();break;
   case'toast':notify('MOCK: đây là phản hồi minh họa, không có thông báo hệ thống thật.');break;
   case'password':{const show=$('password').type==='password';$('password').type=show?'text':'password';button.textContent=show?'Ẩn':'Hiện';button.setAttribute('aria-pressed',String(show));break;}
   case'reset-filter':$('asset-filter').reset();renderAssets();break;
   case'loading':{clearTimeout(loadTimer);const request=generation,loading=app.querySelector('.loading-state');loading.hidden=false;for(const n of loading.querySelectorAll('.skeleton'))animate(n,[{opacity:.4},{opacity:1},{opacity:.4}],{duration:360,iterations:2});loadTimer=setTimeout(()=>{if(request===generation){loading.hidden=true;notify('MOCK: hoàn tất mô phỏng tải, không gọi API.');}},800);break;}
  }
 });
 document.addEventListener('click',event=>{const tab=event.target.closest('[data-tab]');if(tab)renderTickets(tab.dataset.tab);});
 document.addEventListener('keydown',event=>{const tab=event.target.closest('[data-tab]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const tabs=[...app.querySelectorAll('[data-tab]')],i=tabs.indexOf(tab),index=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;renderTickets(tabs[index].dataset.tab);tabs[index].focus();});
 document.addEventListener('pointerdown',event=>{const button=event.target.closest('button');if(!motion()||!button||button.disabled)return;const rect=button.getBoundingClientRect(),size=Math.max(rect.width,rect.height)*2,mark=el('span',undefined,'press-wave');mark.setAttribute('aria-hidden','true');Object.assign(mark.style,{width:size+'px',height:size+'px',left:event.clientX-rect.left-size/2+'px',top:event.clientY-rect.top-size/2+'px'});button.append(mark);const a=animate(mark,[{opacity:.18,transform:'scale(.05)'},{opacity:0,transform:'scale(1)'}],{duration:400,easing:'ease-out'});if(a)a.finished.catch(()=>{}).finally(()=>mark.remove());else mark.remove();});
 $('mock-form').addEventListener('submit',event=>{event.preventDefault();$('mock-dialog').close();notify('MOCK: phản hồi lưu thành công trên giao diện. Không có dữ liệu nào được gửi hoặc ghi.');});
 $('motion-toggle').addEventListener('click',()=>{preference=!preference;try{localStorage.setItem('ita.phase15.motion',preference?'on':'off');}catch(error){}status();});
 $('effects-toggle').addEventListener('click',()=>{const low=root.dataset.lowEffects!=='true';root.dataset.lowEffects=String(low);$('effects-toggle').setAttribute('aria-pressed',String(low));$('effects-toggle').textContent=low?'Giảm tải: Bật':'Giảm tải';});
 media.addEventListener('change',status);document.addEventListener('visibilitychange',status);
 addEventListener('pagehide',()=>{cancel();clearTimeout(loadTimer);clearTimeout(toastTimer);});
 addEventListener('popstate',()=>navigate(location.hash.slice(1)||'login',false));
 status();navigate(location.hash.slice(1)||'login',false);
 window.Phase15Preview=Object.freeze({kind:'MOCK_NO_API',direction:root.dataset.direction,motion,view:()=>view});
})();
