const path=require('node:path'),fs=require('node:fs')
const pages=require('./webpack.pages')
const src=path.resolve(__dirname,'../src')
module.exports={
 context:src,entry:{main:'./javascripts/main.js',inside:'./javascripts/inside.js'},
 output:{path:path.resolve(__dirname,'../docs'),filename:'[name].js',clean:false},
 plugins:[{apply(compiler){
  compiler.hooks.thisCompilation.tap('Studio',compilation=>{
   compilation.hooks.processAssets.tap({name:'Studio',stage:compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL},()=>{
    function read(name){const file=path.join(src,name);compilation.fileDependencies.add(file);return fs.readFileSync(file)}
    const emit=(name,data)=>compilation.emitAsset(name,new compiler.webpack.sources.RawSource(data),{minimized:true})
    emit('index.html',read('index.html'))
    for(const page of pages)emit(page+'.html',read('pages/'+page+'.html'))
    for(const name of ['cursor.js','reels.js'])emit(name,read('javascripts/'+name))
    emit('style.css',read('stylesheets/base.css'))
    emit('layout.css',read('stylesheets/layout.css'))
    emit('.nojekyll','')
    compilation.contextDependencies.add(path.join(src,'assets'))
    for(const asset of fs.readdirSync(path.join(src,'assets')))if(!asset.startsWith('.'))emit('assets/'+asset,read('assets/'+asset))
   })
  })
 }}]
}
