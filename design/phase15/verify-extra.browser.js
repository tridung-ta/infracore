async page=>{
 page=await page.context().newPage(); const out=[];
 for(const d of ['a','b','c']){
  await page.goto(`http://127.0.0.1:18770/${d}/index.html#assets`);await page.waitForTimeout(800);
  out.push({direction:d,contrast:await page.evaluate(()=>{
   const st=getComputedStyle(document.documentElement),colors=k=>{let h=st.getPropertyValue('--p-'+k).trim().slice(1);return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);};
   const l=k=>colors(k).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
   return [['success','success-bg'],['warning','warning-bg'],['danger','danger-bg'],['muted','raised'],['muted','chrome'],['accent','accent-soft']].map(([a,b])=>({pair:a+'/'+b,ratio:(Math.max(l(a),l(b))+.05)/(Math.min(l(a),l(b))+.05)}));
  })});
  await page.locator('.screen-links [data-view=tickets]').click();await page.waitForTimeout(600);
  const tab=page.locator('#tab-pending');await tab.hover();await page.mouse.down();
  out.push({direction:d,tabRipple:await tab.evaluate(n=>({position:getComputedStyle(n).position,overflow:getComputedStyle(n).overflow,ripple:n.querySelector('.press-wave')!==null}))});await page.mouse.up();
 }
 await page.locator('[data-variant=b]').click();await page.waitForFunction(()=>Phase15Preview.direction==='b');
 out.push({crossDocumentNavigation:await page.evaluate(()=>({direction:Phase15Preview.direction,view:Phase15Preview.view(),api:typeof document.startViewTransition}))});
 await page.close(); return out;
}
