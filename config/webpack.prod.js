const webpack=require('webpack')
const config=module.exports={...require('./webpack.common'),mode:'production'}
if(require.main===module)webpack(config,(err,stats)=>{
 if(err||stats.hasErrors()){console.error(err||stats.toString('errors-only'));process.exitCode=1}
 else console.log('Готово — docs/')
})
