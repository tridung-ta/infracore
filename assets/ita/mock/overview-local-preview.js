/* LOCAL MOCK ONLY. Included by build-overview-preview.cjs, never runtime templates. */
(() => {
 'use strict';
 const nativeFetch=window.fetch.bind(window);
 const fixture=nativeFetch('/assets/ita/mock/dashboard.json').then(r=>r.json());
 const departments=[{value:'it',label:'Công nghệ thông tin'},{value:'ops',label:'Vận hành'}];
 const json=(data,status=200,message='')=>new Response(JSON.stringify({success:status===200,data,message}),{status,headers:{'Content-Type':'application/json'}});
 window.fetch=async(input,options={})=>{
  const url=new URL(typeof input==='string'?input:input.url,location.href);
  if(url.origin!==location.origin)return json(null,403,'Bản xem thử chỉ dùng dữ liệu local.');
  if(url.pathname!=='/admin.php')return nativeFetch(input,options);
  if((options.method||input.method||'GET').toUpperCase()!=='GET')return json(null,403,'MOCK · Không ghi dữ liệu.');
  if(options.signal?.aborted)throw new DOMException('Aborted','AbortError');
  const source=await fixture,action=url.searchParams.get('act');
  if(action==='session-status')return json({active:true});
  if(action==='categories')return json([]);
  if(action==='data')return json({assets:[],departments,pagination:{page:1,per_page:5,total:0},user:{id:999,role:'admin_it',display_name:'Xem thử local',role_label:'MOCK · Admin IT'},summary:{total:9,by_status:{},by_department:[],alerts:[],alerts_total:4}});
  const rows=source.assets.filter(a=>!url.searchParams.get('department_id')||a.department===url.searchParams.get('department_id'));
  const active=rows.filter(a=>a.status!=='retired');
  const failed=a=>a.repairs.some(d=>d>='2025-11-20'&&d<='2026-11-20');
  const replacement=a=>a.status!=='retired'&&a.score_raw!==null&&Number(a.score_raw)>=.8;
  const summarize=items=>{const managed=items.filter(a=>a.status!=='retired'),failures=managed.filter(failed).length;return {total:items.length,managed:managed.length,analyzed:managed.length,failed_assets:failures,fault_rate:managed.length?failures/managed.length:null,replace:items.filter(replacement).length};};
  if(action==='dashboard'){
   const key=url.searchParams.get('group')||'category';
   const group=a=>key==='department'?(departments.find(d=>d.value===a.department)?.label||'Chưa ghi nhận'):key==='year'?(a.purchase_date?.slice(0,4)||'Chưa ghi nhận'):a.category;
   const groups=[...new Set(rows.map(group))].map(name=>{const items=rows.filter(a=>group(a)===name);return {name,...summarize(items),by_status:Object.fromEntries(['in_use','maintenance','broken','retired'].map(s=>[s,items.filter(a=>a.status===s).length])),missing_scores:items.filter(a=>a.status!=='retired'&&a.score_raw===null).length};});
   return json({as_of:'2026-11-20T14:00:00+07:00',config:{using_defaults:true},summary:summarize(rows),groups,replacements:active.filter(replacement).sort((a,b)=>Number(b.score_raw)-Number(a.score_raw)).map(a=>({asset_code:a.code,name:a.name,score_display:Number(a.score_raw).toFixed(3),tier:'replace'}))});
  }
  if(action==='alerts')return json({rows:[],total:0,active_total:0,page:1,per_page:20,as_of:'2026-11-20T14:00:00+07:00'});
  return json(null,403,'MOCK · Chỉ xem trang Tổng quan trong bản local này.');
 };
 addEventListener('DOMContentLoaded',()=>{
  const note=document.querySelector('.mock-notice');note.textContent='MOCK · Bản xem trước Tổng quan trên local · Dữ liệu giả, không kết nối DB hoặc host.';
  document.querySelector('.environment').textContent='MOCK LOCAL';
  document.title='InfraCore — Tổng quan · MOCK local';
  document.querySelectorAll('.main-nav a[data-view]').forEach(a=>{if(a.dataset.view!=='overview'){a.setAttribute('aria-disabled','true');a.addEventListener('click',e=>{e.preventDefault();note.textContent='MOCK · Bản này chỉ dùng để xem trang Tổng quan. Các chức năng khác vẫn giữ nguyên trong ứng dụng.';});}});
  document.querySelectorAll('.logout-form').forEach(form=>{form.hidden=true;});
  document.addEventListener('submit',e=>{if(!['dash-filters','dash-alert-filters'].includes(e.target.id)){e.preventDefault();e.stopImmediatePropagation();}},true);
  document.getElementById('notification-button').hidden=true;
  document.getElementById('dash-bell-label').hidden=true;
 });
})();
