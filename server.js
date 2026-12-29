const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
try{process.loadEnvFile(path.join(__dirname,'.env'))}catch{}
const DIR=path.resolve(__dirname,process.env.DATA_DIR||'data'),UP=path.join(DIR,'uploads'),DB=path.join(DIR,'db.json');
fs.mkdirSync(UP,{recursive:true});
const db=fs.existsSync(DB)?JSON.parse(fs.readFileSync(DB)):{items:require('./seed'),users:[]};
db.orders=Array.isArray(db.orders)?db.orders:[];
db.visits=Array.isArray(db.visits)?db.visits:[];
db.migrations=Array.isArray(db.migrations)?db.migrations:[];
if(!db.migrations.includes('ubuchange-content-package-v1')){
for(const starter of require('./content-package')){
 if(starter.c==='settings'){
  const existing=db.items.find(x=>x.c==='settings');
  if(existing){for(const [key,value] of Object.entries(starter))if(!['id','c'].includes(key)&&existing[key]===undefined)existing[key]=value;continue}
 }
 if(starter.c==='contact'){
  const existing=db.items.find(x=>x.c==='contact');
  if(existing){for(const [key,value] of Object.entries(starter))if(!['id','c','status','review'].includes(key)&&existing[key]===undefined)existing[key]=value;existing.status='draft';existing.review='yes';continue}
 }
 if(starter.c==='blog'){
  const existing=db.items.find(x=>x.c==='blog'&&x.title_en===starter.title_en);
  if(existing){existing.note=starter.note;existing.review='yes';existing.status='draft';continue}
 }
 if(!db.items.some(x=>x.id===starter.id))db.items.push(starter);
}
for(const item of db.items){
 if(item.c==='products'&&item.title_en==='?'&&String(item.body_en||'').includes('MASTER PROMPT')){item.status='draft';item.review='yes'}
 if(item.c==='contact'&&(item.email==='ubuchange@gmail.com'||item.phone==='+256 778 986 168')){item.status='draft';item.review='yes'}
 if(item.c==='impact'&&!String(item.id||'').startsWith('content-impact-')){item.status='draft';item.review='yes'}
 if(item.c==='testimonials'){item.status='draft';item.review='yes'}
 if(item.c==='programs'&&!String(item.id||'').startsWith('content-programs-')){item.status='draft';item.review='yes'}
}
db.migrations.push('ubuchange-content-package-v1');
}
const suppliedStoriesMigration='ubuchange-supplied-stories-v1';
if(!db.migrations.includes(suppliedStoriesMigration)){
 for(const story of require('./provided-stories')){
  const existing=db.items.find(item=>item.c==='blog'&&item.title_en===story.title_en);
  const fields={...story,author:story.author||'UBUCHANGE',status:'published',review:'no'};
  if(existing)Object.assign(existing,fields);
  else db.items.push({id:'story-'+crypto.createHash('sha1').update(story.title_en).digest('hex').slice(0,12),c:'blog',order:db.items.filter(item=>item.c==='blog').length+1,...fields});
 }
 db.migrations.push(suppliedStoriesMigration);
}
const bananaSectionMigration='ubuchange-banana-home-section-v1';
if(!db.migrations.includes(bananaSectionMigration)){
 const starter=require('./content-package').find(item=>item.c==='pages'&&item.key==='home.banana');
 if(starter){
  const imageFile='banana-power.webp';
  if(fs.existsSync(path.join(UP,imageFile)))starter.image='/uploads/'+imageFile;
  const existing=db.items.find(item=>item.c==='pages'&&item.key==='home.banana');
  if(existing){for(const [key,value] of Object.entries(starter))if(existing[key]===undefined||key==='image'&&!existing.image)existing[key]=value}
  else db.items.push(starter);
  if(fs.existsSync(path.join(UP,imageFile))&&!db.items.some(item=>item.c==='media'&&item.image==='/uploads/'+imageFile))db.items.push({id:'media-banana-power',c:'media',title_en:'Banana plant illustration',title_fr:'Illustration de bananier',image:'/uploads/'+imageFile,alt_en:'Banana plant with fruit and flower',alt_fr:'Bananier avec ses fruits et sa fleur',status:'published',review:'no',order:db.items.filter(item=>item.c==='media').length+1});
 }
 db.migrations.push(bananaSectionMigration);
}
const teamPortraitsMigration='ubuchange-team-portraits-v1';
if(!db.migrations.includes(teamPortraitsMigration)){
 const photos=[
  {name:'Didier Maliki',file:'team-didier-maliki.webp',roleEn:'Founder & CEO',roleFr:'Fondateur et directeur général'},
  {name:'Joyce Ansima',file:'team-joyce-ansima.webp',roleEn:'Project lead coordinator',roleFr:'Coordinatrice principale de projet'},
  {name:'Ishara Mushagalusa',file:'team-ishara-mushagalusa.webp',roleEn:'Agronomy & Production mentor',roleFr:'Mentor en agronomie et production'},
  {name:'Jonathan Akonkwa',file:'team-jonathan-akonkwa.webp',roleEn:'Head of communication and IT support',roleFr:'Responsable de la communication et du support informatique'},
  {name:'Carine Ziringa',file:'team-carine-ziringa.webp',roleEn:'Secretary Admin',roleFr:'Secrétaire administrative'},
  {name:'Celestin Maliki',file:'team-celestin-maliki.webp',roleEn:'Designer & Trainer in the Banana value chain',roleFr:'Designer et formateur de la filière banane'}
 ];
 for(const photo of photos){
  const member=db.items.find(item=>item.c==='team'&&String(item.title_en||item.title_fr||'').trim().toLowerCase()===photo.name.toLowerCase());
  const image='/uploads/'+photo.file;
  if(member&&fs.existsSync(path.join(UP,photo.file))){
   member.image=image;member.alt_en='Portrait of '+photo.name;member.alt_fr='Portrait de '+photo.name;
   if(!member.body_en)member.body_en=photo.roleEn;if(!member.body_fr)member.body_fr=photo.roleFr;
   member.status='published';member.review='no';
   if(!db.items.some(item=>item.c==='media'&&item.image===image))db.items.push({id:'media-'+photo.file.replace(/[^a-z0-9]+/gi,'-').toLowerCase(),c:'media',title_en:photo.name,title_fr:photo.name,image,alt_en:member.alt_en,alt_fr:member.alt_fr,status:'published',review:'no',order:db.items.filter(item=>item.c==='media').length+1});
  }
 }
 const teamPage=db.items.find(item=>item.c==='pages'&&item.key==='about.team');
 if(!teamPage)db.items.push({id:'content-about-team',c:'pages',key:'about.team',title_en:'The People Behind the Change',title_fr:'Les personnes derrière le changement',body_en:'UBUCHANGE is led by young refugees and community builders who know both the struggles and the strength that come with displacement. Each member brings experience in business, farming, design, and leadership. Together, they prove that real change begins from within the community.',body_fr:'UBUCHANGE est porté par de jeunes réfugiés et des acteurs communautaires qui connaissent les défis et la force liés au déplacement. Chaque membre apporte son expérience en entrepreneuriat, agriculture, design et leadership. Ensemble, ils montrent que le changement commence au sein de la communauté.',order:90,status:'published',review:'no'});
 else {teamPage.status='published';teamPage.review='no'}
 db.migrations.push(teamPortraitsMigration);
}
const save=()=>{fs.writeFileSync(DB+'.tmp',JSON.stringify(db));fs.renameSync(DB+'.tmp',DB)};
const hash=(p,s=crypto.randomBytes(16).toString('hex'))=>s+':'+crypto.scryptSync(p,s,32).toString('hex');
const check=(p,h)=>crypto.timingSafeEqual(Buffer.from(hash(p,h.split(':')[0])),Buffer.from(h));
const {ADMIN_EMAIL:AE,ADMIN_PASSWORD:AP}=process.env;
if(!db.users.length&&AE&&AP?.length>=10)db.users.push({id:crypto.randomUUID(),email:AE.toLowerCase(),role:'admin',hash:hash(AP)});
const photoMigration='ubuchange-upload-library-v1';
if(!db.migrations.includes(photoMigration)){
 const cryptoHash=value=>crypto.createHash('sha1').update(value).digest('hex').slice(0,12);
 const sourceFiles=fs.readdirSync(UP).filter(name=>/\.(png|jpe?g|webp)$/i.test(name)).sort((a,b)=>a.localeCompare(b));
 const photos=sourceFiles.map((name,index)=>{
  const originalExt=path.extname(name).toLowerCase(),ext=originalExt;
  const safe=/^[a-z0-9_.-]+$/i.test(name)?name:'library-'+cryptoHash(name)+ext,target=path.join(UP,safe),source=path.join(UP,name);
  if(name!==safe&&!fs.existsSync(target))fs.renameSync(source,target);
  const file=fs.existsSync(target)?safe:name;
  return {id:'media-'+cryptoHash(name),c:'media',title_en:`UBUCHANGE photo ${String(index+1).padStart(2,'0')}`,title_fr:`Photo UBUCHANGE ${String(index+1).padStart(2,'0')}`,image:'/uploads/'+file,alt_en:'UBUCHANGE artisan, product or community photo',alt_fr:'Photo UBUCHANGE d’artisanat, de produit ou de communauté',status:'published',review:'no',order:index+1};
 });
 for(const photo of photos)if(!db.items.some(item=>item.id===photo.id))db.items.push(photo);
 const getPhoto=filename=>'/uploads/'+(/^[a-z0-9_.-]+$/i.test(filename)?filename:'library-'+cryptoHash(filename)+path.extname(filename).toLowerCase());
 const photoAssignments={
  'content-home-hero':getPhoto('7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png'),
  'content-home-who':photos[6]?.image,
  'content-home-what-salespreneurship':getPhoto('7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png'),
  'content-about-hero':getPhoto('cd349e9b-a1a0-42db-b282-2cb9d1e7b962.png'),
  'content-about-who':photos[6]?.image,
  'content-programs-hero':getPhoto('7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png'),
  'content-market-hero':getPhoto('cd349e9b-a1a0-42db-b282-2cb9d1e7b962.png'),
  'content-difference-hero':photos[6]?.image,
  's10':getPhoto('7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png'),
  's11':getPhoto('cd349e9b-a1a0-42db-b282-2cb9d1e7b962.png'),
  'content-programs-creative-women':getPhoto('7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png'),
  'content-programs-agribusiness':photos[6]?.image,
  's14':getPhoto('7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png'),
  's15':getPhoto('cd349e9b-a1a0-42db-b282-2cb9d1e7b962.png'),
  's16':photos[6]?.image,
  'content-category-0':getPhoto('7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png'),
  'content-category-1':getPhoto('cd349e9b-a1a0-42db-b282-2cb9d1e7b962.png'),
  'content-category-2':photos[6]?.image
 };
 const byId=new Map(db.items.map(item=>[item.id,item]));
 for(const [id,image] of Object.entries(photoAssignments)){const item=byId.get(id);if(item&&!item.image&&image)item.image=image}
 const featureIds=['content-home-model','content-home-impact','content-home-products','content-home-stories','content-about-story','content-about-approach','content-about-where'];
 const remaining=[...db.items.filter(x=>x.c==='blog'&&!x.image&&x.id.startsWith('content-blog-topic-')),...db.items.filter(x=>featureIds.includes(x.id)&&!x.image)];
 let photoIndex=8;
 for(const item of remaining){if(photos[photoIndex])item.image=photos[photoIndex++].image}
 db.migrations.push(photoMigration);
}
save();
const sessions=new Map(),tries=new Map();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
const send=(r,code,o,h={})=>{r.writeHead(code,{'Content-Type':'application/json','X-Content-Type-Options':'nosniff',...h});r.end(JSON.stringify(o))};
const body=q=>new Promise((ok,no)=>{let s='';q.on('data',c=>{s+=c;if(s.length>12e6){no(Error('Fichier trop lourd (10 Mo maximum)'));q.destroy()}});q.on('end',()=>{try{ok(JSON.parse(s||'{}'))}catch{no(Error('JSON invalide'))}})});
const me=q=>{const s=sessions.get(/sid=(\w+)/.exec(q.headers.cookie||'')?.[1]);if(!s||s.exp<Date.now())return;return db.users.find(u=>u.id===s.uid)};
const COLS=['pages','programs','categories','products','blog','testimonials','partners','team','media','impact','contact','settings'];
const clean=b=>Object.fromEntries(Object.entries(b).filter(([k])=>!['id','c','__proto__'].includes(k)).map(([k,v])=>[k,k==='order'?Number(v)||0:String(v)]));
async function handleRequest(q,r){try{
const u=new URL(q.url,'http://x'),p=u.pathname,m=q.method,user=me(q);
if(m!=='GET'&&!(q.headers['content-type']||'').startsWith('application/json'))return send(r,415,{error:'JSON requis'});
if(p==='/api/public'){const preview=user&&user.role!=='market'&&u.searchParams.has('preview');return send(r,200,db.items.filter(x=>preview||x.status==='published').map(({ownerId,...item})=>item))}
if(p==='/api/visit'&&m==='POST'){const b=await body(q),pathName=String(b.path||'/').slice(0,180);if(pathName.startsWith('/admin')||pathName.startsWith('/api/'))return send(r,204,{});const visitor=String(b.visitor||'').slice(0,80),now=Date.now(),recent=visitor&&db.visits.some(x=>x.visitor===visitor&&now-Date.parse(x.at)<30*60*1000);if(!recent){db.visits.push({at:new Date(now).toISOString(),path:pathName,visitor:visitor||crypto.randomUUID()});if(db.visits.length>200000)db.visits.splice(0,db.visits.length-200000);save()}return send(r,204,{})}
if(p==='/api/login'){const b=await body(q),k=String(b.email).toLowerCase(),t=tries.get(k)||{n:0,at:0};
 if(t.n>=5&&Date.now()-t.at<9e5)return send(r,429,{error:'Trop d’essais. Réessayez dans 15 minutes.'});
 const x=db.users.find(x=>x.email===k);
 if(!x||!check(String(b.password),x.hash)){tries.set(k,{n:t.n+1,at:Date.now()});return send(r,401,{error:'E-mail ou mot de passe incorrect'})}
 tries.delete(k);const sid=crypto.randomBytes(32).toString('hex');sessions.set(sid,{uid:x.id,exp:Date.now()+288e5});
 return send(r,200,{role:x.role},{'Set-Cookie':`sid=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${process.env.NODE_ENV==='production'?'; Secure':''}`})}
if(p.startsWith('/api/')){
 if(p==='/api/orders'&&m==='POST'){
  const b=await body(q),name=String(b.name||'').trim(),email=String(b.email||'').trim(),phone=String(b.phone||'').trim(),raw=Array.isArray(b.items)?b.items:[];
  if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||raw.length<1||raw.length>30)return send(r,400,{error:'Vérifiez vos coordonnées et votre panier.'});
  const lines=[];for(const line of raw){const product=db.items.find(x=>x.id===String(line.id)&&x.c==='products'&&x.status==='published');const quantity=Math.max(1,Math.min(99,Math.trunc(Number(line.quantity)||1)));if(product)lines.push({productId:product.id,sellerId:product.ownerId||null,title_en:String(product.title_en||product.title_fr||'Product').slice(0,180),title_fr:String(product.title_fr||product.title_en||'Produit').slice(0,180),quantity})}
  if(!lines.length)return send(r,400,{error:'Aucun produit valide dans le panier.'});
  const order={id:crypto.randomUUID(),reference:'UBU-'+Date.now().toString(36).toUpperCase(),name:name.slice(0,120),email:email.slice(0,180),phone:phone.slice(0,50),items:lines,status:'new',createdAt:new Date().toISOString()};db.orders.push(order);save();return send(r,201,{reference:order.reference,status:order.status})
 }
 if(!user)return send(r,401,{error:'Connectez-vous'});
 const [,,a,id]=p.split('/');
 if(a==='orders'){
  if(m==='GET'){
   if(user.role==='admin')return send(r,200,db.orders||[]);
   if(user.role==='market'){const orders=(db.orders||[]).map(order=>{const ownItems=(order.items||[]).filter(line=>line.sellerId===user.id||db.items.some(item=>item.id===line.productId&&item.ownerId===user.id));return ownItems.length?{...order,items:ownItems}:null}).filter(Boolean);return send(r,200,orders)}
   return send(r,403,{error:'Réservé aux gestionnaires de marché'});
  }
  if(user.role!=='admin')return send(r,403,{error:'Seuls les administrateurs peuvent modifier les commandes'});
  if(m==='PATCH'){const order=(db.orders||[]).find(x=>x.id===id);if(!order)return send(r,404,{error:'Commande introuvable'});const b=await body(q);if(!['new','confirmed','fulfilled','cancelled'].includes(b.status))return send(r,400,{error:'Statut invalide'});order.status=b.status;order.updatedAt=new Date().toISOString();save();return send(r,200,order)}
 }
 if(a==='analytics'&&m==='GET'){if(user.role!=='admin')return send(r,403,{error:'Réservé aux administrateurs'});const days=Array.from({length:7},(_,i)=>{const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()-(6-i));const key=date.toISOString().slice(0,10);return {date:key,count:db.visits.filter(x=>String(x.at).slice(0,10)===key).length}}),today=new Date().toISOString().slice(0,10);return send(r,200,{today:db.visits.filter(x=>String(x.at).slice(0,10)===today).length,total:db.visits.length,days,paths:Object.entries(db.visits.filter(x=>String(x.at).slice(0,10)===today).reduce((m,x)=>(m[x.path]=(m[x.path]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]).slice(0,5)})}
if(a==='me')return send(r,200,{id:user.id,role:user.role});
 if(a==='logout'){sessions.delete(/sid=(\w+)/.exec(q.headers.cookie)[1]);return send(r,200,{})}
 if(a==='users'){if(user.role!=='admin')return send(r,403,{error:'Réservé aux administrateurs'});
  if(m==='POST'){const b=await body(q),email=String(b.email||'').toLowerCase();
   if(!email.includes('@')||String(b.password||'').length<10||db.users.some(x=>x.email===email))return send(r,400,{error:'E-mail unique et mot de passe de 10 caractères minimum'});
   db.users.push({id:crypto.randomUUID(),email,role:['admin','market'].includes(b.role)?b.role:'editor',hash:hash(b.password)});save()}
  if(m==='PATCH'){const target=db.users.find(x=>x.id===id);if(!target)return send(r,404,{error:'Utilisateur introuvable'});if(id===user.id)return send(r,400,{error:'Vous ne pouvez pas modifier votre propre rôle'});const b=await body(q);target.role=['admin','market'].includes(b.role)?b.role:'editor';save()}
  if(m==='DELETE'){if(id===user.id)return send(r,400,{error:'Impossible de supprimer votre compte'});db.users=db.users.filter(x=>x.id!==id);save()}
  return send(r,200,db.users.map(({hash,...x})=>x))}
 if(a==='upload'&&(m==='POST'||m==='PUT')){const b=await body(q),x=/^data:image\/(png|jpeg|webp);base64,(.+)$/.exec(b.data);if(!x)return send(r,400,{error:'PNG, JPG ou WebP seulement'});
  const bytes=Buffer.from(x[2],'base64');if(bytes.length>8*1024*1024)return send(r,413,{error:'Choisissez une image de 8 Mo maximum'});let f;
  if(m==='PUT'){if(user.role==='market')return send(r,403,{error:'Remplacement réservé à l’équipe du site'});const target=String(b.replace||'');f=path.basename(target);const ext=path.extname(f).toLowerCase(),incoming=x[1]==='jpeg'?['.jpg','.jpeg']:['.'+x[1]];if(!target.startsWith('/uploads/')||!f||!incoming.includes(ext)||!fs.existsSync(path.join(UP,f))||!db.items.some(item=>item.c==='media'&&item.image==='/uploads/'+f))return send(r,404,{error:'Image à remplacer introuvable ou format différent'});
  }else f=crypto.randomUUID()+'.'+x[1].replace('jpeg','jpg');fs.writeFileSync(path.join(UP,f),bytes);return send(r,200,{url:'/uploads/'+f})}
 if(a==='items'){
  if(m==='GET')return send(r,200,user.role==='market'?db.items.filter(x=>x.c==='products'&&x.ownerId===user.id):db.items);
  const old=db.items.find(x=>x.id===id);
  if(m!=='POST'&&!old)return send(r,404,{error:'Introuvable'});
  if(user.role==='market'&&m!=='POST'&&(old.c!=='products'||old.ownerId!==user.id))return send(r,403,{error:'Accès limité à vos propres produits'});
  if(old?.c==='settings'&&user.role!=='admin')return send(r,403,{error:'Réservé aux administrateurs'});
  if(m==='DELETE'){if(old.c==='media'&&old.image?.startsWith('/uploads/')&&!db.items.some(x=>x!==old&&x.image===old.image)){const f=path.join(UP,path.basename(old.image));if(fs.existsSync(f))fs.unlinkSync(f)}db.items=db.items.filter(x=>x!==old);save();return send(r,200,{})}
  const b=await body(q),c=old?.c||b.c;
  if(!COLS.includes(c)||(c==='settings'&&user.role!=='admin')||(user.role==='market'&&c!=='products'))return send(r,403,{error:'Section non autorisée'});
  const x={...(old||{id:crypto.randomUUID(),c,status:'draft',review:'no'}),...clean(b)};
  if(user.role==='market')x.ownerId=old?.ownerId||user.id;
  if(x.status==='published'&&x.review==='yes')return send(r,400,{error:'Vérifiez ce contenu (« À vérifier : non ») avant de publier'});
  old?Object.assign(old,x):db.items.push(x);save();return send(r,200,x)}
 return send(r,404,{error:'Introuvable'})}
const file=p.startsWith('/uploads/')?path.join(UP,path.basename(p)):path.join(__dirname,'public',p==='/'||['/about','/programs','/market','/blog','/contact','/make-a-difference'].includes(p)?'index.html':p==='/admin'?'admin.html':path.basename(p));
fs.readFile(file,(e,d)=>e?send(r,404,{error:'Introuvable'}):(r.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'}),r.end(d)));
}catch(e){send(r,400,{error:e.message})}}
module.exports=handleRequest;
if(require.main===module)http.createServer(handleRequest).listen(process.env.PORT||3000,()=>console.log('UBUCHANGE prêt'+(db.users.length?'':' (aucun admin : définir ADMIN_EMAIL et ADMIN_PASSWORD)')));
