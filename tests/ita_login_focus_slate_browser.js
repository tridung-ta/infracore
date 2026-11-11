async page=>{
 const c=await page.context().browser().newContext(),p=await c.newPage(),checks=[];
 const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
 try{
  for(const view of ['welcome','signin']){
   await p.goto('http://127.0.0.1:18773/admin.php?op=ita&act=login');if(view==='signin'){await p.locator('#welcome-login').click();await p.waitForURL('**act=signin');}
   for(const theme of ['command','focus'])for(const width of [1366,768,390]){
    await p.setViewportSize({width,height:900});await p.evaluate(t=>ItaMotion.setEnabled(t==='command'),theme);
    await p.evaluate(()=>Promise.all(document.body.getAnimations().map(a=>a.finished.catch(()=>{}))));
    const result=await p.evaluate(()=>{
     const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const x=lum(rgb(a)),y=lum(rgb(b));return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
     const body=getComputedStyle(document.body),probe=document.createElement('span');probe.style.color='var(--ita-text-muted)';document.body.append(probe);const muted=getComputedStyle(probe).color;probe.remove();
     const input=document.getElementById('username'),style=input&&getComputedStyle(input);
     return{bg:body.backgroundColor,text:ratio(body.color,body.backgroundColor),muted:ratio(muted,body.backgroundColor),input:style?ratio(style.color,style.backgroundColor):21,scheme:body.colorScheme};
    });
    check(result.text>=4.5&&result.muted>=4.5&&result.input>=4.5,theme+view+width+' body, muted and input contrast');
    if(theme==='focus')check(result.bg==='rgb(239, 244, 255)'&&result.scheme==='light','Focus login keeps the same light palette as workspace '+view+width);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+view+width+' layout bounded');
    if(theme==='focus')await p.screenshot({path:'.tmp/focus-match-'+view+'-'+width+'.png',fullPage:true});
   }
  }
  await p.goto('http://127.0.0.1:18767/#assets');await p.waitForFunction(()=>window.itaLiveContext);await p.evaluate(()=>ItaMotion.setEnabled(false));
  check(await p.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--ita-bg').trim()==='#eff4ff'),'Workspace Focus keeps its approved light palette');
  return{checks:checks.length,results:checks,scope:'Local fixtures, no DB/host'};
 }finally{await c.close();}
}
