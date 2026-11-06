/** Presentation only. Authentication and access choices are plain server POST forms. */
(() => {
 'use strict';
 const button=document.getElementById('password-toggle');
 const password=document.getElementById('password');
 if(button&&password)button.addEventListener('click',()=>{
  const show=password.type==='password';password.type=show?'text':'password';
  button.textContent=show?'Ẩn':'Hiện';button.setAttribute('aria-pressed',String(show));
 });
})();
