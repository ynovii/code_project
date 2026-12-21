// Development only. Store applications outside the public docs directory.
const fs=require('node:fs'),path=require('node:path')
let db
module.exports=async function submit(req,res){
 try{
  if(!db){
   const {DatabaseSync}=require('node:sqlite')
   db=new DatabaseSync(path.join(__dirname,'local.sqlite'))
   if(!db.prepare("SELECT name FROM sqlite_master WHERE name='bookings'").get())
    db.exec(fs.readFileSync(path.join(__dirname,'drizzle/0000_flaky_toro.sql'),'utf8'))
  }
  const worker=(await import('./index.mjs')).default
  const headers={'content-type':req.headers['content-type']||'','sec-fetch-site':req.headers['sec-fetch-site']||''}
  let body=''
  for await(const part of req.setEncoding('utf8')){body+=part;if(body.length>4096){res.writeHead(413);return res.end()}}
  const api=new Request('http://localhost/api/booking',{method:req.method,headers,body:req.method==='POST'?body:undefined})
  const DB={prepare:q=>({bind:(...args)=>({run(){db.prepare(q).run(...args);return {success:true}}})})}
  const out=await worker.fetch(api,{DB})
  res.writeHead(out.status,Object.fromEntries(out.headers));res.end(await out.text())
 }catch{res.writeHead(503);res.end()}
}
