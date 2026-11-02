/* Local static preview server only. Exposes the preview folder + one existing font. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,font=path.resolve(__dirname,'../../assets/fonts/inter/InterVariable.woff2');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2'};
http.createServer((req,res)=>{
 if(req.headers.host!=='127.0.0.1:18770'||req.method!=='GET'){res.writeHead(403).end();return;}
 const url=new URL(req.url,'http://127.0.0.1:18770');
 const route=url.pathname==='/'?'/b/index.html':decodeURIComponent(url.pathname);
 const file=route==='/preview-font/InterVariable.woff2'?font:path.resolve(root,'.'+route);
 if(file!==font&&(!file.startsWith(root+path.sep)||route.includes('..'))){res.writeHead(403).end();return;}
 if(!mime[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"});
 fs.createReadStream(file).pipe(res);
}).listen(18770,'127.0.0.1',()=>console.log('Phase15 MOCK only: http://127.0.0.1:18770/b/index.html'));
