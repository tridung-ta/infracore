(() => {
 'use strict';
 if(document.body.dataset.mode!=='live')return;
 let timer=0,controller=null,closed=false,stopped=false;
 const login='/admin.php?op=ita&act=login';
 function redirect(){if(closed)return;closed=true;clearTimeout(timer);location.replace(login);}
 async function check(){
  if(closed||stopped||controller)return;
  clearTimeout(timer);controller=new AbortController();
  const timeout=setTimeout(()=>controller?.abort(),8000);
  try{
   const response=await fetch('/admin.php?op=ita&act=session-status',{cache:'no-store',credentials:'same-origin',signal:controller.signal});
   if(response.status===401)redirect();
  }catch(error){/* Network failures do not prove the account was revoked. */}
  finally{clearTimeout(timeout);controller=null;if(!closed&&!stopped)timer=setTimeout(check,10000);}
 }
 addEventListener('focus',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
 addEventListener('pagehide',()=>{stopped=true;clearTimeout(timer);controller?.abort();});
 addEventListener('pageshow',()=>{stopped=false;check();});
 check();
})();
