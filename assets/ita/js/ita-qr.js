/* Self-contained QR Model 2, version 5-L, byte mode, mask 0. No network/library. */
(() => {
 'use strict';
 const size=37,dataLength=108,eccLength=26;
 function multiply(a,b){let value=0;for(let i=7;i>=0;i--){value=(value<<1)^((value>>>7)*0x11d);value^=((b>>>i)&1)*a;}return value;}
 function ecc(data){
  let polynomial=[1];
  for(let i=0,root=1;i<eccLength;i++,root=multiply(root,2)){
   const next=new Array(polynomial.length+1).fill(0);
   polynomial.forEach((value,j)=>{next[j]^=value;next[j+1]^=multiply(value,root);});polynomial=next;
  }
  const result=new Array(eccLength).fill(0);
  for(const value of data){const factor=value^result.shift();result.push(0);for(let i=0;i<eccLength;i++)result[i]^=multiply(polynomial[i+1],factor);}
  return result;
 }
 function matrix(text){
  if(typeof text!=='string'||text.length>106||/[^\x20-\x7e]/.test(text))throw Error('Đường dẫn QR cần tối đa 106 ký tự ASCII.');
  const bits=[],put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1);};
  put(4,4);put(text.length,8);for(const char of text)put(char.charCodeAt(0),8);
  put(0,Math.min(4,dataLength*8-bits.length));while(bits.length%8)bits.push(0);
  const bytes=[];for(let i=0;i<bits.length;i+=8)bytes.push(bits.slice(i,i+8).reduce((v,b)=>v*2+b,0));
  for(let pad=0;bytes.length<dataLength;pad++)bytes.push(pad%2?0x11:0xec);
  const codewords=[...bytes,...ecc(bytes)],modules=Array.from({length:size},()=>Array(size).fill(false)),reserved=Array.from({length:size},()=>Array(size).fill(false));
  const set=(x,y,dark)=>{if(x>=0&&y>=0&&x<size&&y<size){modules[y][x]=Boolean(dark);reserved[y][x]=true;}};
  for(const [fx,fy]of [[0,0],[size-7,0],[0,size-7]])for(let y=-1;y<=7;y++)for(let x=-1;x<=7;x++)set(fx+x,fy+y,x>=0&&x<=6&&y>=0&&y<=6&&(x===0||x===6||y===0||y===6||(x>=2&&x<=4&&y>=2&&y<=4)));
  for(let i=8;i<size-8;i++){set(i,6,i%2===0);set(6,i,i%2===0);}
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(30+x,30+y,Math.max(Math.abs(x),Math.abs(y))!==1);
  function format(value){
   for(let i=0;i<=5;i++)set(8,i,(value>>>i)&1);set(8,7,(value>>>6)&1);set(8,8,(value>>>7)&1);set(7,8,(value>>>8)&1);
   for(let i=9;i<15;i++)set(14-i,8,(value>>>i)&1);
   for(let i=0;i<8;i++)set(size-1-i,8,(value>>>i)&1);
   for(let i=8;i<15;i++)set(8,size-15+i,(value>>>i)&1);set(8,size-8,true);
  }
  format(0);let offset=0,up=true;
  for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++){const y=up?size-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(reserved[y][x])continue;const bit=offset<codewords.length*8?(codewords[offset>>>3]>>>(7-(offset&7)))&1:0;modules[y][x]=Boolean(bit^((x+y)%2===0));offset++;}}up=!up;}
  if(offset!==1079)throw Error('Cấu trúc QR không hợp lệ.');
  let remainder=8;for(let i=0;i<10;i++)remainder=(remainder<<1)^((remainder>>>9)*0x537);
  format(((8<<10)|remainder)^0x5412);return modules;
 }
 function svg(text){
  const modules=matrix(text),ns='http://www.w3.org/2000/svg',image=document.createElementNS(ns,'svg');
  image.setAttribute('viewBox','0 0 45 45');image.setAttribute('role','img');image.setAttribute('aria-label','Mã QR mở hồ sơ thiết bị sau khi đăng nhập');image.classList.add('asset-qr');
  const paper=document.createElementNS(ns,'rect');paper.setAttribute('width','45');paper.setAttribute('height','45');paper.setAttribute('class','qr-paper');
  const ink=document.createElementNS(ns,'path');let path='';modules.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)path+=`M${x+4} ${y+4}h1v1h-1z`;}));ink.setAttribute('d',path);ink.setAttribute('class','qr-ink');image.append(paper,ink);return image;
 }
 globalThis.ItaQr=Object.freeze({matrix,svg});
})();
