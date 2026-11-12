/** Presentation only. Authentication and access choices are plain server POST forms. */
(() => {
 'use strict';
 const button=document.getElementById('password-toggle');
 const password=document.getElementById('password');
 document.querySelector('button[name="context"][value="assigned"]')?.form?.addEventListener('submit',()=>{
  try{sessionStorage.setItem('ita.login-confirmed',String(Date.now()));}catch(error){}
 });
 document.querySelector('button[name="context"][value="cancel"]')?.form?.addEventListener('submit',()=>{
  try{sessionStorage.removeItem('ita.login-confirmed');}catch(error){}
 });
 document.getElementById('welcome-login')?.form?.addEventListener('submit',()=>{
  const scene=document.querySelector('.login-ambient-3d'),motion=window.ItaMotion;
  if(!scene||!(motion?.commandAmbientEnabled()||motion?.ambientEnabled()))return;
  const r=scene.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight)return;
  try{sessionStorage.setItem('ita.access-art-entry',JSON.stringify({x:r.x,y:r.y,width:r.width,height:r.height,viewport:innerWidth,expires:Date.now()+6000}));}catch(error){}
 });
 if(button&&password)button.addEventListener('click',()=>{
  const show=password.type==='password';password.type=show?'text':'password';
  button.textContent=show?'Ẩn':'Hiện';button.setAttribute('aria-pressed',String(show));
 });
})();
