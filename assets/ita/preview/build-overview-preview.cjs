/* Local review artifact only. Render actual templates without PHP, DB or sessions. */
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../../..');
function expand(file){return fs.readFileSync(path.join(root,'templates',file),'utf8').replace(/\{include file="([^"]+)"\}/g,(_,name)=>expand(name));}
const html=expand('admin/ita/layout.tpl.html')
 .replace(/\{\$\w+\|default:'([^']*)'\|escape:'html'\}/g,(_,value)=>value)
 .replace('<head>','<head><script src="/assets/ita/mock/overview-local-preview.js"></script>')
 .replace('data-mode="mock"','data-mode="live"')
 .replace('<title>InfraCore — Tổng quan hạ tầng</title>','<title>InfraCore — Tổng quan · MOCK local</title>');
fs.writeFileSync(path.join(root,'assets/ita/mock/overview-local.html'),html,'utf8');
console.log('Local overview: http://127.0.0.1:18766/assets/ita/mock/overview-local.html#overview');
