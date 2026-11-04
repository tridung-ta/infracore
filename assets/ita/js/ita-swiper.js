(() => {
 'use strict';
 if(typeof window.Swiper!=='function')return;
 const $=id=>document.getElementById(id),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=()=>window.ItaMotion?ItaMotion.enabled():window.UI_MOTION_ENABLED!==false&&!reduced.matches&&!document.hidden;
 const loginMotionAllowed=()=>window.UI_MOTION_ENABLED!==false&&!reduced.matches&&!document.hidden;
 let login=null,guide=null,paused=false,hovered=false;
 const a11y={enabled:true,prevSlideMessage:'Trang trước',nextSlideMessage:'Trang tiếp theo',firstSlideMessage:'Trang đầu',lastSlideMessage:'Trang cuối',slideLabelMessage:'{{index}} / {{slidesLength}}'};
 function autoplay(){
  if(!login)return;
  const focused=$('login-features').closest('section').contains(document.activeElement);
  if(paused||hovered||focused||!loginMotionAllowed())login.autoplay.stop();else login.autoplay.start();
 }
 function loginMotion(){
  const node=$('login-features');if(!node)return;
  const active=loginMotionAllowed();$('login-feature-controls').hidden=!active;
  if(!active){if(login){login.destroy(true,true);login=null;}return;}
  if(!login)login=new Swiper(node,{effect:'fade',fadeEffect:{crossFade:true},speed:300,loop:true,autoplay:{delay:5000,disableOnInteraction:false},keyboard:{enabled:false},a11y,navigation:{prevEl:$('login-feature-prev'),nextEl:$('login-feature-next')}});
  autoplay();
 }
 if($('login-features')){
  const section=$('login-features').closest('section');
  section.addEventListener('pointerenter',()=>{hovered=true;autoplay();});
  section.addEventListener('pointerleave',()=>{hovered=false;autoplay();});
  section.addEventListener('focusin',autoplay);
  section.addEventListener('focusout',()=>queueMicrotask(autoplay));
  $('login-feature-pause').addEventListener('click',()=>{
   paused=!paused;$('login-feature-pause').setAttribute('aria-pressed',String(paused));
   $('login-feature-pause').textContent=paused?'Tiếp tục trình chiếu':'Dừng trình chiếu';autoplay();
  });
 }
 function position(instance){$('guide-position').textContent=(instance.activeIndex+1)+' / '+instance.slides.length;}
 function disposeGuide(){if(guide){guide.keyboard.disable();guide.destroy(true,true);guide=null;}}
 const modal=$('ita-quick-guide');
 if(modal&&window.bootstrap?.Modal){
  modal.addEventListener('shown.bs.modal',()=>{
   if(location.hash==='#network'){bootstrap.Modal.getInstance(modal)?.hide();return;}
   disposeGuide();guide=new Swiper($('quick-guide-slides'),{speed:motion()?200:0,keyboard:{enabled:false,onlyInViewport:true,pageUpDown:false},a11y,navigation:{prevEl:$('guide-prev'),nextEl:$('guide-next')},on:{init:position,slideChange:position}});
   guide.update();guide.keyboard.enable();
  });
  modal.addEventListener('hide.bs.modal',()=>guide?.keyboard.disable());
  modal.addEventListener('hidden.bs.modal',disposeGuide);
  modal.addEventListener('focusin',event=>{if(!guide)return;if(event.target.closest('input,textarea,select,[contenteditable="true"]'))guide.keyboard.disable();else guide.keyboard.enable();});
 }
 function refresh(){loginMotion();if(guide)guide.params.speed=motion()?200:0;}
 function view(){
  const network=location.hash==='#network';if($('quick-guide-open'))$('quick-guide-open').hidden=network;
  if(network&&modal){guide?.keyboard.disable();bootstrap.Modal.getInstance(modal)?.hide();disposeGuide();}
 }
 addEventListener('ita:motion',refresh);document.addEventListener('visibilitychange',refresh);reduced.addEventListener('change',refresh);
 addEventListener('ita:view',view);addEventListener('hashchange',view);
 addEventListener('pagehide',()=>{if(login){login.destroy(true,true);login=null;}if(modal)bootstrap.Modal.getInstance(modal)?.hide();disposeGuide();});
 addEventListener('pageshow',refresh);
 refresh();view();
})();
