async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1366,height:900}}),p=await c.newPage(),checks=[],errors=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(()=>localStorage.setItem('ita.motion','on'));
 try{
  await p.goto('http://127.0.0.1:18767/');await p.waitForFunction(()=>document.querySelectorAll('#dash-output .kpi').length===4&&document.getElementById('dash-group').tomselect);
  await p.locator('#local-review-bar details').evaluate(n=>n.open=false);
  await p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished.catch(()=>{}))));
  check(await p.locator('#dash-output .kpi').evaluateAll(ns=>ns.every(n=>Math.abs(n.getBoundingClientRect().top-ns[0].getBoundingClientRect().top)<2)),'Four independent Command KPI in desktop row');
  check(await p.locator('#sidebar').evaluate(n=>getComputedStyle(n).borderTopWidth==='2px'),'Sidebar clear frame');
  await p.locator('#dash-group + .ts-wrapper .ts-control').click();
  check(await p.locator('#dash-group-ts-dropdown').locator('..').evaluate(n=>{const s=getComputedStyle(n);return s.backgroundColor==='rgba(16, 36, 59, 0.6)'&&s.borderTopWidth==='2px'&&s.backdropFilter==='blur(16px)';}),'Command dropdown uses dark translucent glass');
  check(await p.locator('#dash-group-ts-dropdown .option').first().evaluate(n=>{const s=getComputedStyle(n);return s.color==='rgb(234, 243, 255)'&&s.opacity==='1'&&Number(s.fontWeight)>=600;}),'Opaque bright menu text');
  await p.locator('#dash-group-ts-dropdown [data-value="department"]').click();check(await p.locator('#dash-group').inputValue()==='department','Command pointer selection changes actual filter');
  await p.locator('#dash-filters button[type=submit]').click();await p.locator('#dash-message').filter({hasText:'Đã tải số liệu'}).waitFor();
  check(await p.locator('#dash-group').inputValue()==='department','Apply keeps selected group');
  for(const width of [1366,768,390]){
   await p.setViewportSize({width,height:900});
   for(const view of ['overview','assets','tickets','licenses','lifecycle','forecast','users','audit','network']){
    await p.evaluate(v=>location.hash=v,view);await p.waitForFunction(v=>document.documentElement.dataset.itaView===v,view);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),view+' Command bounds '+width);
   }
   await p.screenshot({path:'D:/InfraCore/.tmp/command-glass-'+width+'.png'});
  }
  await p.locator('#menu-toggle').click();check(await p.locator('#sidebar').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}),'Mobile glass menu stays in viewport');
  await p.locator('#sidebar-backdrop').click({position:{x:375,y:450}});check(await p.locator('#sidebar').evaluate(n=>n.getBoundingClientRect().right<=0),'Mobile glass menu closes fully');
  await p.evaluate(()=>location.hash='overview');await p.waitForFunction(()=>document.getElementById('dash-group').tomselect);
  await p.emulateMedia({reducedMotion:'reduce'});
  check(await p.locator('#dash-group-ts-dropdown').locator('..').evaluate(n=>getComputedStyle(n).backgroundColor==='rgb(16, 36, 59)'),'Reduced motion gives solid dropdown');
  check(await p.locator('#dash-filters').evaluate(n=>getComputedStyle(n).backgroundColor==='rgb(16, 36, 59)'),'Reduced motion gives solid filter frame');
  check(await p.evaluate(()=>{const s=getComputedStyle(document.body),lum=h=>{const c=h.replace('#','').match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c.reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);},v=k=>s.getPropertyValue('--ita-'+k).trim(),ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);return ['command-haze','command-depth','surface'].every(bg=>ratio(v('text-muted'),v(bg))>=4.5)&&ratio(v('on-accent'),v('button-end'))>=4.5;}),'Command secondary text and primary button contrast');
  check(errors.length===0,'No JS errors');return{checks:checks.length,results:checks,scope:'Current shell/JS/CSS, RAM API mock, no DB/host'};
 }finally{await c.close();}
}
