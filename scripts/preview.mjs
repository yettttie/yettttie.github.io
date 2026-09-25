import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const port=Number(process.env.PORT||4327);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon','.wasm':'application/wasm','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.xml':'application/xml'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');const parts=decodeURIComponent(url.pathname).split(/[\\/]/).filter(Boolean);
  if(parts.some(p=>p.startsWith('.')||['node_modules','site-source','scripts'].includes(p))){res.writeHead(404).end();return;}
  const target=path.resolve(root,...parts);if(target!==path.resolve(root)&&!target.startsWith(root)){res.writeHead(403).end();return;}
  let file=target;let info=await stat(file).catch(()=>null);
  if(info?.isDirectory()){
   if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search}).end();return;}
   file=path.join(file,'index.html');
  }else if(!info&&!path.extname(file)){file+='.html';}
  const body=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:body);
 }catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('페이지를 찾을 수 없어요.');}
}).listen(port,'127.0.0.1',()=>console.log(`예티 미리보기: http://127.0.0.1:${port}`));

