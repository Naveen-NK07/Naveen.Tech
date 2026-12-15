const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
http.createServer((req,res)=>{
 let url; try {url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)} catch {res.writeHead(400).end();return;}
 if(url==='/') url='/index.html';
 const file=path.resolve(__dirname,'.'+url);
 if(!file.startsWith(__dirname+path.sep)||!types[path.extname(file)]||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return;}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end('Not found');return;}res.writeHead(200,{'Content-Type':types[path.extname(file)],'X-Content-Type-Options':'nosniff'}).end(req.method==='HEAD'?undefined:data);});
}).listen(3000,()=>console.log('Frontend: http://localhost:3000'));
