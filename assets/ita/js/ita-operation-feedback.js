/** Bridge existing operation messages without intercepting requests or changing outcomes. */
(() => {
 'use strict';
 const bar=document.querySelector('.topbar'),output=document.getElementById('toast'),history=document.getElementById('operation-history');
 if(!bar||!output||!history)return;
 const list=document.getElementById('operation-history-list'),count=document.getElementById('operation-count'),records=[],seen=new WeakMap(),observed=new WeakSet(),sourceTimers=new WeakMap();
 let current=null,reveal=null,dismissTimer=0;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const transientSources=new Set(['asset-result','asset-edit-message','category-message','admin-message','user-profile-message','user-password-message','handover-message','ticket-message','license-message','forecast-message','lifecycle-message','incident-admin-message','inventory-message','dash-message','import-summary']);
 function dismiss(){clearTimeout(dismissTimer);dismissTimer=0;reveal?.cancel();output.hidden=true;output.textContent='';current=null;}
 function show(text,state='info',source='Hệ thống'){
  text=String(text||'').trim();if(!text)return;
  const record={text,state,source,time:Date.now()};records.unshift(record);records.length=Math.min(50,records.length);
  count.textContent=String(records.length);list.replaceChildren(...records.map(item=>{
   const li=document.createElement('li'),meta=document.createElement('small');li.dataset.state=item.state;li.textContent=item.text;
   meta.textContent=item.source+' · '+new Date(item.time).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});li.append(meta);return li;
  }));
  if(state==='pending'&&current)return;
  if(current?.source==='Đăng nhập'&&state!=='error'&&Date.now()-current.time<3000)return;
  if(current?.state==='error'&&state!=='error'&&Date.now()-current.time<3000)return;
  clearTimeout(dismissTimer);
  current=record;output.setAttribute('aria-live',state==='error'?'assertive':'polite');output.textContent=text;output.dataset.state=state;output.hidden=false;
  reveal?.cancel();
  if(window.UI_MOTION_ENABLED!==false&&!reduced.matches&&!document.hidden)reveal=output.animate([{opacity:.35,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'});
  dismissTimer=setTimeout(dismiss,3000);
 }
 function read(node,changedText=false){
  if(changedText)node.classList.remove('operation-notice-expired');
  if(node.closest('.topbar,#alerts-panel,#dash-alerts,.field-guidance')||node.hidden||node.closest('[hidden]')||!node.getClientRects().length)return;
  const text=node.textContent.trim();if(!text){seen.delete(node);return;}
  const box=node.closest('[data-state]'),error=node.id==='load-error-message'||node.getAttribute('role')==='alert'||node.dataset.error==='true'||node.classList.contains('danger-text')||node.classList.contains('is-error')||box?.dataset.state==='error'||/^(Không thể|Chưa tải|Máy chủ|Tải quá thời gian|Phiên đã hết)/u.test(text);
  const state=error?'error':/^Đang/u.test(text)?'pending':/^Đã/u.test(text)?'success':'info';
  const signature=state+'|'+text;if(!changedText&&seen.get(node)===signature)return;seen.set(node,signature);
  show(text,state,document.getElementById('breadcrumb-current')?.textContent||'Hệ thống');
  clearTimeout(sourceTimers.get(node));
  const transient=transientSources.has(node.id)||node.dataset.operationExpire==='true';
  const denied=/^(Bạn (chưa|không)|Chưa được cấp|Không có quyền|Không được phép)/u.test(text);
  if(transient&&!denied&&(state==='success'||state==='info'))sourceTimers.set(node,setTimeout(()=>{if(node.textContent.trim()===text)node.classList.add('operation-notice-expired');},3000));
 }
 const selector='[role="status"],[role="alert"],#network-message,#load-error-message';
 function observe(node){
  if(observed.has(node)||node.closest('.topbar'))return;observed.add(node);
  new MutationObserver(changes=>read(node,changes.some(change=>change.type!=='attributes'))).observe(node,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['role','data-state','data-error','class','hidden']});
  read(node);
 }
 document.querySelectorAll(selector).forEach(observe);
 new MutationObserver(changes=>{
  for(const change of changes){
   if(change.target.closest?.('.topbar'))continue;
   if(change.type==='attributes'){if(change.target.matches(selector))observe(change.target);continue;}
   for(const added of change.addedNodes)if(added.nodeType===1){if(added.matches(selector))observe(added);added.querySelectorAll(selector).forEach(observe);}
  }
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['role']});
 function loginNotice(){
  if(document.body.dataset.mode!=='live'||!window.itaLiveContext?.user)return;
  try{const stamp=Number(sessionStorage.getItem('ita.login-confirmed'));sessionStorage.removeItem('ita.login-confirmed');if(stamp>0&&Date.now()-stamp>=0&&Date.now()-stamp<60000)show('Đăng nhập thành công.','success','Đăng nhập');}catch(error){}
 }
 addEventListener('ita:data',loginNotice);loginNotice();
 document.getElementById('operation-clear').addEventListener('click',()=>{records.length=0;list.replaceChildren();count.textContent='0';dismiss();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&history.open){history.open=false;history.querySelector('summary').focus();}});
 document.addEventListener('pointerdown',event=>{if(!history.contains(event.target))history.open=false;});
 const resize=new ResizeObserver(()=>document.documentElement.style.setProperty('--ita-sticky-offset',(bar.getBoundingClientRect().height+Math.max(0,bar.getBoundingClientRect().top)+16)+'px'));resize.observe(bar);
 window.ItaOperationFeedback=Object.freeze({show});
 reduced.addEventListener('change',()=>reveal?.cancel());
 document.addEventListener('visibilitychange',()=>{reveal?.cancel();if(current&&Date.now()-current.time>=3000)dismiss();});
 addEventListener('pagehide',dismiss);
})();
