(() => {
 'use strict';
 const ids=new Set(['edit-department_id','edit-category_id','handover-target','ticket-technician','department-filter','filter-category_id','user-department','lifecycle-department','lifecycle-category','forecast-department','forecast-category','forecast-plan-department','forecast-config-category','dash-department']);
 const records=new Map();
 const filterForms='#filter-form,#dash-filters,#dash-alert-filters,#ticket-filter,#handover-search-form,#license-search-form,#lifecycle-filters,#forecast-filters,#network-filters,#audit-filters,#user-filters,#inventory-item-search,#category-search-form';
 const themedFilter=n=>document.documentElement.dataset.itaTheme==='a'&&Boolean(n.closest(filterForms));
 const limit=()=>Number.isInteger(window.ITA_SELECT_THRESHOLD)&&window.ITA_SELECT_THRESHOLD>=0?window.ITA_SELECT_THRESHOLD:8;
 const visible=n=>n.isConnected&&n.getClientRects().length>0&&(location.hash!=='#network'||themedFilter(n));
 const optionState=n=>JSON.stringify([...n.options].map(o=>[o.value,o.text,o.disabled,o.selected,o.parentElement.tagName==='OPTGROUP'?o.parentElement.label:'']));
 function destroy(target){
  const node=typeof target==='string'?document.getElementById(target):target;
  const record=records.get(node);if(!record)return;
  const values=[...node.selectedOptions].map(option=>option.value),disabled=node.disabled;
  record.observer.disconnect();node.removeEventListener('invalid',record.invalid);
  record.instance.destroy();
  for(const option of node.options)option.selected=values.includes(option.value);
  node.disabled=disabled;records.delete(node);
 }
 function destroyWithin(root){for(const node of records.keys())if(root===node||root.contains(node))destroy(node);}
 function renderText(data){const node=document.createElement('div');node.textContent=data.text;return node;}
 function syncSelection(node,instance){
  const values=[...node.selectedOptions].map(option=>option.value);
  instance.sync();instance.setValue(values,true);
 }
 function enhance(node){
  const filter=themedFilter(node);
  if((!filter&&(!ids.has(node.id)||[...node.options].filter(o=>o.value!=='').length<=limit()))||!visible(node)||typeof window.TomSelect!=='function'){destroy(node);return;}
  if(records.has(node))return;
  // Local catalogs need no deferred search that could reopen a blurred menu.
  const instance=new TomSelect(node,{create:false,maxOptions:null,allowEmptyOption:true,closeAfterSelect:true,refreshThrottle:0,dropdownParent:null,render:{option:renderText,item:renderText}});
  const invalid=event=>{event.preventDefault();instance.focus();instance.control_input.setAttribute('aria-invalid','true');};
  node.addEventListener('invalid',invalid);
  instance.on('change',()=>instance.control_input.removeAttribute('aria-invalid'));
  let previousOptions=optionState(node);
  const observer=new MutationObserver(()=>{
   if(node.disabled!==instance.isDisabled){if(node.disabled)instance.disable();else instance.enable();}
   const currentOptions=optionState(node);
   if(currentOptions!==previousOptions){syncSelection(node,instance);instance.refreshOptions(false);previousOptions=optionState(node);}
   instance.refreshState();
  });
  observer.observe(node,{attributes:true,childList:true,subtree:true,characterData:true,attributeFilter:['disabled','required','label','value','selected']});
  records.set(node,{instance,observer,invalid});
 }
 function refresh(){
  const candidates=new Set(records.keys());
  for(const id of ids){const node=document.getElementById(id);if(node)candidates.add(node);}
  document.querySelectorAll(filterForms).forEach(form=>form.querySelectorAll('select').forEach(node=>candidates.add(node)));
  for(const node of candidates)enhance(node);
 }
 function options(node,children,value){
  const candidate=document.createElement('select');candidate.append(...children);
  const catalog=n=>JSON.stringify([...n.options].map(o=>[o.value,o.text,o.disabled,o.parentElement.tagName==='OPTGROUP'?[o.parentElement.label,o.parentElement.disabled]:null]));
  if(catalog(node)===catalog(candidate)){
   if(value!==undefined&&node.value!==String(value)){node.value=value;sync(node);}
   return;
  }
  destroy(node);node.replaceChildren(...candidate.children);if(value!==undefined)node.value=value;enhance(node);
 }
 function sync(node){const record=records.get(node);if(record)syncSelection(node,record.instance);}
 document.addEventListener('reset',event=>{setTimeout(()=>{for(const [node,record] of records)if(node.form===event.target){syncSelection(node,record.instance);record.instance.control_input.removeAttribute('aria-invalid');}},0);});
 addEventListener('ita:view',refresh);addEventListener('hashchange',refresh);addEventListener('ita:theme',refresh);
 document.addEventListener('toggle',refresh,true);
 addEventListener('pagehide',()=>destroyWithin(document));
 addEventListener('pageshow',refresh);
 window.ItaSelect={destroy,destroyWithin,refresh,options,enhance,sync};
 refresh();
})();
