const http=require('http');
const next=require('next');
const legacy=require('./server');
const dev=process.argv.includes('--dev');
const port=Number(process.env.PORT||3000);
const app=next({dev,dir:__dirname});
const handle=app.getRequestHandler();
const publicRoutes=new Set(['/','/about','/programs','/market','/blog','/contact','/make-a-difference','/style.css','/site.js','/cms-site.js','/logo.png','/index.html']);
app.prepare().then(()=>http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname.startsWith('/api/')||pathname.startsWith('/uploads/')||publicRoutes.has(pathname))return legacy(req,res);
 return handle(req,res);
}).listen(port,()=>console.log(`UBUCHANGE Next.js prêt sur http://localhost:${port}`))).catch(error=>{console.error(error);process.exit(1)});
