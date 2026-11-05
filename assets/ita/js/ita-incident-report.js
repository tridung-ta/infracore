(() => {
 'use strict';
 const $=id=>document.getElementById(id),form=$('incident-report-form');
 if(!form)return;
 const token=location.hash.slice(1),csrf=document.querySelector('meta[name="ita-csrf"]').content;
 // Keep token in memory only; strip it from visible history after reading.
 history.replaceState(null,'',location.pathname+location.search);
 let requestKey='',pending=null,busy=false;
 const message=(text,error=false)=>{const n=$('incident-status');n.textContent=text;n.setAttribute('role',error?'alert':'status');if(error)n.focus();};
 const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
 async function api(body){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{const response=await fetch('/admin.php?op=ita&act=incident-report',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({...body,token}),signal:controller.signal});
   let result;try{result=await response.json();}catch{throw new Error('Chưa xác định được kết quả. Vui lòng kiểm tra lại lần gửi.');}
   if(!response.ok||!result.success){const error=new Error(result.message||'Không thể gửi báo sự cố.');error.definite=response.status>=400&&response.status<500;throw error;}return result.data;
  }finally{clearTimeout(timer);}
 }
 async function send(){
  if(busy||!pending)return;busy=true;$('incident-submit').disabled=true;$('incident-retry').disabled=true;
  try{const data=await api(pending);form.hidden=true;$('incident-retry').hidden=true;$('incident-receipt').textContent='Mã tiếp nhận: '+data.receipt;$('incident-receipt').hidden=false;message('Đã tiếp nhận báo sự cố. Vui lòng lưu mã để liên hệ IT.');pending=null;}
  catch(error){message(error.message,true);if(error.definite){pending=null;form.querySelectorAll('input,textarea').forEach(n=>n.disabled=false);$('incident-retry').hidden=true;}else{$('incident-retry').hidden=false;message('Chưa xác định được kết quả. Dùng “Kiểm tra lại lần gửi” để gửi lại cùng mã yêu cầu, tránh tạo trùng.',true);}}
  finally{busy=false;$('incident-submit').disabled=!!pending;$('incident-retry').disabled=false;}
 }
 form.addEventListener('submit',event=>{event.preventDefault();if(busy||pending||!form.reportValidity())return;requestKey=requestKey||key();pending={operation:'submit',request_key:requestKey,...Object.fromEntries(new FormData(form))};form.querySelectorAll('input,textarea').forEach(n=>n.disabled=true);send();});
 $('incident-retry').addEventListener('click',send);
 if(!/^[a-f0-9]{32}$/.test(token)){message('Thiếu tem báo sự cố hợp lệ. Vui lòng quét lại tem mới trên thiết bị.',true);return;}
 api({operation:'label'}).then(data=>{$('incident-code').textContent=data.code;$('incident-name').textContent=data.name;$('incident-device').hidden=false;form.hidden=false;message('Mô tả sự cố bên dưới để IT tiếp nhận.');}).catch(error=>message(error.message,true));
})();
