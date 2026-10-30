(() => {
 'use strict';
 const ids=new Set(['edit-department_id','edit-category_id','handover-target','ticket-technician','department-filter','filter-category_id','user-department','lifecycle-department','lifecycle-category','forecast-department','forecast-category','forecast-plan-department','forecast-config-category','dash-department']);
 const records=new Map();
 const limit=()=>Number.isInteger(window.ITA_SELECT_THRESHOLD)&&window.ITA_SELECT_THRESHOLD>=0?window.ITA_SELECT_THRESHOLD:8;
 const visible=n=>n.isConnected&&n.getClientRects().length>0&&location.hash!=='#network';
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
 function enhance(node){
  if(!ids.has(node.id)||!visible(node)||[...node.options].filter(o=>o.value!=='').length<=limit()||typeof window.TomSelect!=='function'){destroy(node);return;}
  if(records.has(node))return;
  const instance=new TomSelect(node,{create:false,maxOptions:null,allowEmptyOption:true,closeAfterSelect:true,dropdownParent:null,render:{option:renderText,item:renderText}});
  const invalid=event=>{event.preventDefault();instance.focus();instance.control_input.setAttribute('aria-invalid','true');};
  node.addEventListener('invalid',invalid);
  instance.on('change',()=>instance.control_input.removeAttribute('aria-invalid'));
  const observer=new MutationObserver(()=>{
   if(node.disabled!==instance.isDisabled){if(node.disabled)instance.disable();else instance.enable();}
   instance.refreshState();
  });
  observer.observe(node,{attributes:true,attributeFilter:['disabled','required']});
  records.set(node,{instance,observer,invalid});
 }
 function refresh(){
  for(const node of records.keys())if(!visible(node))destroy(node);
  for(const id of ids){const node=document.getElementById(id);if(node)enhance(node);}
 }
 function options(node,children,value){destroy(node);node.replaceChildren(...children);if(value!==undefined)node.value=value;enhance(node);}
 function sync(node){records.get(node)?.instance.sync();}
 document.addEventListener('reset',event=>{setTimeout(()=>{for(const [node,record] of records)if(node.form===event.target){record.instance.sync();record.instance.control_input.removeAttribute('aria-invalid');}},0);});
 addEventListener('ita:view',refresh);addEventListener('hashchange',refresh);
 document.addEventListener('toggle',refresh,true);
 addEventListener('pagehide',()=>destroyWithin(document));
 addEventListener('pageshow',refresh);
 window.ItaSelect={destroy,destroyWithin,refresh,options,enhance,sync};
 refresh();
})();
