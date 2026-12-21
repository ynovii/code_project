const reply=(status)=>Response.json({accepted:status===201},{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req,env){
  const u=new URL(req.url)
  if(u.pathname!='/api/booking'){
   if(env.ASSETS)return env.ASSETS.fetch(req)
   return new Response('Not found',{status:404})
  }
  if(req.method!=='POST')return reply(405)
  if(req.headers.get('sec-fetch-site')==='cross-site'||!req.headers.get('content-type')?.startsWith('application/json'))return reply(403)
  if(+req.headers.get('content-length')>4096)return reply(413)
  let data
  try{data=await req.json()}catch{return reply(400)}
  const keys=['id','client','phone','choice','channel','handle']
  if(!data||keys.some(k=>typeof data[k]!=='string'))return reply(400)
  if(data.consent!==true)return reply(422)
  const [id,client,phone,choice,channel,handle]=keys.map(k=>data[k].trim())
  if(!/^[a-f0-9-]{36}$/.test(id)||!client||client.length>60||!/^\d{10,15}$/.test(phone)||!choice||choice.length>180||!['Звонок','Telegram','ВКонтакте'].includes(channel)||handle.length>120||(!handle&&channel!=='Звонок'))return reply(422)
  try{
   const result=await env.DB.prepare('INSERT INTO bookings (id,created,client,phone,choice,channel,handle) VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,Date.now(),client,phone,choice,channel,handle).run()
   return reply(result.success?201:503)
  }catch{return reply(503)}
 }
}
