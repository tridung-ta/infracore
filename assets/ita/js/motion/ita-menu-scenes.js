/** Stable visual signatures per destination; animate decoration, never task content. */
(() => {
 'use strict';
 const presets={overview:['iris',1,1],assets:['shutter',6,2],imports:['mosaic',6,4],assignments:['split',2,1],alerts:['diamond',1,1],licenses:['lamella',6,1],tickets:['weave',6,4],lifecycle:['orbit',2,2],users:['book',2,1],audit:['dissolve',6,4],forecast:['fan',6,1],reports:['blinds',1,8],network:['circuit',6,4],inventory:['checker',6,4]};
 function pose(kind,col,row,columns){
  const side=col<columns/2?-1:1;
  switch(kind){
   case 'iris':return ['scale(1.45)','scale(0)'];
   case 'shutter':return ['none',`rotateY(${side*88}deg) rotateX(${row?-8:8}deg)`];
   case 'mosaic':return ['none','scale(0)'];
   case 'split':return ['none',`scaleX(0)`];
   case 'diamond':return ['rotate(45deg) scale(2)','rotate(135deg) scale(0)'];
   case 'lamella':return ['none','rotateY(90deg)'];
   case 'weave':return ['none',(row+col)%2?'rotateX(90deg)':'rotateY(90deg)'];
   case 'orbit':return ['none',`rotate(${side*90}deg) scale(0)`];
   case 'book':return ['none',`rotateY(${side*105}deg)`];
   case 'dissolve':return ['none','none'];
   case 'fan':return ['none',`rotate(${side*22}deg) scaleX(0)`];
   case 'blinds':return ['none','rotateX(90deg)'];
   case 'circuit':return ['none','scaleX(0) scaleY(.12)'];
   case 'checker':return ['none',`rotateY(${(row+col)%2?180:-180}deg) scale(.35)`];
  }
 }
 function create(overlay,view,compact){
  const [kind,wide,rows]=presets[view]||presets.overview,columns=compact?Math.min(3,wide):wide;
  overlay.dataset.scene=kind;overlay.style.setProperty('--shutter-columns',columns);overlay.style.setProperty('--shutter-rows',rows);
  const animations=[];
  try{
   for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const tile=document.createElement('span');tile.className='ita-menu-shutter-tile';overlay.append(tile);
    const [start,end]=pose(kind,col,row,columns),center=Math.abs(col-(columns-1)/2)+Math.abs(row-(rows-1)/2);
    const delay=kind==='dissolve'?((col*7+row*11)%9)*9:kind==='checker'?(row+col)%2*55:Math.min(80,center*18);
    const origin=['split','book'].includes(kind)?(col===0?'left center':'right center'):kind==='fan'?'center bottom':'center center';
    animations.push(tile.animate([{transform:start,opacity:.86,transformOrigin:origin},{transform:end,opacity:0,transformOrigin:origin}],{duration:380,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}));
   }
   return animations;
  }catch(error){animations.forEach(animation=>animation.cancel());throw error;}
 }
 window.ItaMenuScenes=Object.freeze({create});
})();
