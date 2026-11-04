(() => {
 'use strict';
 if(document.body.dataset.mode!=='live')return;
 const $=id=>document.getElementById(id),api=(...args)=>window.ItaAdmin.api(...args),labels={unchecked:'Chưa kiểm',found:'Đã tìm thấy',missing:'Chưa tìm thấy',different:'Có sai khác'};
 let page=1,itemPage=1,selected=null,query='',busy=false,uncertain=false,qrAsset=null,sequence=0,lookupSequence=0,deepDone=false,listMeta=null,itemMeta=null;
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const allowed=key=>window.ItaPolicy.can('inventory.'+key,key==='read'||key==='record'||window.itaLiveContext?.user?.role!=='support_technician');
 function message(text,error=false){const n=$('inventory-message');n.textContent=text;n.hidden=false;n.setAttribute('role',error?'alert':'status');n.classList.toggle('danger-text',error);n.tabIndex=-1;if(error){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'});}}
 function controls(){
  $('inventory-create').hidden=!allowed('create');
  document.querySelectorAll('#inventory-panel button,#inventory-panel input,#inventory-panel select,#inventory-panel textarea').forEach(n=>{n.disabled=busy;});
  $('inventory-create').querySelector('button').disabled=busy||uncertain;
  $('inventory-close').hidden=!selected||selected.batch.state!=='open'||!allowed('close');
  $('inventory-close').disabled=busy||uncertain;
  document.querySelectorAll('.inventory-item').forEach(n=>n.querySelectorAll('button,select,textarea').forEach(c=>{c.disabled=busy||uncertain||selected?.batch.state!=='open'||!allowed('record');}));
  if(listMeta)pager('inventory',listMeta);if(itemMeta)pager('inventory-items',itemMeta);
 }
 async function label(id){
  const request=++lookupSequence;
  try{const asset=await api('asset',{id});if(request!==lookupSequence)return;const url=new URL('/admin.php',location.origin);url.search=new URLSearchParams({op:'ita',asset_id:String(id)});url.hash='assets';
   const image=ItaQr.svg(url.href);$('inventory-qr-image').replaceChildren(image);qrAsset=asset;$('inventory-label-code').textContent=asset.code;$('inventory-label-name').textContent=asset.name;$('inventory-label').hidden=false;
  }catch(error){if(request!==lookupSequence)return;qrAsset=null;$('inventory-label').hidden=true;message(error.message,true);}
 }
 $('inventory-lookup').addEventListener('submit',e=>{e.preventDefault();label($('inventory-asset-id').value);});
 $('inventory-open-asset').addEventListener('click',e=>{if(qrAsset)window.ItaOpenAsset(qrAsset.id,e.currentTarget);});
 $('inventory-print').addEventListener('click',()=>{if(!qrAsset)return;document.body.classList.add('ita-print-label');try{window.print();}catch(error){document.body.classList.remove('ita-print-label');message('Chưa mở được hộp thoại in.',true);}});
 addEventListener('afterprint',()=>document.body.classList.remove('ita-print-label'));
 function pager(prefix,d){$(prefix+'-prev').disabled=busy||d.page<=1;$(prefix+'-next').disabled=busy||d.page*d.per_page>=d.total;$(prefix+'-page').textContent=`Trang ${d.page} / ${Math.max(1,Math.ceil(d.total/d.per_page))} · ${d.total} kết quả`;}
 async function batches(){
  if(!allowed('read')){$('inventory-stocktake').hidden=true;return;}$('inventory-stocktake').hidden=false;const request=++sequence;
  try{const d=await api('stocktakes',{page});if(request!==sequence)return;listMeta=d;page=d.page;$('inventory-batches').replaceChildren(...d.rows.map(b=>{const card=node('article',undefined,'inventory-batch'),button=node('button','Mở đợt','secondary-button');button.type='button';button.addEventListener('click',()=>open(b.id));card.append(node('h4',b.title),node('p',`${b.department_name} · Hạn ${b.due_date}`,'muted'),node('strong',b.state==='closed'?'Đã đóng':'Đang kiểm'),button);return card;}));if(!d.rows.length)$('inventory-batches').append(node('p','Chưa có đợt kiểm kê trong phạm vi.','muted'));controls();pager('inventory',d);}
  catch(error){if(request!==sequence)return;message(error.message,true);}
 }
 async function open(id,explicitReload=false){
  const request=++sequence;
  try{const d=await api('stocktake',{id,page:itemPage,q:query});if(request!==sequence)return;selected=d;itemMeta=d;itemPage=d.page;if(explicitReload)uncertain=false;
   $('inventory-record').hidden=false;$('inventory-record-title').textContent=d.batch.title+ (d.batch.state==='closed'?' · Đã đóng':'');
   $('inventory-counts').textContent=Object.entries(labels).map(([key,title])=>title+': '+d.counts[key]).join(' · ');
   $('inventory-items').replaceChildren(...d.rows.map(item));controls();pager('inventory-items',d);
  }catch(error){if(request!==sequence)return;selected=null;$('inventory-record').hidden=true;message(error.message,true);}
 }
 function item(row){
  const card=node('form',undefined,'inventory-item'),header=node('header');header.append(node('strong',row.snapshot_code+' · '+row.snapshot_name),node('span',labels[row.outcome]));
  const fields=node('div',undefined,'inventory-fields'),result=node('div'),select=node('select',undefined,'form-select'),noteGroup=node('div'),note=node('textarea',undefined,'form-control');
  select.id='stocktake-result-'+row.id;select.required=true;select.append(new Option('Chọn kết quả',''),...Object.entries(labels).filter(([k])=>k!=='unchecked').map(([key,title])=>new Option(title,key)));select.value=row.outcome==='unchecked'?'':row.outcome;
  const caption=node('label','Kết quả');caption.htmlFor=select.id;result.append(caption,select);note.id='stocktake-note-'+row.id;note.maxLength=2000;note.value=row.note;const noteLabel=node('label','Ghi chú / sai khác');noteLabel.htmlFor=note.id;noteGroup.append(noteLabel,note);
  const save=node('button','Lưu kết quả','primary-button');save.type='submit';fields.append(result,noteGroup,save);card.append(header,node('p','Vị trí đối chiếu: '+(row.snapshot_location||'Chưa ghi nhận'),'muted'),fields);
  card.addEventListener('submit',e=>{e.preventDefault();if(!selected)return;write('stocktake-record',{id:selected.batch.id,version:String(selected.batch.revision),asset_id:row.asset_id,item_version:String(row.revision),outcome:select.value,note:note.value},'Đã lưu kết quả kiểm kê.');});return card;
 }
 async function write(action,payload,text){
  if(busy||uncertain)return;
  if(action==='stocktake-record'&&payload.outcome!=='found'&&!payload.note.trim()){message('Chưa thấy hoặc sai khác cần ghi chú.',true);return;}
  busy=true;controls();let posted=false;
  try{if(action==='stocktake-close'&&!await window.ItaUi.confirm({title:'Đóng đợt kiểm kê?',message:'Kết quả sẽ khóa ghi. Hồ sơ tài sản không tự thay đổi.',confirmLabel:'Đóng đợt'}))return;
   posted=true;const data=await api(action,{},payload);if(action==='stocktake-create'){$('inventory-create').reset();query='';$('inventory-item-query').value='';}
   itemPage=1;await batches();await open(data.id);message(text);
  }catch(error){if(posted&&(!error.status||error.status>=500))uncertain=true;message(error.message+(uncertain?' Kết quả chưa rõ. Không gửi lại; bấm Tải lại để kiểm tra đợt và nhật ký.':''),true);}
  finally{busy=false;controls();}
 }
 $('inventory-create').addEventListener('submit',e=>{e.preventDefault();write('stocktake-create',{title:$('inventory-title-input').value,department_id:$('inventory-department').value,due_date:$('inventory-due').value},'Đã tạo đợt và snapshot thiết bị.');});
 $('inventory-close').addEventListener('click',()=>{if(selected)write('stocktake-close',{id:selected.batch.id,version:String(selected.batch.revision)},'Đã đóng đợt kiểm kê.');});
 $('inventory-reload').addEventListener('click',async()=>{if(busy)return;await batches();if(selected)await open(selected.batch.id,true);else if(uncertain)message('Đối chiếu danh sách đợt và nhật ký trước khi tải lại trang để tạo đợt khác.',true);});
 $('inventory-prev').addEventListener('click',()=>{page--;batches();});$('inventory-next').addEventListener('click',()=>{page++;batches();});
 $('inventory-items-prev').addEventListener('click',()=>{itemPage--;open(selected.batch.id);});$('inventory-items-next').addEventListener('click',()=>{itemPage++;open(selected.batch.id);});
 $('inventory-item-search').addEventListener('submit',e=>{e.preventDefault();if(selected){query=$('inventory-item-query').value.trim();itemPage=1;open(selected.batch.id);}});
 function context(){
  if(!window.itaLiveContext)return;const departments=window.itaLiveContext.departments||[],select=$('inventory-department'),value=select.value;
  select.replaceChildren(new Option('Chọn bộ phận',''),...departments.map(d=>new Option(d.label,d.value)));select.value=value;controls();
  if(!deepDone){deepDone=true;const id=new URLSearchParams(location.search).get('asset_id');if(id&&/^[1-9][0-9]{0,8}$/.test(id)){location.hash='assets';window.ItaOpenAsset(Number(id),document.querySelector('[data-view="assets"]'));}}
  if(location.hash==='#inventory')batches();
 }
 addEventListener('ita:data',context);addEventListener('ita:view',()=>{sequence++;if(location.hash==='#inventory')context();});
 addEventListener('ita:asset',event=>{document.getElementById('asset-qr-open')?.remove();const button=node('button','Tem QR','secondary-button');button.id='asset-qr-open';button.type='button';button.addEventListener('click',()=>{$('asset-dialog').close();location.hash='inventory';$('inventory-asset-id').value=event.detail.id;label(event.detail.id);});$('asset-dialog').append(button);});
 context();
})();
