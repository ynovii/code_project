const webpack=require('webpack'),http=require('node:http'),path=require('node:path'),fs=require('node:fs')
const config=module.exports={...require('./webpack.common'),mode:'development',devtool:'source-map'}
// Use a local test form so development never sends an application to the studio.
config.output={...config.output,path:path.resolve(__dirname,'../dev-build')}
config.entry={...config.entry,form:'../server/inside.js'}
config.plugins=[...config.plugins,{apply(compiler){
 compiler.hooks.thisCompilation.tap('LocalBooking',compilation=>{
  compilation.hooks.processAssets.tap({name:'LocalBooking',stage:compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE},()=>{
   const raw=text=>new compiler.webpack.sources.RawSource(text)
   const read=name=>{
    const f=path.resolve(__dirname,'../server',name)
    compilation.fileDependencies.add(f)
    return fs.readFileSync(f,'utf8')
   }
   const endpoint='https://dance-fit-space-nn.twiggypopcorn64.chatgpt.site/booking'
   for(const name of Object.keys(compilation.assets)){
    if(/\.(?:html|js)$/.test(name)) compilation.updateAsset(name,a=>raw(a.source().toString().replaceAll(endpoint,'booking.html')))
   }
   compilation.updateAsset('booking.html',raw(read('booking.html').replace('inside.js?v=consent1','form.js')))
   compilation.updateAsset('style.css',a=>raw(a.source().toString()+'\n'+read('booking.css')))
  })
 })
}}]
if(require.main===module){
 let running=false
 webpack(config).watch({},(err,stats)=>{
  if(err||stats.hasErrors())return console.error(err||stats.toString('errors-only'))
  if(running)return
  running=true
  http.createServer((req,res)=>{
   const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
   if(name==='api/booking')return require('../server/local.cjs')(req,res)
   const file=path.resolve(config.output.path,name)
   if(!file.startsWith(config.output.path+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
   res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',svg:'image/svg+xml',mp4:'video/mp4',webm:'video/webm',png:'image/png',webp:'image/webp',ttf:'font/ttf',woff2:'font/woff2'})[file.split('.').pop()]||'application/octet-stream')
   fs.createReadStream(file).pipe(res)
  }).listen(8080,'127.0.0.1',()=>console.log('http://127.0.0.1:8080'))
 })
}
