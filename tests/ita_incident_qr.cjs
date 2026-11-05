// Independent decoder is a QA tool in ignored .tools, never a runtime dependency.
const assert=require('node:assert/strict');require('../assets/ita/js/ita-qr.js');
const decode=require('../.tools/qr-check/jsQR.js');
const urls=['https://infracore.dung.derasoft.com/admin.php?op=ita&act=incident-report#'+'a'.repeat(32),'https://infracore.dung.derasoft.com/admin.php?op=ita&asset_id=7#assets','https://infracore.dung.derasoft.com/admin.php?op=ita&asset_id=999999999#assets','http://127.0.0.1:18770/admin.php?op=ita&asset_id=3001#assets','A'.repeat(106),'x'];let checks=0;
for(const text of urls){const m=ItaQr.matrix(text),scale=8,width=45*scale,pixels=new Uint8ClampedArray(width*width*4).fill(255);
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){const col=Math.floor(x/scale)-4,row=Math.floor(y/scale)-4;if(row>=0&&col>=0&&row<37&&col<37&&m[row][col]){const i=(y*width+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=0;}}
 const result=decode(pixels,width,width);assert.ok(result,'QR decodes');assert.equal(result.data,text,'Decoded bytes exactly match payload');checks+=2;
}
assert.throws(()=>ItaQr.matrix('A'.repeat(107)));assert.throws(()=>ItaQr.matrix('thiết bị'));checks+=2;
console.log(checks+' QR roundtrip/boundary checks passed; independent jsQR decoder; no DB/network.');
