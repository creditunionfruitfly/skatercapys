// A static, loopback-only server for this review folder. Music and movies support byte ranges.
import { createServer } from 'node:http';
import { realpathSync, statSync, createReadStream } from 'node:fs';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const folder=dirname(fileURLToPath(import.meta.url));
const types={'.mp3':'audio/mpeg','.mp4':'video/mp4','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.json':'application/json','.html':'text/html','.md':'text/plain; charset=UTF-8','.txt':'text/plain; charset=UTF-8','.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.woff2':'font/woff2'};
const roots=['skatercapys','Review'].map(name=>resolve(folder,name)+sep);
const serve=(req,res)=>{
  function end(code){res.writeHead(code);res.end()}
  if(!['GET','HEAD'].includes(req.method))return end(405);
  try{
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if(path==='/'){res.writeHead(302,{Location:'/Review/'});res.end();return}
    const file=realpathSync(resolve(folder,'.'+path+(path.endsWith('/')?'index.html':'')));
    if(!roots.some(root=>file.startsWith(root)))return end(404);
    const stat=statSync(file);
    if(!stat.isFile())return end(404);
    const bounds=/^bytes=([0-9]*)-([0-9]*)$/.exec(req.headers.range||'');
    const size=stat.size;
    let start=0,finish=size-1;
    if(bounds){
      if(bounds[1]){
        start=Number(bounds[1]);
        if(bounds[2])finish=Math.min(finish,Number(bounds[2]));
      }else start=Math.max(0,size-Number(bounds[2]));
      if(start>finish){res.setHeader('Content-Range','bytes */'+size);return end(416)}
      res.setHeader('Content-Range','bytes '+start+'-'+finish+'/'+size);
    }
    res.writeHead(bounds?206:200,{'Content-Type':types[extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':finish-start+1,'Cache-Control':path.includes('/pool/')?'public,max-age=31536000,immutable':'no-cache'});
    if(req.method==='HEAD'||!size){res.end();return}
    const stream=createReadStream(file,{start,end:finish});
    stream.on('error',()=>res.destroy()).pipe(res);
    res.on('close',()=>stream.destroy());
  } catch { end(404) }
};
for(const port of [4771,4773]){
  const app=createServer(serve);
  app.on('error',err=>{console.error(err.message);if(port===4771) process.exit(1)});
  app.listen(port,'127.0.0.1',()=>console.log(port===4771?
    'Sk8r Capys S21 • http://127.0.0.1:4771/Review/ • Ctrl-C to stop':
    'Optional practice profile • http://127.0.0.1:4773/Review/quick.html'));
}
