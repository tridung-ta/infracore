async page => {
 const checks=[];
 const check=(value,label)=>{if(!value)throw Error(label);checks.push(label);};
 await page.goto('http://127.0.0.1:18766/');
 for(const theme of ['command','focus'])for(const width of [1366,768,390]){
  await page.setViewportSize({width,height:768});
  await page.evaluate(mode=>window.ItaMotion?.setEnabled(mode==='command'),theme);
  await page.evaluate(()=>window.ItaMotion?.whenThemeSettled());
  await page.locator('#quick-guide-open').click();
  const modal=page.locator('#ita-quick-guide');
  await page.waitForFunction(()=>document.querySelector('#ita-quick-guide').classList.contains('show'));
  check(await modal.locator('.ita-manual details').count()===12,'12 topics '+theme+width);
  await modal.locator('.ita-manual details').evaluateAll(nodes=>nodes.forEach((n,i)=>n.open=i===0));
  const summary=modal.locator('.ita-manual summary').nth(3);
  await summary.click();
  check(await summary.evaluate(n=>n.parentElement.open),'Expand import '+theme+width);
  await summary.focus();await page.keyboard.press('Enter');
  check(await summary.evaluate(n=>!n.parentElement.open),'Keyboard collapse '+theme+width);
  await modal.locator('.ita-manual details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
  check(await modal.locator('.modal-body').evaluate(n=>n.scrollHeight>n.clientHeight&&n.scrollWidth<=n.clientWidth+1),'Scrollable without overflow '+theme+width);
  check(await modal.locator('.modal-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),'Dialog inside viewport '+theme+width);
  await modal.locator('.modal-body').evaluate(n=>n.scrollTop=n.scrollHeight);
  await page.screenshot({path:'.playwright-cli/manual-'+theme+'-'+width+'.png'});
  await page.locator('#guide-next').click();
  await page.waitForFunction(()=>document.querySelector('#guide-position').textContent==='2 / 3');
  check(true,'Quick slides retained '+theme+width);
  await page.keyboard.press('Escape');
  await modal.waitFor({state:'hidden'});
  check(await page.locator('#quick-guide-open').evaluate(n=>n===document.activeElement),'Focus restored '+theme+width);
 }
 return{passed:checks.length,scope:'Local static MOCK browser, no PHP/DB/UAT'};
}
